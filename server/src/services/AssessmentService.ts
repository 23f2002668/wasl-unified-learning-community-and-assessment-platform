import { cache } from '../config/cache.ts';
import { getStore } from '../db/store.ts';
import type {
  AssessmentDifficulty,
  AssessmentRecord,
  AssessmentStatus,
  AssessmentType,
  QuestionType,
} from '../db/types.ts';
import type { AuthenticatedUser } from '../middlewares/auth.middleware.ts';
import { AppError } from '../middlewares/error.middleware.ts';

export interface AssessmentListQuery {
  q?: string;
  category?: string;
  type?: AssessmentType;
  difficulty?: AssessmentDifficulty;
  status?: AssessmentStatus;
  availability?: 'available' | 'upcoming' | 'closed' | 'all';
  dateFrom?: string;
  dateTo?: string;
  sort?: 'createdAt' | 'title' | 'startAt' | 'endAt' | 'difficulty';
  order?: 'asc' | 'desc';
  page?: number;
  limit?: number;
  mine?: boolean;
}

const CACHE_PREFIX = 'assessments:';

function computeAvailability(assessment: AssessmentRecord, nowMs: number, participantCount: number) {
  if (assessment.status !== 'PUBLISHED') {
    return assessment.status === 'CLOSED' || assessment.status === 'ARCHIVED' ? 'closed' : 'upcoming';
  }
  if (assessment.capacity !== null && participantCount >= assessment.capacity) {
    return 'closed';
  }
  if (assessment.startAt && assessment.startAt.getTime() > nowMs) {
    return 'upcoming';
  }
  if (assessment.endAt && assessment.endAt.getTime() < nowMs) {
    return 'closed';
  }
  return 'available';
}

const DIFFICULTY_RANK: Record<AssessmentDifficulty, number> = {
  BEGINNER: 1,
  INTERMEDIATE: 2,
  ADVANCED: 3,
};

