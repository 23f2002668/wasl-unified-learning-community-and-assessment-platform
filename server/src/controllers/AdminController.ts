import type { Request, Response } from 'express';
import { getStore, StoreConstraintError } from '../db/store.ts';
import type { RoleName } from '../db/types.ts';
import { hashPassword } from '../db/password.ts';

type EnrichedUser = {
  id: number;
  email: string;
  roleId: number;
  roleName: RoleName;
  status: 'ACTIVE' | 'SUSPENDED';
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt: Date | null;
  displayName: string;
  bio: string;
  avatarUrl: string | null;
  location: string | null;
  organization: string | null;
  skills: string[];
};

function handleConstraint(e: unknown, res: Response): boolean {
  if (e instanceof StoreConstraintError) {
    res.status(409).json({ error: e.message, code: e.code });
    return true;
  }
  return false;
}

export const AdminController = {
  // ── Users ────────────────────────────────────────────────────────────
  async listUsers(_req: Request, res: Response) {
    const store = getStore();
    const [users, profiles, roles] = await Promise.all([
      store.listUsers(),
      store.listProfiles(),
      store.listRoles(),
    ]);
    const profileByUser = new Map(profiles.map((p) => [p.userId, p]));
    const roleById = new Map(roles.map((r) => [r.id, r]));

    const enriched: EnrichedUser[] = users.map((u) => {
      const p = profileByUser.get(u.id);
      const role = roleById.get(u.roleId);
      return {
        id: u.id,
        email: u.email,
        roleId: u.roleId,
        roleName: (role?.name ?? 'STUDENT') as RoleName,
        status: u.status,
        createdAt: u.createdAt,
        updatedAt: u.updatedAt,
        lastLoginAt: u.lastLoginAt,
        displayName: p?.displayName ?? u.email,
        bio: p?.bio ?? '',
        avatarUrl: p?.avatarUrl ?? null,
        location: p?.location ?? null,
        organization: p?.organization ?? null,
        skills: p?.skills ?? [],
      };
    });
    res.json({ users: enriched });
  },

  async updateUserRole(req: Request, res: Response) {
    const store = getStore();
    const id = Number(req.params.id);
    const { role } = req.body as { role: RoleName };
    const roleRow = await store.findRoleByName(role);
    if (!roleRow) {
      res.status(400).json({ error: `Unknown role '${role}'` });
      return;
    }
    const updated = await store.updateUser(id, { roleId: roleRow.id });
    if (!updated) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    res.json({ ok: true });
  },

  async updateUserStatus(req: Request, res: Response) {
    const store = getStore();
    const id = Number(req.params.id);
    const { status } = req.body as { status: 'ACTIVE' | 'SUSPENDED' };
    const updated = await store.updateUser(id, { status });
    if (!updated) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    res.json({ ok: true });
  },

  async deleteUser(req: Request, res: Response) {
    const store = getStore();
    const id = Number(req.params.id);
    const me = (req as { user?: { id?: number; email?: string } }).user;

    if (me?.id === id) {
      res.status(400).json({ error: 'You cannot delete your own admin account.' });
      return;
    }

    const forceParam = req.query.force;
    const force = forceParam === 'true' || forceParam === '1';
    const reassignParam = req.query.reassignTo;
    const reassignTo = typeof reassignParam === 'string' ? Number(reassignParam) : undefined;
    const reassignToUserId = force ? (reassignTo ?? me?.id) : undefined;

    try {
      const result = await store.deleteUser(id, { force, reassignToUserId });

      if (result.notFound) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      if (!result.deleted && result.dependencies) {
        const { attempts, assessments, jobs } = result.dependencies;
        res.status(409).json({
          error: `User has ${attempts} attempt(s), ${assessments} assessment(s), and ${jobs} job(s).`,
          code: 'FK',
          dependencies: result.dependencies,
          forceAvailable: Boolean(me?.id),
        });
        return;
      }

      res.json({
        ok: true,
        removedAttempts: result.removedAttempts ?? 0,
        reassignedAssessments: result.reassignedAssessments ?? 0,
        reassignedJobs: result.reassignedJobs ?? 0,
      });
    } catch (e) {
      if (handleConstraint(e, res)) return;
      throw e;
    }
  },

  async createUser(req: Request, res: Response) {
    const store = getStore();
    const me = (req as { user?: { id?: number; email?: string } }).user;
    const { email, password, role, displayName, bio, location, organization, skills } = req.body as {
      email: string;
      password: string;
      role: RoleName;
      displayName: string;
      bio?: string;
      location?: string | null;
      organization?: string | null;
      skills?: string[];
    };

    const roleRow = await store.findRoleByName(role);
    if (!roleRow) {
      res.status(400).json({ error: `Unknown role '${role}'` });
      return;
    }

    const existing = await store.findUserByEmail(email);
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists' });
      return;
    }

    try {
      const passwordHash = await hashPassword(password);
      const user = await store.createUser({
        email,
        passwordHash,
        roleId: roleRow.id,
        status: 'ACTIVE',
      });

      await store.createProfile({
        userId: user.id,
        displayName,
        bio: bio ?? '',
        location: location ?? null,
        organization: organization ?? null,
        skills: skills ?? [],
      });

      if (me?.id) {
        await store.createAuditLog({
          actorId: me.id,
          actorEmail: me.email ?? null,
          action: 'USER_CREATED',
          entityType: 'user',
          entityId: String(user.id),
          metadata: { email, role, displayName },
        });
      }

      res.status(201).json({
        ok: true,
        user: {
          id: user.id,
          email: user.email,
          roleName: role,
          status: user.status,
        },
      });
    } catch (e) {
      if (handleConstraint(e, res)) return;
      throw e;
    }
  },

  // ── Courses ──────────────────────────────────────────────────────────
  async listCourses(_req: Request, res: Response) {
    const store = getStore();
    const courses = await store.listCourses();
    const withLessons = await Promise.all(
        courses.map(async (c) => ({
          ...c,
          lessonCount: (await store.listLessonsByCourse(c.id)).length,
        }))
    );
    res.json({ courses: withLessons });
  },

  async deleteCourse(req: Request, res: Response) {
    const store = getStore();
    const id = Number(req.params.id);
    try {
      const deleted = await store.deleteCourse(id);
      if (!deleted) {
        res.status(404).json({ error: 'Course not found' });
        return;
      }
      res.json({ ok: true });
    } catch (e) {
      if (handleConstraint(e, res)) return;
      throw e;
    }
  },

  // ── Projects ─────────────────────────────────────────────────────────
  async listProjects(_req: Request, res: Response) {
    const store = getStore();
    const projects = await store.listProjects();
    const withChecklist = await Promise.all(
        projects.map(async (p) => ({
          ...p,
          checklistCount: (await store.listChecklistByProject(p.id)).length,
        }))
    );
    res.json({ projects: withChecklist });
  },

  async deleteProject(req: Request, res: Response) {
    const store = getStore();
    const id = Number(req.params.id);
    try {
      const deleted = await store.deleteProject(id);
      if (!deleted) {
        res.status(404).json({ error: 'Project not found' });
        return;
      }
      res.json({ ok: true });
    } catch (e) {
      if (handleConstraint(e, res)) return;
      throw e;
    }
  },

  // ── Jobs ─────────────────────────────────────────────────────────────
  async listJobs(_req: Request, res: Response) {
    const store = getStore();
    const [jobs, candidates] = await Promise.all([
      store.listJobs(),
      store.listCandidates(),
    ]);
    const withCounts = jobs.map((j) => ({
      ...j,
      applicantCount: candidates.filter((c) => c.jobId === j.id).length,
    }));
    res.json({ jobs: withCounts });
  },

  async deleteJob(req: Request, res: Response) {
    const store = getStore();
    const id = Number(req.params.id);
    const existing = await store.findJobById(id);
    if (!existing) {
      res.status(404).json({ error: 'Job not found' });
      return;
    }
    const candidatesBefore = await store.listCandidates();
    const removedCandidates = candidatesBefore.filter((c) => c.jobId === id).length;
    try {
      const deleted = await store.deleteJob(id);
      if (!deleted) {
        res.status(404).json({ error: 'Job not found' });
        return;
      }
      res.json({ ok: true, removedCandidates });
    } catch (e) {
      if (handleConstraint(e, res)) return;
      throw e;
    }
  },

  // ── Assessments ──────────────────────────────────────────────────────
  async listAssessments(_req: Request, res: Response) {
    const store = getStore();
    const [assessments, attempts] = await Promise.all([
      store.listAssessments(),
      store.listAttempts(),
    ]);
    const withCounts = assessments.map((a) => ({
      ...a,
      attemptCount: attempts.filter((t) => t.assessmentId === a.id).length,
    }));
    res.json({ assessments: withCounts });
  },

  async deleteAssessment(req: Request, res: Response) {
    const store = getStore();
    const id = Number(req.params.id);
    try {
      const deleted = await store.deleteAssessment(id);
      if (!deleted) {
        res.status(404).json({ error: 'Assessment not found' });
        return;
      }
      res.json({ ok: true });
    } catch (e) {
      if (handleConstraint(e, res)) return;
      throw e;
    }
  },

  // ── Shorts ───────────────────────────────────────────────────────────
  async listShorts(_req: Request, res: Response) {
    const store = getStore();
    const shorts = await store.listShorts();
    res.json({ shorts });
  },

  async deleteShort(req: Request, res: Response) {
    const store = getStore();
    const id = Number(req.params.id);
    try {
      const deleted = await store.deleteShort(id);
      if (!deleted) {
        res.status(404).json({ error: 'Short not found' });
        return;
      }
      res.json({ ok: true });
    } catch (e) {
      if (handleConstraint(e, res)) return;
      throw e;
    }
  },

  // ── Audit ────────────────────────────────────────────────────────────
  async listAuditLogs(req: Request, res: Response) {
    const store = getStore();
    const rawLimit = Number(req.query.limit ?? 200);
    const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 500) : 200;
    const logs = await store.listAuditLogs(limit);
    res.json({ logs });
  },

  // ── Moderation ───────────────────────────────────────────────────────
  async listModeration(_req: Request, res: Response) {
    const store = getStore();
    const [reports, profiles, users] = await Promise.all([
      store.listModerationReports(),
      store.listProfiles(),
      store.listUsers(),
    ]);
    const profileByUser = new Map(profiles.map((p) => [p.userId, p]));
    const userById = new Map(users.map((u) => [u.id, u]));

    const enriched = reports.map((r) => {
      let reporterName: string | null = null;
      if (r.reporterId !== null) {
        const profile = profileByUser.get(r.reporterId);
        const user = userById.get(r.reporterId);
        reporterName = profile?.displayName ?? user?.email ?? null;
      }
      return { ...r, reporterName };
    });

    res.json({ reports: enriched });
  },

  async updateModerationStatus(req: Request, res: Response) {
    const store = getStore();
    const id = Number(req.params.id);
    const { status } = req.body as { status: 'pending' | 'flagged' | 'resolved' };
    const updated = await store.updateModerationReport(id, { status });
    if (!updated) {
      res.status(404).json({ error: 'Moderation report not found' });
      return;
    }
    res.json({ report: updated });
  },

  async removeModerationTarget(req: Request, res: Response) {
    const store = getStore();
    const id = Number(req.params.id);
    const report = await store.findModerationReportById(id);
    if (!report) {
      res.status(404).json({ error: 'Moderation report not found' });
      return;
    }

    let removedTarget = false;
    if (report.targetId !== null) {
      try {
        if (report.targetType === 'Short') {
          removedTarget = await store.deleteShort(report.targetId);
        } else if (report.targetType === 'Project') {
          removedTarget = await store.deleteProject(report.targetId);
        }
        // Add more branches (Course / Assessment / Post) as those surfaces gain reporting.
      } catch {
        // If the target cannot be removed (e.g. has dependents), still close the report.
        removedTarget = false;
      }
    }

    const updated = await store.updateModerationReport(id, { status: 'resolved' });
    res.json({ report: updated, removedTarget });
  },

  // ── Analytics ────────────────────────────────────────────────────────
  async getAnalytics(_req: Request, res: Response) {
    const store = getStore();
    const [users, courses, projects, jobs, assessments, shorts] = await Promise.all([
      store.listUsers(),
      store.listCourses(),
      store.listProjects(),
      store.listJobs(),
      store.listAssessments(),
      store.listShorts(),
    ]);
    const now = Date.now();
    const sevenDays = 7 * 86_400_000;

    res.json({
      totals: {
        users: users.length,
        courses: courses.length,
        projects: projects.length,
        jobs: jobs.length,
        assessments: assessments.length,
        shorts: shorts.length,
      },
      recent: {
        users: users.filter((u) => now - u.createdAt.getTime() <= sevenDays).length,
      },
      status: {
        publishedCourses: courses.filter((c) => c.status === 'PUBLISHED').length,
        draftCourses: courses.filter((c) => c.status === 'DRAFT').length,
        archivedCourses: courses.filter((c) => c.status === 'ARCHIVED').length,
        openJobs: jobs.filter((j) => j.status === 'OPEN').length,
        pausedJobs: jobs.filter((j) => j.status === 'PAUSED').length,
        closedJobs: jobs.filter((j) => j.status === 'CLOSED').length,
        publishedAssessments: assessments.filter((a) => a.status === 'PUBLISHED').length,
        draftAssessments: assessments.filter((a) => a.status === 'DRAFT').length,
        publishedShorts: shorts.filter((s) => s.status === 'published').length,
      },
    });
  },
};