import { getStore } from '../db/store.ts';
import type { RoleName, UserStatus } from '../db/types.ts';
import type { AuthenticatedUser } from '../middlewares/auth.middleware.ts';
import { AppError } from '../middlewares/error.middleware.ts';
import { mapSafeUser } from './AuthService.ts';

export class AdminService {
  async listUsers() {
    const store = getStore();
    const [users, roles, profiles] = await Promise.all([
      store.listUsers(),
      store.listRoles(),
      store.listProfiles(),
    ]);
    const roleById = new Map(roles.map((r) => [r.id, r]));
    const profileByUserId = new Map(profiles.map((p) => [p.userId, p]));

    return users.map((u) => {
      const roleName = roleById.get(u.roleId)?.name ?? 'STUDENT';
      return mapSafeUser(u, roleName, profileByUserId.get(u.id) ?? null);
    });
  }

  async updateUserRole(targetUserId: number, roleName: RoleName, actor: AuthenticatedUser) {
    const store = getStore();
    const user = await store.findUserById(targetUserId);
    if (!user) {
      throw new AppError(404, 'User not found.');
    }
    const targetRole = await store.findRoleByName(roleName);
    if (!targetRole) {
      throw new AppError(400, `Unknown role: ${roleName}`);
    }
    const previousRole = await store.findRoleById(user.roleId);
    const updated = await store.updateUser(targetUserId, { roleId: targetRole.id });
    if (!updated) {
      throw new AppError(404, 'User not found.');
    }

    await store.createAuditLog({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'USER_ROLE_UPDATED',
      entityType: 'user',
      entityId: String(targetUserId),
      metadata: { from: previousRole?.name ?? null, to: roleName },
    });

    const profile = await store.findProfileByUserId(targetUserId);
    return mapSafeUser(updated, targetRole.name, profile);
  }

  async updateUserStatus(targetUserId: number, status: UserStatus, actor: AuthenticatedUser) {
    const store = getStore();
    if (targetUserId === actor.id && status === 'SUSPENDED') {
      throw new AppError(400, 'Administrators cannot suspend their own account.');
    }
    const user = await store.findUserById(targetUserId);
    if (!user) {
      throw new AppError(404, 'User not found.');
    }
    const updated = await store.updateUser(targetUserId, { status });
    if (!updated) {
      throw new AppError(404, 'User not found.');
    }
    const role = await store.findRoleById(updated.roleId);

    await store.createAuditLog({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'USER_STATUS_UPDATED',
      entityType: 'user',
      entityId: String(targetUserId),
      metadata: { from: user.status, to: status },
    });

    const profile = await store.findProfileByUserId(targetUserId);
    return mapSafeUser(updated, role?.name ?? 'STUDENT', profile);
  }

  async listAuditLogs(limit = 100) {
    const store = getStore();
    const safeLimit = Math.min(250, Math.max(1, limit));
    const logs = await store.listAuditLogs(safeLimit);
    return logs.map((log) => ({
      ...log,
      createdAt: log.createdAt.toISOString(),
    }));
  }

  async getAnalytics() {
    const store = getStore();
    const [users, roles, assessments, attempts, categories, jobs, candidates] = await Promise.all([
      store.listUsers(),
      store.listRoles(),
      store.listAssessments(),
      store.listAttempts(),
      store.listCategories(),
      store.listJobs(),
      store.listCandidates(),
    ]);

    const roleById = new Map(roles.map((r) => [r.id, r.name]));
    const usersByRole: Record<string, number> = {};
    for (const u of users) {
      const name = roleById.get(u.roleId) ?? 'STUDENT';
      usersByRole[name] = (usersByRole[name] ?? 0) + 1;
    }

    const assessmentsByStatus: Record<string, number> = {};
    for (const a of assessments) {
      assessmentsByStatus[a.status] = (assessmentsByStatus[a.status] ?? 0) + 1;
    }

    const gradedAttempts = attempts.filter((a) => a.score !== null && a.maxScore && a.maxScore > 0);
    const averageScorePct =
      gradedAttempts.length > 0
        ? Math.round(
            (gradedAttempts.reduce((sum, a) => sum + (a.score! / a.maxScore!) * 100, 0) /
              gradedAttempts.length) *
              10
          ) / 10
        : 0;

    return {
      totals: {
        users: users.length,
        activeUsers: users.filter((u) => u.status === 'ACTIVE').length,
        categories: categories.length,
        assessments: assessments.length,
        publishedAssessments: assessments.filter((a) => a.status === 'PUBLISHED').length,
        attempts: attempts.length,
        openJobs: jobs.filter((j) => j.status === 'OPEN').length,
        candidates: candidates.length,
      },
      usersByRole,
      assessmentsByStatus,
      averageScorePct,
      storageEngine: store.engine,
    };
  }
}

export const adminService = new AdminService();
