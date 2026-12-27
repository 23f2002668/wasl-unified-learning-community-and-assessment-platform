import { Router } from 'express';
import { asyncHandler } from '../middlewares/error.middleware.ts';
import { authenticate } from '../middlewares/auth.middleware.ts';
import { getStore } from '../db/store.ts';

export const careerRouter = Router();

// ── Shared match helper (used by both /jobs and /map) ───────────────
function computeJobMatch(
    userSkills: Set<string>,
    job: { title: string; department: string }
): number {
    if (userSkills.size === 0) return 0;
    const tokens = `${job.title} ${job.department}`
        .toLowerCase()
        .split(/[\s,()./\-]+/)
        .filter((t) => t.length >= 3);
    if (tokens.length === 0) return 0;
    const hits = tokens.filter((t) =>
        Array.from(userSkills).some((s) => s.includes(t) || t.includes(s))
    ).length;
    return Math.round((hits / tokens.length) * 100);
}

// Reference benchmark values — "what good looks like" for a software role.
// This is a specification table (not user data), used as the target side
// of the radar chart. Missing skills fall back to DEFAULT_BENCHMARK.
const SKILL_BENCHMARKS: Record<string, number> = {
    'react': 90,
    'typescript': 88,
    'javascript': 85,
    'css': 86,
    'html': 90,
    'sql': 82,
    'postgresql': 82,
    'node.js': 85,
    'node': 85,
    'python': 85,
    'testing': 82,
    'accessibility': 85,
    'tailwind css': 85,
    'tailwind': 85,
    'system design': 82,
    'rest': 80,
    'graphql': 80,
};
const DEFAULT_BENCHMARK = 80;

// Filler words filtered out of job titles before treating them as skill tokens.
const STOP_WORDS = new Set([
    'and', 'the', 'for', 'with', 'from', 'that', 'this', 'are', 'has', 'have',
    'senior', 'junior', 'lead', 'staff', 'principal', 'mid',
    'engineer', 'developer', 'specialist', 'manager', 'director', 'architect',
    'remote', 'hybrid', 'onsite', 'full-time', 'part-time', 'contract', 'intern',
    'team', 'platform', 'product', 'services', 'solutions', 'systems',
    'infrastructure', 'engineering', 'department', 'division',
    'web', 'mobile', 'app', 'application', 'software', 'system',
    'frontend', 'backend', 'fullstack', 'full-stack',
]);

// ── GET /api/career/jobs — open roles with computed match ───────────
careerRouter.get('/jobs', authenticate, asyncHandler(async (req, res) => {
    const store = getStore();
    const userId = (req as { user?: { id?: number } }).user?.id;

    const [jobs, profile] = await Promise.all([
        store.listJobs(),
        userId ? store.findProfileByUserId(userId) : Promise.resolve(null),
    ]);

    const userSkills = new Set(
        (profile?.skills ?? []).map((s) => s.toLowerCase().trim()).filter(Boolean)
    );

    const items = jobs
        .filter((j) => j.status === 'OPEN')
        .map((j) => ({
            id: j.id,
            title: j.title,
            department: j.department,
            location: j.location,
            employmentType: j.employmentType,
            status: j.status,
            description: j.description,
            createdAt: j.createdAt,
            initials: j.title
                .split(/\s+/)
                .slice(0, 2)
                .map((w) => w[0])
                .join('')
                .toUpperCase(),
            match: computeJobMatch(userSkills, j),
        }));

    res.json({ items });
}));

