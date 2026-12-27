import { hashPassword } from './password.ts';
import type { WaslStore } from './store.ts';
import type { RoleName } from './types.ts';

const DEFAULT_DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD?.trim() || 'Password1!';

export async function seedDatabase(store: WaslStore): Promise<void> {
  // 1. Seed roles idempotently
  const roleDefinitions: Array<{ name: RoleName; description: string }> = [
    { name: 'ADMIN', description: 'Platform superuser managing accounts, moderation, categories, and audit logs.' },
    { name: 'EDUCATOR', description: 'Educator / content creator authoring and managing assessments.' },
    { name: 'HR', description: 'Talent partner managing job postings, candidates, and hiring pipelines.' },
    { name: 'STUDENT', description: 'Learner discovering assessments, submitting attempts, and tracking progress.' },
  ];

  const aminaCand = (await store.listCandidates()).find((c) => c.email === 'amina@wasl.app');
  const bilalCand = (await store.listCandidates()).find((c) => c.email === 'bilal.k@example.com');
  if (aminaCand) {
    await store.createInterview({
      candidateId: aminaCand.id, role: 'Frontend Engineer',
      type: 'Portfolio Review', interviewer: 'Hana Rahman',
      day: '27', month: 'DEC', time: '10:00', duration: '45 min',
      meetingRoom: 'meet.wasl.app/techcorp-front-01', status: 'today',
    });
  }
  if (bilalCand) {
    await store.createInterview({
      candidateId: bilalCand.id, role: 'Backend Engineer',
      type: 'Technical Screen', interviewer: 'Omar Farouk',
      day: '29', month: 'DEC', time: '14:30', duration: '60 min',
      meetingRoom: 'meet.wasl.app/techcorp-back-02', status: 'scheduled',
    });
  }

  const roleIds = new Map<RoleName, number>();
  for (const def of roleDefinitions) {
    let existing = await store.findRoleByName(def.name);
    if (!existing) {
      existing = await store.createRole(def);
    }
    roleIds.set(def.name, existing.id);
  }

  const existingUsers = await store.listUsers();
  if (existingUsers.length > 0) {
    // Courses still get seeded idempotently
    await seedCourses(store);
    await seedProjects(store);
    await seedModeration(store);
    // Auto-enroll the seeded learner if present
    const learner = existingUsers.find((u) => u.email === 'amina@wasl.app');
    if (learner) {
      for (const slug of ['sql-fundamentals', 'react-ts-foundations']) {
        const c = await store.findCourseBySlug(slug);
        if (c) {
          await store.createEnrollment({ userId: learner.id, courseId: c.id });
        }
      }
      // Mark the first 2 SQL lessons complete so LearningPage shows partial progress
      const sql = await store.findCourseBySlug('sql-fundamentals');
      if (sql) {
        const lessons = await store.listLessonsByCourse(sql.id);
        const enr = await store.findEnrollment(learner.id, sql.id);
        if (enr && lessons.length >= 2) {
          await store.updateEnrollmentProgress(enr.id, {
            completedLessonIds: [lessons[0].id, lessons[1].id],
            lastViewedLessonId: lessons[2]?.id ?? lessons[0].id,
          });
        }
      }
    }
    return;
  }

  const demoPasswordHash = await hashPassword(DEFAULT_DEMO_PASSWORD);

  // 2. Seed initial accounts matching WASL platform roles
  const admin = await store.createUser({
    email: 'admin@wasl.app',
    passwordHash: demoPasswordHash,
    roleId: roleIds.get('ADMIN')!,
  });
  await store.createProfile({
    userId: admin.id,
    displayName: 'Omar Farouk',
    bio: 'Platform operations and governance lead at WASL.',
    organization: 'Super admin',
    location: 'Samarkand',
    skills: ['Governance', 'RBAC', 'Analytics'],
  });

  const educator = await store.createUser({
    email: 'educator@wasl.app',
    passwordHash: demoPasswordHash,
    roleId: roleIds.get('EDUCATOR')!,
  });
  await store.createProfile({
    userId: educator.id,
    displayName: 'Dr. Layla Hassan',
    bio: 'Senior full-stack educator designing practical TypeScript and database assessments.',
    organization: 'WASL Faculty',
    location: 'Samarkand',
    skills: ['TypeScript', 'PostgreSQL', 'System Design'],
  });

  const hr = await store.createUser({
    email: 'hana@techcorp.io',
    passwordHash: demoPasswordHash,
    roleId: roleIds.get('HR')!,
  });
  await store.createProfile({
    userId: hr.id,
    displayName: 'Hana Rahman',
    bio: 'Technical recruiter connecting WASL graduates with engineering teams.',
    organization: 'TechCorp',
    location: 'Remote',
    skills: ['Technical Hiring', 'Talent Pipelines', 'Skill Mapping'],
  });

  const learner = await store.createUser({
    email: 'amina@wasl.app',
    passwordHash: demoPasswordHash,
    roleId: roleIds.get('STUDENT')!,
  });
  await store.createProfile({
    userId: learner.id,
    displayName: 'Amina Yusuf',
    bio: 'Frontend pathway learner focusing on React, accessibility, and backend fundamentals.',
    organization: 'Frontend pathway',
    location: 'Tashkent',
    skills: ['React', 'TypeScript', 'Tailwind CSS', 'SQL'],
  });

  // 3. Seed categories
  const categoryDefs = [
    { name: 'Programming', description: 'Core language fundamentals, data structures, and algorithms.' },
    { name: 'Frontend', description: 'React, TypeScript, CSS architecture, and web accessibility.' },
    { name: 'Databases', description: 'Relational modeling, SQL querying, indexing, and transactions.' },
    { name: 'Backend', description: 'REST APIs, authentication, RBAC, and distributed caching.' },
    { name: 'System Design', description: 'Scalable architecture, reliability, and trade-off analysis.' },
  ];

  const categoryIds = new Map<string, number>();
  for (const cat of categoryDefs) {
    const created = await store.createCategory(cat);
    categoryIds.set(cat.name, created.id);
  }

  // 4. Seed assessments (core domain entity)
  const now = Date.now();
  const day = 86_400_000;

  const reactAssessment = await store.createAssessment({
    title: 'React Hooks & State Architecture',
    description:
      'Evaluate practical knowledge of React 19 hooks, memoization boundaries, context composition, and predictable state updates.',
    type: 'MCQ',
    difficulty: 'INTERMEDIATE',
    categoryId: categoryIds.get('Frontend')!,
    ownerId: educator.id,
    status: 'PUBLISHED',
    capacity: 120,
    attemptLimit: 3,
    timeLimitMinutes: 30,
    startAt: new Date(now - 5 * day),
    endAt: new Date(now + 45 * day),
    mediaUrl: '/assets/aistudio/dashboard_55d0a299.html',
  });

  const q1 = await store.createQuestion({
    assessmentId: reactAssessment.id,
    prompt: 'When does React run a cleanup function returned from useEffect?',
    questionType: 'MCQ',
    points: 20,
    position: 1,
  });
  await store.createOption({ questionId: q1.id, optionText: 'Before the effect re-runs and before the component unmounts', position: 1, isCorrect: true });
  await store.createOption({ questionId: q1.id, optionText: 'Only on the first render after mount', position: 2, isCorrect: false });
  await store.createOption({ questionId: q1.id, optionText: 'Whenever any sibling component updates', position: 3, isCorrect: false });
  await store.createOption({ questionId: q1.id, optionText: 'Only inside StrictMode production builds', position: 4, isCorrect: false });

  const q2 = await store.createQuestion({
    assessmentId: reactAssessment.id,
    prompt: 'Which hook lets you skip expensive recalculations until one of its dependencies changes?',
    questionType: 'MCQ',
    points: 20,
    position: 2,
  });
  await store.createOption({ questionId: q2.id, optionText: 'useRef', position: 1, isCorrect: false });
  await store.createOption({ questionId: q2.id, optionText: 'useMemo', position: 2, isCorrect: true });
  await store.createOption({ questionId: q2.id, optionText: 'useReducer', position: 3, isCorrect: false });
  await store.createOption({ questionId: q2.id, optionText: 'useId', position: 4, isCorrect: false });

  const pgAssessment = await store.createAssessment({
    title: 'PostgreSQL Indexing & Relational Constraints',
    description:
      'Test understanding of primary keys, foreign-key deletion behavior, unique composite constraints, and query planning indexes.',
    type: 'MCQ',
    difficulty: 'ADVANCED',
    categoryId: categoryIds.get('Databases')!,
    ownerId: educator.id,
    status: 'PUBLISHED',
    capacity: 80,
    attemptLimit: 2,
    timeLimitMinutes: 40,
    startAt: new Date(now - 3 * day),
    endAt: new Date(now + 30 * day),
    mediaUrl: null,
  });

  const pgQ1 = await store.createQuestion({
    assessmentId: pgAssessment.id,
    prompt: 'Why should an assessment_attempts table enforce a UNIQUE constraint on (assessment_id, student_id, attempt_number)?',
    questionType: 'MCQ',
    points: 25,
    position: 1,
  });
  await store.createOption({ questionId: pgQ1.id, optionText: 'To prevent duplicate attempt numbering per student under concurrent requests', position: 1, isCorrect: true });
  await store.createOption({ questionId: pgQ1.id, optionText: 'To allow multiple students to share the same attempt ID', position: 2, isCorrect: false });
  await store.createOption({ questionId: pgQ1.id, optionText: 'To disable foreign key validation on inserts', position: 3, isCorrect: false });
  await store.createOption({ questionId: pgQ1.id, optionText: 'To automatically delete expired users', position: 4, isCorrect: false });

  const apiAssessment = await store.createAssessment({
    title: 'Express REST API & JWT Security Lab',
    description:
      'Implement parameterized route validation, secure password hashing, JWT verification middleware, and API-level RBAC guards.',
    type: 'CODING',
    difficulty: 'INTERMEDIATE',
    categoryId: categoryIds.get('Backend')!,
    ownerId: educator.id,
    status: 'PUBLISHED',
    capacity: 60,
    attemptLimit: 3,
    timeLimitMinutes: 60,
    startAt: new Date(now - 1 * day),
    endAt: new Date(now + 60 * day),
    mediaUrl: null,
  });

  await store.createQuestion({
    assessmentId: apiAssessment.id,
    prompt: 'Write an Express middleware function requireRole(allowedRoles) that denies access with HTTP 403 when req.user.role is missing or unauthorized.',
    questionType: 'CODING',
    points: 50,
    position: 1,
    codeLanguage: 'typescript',
    starterCode: 'export function requireRole(allowedRoles: string[]) {\n  return (req, res, next) => {\n    // TODO\n  };\n}\n',
  });

  await store.createAssessment({
    title: 'System Design: Caching & Rate Limiting',
    description:
      'Draft assessment covering Redis cache-aside invalidation strategies, TTL tuning, and bounded rate limiting for high-read endpoints.',
    type: 'MCQ',
    difficulty: 'ADVANCED',
    categoryId: categoryIds.get('System Design')!,
    ownerId: educator.id,
    status: 'DRAFT',
    capacity: 50,
    attemptLimit: 2,
    timeLimitMinutes: 45,
    startAt: new Date(now + 10 * day),
    endAt: new Date(now + 70 * day),
    mediaUrl: null,
  });

  // 5. Seed a completed learner attempt + notification
  const attempt = await store.createAttempt({
    assessmentId: reactAssessment.id,
    studentId: learner.id,
    attemptNumber: 1,
    status: 'GRADED',
    startedAt: new Date(now - 2 * day),
    maxScore: 40,
  });
  await store.updateAttempt(attempt.id, {
    submittedAt: new Date(now - 2 * day + 18 * 60_000),
    score: 40,
    feedback: 'Strong understanding of hook lifecycles and memoization.',
  });

  await store.createNotification({
    recipientId: learner.id,
    type: 'RESULT',
    title: 'Assessment graded: React Hooks & State Architecture',
    message: 'You scored 40/40 (100%) on attempt #1.',
    relatedAssessmentId: reactAssessment.id,
  });

  await store.createNotification({
    recipientId: learner.id,
    type: 'DEADLINE',
    title: 'Upcoming assessment window',
    message: 'PostgreSQL Indexing & Relational Constraints closes in 30 days.',
    relatedAssessmentId: pgAssessment.id,
  });

  // 6. Seed HR jobs & candidates
  const job1 = await store.createJob({
    title: 'Frontend Engineer (React + TypeScript)',
    department: 'Product Engineering',
    location: 'Remote / Hybrid',
    employmentType: 'Full-time',
    status: 'OPEN',
    ownerId: hr.id,
    description: 'Build accessible, responsive learning dashboards and interactive assessment flows.',
    salary: '$4,000 – $5,500',
  });
  const job2 = await store.createJob({
    title: 'Backend Engineer (Node.js + PostgreSQL)',
    department: 'Platform Infrastructure',
    location: 'Samarkand / Remote',
    employmentType: 'Full-time',
    status: 'OPEN',
    ownerId: hr.id,
    description: 'Design resilient REST APIs, relational schemas, and secure authentication services.',
    salary: '$3,500 – $4,800',
  });

  await store.createCandidate({
    jobId: job1.id, name: 'Amina Yusuf', email: 'amina@wasl.app',
    roleTitle: 'Frontend Engineer', stage: 'INTERVIEW', matchScore: 94, testScore: 100,
    skills: ['React', 'TypeScript', 'Tailwind'], location: 'Tashkent',
    availability: 'Open to offers',
    gradient: 'linear-gradient(135deg,#1D3E8F,#6C8BF5)',
    notes: 'Scored 100% on React Hooks & State Architecture.',
  });
  await store.createCandidate({
    jobId: job2.id, name: 'Bilal Karimov', email: 'bilal.k@example.com',
    roleTitle: 'Backend Engineer', stage: 'ASSESSMENT', matchScore: 86, testScore: 88,
    skills: ['PostgreSQL', 'Node.js', 'TypeORM'], location: 'Samarkand',
    availability: '2 weeks notice',
    gradient: 'linear-gradient(135deg,#C6782B,#E9B478)',
    notes: 'Strong SQL indexing background.',
  });

  // 7. Seed initial audit log
  await store.createAuditLog({
    actorId: admin.id,
    actorEmail: admin.email,
    action: 'SYSTEM_SEEDED',
    entityType: 'system',
    entityId: null,
    metadata: { engine: store.engine, seededRoles: roleDefinitions.length },
  });

  await seedCourses(store);
  await seedProjects(store);
  await seedModeration(store);

  // Auto-enroll Amina
  for (const slug of ['sql-fundamentals', 'react-ts-foundations']) {
    const c = await store.findCourseBySlug(slug);
    if (c) await store.createEnrollment({ userId: learner.id, courseId: c.id });
  }
  const sql = await store.findCourseBySlug('sql-fundamentals');
  if (sql) {
    const lessons = await store.listLessonsByCourse(sql.id);
    const enr = await store.findEnrollment(learner.id, sql.id);
    if (enr && lessons.length >= 2) {
      await store.updateEnrollmentProgress(enr.id, {
        completedLessonIds: [lessons[0].id, lessons[1].id],
        lastViewedLessonId: lessons[2]?.id ?? lessons[0].id,
      });
    }
  }
}

