import type { Request, Response } from 'express';
import { getStore } from '../db/store.ts';
import { hashPassword, verifyPassword } from '../db/password.ts';
import { computeInitials, type SafeUserDTO } from '../db/types.ts';

async function buildSafeUser(userId: number): Promise<SafeUserDTO | null> {
  const store = getStore();
  const [user, profile] = await Promise.all([
    store.findUserById(userId),
    store.findProfileByUserId(userId),
  ]);
  if (!user) return null;
  const role = await store.findRoleById(user.roleId);
  const displayName = profile?.displayName ?? user.email.split('@')[0];
  return {
    id: user.id,
    email: user.email,
    role: role?.name ?? 'STUDENT',
    status: user.status,
    displayName,
    bio: profile?.bio ?? '',
    avatarUrl: profile?.avatarUrl ?? null,
    location: profile?.location ?? null,
    organization: profile?.organization ?? null,
    skills: profile?.skills ?? [],
    initials: computeInitials(displayName),
    lastLoginAt: user.lastLoginAt ? user.lastLoginAt.toISOString() : null,
    createdAt: user.createdAt.toISOString(),
  };
}

export class ProfileController {
  static async me(req: Request, res: Response) {
    const user = await buildSafeUser(req.user!.id);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    res.json({ user });
  }

  static async updateProfile(req: Request, res: Response) {
    const userId = req.user!.id;
    const store = getStore();
    const existing = await store.findProfileByUserId(userId);
    if (!existing) {
      res.status(404).json({ error: 'Profile not found' });
      return;
    }
    await store.updateProfile(userId, req.body);
    const user = await buildSafeUser(userId);
    res.json({ user });
  }

  static async changePassword(req: Request, res: Response) {
    const userId = req.user!.id;
    const { currentPassword, newPassword } = req.body as {
      currentPassword: string;
      newPassword: string;
    };
    const store = getStore();
    const user = await store.findUserById(userId);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    const ok = await verifyPassword(currentPassword, user.passwordHash);
    if (!ok) {
      res.status(401).json({ error: 'Current password is incorrect' });
      return;
    }
    const hash = await hashPassword(newPassword);
    await store.updateUserPassword(userId, hash);
    res.json({ ok: true });
  }

  static async deactivateAccount(req: Request, res: Response) {
    const userId = req.user!.id;
    const store = getStore();
    const updated = await store.updateUser(userId, { status: 'SUSPENDED' });
    if (!updated) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    res.json({ ok: true });
  }

  static async stats(req: Request, res: Response) {
    const userId = req.user!.id;
    const store = getStore();
    const [enrollments, attempts, reviews] = await Promise.all([
      store.listEnrollmentsByUser(userId),
      store.listAttemptsByStudent(userId),
      store.listReviewsByReviewer(userId),
    ]);
    const graded = attempts.filter(
      (a) => a.status === 'GRADED' && a.score !== null && a.maxScore !== null && a.maxScore > 0
    );
    let averageScore: number | null = null;
    if (graded.length > 0) {
      const totalPct = graded.reduce((sum, a) => sum + (a.score! / a.maxScore!) * 100, 0);
      averageScore = Math.round(totalPct / graded.length);
    }
    res.json({
      stats: {
        coursesEnrolled: enrollments.length,
        assessmentsAttempted: attempts.length,
        assessmentsCompleted: graded.length,
        averageScore,
        peerReviewsCompleted: reviews.length,
      },
    });
  }
}
