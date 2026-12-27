// src/routes/learner.routes.ts
import { Router } from 'express';
import { getStore } from '../db/store.ts';
import { hashPassword } from '../db/password.ts';
import { computeInitials } from '../db/types.ts';

export const learnerRouter = Router();

// 1. Quiz Arena -> reads directly from existing `questions` & `question_options` tables!
learnerRouter.get('/quiz-feed', async (_req, res, next) => {
  try {
    const store = getStore();
    const [assessments, categories, profiles] = await Promise.all([
      store.listAssessments(),
      store.listCategories(),
      store.listProfiles(),
    ]);

    const catMap = new Map(categories.map((c) => [c.id, c.name]));
    const profileMap = new Map(profiles.map((p) => [p.userId, p]));
    const published = assessments.filter((a) => a.status === 'PUBLISHED');

    const feed = [];
    for (const a of published) {
      const questions = await store.listQuestionsByAssessment(a.id);
      const mcqQuestions = questions.filter((q) => q.questionType === 'MCQ');
      const options = await store.listOptionsByQuestionIds(mcqQuestions.map((q) => q.id));
      const author = profileMap.get(a.ownerId);

      for (const q of mcqQuestions) {
        const qOpts = options.filter((o) => o.questionId === q.id);
        const correctIndex = qOpts.findIndex((o) => o.isCorrect);
        feed.push({
          id: String(q.id),
          assessmentId: a.id,
          author: author?.displayName ?? 'WASL Faculty',
          initials: computeInitials(author?.displayName ?? 'WF'),
          role: author?.organization ?? 'Educator',
          time: new Date(q.createdAt).toLocaleDateString(),
          category: catMap.get(a.categoryId) ?? 'Frontend',
          question: q.prompt,
          options: qOpts.map((o) => o.optionText),
          optionIds: qOpts.map((o) => o.id),
          correctIndex: correctIndex >= 0 ? correctIndex : 0,
          explanation: `From assessment "${a.title}" (${q.points} pts).`,
          likes: 0,
          solves: 0,
          difficulty: a.difficulty === 'ADVANCED' ? 'Hard' : a.difficulty === 'BEGINNER' ? 'Easy' : 'Medium',
        });
      }
    }
    res.json(feed);
  } catch (err) {
    next(err);
  }
});

// 2. Profile password update -> uses your `hashPassword` from src/db/password.ts
learnerRouter.post('/profile/password', async (req, res, next) => {
  try {
    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    }
    const passwordHash = await hashPassword(newPassword);
    // Add `passwordHash` to store.updateUser patch type in store.ts
    await getStore().updateUser(req.user!.id, { passwordHash } as never);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

