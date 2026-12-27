export interface AssessmentItem {
  id: string;
  title: string;
  course: string;
  type: 'MCQ Quiz' | 'Coding' | 'Mixed' | 'Practical';
  cat: 'available' | 'upcoming' | 'completed' | 'missed';
  questions: number;
  durationMin: number;
  due: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  score?: number;
  attemptsUsed: number;
  maxAttempts: number;
  instructions: string[];
}

export const ASSESSMENTS: AssessmentItem[] = [
  { id: 'a1', title: 'SQL Joins & CTE Mastery Check', course: 'SQL Fundamentals', type: 'MCQ Quiz', cat: 'available', questions: 8, durationMin: 15, due: 'Due in 2 days', difficulty: 'Intermediate', attemptsUsed: 0, maxAttempts: 2, instructions: ['8 multiple-choice questions covering INNER, LEFT joins and CTEs.', 'Timer begins immediately when you click Start.', 'You can flag questions to revisit before submitting.'] },
  { id: 'a2', title: 'React Hooks & Derived State Exam', course: 'Modern TypeScript & React', type: 'Mixed', cat: 'available', questions: 10, durationMin: 20, due: 'Due Fri, 18:00', difficulty: 'Intermediate', attemptsUsed: 1, maxAttempts: 3, instructions: ['Covers useEffect dependencies, memoization, and custom hooks.', 'Keyboard shortcuts 1–4 select options, arrows move between questions.'] },
  { id: 'a3', title: 'Responsive CSS Grid Challenge', course: 'Responsive Web', type: 'Practical', cat: 'available', questions: 6, durationMin: 12, due: 'Due Sun, 23:59', difficulty: 'Beginner', attemptsUsed: 0, maxAttempts: 2, instructions: ['Evaluate fluid grid patterns and accessibility edge cases.'] },
  { id: 'a4', title: 'Graph Traversal Midterm', course: 'Algorithms & Data Structures', type: 'Coding', cat: 'upcoming', questions: 5, durationMin: 45, due: 'Opens Mon 09:00', difficulty: 'Advanced', attemptsUsed: 0, maxAttempts: 1, instructions: ['BFS, DFS, shortest path, and topological sorting tasks.'] },
  { id: 'a5', title: 'Database Normalization Quiz', course: 'SQL Fundamentals', type: 'MCQ Quiz', cat: 'upcoming', questions: 12, durationMin: 18, due: 'Opens Thu 10:00', difficulty: 'Intermediate', attemptsUsed: 0, maxAttempts: 2, instructions: ['1NF, 2NF, 3NF and foreign-key integrity scenarios.'] },
  { id: 'a6', title: 'Semantic HTML & ARIA Foundations', course: 'Responsive Web', type: 'MCQ Quiz', cat: 'completed', questions: 10, durationMin: 15, due: 'Completed 3d ago', difficulty: 'Beginner', score: 92, attemptsUsed: 1, maxAttempts: 2, instructions: ['Passed with distinction. Full breakdown available.'] },
  { id: 'a7', title: 'Pandas Data Cleaning Lab', course: 'Python for Data Analysis', type: 'Practical', cat: 'completed', questions: 8, durationMin: 25, due: 'Completed 1w ago', difficulty: 'Intermediate', score: 86, attemptsUsed: 1, maxAttempts: 2, instructions: ['Missing data handling and aggregation pipelines.'] },
  { id: 'a8', title: 'Big-O Complexity Warmup', course: 'Algorithms & Data Structures', type: 'MCQ Quiz', cat: 'missed', questions: 10, durationMin: 12, due: 'Closed 5d ago', difficulty: 'Beginner', attemptsUsed: 0, maxAttempts: 1, instructions: ['Window closed. Contact faculty for an approved retake.'] },
];

