import { cache } from '../config/cache.ts';
import { getStore } from '../db/store.ts';
import type { AuthenticatedUser } from '../middlewares/auth.middleware.ts';
import { AppError } from '../middlewares/error.middleware.ts';

const CATEGORIES_CACHE_KEY = 'categories:all';

export class CategoryService {
  async list() {
    const cached = cache.get<unknown[]>(CATEGORIES_CACHE_KEY);
    if (cached) {
      return cached;
    }

    const store = getStore();
    const [categories, assessments] = await Promise.all([
      store.listCategories(),
      store.listAssessments(),
    ]);

    const counts = new Map<number, number>();
    for (const a of assessments) {
      counts.set(a.categoryId, (counts.get(a.categoryId) ?? 0) + 1);
    }

    const result = categories.map((cat) => ({
      id: cat.id,
      name: cat.name,
      description: cat.description,
      assessmentCount: counts.get(cat.id) ?? 0,
      createdAt: cat.createdAt.toISOString(),
    }));

    cache.set(CATEGORIES_CACHE_KEY, result, 120);
    return result;
  }

  async create(actor: AuthenticatedUser, input: { name: string; description: string }) {
    const store = getStore();
    const existing = await store.findCategoryByName(input.name);
    if (existing) {
      throw new AppError(409, `Category '${input.name}' already exists.`);
    }

    const created = await store.createCategory(input);
    await store.createAuditLog({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'CATEGORY_CREATED',
      entityType: 'category',
      entityId: String(created.id),
      metadata: { name: created.name },
    });

    cache.invalidatePrefix('categories:');
    cache.invalidatePrefix('assessments:');
    return created;
  }
}

export const categoryService = new CategoryService();
