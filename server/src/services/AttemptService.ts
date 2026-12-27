import { getStore } from '../db/store.ts';
import type { AuthenticatedUser } from '../middlewares/auth.middleware.ts';
import { AppError } from '../middlewares/error.middleware.ts';

export class AttemptService {
  async startAttempt(assessmentId: number, student: AuthenticatedUser) {
    const store = getStore();
    const assessment = await store.findAssessmentById(assessmentId);
    if (!assessment || assessment.status !== 'PUBLISHED') {
      throw new AppError(404, 'Published assessment not found.');
    }

    const nowMs = Date.now();
    if (assessment.startAt && assessment.startAt.getTime() > nowMs) {
      throw new AppError(400, 'This assessment is not open yet.');
    }
    if (assessment.endAt && assessment.endAt.getTime() < nowMs) {
      throw new AppError(400, 'This assessment deadline has passed.');
    }

    const allAttempts = await store.listAttemptsByAssessment(assessmentId);
    const studentAttempts = allAttempts.filter((a) => a.studentId === student.id);
    const uniqueParticipants = new Set(allAttempts.map((a) => a.studentId));

    if (
      assessment.capacity !== null &&
      !uniqueParticipants.has(student.id) &&
      uniqueParticipants.size >= assessment.capacity
    ) {
      throw new AppError(409, 'This assessment has reached its participant capacity.');
    }

    if (studentAttempts.length >= assessment.attemptLimit) {
      throw new AppError(
        409,
        `Attempt limit reached (${assessment.attemptLimit} maximum).`
      );
    }

    const questions = await store.listQuestionsByAssessment(assessmentId);
    const maxScore = questions.reduce((sum, q) => sum + q.points, 0);

    const attempt = await store.createAttempt({
      assessmentId,
      studentId: student.id,
      attemptNumber: studentAttempts.length + 1,
      status: 'IN_PROGRESS',
      startedAt: new Date(),
      maxScore,
    });

    return {
      ...attempt,
      startedAt: attempt.startedAt.toISOString(),
      submittedAt: null,
      createdAt: attempt.createdAt.toISOString(),
      updatedAt: attempt.updatedAt.toISOString(),
    };
  }

  async submitAttempt(
    attemptId: number,
    student: AuthenticatedUser,
    answersInput: Array<{
      questionId: number;
      selectedOptionId?: number | null;
      answerText?: string | null;
      codeSubmission?: string | null;
    }>
  ) {
    const store = getStore();
    const attempt = await store.findAttemptById(attemptId);
    if (!attempt) {
      throw new AppError(404, 'Attempt not found.');
    }
    if (attempt.studentId !== student.id) {
      throw new AppError(403, 'You can only submit your own attempts.');
    }
    if (attempt.status !== 'IN_PROGRESS') {
      throw new AppError(409, 'This attempt has already been submitted.');
    }

    const assessment = await store.findAssessmentById(attempt.assessmentId);
    if (!assessment) {
      throw new AppError(404, 'Associated assessment not found.');
    }

    const questions = await store.listQuestionsByAssessment(assessment.id);
    const questionById = new Map(questions.map((q) => [q.id, q]));
    const options = await store.listOptionsByQuestionIds(questions.map((q) => q.id));
    const optionsById = new Map(options.map((o) => [o.id, o]));

    let totalScore = 0;
    let hasManualGrading = false;
    const maxScore = questions.reduce((sum, q) => sum + q.points, 0);

    const savedAnswers = [];
    for (const item of answersInput) {
      const question = questionById.get(item.questionId);
      if (!question) {
        throw new AppError(400, `Question ${item.questionId} does not belong to this assessment.`);
      }

      let awardedPoints: number | null = null;
      let feedback: string | null = null;

      if (question.questionType === 'MCQ') {
        if (item.selectedOptionId !== undefined && item.selectedOptionId !== null) {
          const option = optionsById.get(item.selectedOptionId);
          if (!option || option.questionId !== question.id) {
            throw new AppError(
              400,
              `Selected option ${item.selectedOptionId} does not belong to question ${question.id}.`
            );
          }
          awardedPoints = option.isCorrect ? question.points : 0;
          feedback = option.isCorrect ? 'Correct answer.' : 'Incorrect answer.';
          totalScore += awardedPoints;
        } else {
          awardedPoints = 0;
          feedback = 'No option selected.';
        }
      } else {
        hasManualGrading = true;
        feedback = 'Submitted for educator review.';
      }

      const saved = await store.upsertAnswer({
        attemptId: attempt.id,
        questionId: question.id,
        selectedOptionId: item.selectedOptionId ?? null,
        answerText: item.answerText ?? null,
        codeSubmission: item.codeSubmission ?? null,
        awardedPoints,
        feedback,
      });
      savedAnswers.push(saved);
    }

    const nextStatus = hasManualGrading ? 'SUBMITTED' : 'GRADED';
    const updated = await store.updateAttempt(attempt.id, {
      status: nextStatus,
      submittedAt: new Date(),
      score: hasManualGrading ? null : totalScore,
      maxScore,
      feedback: hasManualGrading
        ? 'Your submission has been received and awaits educator grading.'
        : `Auto-graded score: ${totalScore}/${maxScore}.`,
    });

    await store.createNotification({
      recipientId: student.id,
      type: 'RESULT',
      title:
        nextStatus === 'GRADED'
          ? `Assessment graded: ${assessment.title}`
          : `Submission received: ${assessment.title}`,
      message:
        nextStatus === 'GRADED'
          ? `You scored ${totalScore}/${maxScore} on attempt #${attempt.attemptNumber}.`
          : `Attempt #${attempt.attemptNumber} has been submitted for review.`,
      relatedAssessmentId: assessment.id,
    });

    return {
      attempt: updated,
      answers: savedAnswers,
    };
  }

  async listMyAttempts(studentId: number) {
    const store = getStore();
    const [attempts, assessments] = await Promise.all([
      store.listAttemptsByStudent(studentId),
      store.listAssessments(),
    ]);
    const assessmentById = new Map(assessments.map((a) => [a.id, a]));

    return attempts.map((att) => ({
      ...att,
      assessmentTitle: assessmentById.get(att.assessmentId)?.title ?? 'Assessment',
      assessmentType: assessmentById.get(att.assessmentId)?.type ?? 'MCQ',
      startedAt: att.startedAt.toISOString(),
      submittedAt: att.submittedAt ? att.submittedAt.toISOString() : null,
      createdAt: att.createdAt.toISOString(),
      updatedAt: att.updatedAt.toISOString(),
    }));
  }

  async listAssessmentAttempts(assessmentId: number, actor: AuthenticatedUser) {
    const store = getStore();
    const assessment = await store.findAssessmentById(assessmentId);
    if (!assessment) {
      throw new AppError(404, 'Assessment not found.');
    }
    if (actor.role !== 'ADMIN' && assessment.ownerId !== actor.id) {
      throw new AppError(403, 'You can only view attempts for assessments that you own.');
    }

    const [attempts, profiles] = await Promise.all([
      store.listAttemptsByAssessment(assessmentId),
      store.listProfiles(),
    ]);
    const profileByUserId = new Map(profiles.map((p) => [p.userId, p]));

    return attempts.map((att) => ({
      ...att,
      studentName: profileByUserId.get(att.studentId)?.displayName ?? 'Learner',
      startedAt: att.startedAt.toISOString(),
      submittedAt: att.submittedAt ? att.submittedAt.toISOString() : null,
      createdAt: att.createdAt.toISOString(),
      updatedAt: att.updatedAt.toISOString(),
    }));
  }
}

export const attemptService = new AttemptService();