async function seedCourses(store: WaslStore): Promise<void> {
  const defs = [
    {
      slug: 'sql-fundamentals',
      title: 'SQL Fundamentals',
      description: 'Relational thinking, joins, aggregates, and CTE workflows with hands-on PostgreSQL labs.',
      category: 'Data',
      level: 'Beginner' as const,
      gradient: 'linear-gradient(135deg,#1D3E8F,#5B7CFA)',
      instructor: 'Dr. Layla Hassan',
      tags: ['SQL', 'PostgreSQL', 'Joins'],
      eta: '~4 hrs',
      position: 1,
      lessons: [
        { position: 1, title: 'Relational Model & SELECT Basics', description: 'Tables, rows, primary keys, and your first queries.', type: 'video' as const, durationMin: 18, meta: 'Chapter 1' },
        { position: 2, title: 'Filtering with WHERE & NULL semantics', description: 'Three-valued logic and why NULL surprises beginners.', type: 'pdf' as const, durationMin: 22, meta: 'Chapter 2' },
        { position: 3, title: 'INNER vs LEFT JOIN intuition', description: 'When each join preserves what.', type: 'video' as const, durationMin: 20, meta: 'Chapter 3' },
        { position: 4, title: 'GROUP BY, HAVING, and aggregates', description: 'Counting, summing, and per-group filtering.', type: 'practice' as const, durationMin: 35, meta: 'Chapter 4' },
        { position: 5, title: 'CTEs and window functions', description: 'Readable multi-step queries and OVER clauses.', type: 'video' as const, durationMin: 25, meta: 'Chapter 5' },
      ],
    },
    {
      slug: 'react-ts-foundations',
      title: 'React & TypeScript Foundations',
      description: 'Component modelling, hooks, typed props, and modern state patterns with React 19.',
      category: 'Frontend',
      level: 'Intermediate' as const,
      gradient: 'linear-gradient(135deg,#3A0CA3,#7209B7)',
      instructor: 'Karim Nadir',
      tags: ['React', 'TypeScript', 'Hooks'],
      eta: '~6 hrs',
      position: 2,
      lessons: [
        { position: 1, title: 'Typed props & children patterns', description: 'Modelling components with generics.', type: 'video' as const, durationMin: 20, meta: 'Chapter 1' },
        { position: 2, title: 'Effects, cleanup, and StrictMode', description: 'What runs twice and why.', type: 'pdf' as const, durationMin: 18, meta: 'Chapter 2' },
        { position: 3, title: 'useMemo, useCallback, and memo', description: 'When memoization actually helps.', type: 'video' as const, durationMin: 22, meta: 'Chapter 3' },
        { position: 4, title: 'Context vs Zustand for app state', description: 'Boundaries and trade-offs.', type: 'slides' as const, durationMin: 15, meta: 'Chapter 4' },
        { position: 5, title: 'Suspense & data fetching patterns', description: 'Loading states and error boundaries.', type: 'video' as const, durationMin: 24, meta: 'Chapter 5' },
        { position: 6, title: 'Lab: reusable DataTable', description: 'Build a typed, sortable, paginated table.', type: 'practice' as const, durationMin: 45, meta: 'Chapter 6' },
      ],
    },
    {
      slug: 'postgres-indexing',
      title: 'PostgreSQL Indexing',
      description: 'B-tree vs hash, partial and covering indexes, and query plan reading.',
      category: 'Data',
      level: 'Advanced' as const,
      gradient: 'linear-gradient(135deg,#1D7A4C,#52B788)',
      instructor: 'Tariq Mansoor',
      tags: ['PostgreSQL', 'Indexing', 'Performance'],
      eta: '~3 hrs',
      position: 3,
      lessons: [
        { position: 1, title: 'When indexes help (and hurt)', description: 'Selectivity and cardinality.', type: 'video' as const, durationMin: 16, meta: 'Chapter 1' },
        { position: 2, title: 'Reading EXPLAIN ANALYZE', description: 'What to look for in a bad plan.', type: 'pdf' as const, durationMin: 20, meta: 'Chapter 2' },
        { position: 3, title: 'Composite & covering indexes', description: 'Column order matters.', type: 'video' as const, durationMin: 18, meta: 'Chapter 3' },
        { position: 4, title: 'Partial indexes for hot rows', description: 'Reducing index size by 90%.', type: 'practice' as const, durationMin: 30, meta: 'Chapter 4' },
      ],
    },
    {
      slug: 'accessible-web-design',
      title: 'Accessible Web Design',
      description: 'Semantic HTML, ARIA when necessary, keyboard traps, and screen reader testing.',
      category: 'Design',
      level: 'Beginner' as const,
      gradient: 'linear-gradient(135deg,#C6782B,#E6A962)',
      instructor: 'Maya Al-Khatib',
      tags: ['Accessibility', 'ARIA', 'HTML'],
      eta: '~2 hrs',
      position: 4,
      lessons: [
        { position: 1, title: 'Semantic HTML foundations', description: 'Landmarks, headings, and lists.', type: 'video' as const, durationMin: 15, meta: 'Chapter 1' },
        { position: 2, title: 'ARIA only when HTML fails', description: 'The first rule of ARIA.', type: 'pdf' as const, durationMin: 12, meta: 'Chapter 2' },
        { position: 3, title: 'Focus management & tab order', description: 'Keyboard-only navigation.', type: 'video' as const, durationMin: 18, meta: 'Chapter 3' },
        { position: 4, title: 'Testing with VoiceOver', description: 'A quick screen reader pass.', type: 'practice' as const, durationMin: 25, meta: 'Chapter 4' },
        { position: 5, title: 'Color & contrast ratios', description: 'WCAG AA + colourblind-safe palettes.', type: 'slides' as const, durationMin: 14, meta: 'Chapter 5' },
      ],
    },
  ];

  for (const def of defs) {
    const existing = await store.findCourseBySlug(def.slug);
    if (existing) continue;
    const course = await store.createCourse({
      slug: def.slug,
      title: def.title,
      description: def.description,
      category: def.category,
      level: def.level,
      gradient: def.gradient,
      instructor: def.instructor,
      tags: def.tags,
      eta: def.eta,
      position: def.position,
      status: 'PUBLISHED',
    });
    for (const l of def.lessons) {
      await store.createLesson({
        courseId: course.id,
        position: l.position,
        title: l.title,
        description: l.description,
        type: l.type,
        durationMin: l.durationMin,
        meta: l.meta,
      });
    }
  }
}