// ── GET /api/career/map — aggregated career dashboard for the caller ─
careerRouter.get('/map', authenticate, asyncHandler(async (req, res) => {
    const store = getStore();
    const userId = (req as { user?: { id?: number } }).user?.id;
    if (!userId) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
    }

    const [
        profile, enrollments, courses, attempts, assessments,
        categories, submissions, projects, jobs,
    ] = await Promise.all([
        store.findProfileByUserId(userId),
        store.listEnrollmentsByUser(userId),
        store.listCourses(),
        store.listAttemptsByStudent(userId),
        store.listAssessments(),
        store.listCategories(),
        store.listSubmissionsByUser(userId),
        store.listProjects(),
        store.listJobs(),
    ]);

    const userSkills = new Set(
        (profile?.skills ?? []).map((s) => s.toLowerCase().trim()).filter(Boolean)
    );
    const hasSkillsBaseline = userSkills.size > 0;

    // ── Course progress ──────────────────────────────────────────────
    const courseProgress = await Promise.all(courses.map(async (c) => {
        const lessons = await store.listLessonsByCourse(c.id);
        const enrollment = enrollments.find((e) => e.courseId === c.id);
        const completed = enrollment ? enrollment.completedLessonIds.length : 0;
        return {
            course: c, lessons, enrollment: enrollment ?? null, completed,
            total: lessons.length,
            progress: lessons.length > 0 ? Math.round((completed / lessons.length) * 100) : 0,
        };
    }));
    const enrolled = courseProgress.filter((cp) => cp.enrollment !== null);

    // ── Assessment scores ────────────────────────────────────────────
    const gradedAttempts = attempts.filter(
        (a) => a.score !== null && a.maxScore !== null && a.maxScore > 0
    );
    const avgAssessmentScore = gradedAttempts.length > 0
        ? Math.round(gradedAttempts.reduce(
            (s, a) => s + ((a.score ?? 0) / (a.maxScore ?? 1)) * 100, 0
        ) / gradedAttempts.length)
        : null;

    // ── Project completion ───────────────────────────────────────────
    const completedSubmissions = submissions.filter(
        (s) => s.status === 'SUBMITTED' || s.status === 'REVIEWED'
    );
    const projectCompletionRatio = projects.length > 0
        ? Math.round((completedSubmissions.length / projects.length) * 100)
        : 0;

    // ── Role readiness ───────────────────────────────────────────────
    // ── Role readiness ───────────────────────────────────────────────
// Weighted average of course progress, assessment scores, and project completion.
// The project ratio only contributes when at least one of the other two is present —
// a project submission alone does not indicate "readiness" for a role.
    const hasLearningData = enrolled.length > 0 || avgAssessmentScore !== null;
    const components: Array<{ value: number; weight: number }> = [];

    if (enrolled.length > 0) {
        components.push({
            value: Math.round(enrolled.reduce((s, cp) => s + cp.progress, 0) / enrolled.length),
            weight: 0.4,
        });
    }
    if (avgAssessmentScore !== null) {
        components.push({ value: avgAssessmentScore, weight: 0.4 });
    }
    if (hasLearningData && projects.length > 0) {
        components.push({ value: projectCompletionRatio, weight: 0.2 });
    }

    const roleReadiness: number | null = components.length > 0
        ? Math.round(
            components.reduce((s, c) => s + c.value * c.weight, 0) /
            components.reduce((s, c) => s + c.weight, 0)
        )
        : null;

    // ── Jobs & matches ───────────────────────────────────────────────
    const openJobs = jobs.filter((j) => j.status === 'OPEN');
    const jobsWithMatch = openJobs.map((j) => ({
        ...j,
        match: computeJobMatch(userSkills, j),
    }));
    const matchedRoles = jobsWithMatch.filter((j) => j.match >= 75).length;
    const topJob = [...jobsWithMatch].sort((a, b) => b.match - a.match)[0];
    const roleTarget = topJob ? topJob.title : 'Software Engineer';

    // ── Skills verified ──────────────────────────────────────────────
    const assessmentIdsAttempted = new Set(attempts.map((a) => a.assessmentId));
    const skillsVerified = assessmentIdsAttempted.size;

    // ── Missing skill tokens (job requirements not covered by user) ──
    // ── Missing skill tokens (job requirements not covered by user) ──
    const jobTokenCounts = new Map<string, number>();
    for (const j of openJobs) {
        const tokens = `${j.title} ${j.department}`
            .toLowerCase()
            .split(/[\s,()./\-]+/)
            .filter((t) => t.length >= 3 && !STOP_WORDS.has(t));
        for (const t of tokens) {
            jobTokenCounts.set(t, (jobTokenCounts.get(t) ?? 0) + 1);
        }
    }
    const missingTokens = Array.from(jobTokenCounts.entries())
        .filter(([t]) => !Array.from(userSkills).some((s) => s.includes(t) || t.includes(s)))
        .sort((a, b) => b[1] - a[1]);

    // Only a meaningful "gap" count if the user declared a skills baseline.
    const skillsToClose: number | null = hasSkillsBaseline ? missingTokens.length : null;

    // ── Gain-ranked "Skills to Close" — only meaningful with a baseline ──
    function hypotheticalAvg(token: string): number {
        const augmented = new Set([...userSkills, token]);
        return jobsWithMatch.length > 0
            ? jobsWithMatch.reduce((s, j) => s + computeJobMatch(augmented, j), 0) /
            jobsWithMatch.length
            : 0;
    }

    let skillsToCloseList: Array<{ skill: string; gain: string; link: string }> = [];
    let suggestedSkillsList: Array<{ skill: string; jobs: number }> = [];

    if (hasSkillsBaseline) {
        const currentAvgMatch = jobsWithMatch.length > 0
            ? jobsWithMatch.reduce((s, j) => s + j.match, 0) / jobsWithMatch.length
            : 0;
        const gains = missingTokens
            .map(([token]) => ({
                skill: token,
                gain: Math.round(hypotheticalAvg(token) - currentAvgMatch),
            }))
            .filter((g) => g.gain > 0)
            .sort((a, b) => b.gain - a.gain);
        skillsToCloseList = gains.slice(0, 3).map((g) => ({
            skill: g.skill.charAt(0).toUpperCase() + g.skill.slice(1),
            gain: `+${g.gain}% match`,
            link: '/career',
        }));
    } else if (missingTokens.length > 0) {
        // No skills declared — show them as in-demand, without a misleading gain %
        suggestedSkillsList = missingTokens.slice(0, 5).map(([token, count]) => ({
            skill: token.charAt(0).toUpperCase() + token.slice(1),
            jobs: count,
        }));
    }

    // ── Estimated weeks to ready ─────────────────────────────────────
    let remainingMinutes = 0;
    for (const cp of enrolled) {
        const done = new Set(cp.enrollment!.completedLessonIds);
        for (const lesson of cp.lessons) {
            if (!done.has(lesson.id)) remainingMinutes += lesson.durationMin;
        }
    }
    const MINUTES_PER_WEEK = 180;
    const estimatedWeeks = remainingMinutes > 0
        ? Math.ceil(remainingMinutes / MINUTES_PER_WEEK)
        : null;

    // ── Per-skill proficiency ────────────────────────────────────────
    function skillProficiency(skill: string): number | null {
        const matchingCourses = enrolled.filter((cp) =>
            cp.course.tags.some((t) => t.toLowerCase().includes(skill)) ||
            cp.course.category.toLowerCase().includes(skill)
        );
        const matchingAssessments = gradedAttempts.filter((a) => {
            const assessment = assessments.find((x) => x.id === a.assessmentId);
            if (!assessment) return false;
            const category = categories.find((c) => c.id === assessment.categoryId);
            return (
                assessment.title.toLowerCase().includes(skill) ||
                (category?.name.toLowerCase().includes(skill) ?? false)
            );
        });
        const courseScore = matchingCourses.length > 0
            ? Math.round(matchingCourses.reduce((s, cp) => s + cp.progress, 0) / matchingCourses.length)
            : null;
        const assessmentScore = matchingAssessments.length > 0
            ? Math.round(matchingAssessments.reduce(
                (s, a) => s + ((a.score ?? 0) / (a.maxScore ?? 1)) * 100, 0
            ) / matchingAssessments.length)
            : null;
        if (courseScore !== null && assessmentScore !== null) {
            return Math.round((courseScore + assessmentScore) / 2);
        }
        return courseScore ?? assessmentScore;
    }

    const topSkills = Array.from(userSkills).slice(0, 6);
    const radar = topSkills.length >= 3
        ? {
            axes: topSkills.map((s) => s.charAt(0).toUpperCase() + s.slice(1)),
            current: topSkills.map((s) => skillProficiency(s) ?? 0),
            target: topSkills.map((s) => SKILL_BENCHMARKS[s] ?? DEFAULT_BENCHMARK),
        }
        : null;

    const skillBreakdown = topSkills
        .map((s) => ({
            label: s.charAt(0).toUpperCase() + s.slice(1),
            value: skillProficiency(s) ?? 0,
        }))
        .filter((x) => x.value > 0)
        .sort((a, b) => b.value - a.value);

    // ── Milestones ───────────────────────────────────────────────────
    const milestoneFromEnrolled = enrolled.map((cp) => {
        const status: 'done' | 'active' | 'next' =
            cp.progress >= 100 ? 'done' : cp.progress > 0 ? 'active' : 'next';
        const note =
            cp.progress >= 100
                ? `Completed · ${cp.completed}/${cp.total} lessons`
                : cp.progress > 0
                    ? `In progress · ${cp.progress}% complete`
                    : `${cp.total} lessons available`;
        return { title: cp.course.title, status, note };
    });
    const milestones = milestoneFromEnrolled.length > 0
        ? milestoneFromEnrolled
        : courseProgress.slice(0, 5).map((cp) => ({
            title: cp.course.title,
            status: 'next' as const,
            note: `${cp.total} lessons · not started`,
        }));

    const overallProgress = enrolled.length > 0
        ? Math.round(enrolled.reduce((s, cp) => s + cp.progress, 0) / enrolled.length)
        : 0;

    res.json({
        roleTarget,
        roleReadiness,
        matchedRoles,
        skillsVerified,
        skillsToClose,
        estimatedWeeks,
        radar,
        skillBreakdown,
        milestones,
        skillsToCloseList,
        suggestedSkillsList,
        hasSkillsBaseline,
        overallProgress,
        hasAnyActivity:
            enrolled.length > 0 ||
            attempts.length > 0 ||
            submissions.length > 0 ||
            userSkills.size > 0,
    });
}));