export class AssessmentService {
  async list(query: AssessmentListQuery, viewer?: AuthenticatedUser) {
    const isPrivileged = viewer?.role === 'ADMIN' || viewer?.role === 'EDUCATOR' || viewer?.role === 'HR';
    const cacheable = !viewer || viewer.role === 'STUDENT';
    const cacheKey = `${CACHE_PREFIX}list:${JSON.stringify(query)}:${cacheable ? 'pub' : 'priv'}`;

    if (cacheable) {
      const cached = cache.get<Record<string, unknown>>(cacheKey);
      if (cached) {
        return { ...cached, cached: true };
      }
    }

    const store = getStore();
    const [allAssessments, categories, profiles, attempts] = await Promise.all([
      store.listAssessments(),
      store.listCategories(),
      store.listProfiles(),
      store.listAttempts(),
    ]);

    const categoryById = new Map(categories.map((c) => [c.id, c]));
    const profileByUserId = new Map(profiles.map((p) => [p.userId, p]));

    const participantsByAssessment = new Map<number, Set<number>>();
    for (const attempt of attempts) {
      let set = participantsByAssessment.get(attempt.assessmentId);
      if (!set) {
        set = new Set<number>();
        participantsByAssessment.set(attempt.assessmentId, set);
      }
      set.add(attempt.studentId);
    }

    const nowMs = Date.now();
    const keyword = query.q?.trim().toLowerCase() || '';
    const categoryFilter = query.category?.trim().toLowerCase() || '';
    const fromMs = query.dateFrom ? Date.parse(query.dateFrom) : null;
    const toMs = query.dateTo ? Date.parse(query.dateTo) : null;

    let filtered = allAssessments.filter((assessment) => {
      // Visibility enforcement: public/students only see PUBLISHED assessments
      if (!isPrivileged && assessment.status !== 'PUBLISHED') {
        return false;
      }
      if (viewer?.role === 'EDUCATOR' && query.mine && assessment.ownerId !== viewer.id) {
        return false;
      }
      if (viewer?.role === 'EDUCATOR' && !query.mine && assessment.status !== 'PUBLISHED' && assessment.ownerId !== viewer.id) {
        return false;
      }
      if (query.status && assessment.status !== query.status) {
        return false;
      }
      if (query.type && assessment.type !== query.type) {
        return false;
      }
      if (query.difficulty && assessment.difficulty !== query.difficulty) {
        return false;
      }
      if (categoryFilter) {
        const cat = categoryById.get(assessment.categoryId);
        const matchesId = String(assessment.categoryId) === categoryFilter;
        const matchesName = cat ? cat.name.toLowerCase() === categoryFilter : false;
        if (!matchesId && !matchesName) return false;
      }
      if (keyword) {
        const catName = categoryById.get(assessment.categoryId)?.name.toLowerCase() || '';
        const haystack = `${assessment.title} ${assessment.description} ${catName}`.toLowerCase();
        if (!haystack.includes(keyword)) return false;
      }
      if (fromMs !== null && !Number.isNaN(fromMs)) {
        const refMs = (assessment.startAt ?? assessment.createdAt).getTime();
        if (refMs < fromMs) return false;
      }
      if (toMs !== null && !Number.isNaN(toMs)) {
        const refMs = (assessment.endAt ?? assessment.createdAt).getTime();
        if (refMs > toMs) return false;
      }
      if (query.availability && query.availability !== 'all') {
        const participantCount = participantsByAssessment.get(assessment.id)?.size ?? 0;
        if (computeAvailability(assessment, nowMs, participantCount) !== query.availability) {
          return false;
        }
      }
      return true;
    });

    const sortField = query.sort ?? 'createdAt';
    const orderDir = query.order === 'asc' ? 1 : -1;
    filtered.sort((a, b) => {
      if (sortField === 'title') {
        return a.title.localeCompare(b.title) * orderDir;
      }
      if (sortField === 'difficulty') {
        return (DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty]) * orderDir;
      }
      const aTime = (a[sortField] ?? a.createdAt).getTime();
      const bTime = (b[sortField] ?? b.createdAt).getTime();
      return (aTime - bTime) * orderDir;
    });

    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 12));
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const slice = filtered.slice((page - 1) * limit, page * limit);

    const items = slice.map((a) => {
      const cat = categoryById.get(a.categoryId);
      const ownerProfile = profileByUserId.get(a.ownerId);
      const participantCount = participantsByAssessment.get(a.id)?.size ?? 0;
      const availability = computeAvailability(a, nowMs, participantCount);
      return {
        id: a.id,
        title: a.title,
        description: a.description,
        type: a.type,
        difficulty: a.difficulty,
        status: a.status,
        availability,
        categoryId: a.categoryId,
        categoryName: cat?.name ?? 'General',
        ownerId: a.ownerId,
        ownerName: ownerProfile?.displayName ?? 'WASL Educator',
        capacity: a.capacity,
        participantCount,
        attemptLimit: a.attemptLimit,
        timeLimitMinutes: a.timeLimitMinutes,
        startAt: a.startAt ? a.startAt.toISOString() : null,
        endAt: a.endAt ? a.endAt.toISOString() : null,
        mediaUrl: a.mediaUrl,
        createdAt: a.createdAt.toISOString(),
        updatedAt: a.updatedAt.toISOString(),
      };
    });

    const result = {
      items,
      pagination: { page, limit, total, totalPages },
      cached: false,
    };

    if (cacheable) {
      cache.set(cacheKey, result, 60);
    }

    return result;
  }

  async getById(id: number, viewer?: AuthenticatedUser) {
    const store = getStore();
    const assessment = await store.findAssessmentById(id);
    if (!assessment) {
      throw new AppError(404, 'Assessment not found.');
    }

    const canManage =
      viewer?.role === 'ADMIN' || (viewer?.role === 'EDUCATOR' && viewer.id === assessment.ownerId);
    const canViewUnpublished = canManage || viewer?.role === 'HR';

    if (assessment.status !== 'PUBLISHED' && !canViewUnpublished) {
      throw new AppError(404, 'Assessment not found.');
    }

    const [category, ownerProfile, questions, attempts] = await Promise.all([
      store.findCategoryById(assessment.categoryId),
      store.findProfileByUserId(assessment.ownerId),
      store.listQuestionsByAssessment(assessment.id),
      store.listAttemptsByAssessment(assessment.id),
    ]);

    const options = await store.listOptionsByQuestionIds(questions.map((q) => q.id));
    const optionsByQuestion = new Map<number, typeof options>();
    for (const opt of options) {
      const list = optionsByQuestion.get(opt.questionId) ?? [];
      list.push(opt);
      optionsByQuestion.set(opt.questionId, list);
    }

    const participantCount = new Set(attempts.map((a) => a.studentId)).size;

    return {
      id: assessment.id,
      title: assessment.title,
      description: assessment.description,
      type: assessment.type,
      difficulty: assessment.difficulty,
      status: assessment.status,
      availability: computeAvailability(assessment, Date.now(), participantCount),
      categoryId: assessment.categoryId,
      categoryName: category?.name ?? 'General',
      ownerId: assessment.ownerId,
      ownerName: ownerProfile?.displayName ?? 'WASL Educator',
      capacity: assessment.capacity,
      participantCount,
      attemptLimit: assessment.attemptLimit,
      timeLimitMinutes: assessment.timeLimitMinutes,
      startAt: assessment.startAt ? assessment.startAt.toISOString() : null,
      endAt: assessment.endAt ? assessment.endAt.toISOString() : null,
      mediaUrl: assessment.mediaUrl,
      createdAt: assessment.createdAt.toISOString(),
      updatedAt: assessment.updatedAt.toISOString(),
      questions: questions.map((q) => ({
        id: q.id,
        prompt: q.prompt,
        questionType: q.questionType,
        points: q.points,
        position: q.position,
        codeLanguage: q.codeLanguage,
        starterCode: q.starterCode,
        options: (optionsByQuestion.get(q.id) ?? []).map((opt) => ({
          id: opt.id,
          optionText: opt.optionText,
          position: opt.position,
          // Answer keys are strictly withheld from student/public responses.
          ...(canManage ? { isCorrect: opt.isCorrect } : {}),
        })),
      })),
    };
  }

  async create(
    owner: AuthenticatedUser,
    input: {
      title: string;
      description: string;
      type: AssessmentType;
      difficulty: AssessmentDifficulty;
      categoryId: number;
      status?: AssessmentStatus;
      capacity?: number | null;
      attemptLimit?: number;
      timeLimitMinutes?: number | null;
      startAt?: string | null;
      endAt?: string | null;
      mediaUrl?: string | null;
    }
  ) {
    const store = getStore();
    const category = await store.findCategoryById(input.categoryId);
    if (!category) {
      throw new AppError(400, 'Selected category does not exist.');
    }

    const startAt = input.startAt ? new Date(input.startAt) : null;
    const endAt = input.endAt ? new Date(input.endAt) : null;
    if (startAt && endAt && endAt.getTime() <= startAt.getTime()) {
      throw new AppError(400, 'endAt must be after startAt.');
    }

    const created = await store.createAssessment({
      title: input.title,
      description: input.description,
      type: input.type,
      difficulty: input.difficulty,
      categoryId: input.categoryId,
      ownerId: owner.id,
      status: input.status ?? 'DRAFT',
      capacity: input.capacity ?? null,
      attemptLimit: input.attemptLimit ?? 3,
      timeLimitMinutes: input.timeLimitMinutes ?? null,
      startAt,
      endAt,
      mediaUrl: input.mediaUrl ?? null,
    });

    await store.createAuditLog({
      actorId: owner.id,
      actorEmail: owner.email,
      action: 'ASSESSMENT_CREATED',
      entityType: 'assessment',
      entityId: String(created.id),
      metadata: { title: created.title, status: created.status },
    });

    cache.invalidatePrefix(CACHE_PREFIX);
    return this.getById(created.id, owner);
  }

  async update(
    id: number,
    actor: AuthenticatedUser,
    patch: Partial<{
      title: string;
      description: string;
      type: AssessmentType;
      difficulty: AssessmentDifficulty;
      categoryId: number;
      status: AssessmentStatus;
      capacity: number | null;
      attemptLimit: number;
      timeLimitMinutes: number | null;
      startAt: string | null;
      endAt: string | null;
      mediaUrl: string | null;
    }>
  ) {
    const store = getStore();
    const existing = await store.findAssessmentById(id);
    if (!existing) {
      throw new AppError(404, 'Assessment not found.');
    }
    if (actor.role !== 'ADMIN' && existing.ownerId !== actor.id) {
      throw new AppError(403, 'You can only modify assessments that you own.');
    }

    const nextStart = patch.startAt !== undefined ? (patch.startAt ? new Date(patch.startAt) : null) : existing.startAt;
    const nextEnd = patch.endAt !== undefined ? (patch.endAt ? new Date(patch.endAt) : null) : existing.endAt;
    if (nextStart && nextEnd && nextEnd.getTime() <= nextStart.getTime()) {
      throw new AppError(400, 'endAt must be after startAt.');
    }

    await store.updateAssessment(id, {
      ...(patch.title !== undefined ? { title: patch.title } : {}),
      ...(patch.description !== undefined ? { description: patch.description } : {}),
      ...(patch.type !== undefined ? { type: patch.type } : {}),
      ...(patch.difficulty !== undefined ? { difficulty: patch.difficulty } : {}),
      ...(patch.categoryId !== undefined ? { categoryId: patch.categoryId } : {}),
      ...(patch.status !== undefined ? { status: patch.status } : {}),
      ...(patch.capacity !== undefined ? { capacity: patch.capacity } : {}),
      ...(patch.attemptLimit !== undefined ? { attemptLimit: patch.attemptLimit } : {}),
      ...(patch.timeLimitMinutes !== undefined ? { timeLimitMinutes: patch.timeLimitMinutes } : {}),
      ...(patch.startAt !== undefined ? { startAt: nextStart } : {}),
      ...(patch.endAt !== undefined ? { endAt: nextEnd } : {}),
      ...(patch.mediaUrl !== undefined ? { mediaUrl: patch.mediaUrl } : {}),
    });

    await store.createAuditLog({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'ASSESSMENT_UPDATED',
      entityType: 'assessment',
      entityId: String(id),
      metadata: { fields: Object.keys(patch) },
    });

    cache.invalidatePrefix(CACHE_PREFIX);
    return this.getById(id, actor);
  }

  async delete(id: number, actor: AuthenticatedUser) {
    const store = getStore();
    const existing = await store.findAssessmentById(id);
    if (!existing) {
      throw new AppError(404, 'Assessment not found.');
    }
    if (actor.role !== 'ADMIN' && existing.ownerId !== actor.id) {
      throw new AppError(403, 'You can only delete assessments that you own.');
    }

    const attempts = await store.listAttemptsByAssessment(id);
    if (attempts.length > 0) {
      throw new AppError(
        409,
        'Assessments with existing learner attempts cannot be deleted. Set status to ARCHIVED instead.'
      );
    }

    await store.deleteAssessment(id);
    await store.createAuditLog({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'ASSESSMENT_DELETED',
      entityType: 'assessment',
      entityId: String(id),
      metadata: { title: existing.title },
    });

    cache.invalidatePrefix(CACHE_PREFIX);
    return { deleted: true, id };
  }

  async addQuestion(
    assessmentId: number,
    actor: AuthenticatedUser,
    input: {
      prompt: string;
      questionType: QuestionType;
      points: number;
      position?: number;
      codeLanguage?: string | null;
      starterCode?: string | null;
      options?: Array<{ optionText: string; isCorrect: boolean }>;
    }
  ) {
    const store = getStore();
    const assessment = await store.findAssessmentById(assessmentId);
    if (!assessment) {
      throw new AppError(404, 'Assessment not found.');
    }
    if (actor.role !== 'ADMIN' && assessment.ownerId !== actor.id) {
      throw new AppError(403, 'You can only add questions to assessments you own.');
    }

    const existingQuestions = await store.listQuestionsByAssessment(assessmentId);
    const nextPosition = input.position ?? existingQuestions.length + 1;

    if (input.questionType === 'MCQ') {
      if (!input.options || input.options.length < 2) {
        throw new AppError(400, 'MCQ questions require at least 2 options.');
      }
      if (!input.options.some((o) => o.isCorrect)) {
        throw new AppError(400, 'MCQ questions must mark at least one correct option.');
      }
    }

    const question = await store.createQuestion({
      assessmentId,
      prompt: input.prompt,
      questionType: input.questionType,
      points: input.points,
      position: nextPosition,
      codeLanguage: input.codeLanguage ?? null,
      starterCode: input.starterCode ?? null,
    });

    const createdOptions = [];
    if (input.options && input.options.length > 0) {
      for (let i = 0; i < input.options.length; i++) {
        const opt = await store.createOption({
          questionId: question.id,
          optionText: input.options[i].optionText,
          position: i + 1,
          isCorrect: input.options[i].isCorrect,
        });
        createdOptions.push(opt);
      }
    }

    cache.invalidatePrefix(CACHE_PREFIX);
    return {
      ...question,
      options: createdOptions,
    };
  }
}

export const assessmentService = new AssessmentService();