async function seedProjects(store: WaslStore): Promise<void> {
  const defs = [
    {
      title: 'Responsive Portfolio Landing Page',
      brief: 'Build a single-page portfolio that adapts cleanly from 320px to 1440px, featuring bio, projects, and contact form.',
      category: 'Frontend',
      difficulty: 'Beginner',
      gradient: 'linear-gradient(135deg,#1D3E8F,#5B7CFA)',
      deliverables: ['Live URL', 'GitHub repository', 'Short README with screenshots'],
      checklist: [
        'Semantic HTML for header, main, footer',
        'CSS Grid layout for the projects section',
        'Mobile-first breakpoints',
        'Accessible contact form with labels',
        'Lighthouse score ≥ 90 across all categories',
      ],
    },
    {
      title: 'Interactive Todo App with Local Persistence',
      brief: 'Build a TypeScript React app where tasks persist across page reloads. Add filtering, editing, and keyboard navigation.',
      category: 'Frontend',
      difficulty: 'Intermediate',
      gradient: 'linear-gradient(135deg,#3A0CA3,#7209B7)',
      deliverables: ['Deployed app', 'Component architecture summary', 'Tests for reducer logic'],
      checklist: [
        'Typed models for Task and Filter',
        'Reducer-based state with useReducer',
        'Persist tasks to localStorage',
        'Keyboard shortcuts: A / E / D',
        'Unit tests for the reducer',
        'Empty state and loading state handled',
      ],
    },
    {
      title: 'Analytics Dashboard with Charts',
      brief: 'Design and ship a dashboard that fetches data from an API, displays KPIs, and includes at least two charts (line and bar).',
      category: 'Data',
      difficulty: 'Intermediate',
      gradient: 'linear-gradient(135deg,#1D7A4C,#52B788)',
      deliverables: ['Working demo', 'Data-fetch layer explanation', 'Sample dataset'],
      checklist: [
        'Fetch layer with loading + error states',
        'KPI cards with tabular numbers',
        'Line chart with time-series data',
        'Bar chart with categorized values',
        'Responsive layout for tablets',
      ],
    },
    {
      title: 'REST API with JWT Auth',
      brief: 'Design and implement a REST API for a todo list with user registration, login, and protected resources.',
      category: 'Backend',
      difficulty: 'Advanced',
      gradient: 'linear-gradient(135deg,#C6782B,#E6A962)',
      deliverables: ['Running API or deployed URL', 'OpenAPI spec', 'Postman collection with auth flow'],
      checklist: [
        'Register + login endpoints with hashed passwords',
        'JWT signing and middleware',
        'CRUD endpoints for todos',
        'Input validation',
        'Basic test coverage for auth flow',
        'Error responses follow a consistent schema',
      ],
    },
  ];

  const existing = await store.listProjects();
  for (const def of defs) {
    if (existing.some((p) => p.title === def.title)) continue;
    const p = await store.createProject({
      title: def.title,
      brief: def.brief,
      category: def.category,
      difficulty: def.difficulty,
      gradient: def.gradient,
      deliverables: def.deliverables,
    });
    for (let i = 0; i < def.checklist.length; i++) {
      await store.createChecklistItem({ projectId: p.id, label: def.checklist[i], position: i + 1 });
    }
  }
}

async function seedModeration(store: WaslStore): Promise<void> {
  const existing = await store.listModerationReports();
  if (existing.length > 0) return;

  const amina = (await store.listUsers()).find((u) => u.email === 'amina@wasl.app');
  const projects = await store.listProjects();
  const firstProject = projects[0];

  await store.createModerationReport({
    reporterId: amina?.id ?? null,
    targetType: 'Short',
    targetTitle: 'React useEffect cleanup in 45s',
    reason: 'Incorrect information',
    excerpt: 'The video claims cleanup only runs on unmount, which is inaccurate.',
    status: 'pending',
  });

  await store.createModerationReport({
    reporterId: null,
    targetType: 'Project',
    targetId: firstProject?.id ?? null,
    targetTitle: firstProject?.title ?? 'Analytics Dashboard with Charts',
    reason: 'Automated content check',
    excerpt: 'Duplicate submission pattern detected by anti-plagiarism check.',
    status: 'flagged',
  });

  await store.createModerationReport({
    reporterId: amina?.id ?? null,
    targetType: 'Short',
    targetTitle: 'CSS Grid Tricks',
    reason: 'Spam or promotional',
    excerpt: 'External paid course link included in the caption.',
    status: 'resolved',
  });
}