export interface ExamQuestion {
  id: string;
  prompt: string;
  topic: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const EXAM_QUESTIONS: ExamQuestion[] = [
  {
    id: 'q1',
    prompt: 'Which SQL join returns every row from the left table and matching rows from the right table, filling unmatched right columns with NULL?',
    topic: 'SQL Joins',
    options: ['INNER JOIN', 'LEFT OUTER JOIN', 'CROSS JOIN', 'SELF JOIN'],
    correctIndex: 1,
    explanation: 'LEFT OUTER JOIN preserves all rows from the left-side table and emits NULLs when no matching row exists on the right.',
  },
  {
    id: 'q2',
    prompt: 'What is the main benefit of extracting a Common Table Expression (CTE) with WITH over deeply nested subqueries?',
    topic: 'CTEs',
    options: ['It always runs faster than an index scan', 'It improves readability and lets you reference named steps cleanly', 'It bypasses foreign-key constraints', 'It automatically creates a persistent view'],
    correctIndex: 1,
    explanation: 'CTEs organize multi-stage query logic into readable, named blocks and support recursive queries.',
  },
  {
    id: 'q3',
    prompt: 'In PostgreSQL, which constraint guarantees a student cannot hold two identical attempt numbers for the same assessment?',
    topic: 'Schema Integrity',
    options: ['PRIMARY KEY (attempt_number)', 'UNIQUE (assessment_id, student_id, attempt_number)', 'CHECK (attempt_number > 0)', 'NOT NULL (student_id)'],
    correctIndex: 1,
    explanation: 'A composite UNIQUE constraint enforces uniqueness across the combination of assessment, student, and attempt number.',
  },
  {
    id: 'q4',
    prompt: 'Which React principle prevents duplicate, out-of-sync component state?',
    topic: 'React State',
    options: ['Mirror every prop inside useState', 'Compute filtered values as derived state during render', 'Store DOM refs inside localStorage', 'Mutate arrays directly before calling setState'],
    correctIndex: 1,
    explanation: 'Deriving filtered lists or totals directly from source state during render avoids stale synchronization bugs.',
  },
  {
    id: 'q5',
    prompt: 'What does EXPLAIN ANALYZE do differently from plain EXPLAIN in PostgreSQL?',
    topic: 'Query Tuning',
    options: ['It creates missing B-tree indexes', 'It actually executes the query and reports real timing and row counts', 'It formats SQL keywords in uppercase', 'It rolls back database migrations'],
    correctIndex: 1,
    explanation: 'EXPLAIN ANALYZE runs the statement and compares planner estimates against actual execution rows and latency.',
  },
  {
    id: 'q6',
    prompt: 'Why should question_options.is_correct never be serialized in learner-facing assessment endpoints before submission?',
    topic: 'Security',
    options: ['It increases JSON payload size drastically', 'It leaks the answer key in browser network responses', 'React cannot parse boolean fields', 'SQLite does not support booleans'],
    correctIndex: 1,
    explanation: 'Client-side hiding is not security—sensitive grading fields must be stripped server-side until permitted.',
  },
  {
    id: 'q7',
    prompt: 'Which CSS Grid rule creates responsive cards that automatically fit as many columns as possible with a 260px minimum width?',
    topic: 'CSS Grid',
    options: ['grid-template-columns: repeat(3, 260px)', 'grid-template-columns: repeat(auto-fill, minmax(260px, 1fr))', 'display: inline-grid', 'flex-wrap: nowrap'],
    correctIndex: 1,
    explanation: 'repeat(auto-fill, minmax(260px, 1fr)) adapts column count fluidly across mobile, tablet, and desktop widths.',
  },
  {
    id: 'q8',
    prompt: 'What is the time complexity of looking up a key in a balanced B-tree index of N rows?',
    topic: 'Performance',
    options: ['O(1)', 'O(log N)', 'O(N)', 'O(N log N)'],
    correctIndex: 1,
    explanation: 'Balanced B-tree indexes narrow the search space logarithmically at each level, yielding O(log N) lookup.',
  },
];

export interface QuizFeedItem {
  id: string;
  author: string;
  initials: string;
  role: string;
  time: string;
  category: 'SQL' | 'React' | 'CSS' | 'Algorithms' | 'TypeScript';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  likes: number;
  solves: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

export const INITIAL_QUIZ_FEED: QuizFeedItem[] = [
  { id: 'qf1', author: 'Yusuf Al-Mansoor', initials: 'YM', role: 'Data Mentor', time: '22m ago', category: 'SQL', question: 'You want to count assessments per category INCLUDING categories that currently have 0 assessments. Which clause must you use?', options: ['INNER JOIN categories', 'LEFT JOIN assessments from categories with COUNT(a.id)', 'COUNT(*) with INNER JOIN', 'RIGHT JOIN without GROUP BY'], correctIndex: 1, explanation: 'COUNT(a.id) ignores NULLs from unmatched LEFT JOIN rows, so empty categories accurately show 0.', likes: 42, solves: 184, difficulty: 'Medium' },
  { id: 'qf2', author: 'Maya Al-Khatib', initials: 'MK', role: 'UI Architect', time: '1h ago', category: 'CSS', question: 'Which property ensures smooth snap scrolling for a vertical Shorts feed?', options: ['overflow: hidden', 'scroll-snap-type: y mandatory', 'position: sticky', 'overscroll-behavior: auto'], correctIndex: 1, explanation: 'scroll-snap-type: y mandatory on the scroll container aligns child slides cleanly on vertical scroll.', likes: 38, solves: 152, difficulty: 'Easy' },
  { id: 'qf3', author: 'Liam O’Connor', initials: 'LO', role: 'Frontend Lead', time: '3h ago', category: 'React', question: 'When should you pass a function updater setCount(c => c + 1) instead of setCount(count + 1)?', options: ['Whenever the next state depends on the previous state across batched updates', 'Only inside class components', 'Only for string state', 'Never in React 19'], correctIndex: 0, explanation: 'Functional updaters always receive the latest queued state, preventing stale closure bugs.', likes: 61, solves: 249, difficulty: 'Easy' },
  { id: 'qf4', author: 'Akmal Karimov', initials: 'AK', role: 'CS Faculty', time: '6h ago', category: 'Algorithms', question: 'Which traversal finds the shortest path in an unweighted graph?', options: ['Depth-First Search (DFS)', 'Breadth-First Search (BFS)', 'In-order traversal', 'Selection sort'], correctIndex: 1, explanation: 'BFS explores vertices level by level, guaranteeing the minimum edge distance on first discovery.', likes: 54, solves: 201, difficulty: 'Medium' },
];

export interface ProjectItem {
  id: string;
  title: string;
  category: 'Frontend' | 'Data' | 'Design' | 'Backend';
  status: 'In Progress' | 'Not Started' | 'Submitted' | 'Reviewed';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  due: string;
  checklist: { label: string; done: boolean }[];
  brief: string;
  deliverables: string[];
  gradient: string;
}

export const INITIAL_PROJECTS: ProjectItem[] = [
  { id: 'p1', title: 'WASL Learner Dashboard Redesign', category: 'Frontend', status: 'In Progress', difficulty: 'Intermediate', due: 'Due in 4 days', checklist: [{ label: 'Wireframes & token mapping', done: true }, { label: 'Responsive sidebar + topbar shell', done: true }, { label: 'Dark mode contrast check', done: true }, { label: 'Accessible keyboard focus states', done: false }, { label: 'Final case study README', done: false }], brief: 'Build a warm editorial dashboard supporting light and dark palettes with zero horizontal overflow on mobile.', deliverables: ['Live preview URL', 'Git repository link', '2-minute walkthrough note'], gradient: 'linear-gradient(135deg,#1D3E8F,#6C8BF5)' },
  { id: 'p2', title: 'Cohort Assessment Analytics Notebook', category: 'Data', status: 'In Progress', difficulty: 'Intermediate', due: 'Due in 6 days', checklist: [{ label: 'Load & clean raw attempts CSV', done: true }, { label: 'Compute weekly pass rate', done: true }, { label: 'Plot score distribution histogram', done: false }, { label: 'Summarize top 3 insights', done: false }], brief: 'Analyze student attempt timing and pass rates across five modules to identify friction points.', deliverables: ['Jupyter notebook', 'Executive PDF summary'], gradient: 'linear-gradient(135deg,#1D7A4C,#52B788)' },
  { id: 'p3', title: 'Express RBAC Assessment API', category: 'Backend', status: 'Submitted', difficulty: 'Advanced', due: 'Submitted 2d ago', checklist: [{ label: '10-table TypeORM entities', done: true }, { label: 'JWT login & role middleware', done: true }, { label: 'Input validation layer', done: true }, { label: 'Strip answer keys from learner API', done: true }], brief: 'Design the core REST API with strict ownership checks between educators and learners.', deliverables: ['OpenAPI spec', 'Postman collection', 'Migration scripts'], gradient: 'linear-gradient(135deg,#0F4C5C,#2E8B9E)' },
  { id: 'p4', title: 'Design Token Audit & Component Spec', category: 'Design', status: 'Reviewed', difficulty: 'Beginner', due: 'Reviewed · 4.8/5', checklist: [{ label: 'Palette contrast audit', done: true }, { label: 'Typography scale documentation', done: true }, { label: 'Interactive button state sheet', done: true }], brief: 'Audit an existing interface for visual consistency and craft a concise design token spec.', deliverables: ['Figma frame link', 'Token JSON file'], gradient: 'linear-gradient(135deg,#C6782B,#E9B478)' },
  { id: 'p5', title: 'Interactive Quiz Feed Prototype', category: 'Frontend', status: 'Not Started', difficulty: 'Intermediate', due: 'Due in 12 days', checklist: [{ label: 'MCQ card interaction', done: false }, { label: 'Streak counter logic', done: false }, { label: 'Post question modal', done: false }], brief: 'Create a social MCQ practice feed with instant explanations and leaderboard updates.', deliverables: ['Component code', 'Demo recording'], gradient: 'linear-gradient(135deg,#3A0CA3,#7209B7)' },
  { id: 'p6', title: 'Relational ER Schema Blueprint', category: 'Backend', status: 'Reviewed', difficulty: 'Intermediate', due: 'Reviewed · 4.6/5', checklist: [{ label: 'Define primary & foreign keys', done: true }, { label: 'Add composite unique constraints', done: true }, { label: 'Document cardinality notes', done: true }], brief: 'Model a normalized schema supporting roles, profiles, assessments, attempts, and notifications.', deliverables: ['ER diagram PDF', 'Integrity rules doc'], gradient: 'linear-gradient(135deg,#222831,#4F5D75)' },
  { id: 'p7', title: 'Accessibility Mobile Audit', category: 'Design', status: 'Not Started', difficulty: 'Beginner', due: 'Due in 16 days', checklist: [{ label: 'Screen reader flow pass', done: false }, { label: 'Tap target sizing audit', done: false }], brief: 'Review mobile layouts for WCAG AA contrast, focus order, and readable font sizing.', deliverables: ['Audit spreadsheet', 'Before/after mockups'], gradient: 'linear-gradient(135deg,#6D597A,#B56576)' },
  { id: 'p8', title: 'SQL Retention Funnel Dashboard', category: 'Data', status: 'Submitted', difficulty: 'Advanced', due: 'Submitted 5d ago', checklist: [{ label: 'Write CTE cohort query', done: true }, { label: 'Validate row counts', done: true }, { label: 'Publish chart report', done: true }], brief: 'Build a multi-stage cohort retention funnel using PostgreSQL window functions.', deliverables: ['SQL script', 'Chart screenshot deck'], gradient: 'linear-gradient(135deg,#1A535C,#4ECDC4)' },
];

export interface PeerReviewItem {
  id: string;
  projectTitle: string;
  author: string;
  initials: string;
  category: string;
  points: number;
  tab: 'available' | 'mine' | 'done';
  submitted: string;
  score?: number;
  summary: string;
  criteria: string[];
}

export const INITIAL_PEER_REVIEWS: PeerReviewItem[] = [
  { id: 'pr1', projectTitle: 'Accessible Sidebar Navigation Kit', author: 'Layla Hassan', initials: 'LH', category: 'Frontend', points: 45, tab: 'available', submitted: '3h ago', summary: 'Responsive React drawer shell with keyboard shortcuts and smooth focus return.', criteria: ['Code clarity', 'Accessibility', 'Visual polish', 'Edge cases'] },
  { id: 'pr2', projectTitle: 'PostgreSQL Grading Schema v2', author: 'Karim Nadir', initials: 'KN', category: 'Backend', points: 55, tab: 'available', submitted: '6h ago', summary: 'Migration script separating assessment ownership from student attempt history.', criteria: ['Normalization', 'Constraints', 'Documentation', 'Query safety'] },
  { id: 'pr3', projectTitle: 'Cohort Funnel EDA Report', author: 'Sara Qureshi', initials: 'SQ', category: 'Data', points: 40, tab: 'available', submitted: 'Yesterday', summary: 'Visual breakdown of module completion drop-offs with actionable recommendations.', criteria: ['Accuracy', 'Chart clarity', 'Insights', 'Reproducibility'] },
  { id: 'pr4', projectTitle: 'WASL Learner Dashboard Redesign', author: 'Amina Yusuf', initials: 'AY', category: 'Frontend', points: 50, tab: 'mine', submitted: '2d ago', score: 4.7, summary: 'Warm paper light theme with royal cobalt accents and full dark mode support.', criteria: ['Code clarity', 'Accessibility', 'Visual polish', 'Edge cases'] },
  { id: 'pr5', projectTitle: 'Express JWT Middleware Pack', author: 'Omar Zein', initials: 'OZ', category: 'Backend', points: 50, tab: 'done', submitted: '5d ago', score: 4.4, summary: 'Role guard helpers and clean error responses for protected endpoints.', criteria: ['Security', 'Code clarity', 'Tests', 'Documentation'] },
];

export interface PeerTeacher {
  id: string;
  name: string;
  initials: string;
  headline: string;
  topics: string[];
  rating: number;
  sessions: number;
  ratePerHour: number;
  availability: string;
  bio: string;
  gradient: string;
}

export const PEER_TEACHERS: PeerTeacher[] = [
  { id: 't1', name: 'Layla Hassan', initials: 'LH', headline: 'Senior Frontend Peer Mentor', topics: ['React', 'TypeScript', 'CSS Grid'], rating: 4.9, sessions: 38, ratePerHour: 60, availability: 'Today, 18:00', bio: 'I love pairing on clean component architecture, state simplification, and responsive layouts.', gradient: 'linear-gradient(135deg,#1D3E8F,#6C8BF5)' },
  { id: 't2', name: 'Dr. Tariq Jr.', initials: 'TJ', headline: 'PostgreSQL & Backend Tutor', topics: ['SQL', 'PostgreSQL', 'Express'], rating: 4.8, sessions: 29, ratePerHour: 70, availability: 'Tomorrow, 15:00', bio: 'Let’s untangle complex joins, normalize tricky schemas, and benchmark slow queries together.', gradient: 'linear-gradient(135deg,#1D7A4C,#52B788)' },
  { id: 't3', name: 'Sara Qureshi', initials: 'SQ', headline: 'Data Analysis & Python Coach', topics: ['Python', 'Pandas', 'Charts'], rating: 4.9, sessions: 24, ratePerHour: 55, availability: 'Thu, 17:00', bio: 'Practical notebook walkthroughs from messy CSV ingestion to clear stakeholder storytelling.', gradient: 'linear-gradient(135deg,#C6782B,#E9B478)' },
  { id: 't4', name: 'Karim Nadir', initials: 'KN', headline: 'Algorithms Study Partner', topics: ['Graphs', 'DP', 'Interviews'], rating: 4.7, sessions: 41, ratePerHour: 65, availability: 'Fri, 14:00', bio: 'Structured mock coding sessions focused on communicating complexity trade-offs clearly.', gradient: 'linear-gradient(135deg,#6A1B2E,#B5445E)' },
];

export interface ShortItem {
  id: string;
  title: string;
  creator: string;
  initials: string;
  category: 'All' | 'Frontend' | 'SQL' | 'Career' | 'Algorithms' | 'Design';
  duration: string;
  likes: number;
  comments: number;
  views: string;
  youtubeId?: string;
  gradient: string;
  caption: string;
}

export const INITIAL_SHORTS: ShortItem[] = [
  { id: 's1', title: 'CSS Grid auto-fill vs auto-fit in 45s', creator: 'Maya Al-Khatib', initials: 'MK', category: 'Frontend', duration: '0:45', likes: 1240, comments: 84, views: '18.4k', youtubeId: 'Mf9GCn_LsUI', gradient: 'linear-gradient(160deg,#1D3E8F,#0C1A3D)', caption: 'Stop guessing breakpoints when minmax() handles it for you.' },
  { id: 's2', title: 'Why LEFT JOIN beats subqueries here', creator: 'Tariq Mansoor', initials: 'TM', category: 'SQL', duration: '0:58', likes: 980, comments: 62, views: '14.1k', youtubeId: 'CXh55uorQs0', gradient: 'linear-gradient(160deg,#1B4332,#081C15)', caption: 'Spot orphaned records in a single readable pass.' },
  { id: 's3', title: 'One React hook mistake everyone makes', creator: 'Liam O’Connor', initials: 'LO', category: 'Frontend', duration: '0:52', likes: 1580, comments: 112, views: '24.7k', youtubeId: 'BxIfw8Ratdg', gradient: 'linear-gradient(160deg,#3A0CA3,#10002B)', caption: 'Stop putting derived arrays inside useEffect.' },
  { id: 's4', title: '3 ways to explain your project in HR calls', creator: 'Hana Rahman', initials: 'HR', category: 'Career', duration: '0:49', likes: 860, comments: 43, views: '11.2k', youtubeId: 'yi52NB4TaUk', gradient: 'linear-gradient(160deg,#C6782B,#5C330F)', caption: 'Lead with the problem, your constraint, and measurable impact.' },
  { id: 's5', title: 'BFS vs DFS visual cheat code', creator: 'Akmal Karimov', initials: 'AK', category: 'Algorithms', duration: '0:55', likes: 1410, comments: 95, views: '21.9k', youtubeId: '4gLIz1f-W8Y', gradient: 'linear-gradient(160deg,#6A1B2E,#2B0A12)', caption: 'Queue for shortest hops, stack for deep exploration.' },
  { id: 's6', title: 'Warm paper palettes vs harsh pure white', creator: 'Nadia Benali', initials: 'NB', category: 'Design', duration: '0:41', likes: 620, comments: 29, views: '7.8k', gradient: 'linear-gradient(160deg,#344E41,#14211B)', caption: 'Subtle off-white backgrounds reduce glare and elevate editorial serif headings.' },
];

export interface MyShortItem {
  id: string;
  title: string;
  status: 'published' | 'draft' | 'processing';
  category: string;
  views: string;
  likes: number;
  saves: number;
  duration: string;
  updated: string;
  progress?: number;
  gradient: string;
}

export const INITIAL_MY_SHORTS: MyShortItem[] = [
  { id: 'ms1', title: 'Understanding React Keys in 50 Seconds', status: 'published', category: 'Frontend', views: '4.8k', likes: 312, saves: 94, duration: '0:50', updated: '2d ago', gradient: 'linear-gradient(135deg,#1D3E8F,#6C8BF5)' },
  { id: 'ms2', title: 'Quick Tip: Dark Mode CSS Tokens', status: 'published', category: 'Design', views: '3.1k', likes: 248, saves: 118, duration: '0:44', updated: '6d ago', gradient: 'linear-gradient(135deg,#C6782B,#E9B478)' },
  { id: 'ms3', title: 'PostgreSQL Composite Unique Constraints', status: 'processing', category: 'SQL', views: '—', likes: 0, saves: 0, duration: '0:57', updated: 'Uploading…', progress: 68, gradient: 'linear-gradient(135deg,#1D7A4C,#52B788)' },
  { id: 'ms4', title: 'How I Structure My Portfolio Case Study', status: 'draft', category: 'Career', views: '—', likes: 0, saves: 0, duration: '0:48', updated: 'Edited yesterday', gradient: 'linear-gradient(135deg,#344E41,#588157)' },
];

export interface JobListing {
  id: string;
  title: string;
  company: string;
  initials: string;
  location: string;
  mode: 'Remote' | 'Hybrid' | 'Onsite';
  type: 'Full-time' | 'Internship' | 'Contract';
  level: 'Junior' | 'Mid' | 'Senior';
  category: 'Frontend' | 'Full-Stack' | 'Data' | 'Design';
  salary: string;
  match: number;
  posted: string;
  skills: string[];
  description: string;
  highlights: string[];
  gradient: string;
}

export const JOB_LISTINGS: JobListing[] = [
  { id: 'j1', title: 'Frontend Engineer (React & TypeScript)', company: 'TechCorp Labs', initials: 'TC', location: 'Tashkent · Remote OK', mode: 'Hybrid', type: 'Full-time', level: 'Mid', category: 'Frontend', salary: '$3,200 – $4,500 / mo', match: 94, posted: '2d ago', skills: ['React', 'TypeScript', 'Tailwind', 'A11y'], description: 'Build accessible design-system powered dashboards used by 40k+ learners and educators.', highlights: ['Work closely with product designers', 'Flexible hybrid hours', 'Annual learning stipend'], gradient: 'linear-gradient(135deg,#1D3E8F,#6C8BF5)' },
  { id: 'j2', title: 'Junior UI Systems Developer', company: 'SilkRoad Studio', initials: 'SR', location: 'Samarkand · Remote', mode: 'Remote', type: 'Full-time', level: 'Junior', category: 'Frontend', salary: '$2,100 – $2,900 / mo', match: 91, posted: '3d ago', skills: ['CSS Grid', 'React', 'Design Tokens'], description: 'Craft responsive editorial interfaces and interactive component documentation.', highlights: ['Dedicated senior mentor', 'Async-first culture', 'Portfolio-first hiring'], gradient: 'linear-gradient(135deg,#C6782B,#E9B478)' },
  { id: 'j3', title: 'Full-Stack Product Engineer', company: 'Noor Fintech', initials: 'NF', location: 'Dubai · Remote', mode: 'Remote', type: 'Full-time', level: 'Mid', category: 'Full-Stack', salary: '$4,200 – $5,800 / mo', match: 86, posted: '5d ago', skills: ['TypeScript', 'Node.js', 'PostgreSQL', 'React'], description: 'Own merchant analytics dashboards from database migrations through crisp frontend charts.', highlights: ['Equity package', 'Direct founder collaboration', 'Modern TypeScript stack'], gradient: 'linear-gradient(135deg,#1D7A4C,#52B788)' },
  { id: 'j4', title: 'Data Analyst Intern', company: 'Meridian Analytics', initials: 'MA', location: 'Tashkent', mode: 'Onsite', type: 'Internship', level: 'Junior', category: 'Data', salary: '$900 – $1,300 / mo', match: 83, posted: '1w ago', skills: ['SQL', 'Python', 'Pandas', 'Dashboards'], description: 'Transform cohort activity tables into weekly insights for education partners.', highlights: ['Conversion path to full-time', 'Real production datasets'], gradient: 'linear-gradient(135deg,#0F4C5C,#2E8B9E)' },
  { id: 'j5', title: 'Product Designer (Design Systems)', company: 'Atlas Cloud', initials: 'AC', location: 'Remote EMEA', mode: 'Remote', type: 'Contract', level: 'Mid', category: 'Design', salary: '$3,500 – $4,400 / mo', match: 79, posted: '1w ago', skills: ['Figma', 'Tokens', 'Prototyping', 'UX'], description: 'Standardize typography, elevation, and accessible form components across 4 SaaS products.', highlights: ['6-month extendable contract', 'Fully remote'], gradient: 'linear-gradient(135deg,#3A0CA3,#7209B7)' },
  { id: 'j6', title: 'Senior Frontend Architect', company: 'Qala Commerce', initials: 'QC', location: 'London · Hybrid', mode: 'Hybrid', type: 'Full-time', level: 'Senior', category: 'Frontend', salary: '$6,000 – $7,800 / mo', match: 75, posted: '2w ago', skills: ['React', 'Architecture', 'Performance', 'Testing'], description: 'Guide frontend standards, Core Web Vitals, and design-system governance across 3 squads.', highlights: ['Technical leadership track', 'Conference budget'], gradient: 'linear-gradient(135deg,#222831,#4F5D75)' },
];

export interface CommunityPost {
  id: string;
  author: string;
  initials: string;
  role: string;
  time: string;
  tab: 'for-you' | 'following' | 'questions' | 'wins';
  tag: string;
  body: string;
  likes: number;
  comments: { author: string; text: string; time: string }[];
  shares: number;
  gradient: string;
}

export const INITIAL_POSTS: CommunityPost[] = [
  { id: 'cp1', author: 'Layla Hassan', initials: 'LH', role: 'Frontend Cohort · Samarkand', time: '18m ago', tab: 'wins', tag: '#DesignSystems', body: 'Just finished migrating our learner portal to semantic light/dark CSS tokens with Instrument Serif headings. Switching themes feels instantaneous and contrast finally passes AA everywhere!', likes: 48, comments: [{ author: 'Maya Al-Khatib', text: 'Warm paper + cobalt is such a calm palette for long study sessions.', time: '9m ago' }], shares: 6, gradient: 'linear-gradient(135deg,#1D3E8F,#6C8BF5)' },
  { id: 'cp2', author: 'Karim Nadir', initials: 'KN', role: 'Backend Track', time: '1h ago', tab: 'questions', tag: '#PostgreSQL', body: 'Quick question on Chapter 6: when you write a query returning learners with zero submitted attempts, do you prefer LEFT JOIN + IS NULL or NOT EXISTS? Curious about readability vs planner speed.', likes: 29, comments: [{ author: 'Tariq Mansoor', text: 'NOT EXISTS communicates intent clearly and stops at the first match—great habit on large tables.', time: '34m ago' }], shares: 4, gradient: 'linear-gradient(135deg,#1D7A4C,#52B788)' },
  { id: 'cp3', author: 'Sara Qureshi', initials: 'SQ', role: 'Data Analysis Mentor', time: '3h ago', tab: 'following', tag: '#StudyTips', body: 'Friendly reminder: 30 minutes of building a tiny real SQL report beats 3 hours of passively re-watching videos. Drop your current weekend mini-project below!', likes: 74, comments: [], shares: 11, gradient: 'linear-gradient(135deg,#C6782B,#E9B478)' },
  { id: 'cp4', author: 'Omar Zein', initials: 'OZ', role: 'Full-Stack Learner', time: '5h ago', tab: 'for-you', tag: '#CareerReady', body: 'Had my first HR technical screen via WASL Talent Pool this morning. Having peer-reviewed projects attached right next to my assessment scores made the conversation so smooth.', likes: 91, comments: [{ author: 'Hana Rahman', text: 'So glad to hear it! Clear deliverables always stand out.', time: '2h ago' }], shares: 14, gradient: 'linear-gradient(135deg,#3A0CA3,#7209B7)' },
];

export interface ChatThread {
  id: string;
  name: string;
  initials: string;
  role: string;
  online: boolean;
  unread: number;
  gradient: string;
  messages: { from: 'them' | 'me'; text: string; time: string }[];
}

export const INITIAL_THREADS: ChatThread[] = [
  { id: 'ch1', name: 'Layla Hassan', initials: 'LH', role: 'Peer Mentor', online: true, unread: 2, gradient: 'linear-gradient(135deg,#1D3E8F,#6C8BF5)', messages: [{ from: 'them', text: 'Hey Amina! Ready to review the responsive grid PR later today?', time: '14:12' }, { from: 'me', text: 'Yes! I just wrapped the dark mode tokens too.', time: '14:15' }, { from: 'them', text: 'Awesome, send the link whenever you want to pair.', time: '14:16' }] },
  { id: 'ch2', name: 'Tariq Mansoor', initials: 'TM', role: 'SQL Faculty', online: true, unread: 0, gradient: 'linear-gradient(135deg,#1D7A4C,#52B788)', messages: [{ from: 'them', text: 'Great improvement on your CTE refactoring lab!', time: 'Yesterday' }, { from: 'me', text: 'Thank you! The execution order slides really helped.', time: 'Yesterday' }] },
  { id: 'ch3', name: 'Hana Rahman', initials: 'HR', role: 'HR · TechCorp', online: false, unread: 1, gradient: 'linear-gradient(135deg,#C6782B,#E9B478)', messages: [{ from: 'them', text: 'We loved your dashboard redesign project—would you be open to a quick intro chat this week?', time: 'Tue' }] },
];
