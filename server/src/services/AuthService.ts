import { getStore } from '../db/store.ts';
import { hashPassword, verifyPassword } from '../db/password.ts';
import {
  computeInitials,
  type RoleName,
  type SafeUserDTO,
  type UserProfileRecord,
  type UserRecord,
} from '../db/types.ts';
import { signAccessToken } from '../middlewares/auth.middleware.ts';
import { AppError } from '../middlewares/error.middleware.ts';

export function mapSafeUser(
  user: UserRecord,
  roleName: RoleName,
  profile: UserProfileRecord | null
): SafeUserDTO {
  const displayName = profile?.displayName || user.email.split('@')[0];
  return {
    id: user.id,
    email: user.email,
    role: roleName,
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

export class AuthService {
  async register(input: {
    name: string;
    email: string;
    password: string;
    role?: 'STUDENT' | 'EDUCATOR' | 'HR';
    organization?: string;
    location?: string;
  }) {
    const store = getStore();
    const email = input.email.trim().toLowerCase();
    const existing = await store.findUserByEmail(email);
    if (existing) {
      throw new AppError(409, 'An account with this email already exists.');
    }

    // Public self-registration cannot assign ADMIN role.
    const roleName: RoleName = input.role ?? 'STUDENT';
    const role = await store.findRoleByName(roleName);
    if (!role) {
      throw new AppError(500, 'Requested role is not configured.');
    }

    const passwordHash = await hashPassword(input.password);
    const user = await store.createUser({
      email,
      passwordHash,
      roleId: role.id,
      status: 'ACTIVE',
    });

    const profile = await store.createProfile({
      userId: user.id,
      displayName: input.name.trim(),
      organization: input.organization?.trim() || null,
      location: input.location?.trim() || null,
      bio: '',
      skills: [],
    });

    await store.createAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: 'USER_REGISTERED',
      entityType: 'user',
      entityId: String(user.id),
      metadata: { role: role.name },
    });

    const token = signAccessToken({ sub: user.id, email: user.email, role: role.name });
    return { token, user: mapSafeUser(user, role.name, profile) };
  }

  async login(input: { email: string; password: string }) {
    const store = getStore();
    const email = input.email.trim().toLowerCase();
    const user = await store.findUserByEmail(email);
    if (!user) {
      throw new AppError(401, 'Invalid email or password.');
    }
    if (user.status !== 'ACTIVE') {
      throw new AppError(403, 'This account is suspended. Please contact an administrator.');
    }

    const valid = await verifyPassword(input.password, user.passwordHash);
    if (!valid) {
      throw new AppError(401, 'Invalid email or password.');
    }

    const role = await store.findRoleById(user.roleId);
    if (!role) {
      throw new AppError(500, 'User role configuration missing.');
    }

    const updated = (await store.updateUser(user.id, { lastLoginAt: new Date() })) ?? user;
    const profile = await store.findProfileByUserId(user.id);
    const token = signAccessToken({ sub: user.id, email: user.email, role: role.name });

    return { token, user: mapSafeUser(updated, role.name, profile) };
  }

  async getCurrentUser(userId: number): Promise<SafeUserDTO> {
    const store = getStore();
    const user = await store.findUserById(userId);
    if (!user) {
      throw new AppError(404, 'User not found.');
    }
    const role = await store.findRoleById(user.roleId);
    if (!role) {
      throw new AppError(500, 'User role configuration missing.');
    }
    const profile = await store.findProfileByUserId(user.id);
    return mapSafeUser(user, role.name, profile);
  }

  async updateProfile(
    userId: number,
    patch: {
      displayName?: string;
      bio?: string;
      avatarUrl?: string | null;
      location?: string | null;
      organization?: string | null;
      skills?: string[];
    }
  ): Promise<SafeUserDTO> {
    const store = getStore();
    const user = await store.findUserById(userId);
    if (!user) {
      throw new AppError(404, 'User not found.');
    }
    const role = await store.findRoleById(user.roleId);
    if (!role) {
      throw new AppError(500, 'User role configuration missing.');
    }

    const existing = await store.findProfileByUserId(userId);
    const profile = existing
      ? await store.updateProfile(userId, patch)
      : await store.createProfile({
          userId,
          displayName: patch.displayName || user.email.split('@')[0],
          bio: patch.bio ?? '',
          avatarUrl: patch.avatarUrl ?? null,
          location: patch.location ?? null,
          organization: patch.organization ?? null,
          skills: patch.skills ?? [],
        });

    return mapSafeUser(user, role.name, profile);
  }
}

export const authService = new AuthService();
