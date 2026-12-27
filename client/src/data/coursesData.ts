export interface ResourceItem {
  id: string;
  type: 'video' | 'pdf' | 'podcast' | 'practice' | 'slides';
  title: string;
  duration: string;
  meta: string;
  description: string;
  completed?: boolean;
  bullets?: string[];
}

export interface ChapterData {
  id: string;
  number: number;
  title: string;
  summary: string;
  duration: string;
  resources: ResourceItem[];
}

export interface EnrolledCourse {
  slug: string;
  title: string;
  category: string;
  instructor: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  progress: number;
  lessonsDone: number;
  lessonsTotal: number;
  lastLesson: string;
  eta: string;
  gradient: string;
  tags: string[];
  chapters: ChapterData[];
}

export const ENROLLED_COURSES: EnrolledCourse[] = [
  {
    slug: 'sql-fund',
    title: 'SQL Fundamentals & Query Design',
    category: 'Data',
    instructor: 'Dr. Tariq Mansoor',
    level: 'Intermediate',
    progress: 72,
    lessonsDone: 18,
    lessonsTotal: 25,
    lastLesson: 'Ch 6 · Joins, Subqueries & CTEs',
    eta: '2h 15m left',
    gradient: 'linear-gradient(135deg, #1D3E8F 0%, #4A6ED1 100%)',
    tags: ['SQL', 'PostgreSQL', 'Modelling'],
    chapters: [
      {
        id: 'ch5',
        number: 5,
        title: 'Aggregations & Window Functions',
        summary: 'Master GROUP BY, HAVING, OVER(), PARTITION BY, and ranking functions on analytical datasets.',
        duration: '48 min',
        resources: [
          {
            id: 'sql-5-1',
            type: 'video',
            title: 'Window functions from first principles',
            duration: '14:20',
            meta: 'HD lecture · Captions',
            description: 'Understand how ROWS BETWEEN and PARTITION BY compute rolling metrics without collapsing rows.',
            completed: true,
          },
          {
            id: 'sql-5-2',
            type: 'pdf',
            title: 'PostgreSQL Aggregation Cheat Sheet',
            duration: '8 pages',
            meta: 'PDF reference · 1.4 MB',
            description: 'Quick lookup table covering FILTER clauses, ROLLUP, CUBE, and window frame syntax.',
            completed: true,
          },
          {
            id: 'sql-5-3',
            type: 'practice',
            title: 'Lab: Cohort retention metrics',
            duration: '25 min',
            meta: '5 interactive exercises',
            description: 'Write analytical queries over a simulated learner enrolment table.',
            completed: true,
            bullets: [
              'Compute monthly active learners using COUNT(DISTINCT user_id)',
              'Rank top courses per cohort using DENSE_RANK()',
              'Calculate 7-day rolling completion percentage',
            ],
          },
        ],
      },
      {
        id: 'ch6',
        number: 6,
        title: 'Joins, Subqueries & CTEs',
        summary: 'Combine normalized tables cleanly with INNER, LEFT, and SELF joins, then refactor nested queries using readable Common Table Expressions.',
        duration: '1h 12m',
        resources: [
          {
            id: 'sql-6-1',
            type: 'video',
            title: 'Visualizing INNER, LEFT & FULL OUTER joins',
            duration: '16:40',
            meta: 'HD lecture · 1.25x ready',
            description: 'Walk through real School 21 relational tables (users, assessments, attempts) to avoid accidental row multiplication.',
            completed: true,
          },
          {
            id: 'sql-6-2',
            type: 'slides',
            title: 'Execution order & join selectivity deck',
            duration: '24 slides',
            meta: 'Slide deck · Annotated',
            description: 'How PostgreSQL chooses between nested loops, hash joins, and merge joins under real indexes.',
            completed: true,
          },
          {
            id: 'sql-6-3',
            type: 'pdf',
            title: 'Refactoring Subqueries into CTEs',
            duration: '12 pages',
            meta: 'PDF workbook · 2.1 MB',
            description: 'Side-by-side query rewrites demonstrating readability, modularity, and recursive CTE patterns.',
            completed: false,
          },
          {
            id: 'sql-6-4',
            type: 'podcast',
            title: 'Audio Notes: Debugging slow queries',
            duration: '11:05',
            meta: 'Podcast · Commute edition',
            description: 'Three common reasons a JOIN query degrades in production and how EXPLAIN ANALYZE surfaces them.',
            completed: false,
          },
          {
            id: 'sql-6-5',
            type: 'practice',
            title: 'Hands-on Challenge: Assessment gradebook',
            duration: '30 min',
            meta: '4 SQL tasks · Auto-check',
            description: 'Join five core WASL schema tables to produce educator summary reports with zero duplicate counts.',
            completed: false,
            bullets: [
              'List learners with zero attempts using LEFT JOIN + IS NULL',
              'Compute average score per category with a CTE pipeline',
              'Identify overdue ungraded submissions across cohorts',
              'Verify foreign-key integrity on orphaned option references',
            ],
          },
        ],
      },
      {
        id: 'ch7',
        number: 7,
        title: 'Indexing & Query Performance',
        summary: 'Learn B-tree internals, composite index column ordering, and reading EXPLAIN ANALYZE buffers.',
        duration: '54 min',
        resources: [
          {
            id: 'sql-7-1',
            type: 'video',
            title: 'Composite index ordering rules',
            duration: '18:10',
            meta: 'HD lecture',
            description: 'Why equality columns belong before range columns in multi-column B-tree indexes.',
            completed: false,
          },
          {
            id: 'sql-7-2',
            type: 'practice',
            title: 'Benchmarking 100k row lookups',
            duration: '20 min',
            meta: 'Guided sandbox',
            description: 'Compare sequential scan latency before and after targeted partial indexes.',
            completed: false,
          },
        ],
      },
    ],
  },
  {
    slug: 'responsive-web',
    title: 'Responsive Web & Design Systems',
    category: 'Frontend',
    instructor: 'Maya Al-Khatib',
    level: 'Intermediate',
    progress: 84,
    lessonsDone: 21,
    lessonsTotal: 25,
    lastLesson: 'Ch 4 · Fluid Typography & Grid Tokens',
    eta: '1h 10m left',
    gradient: 'linear-gradient(135deg, #C6782B 0%, #E5A967 100%)',
    tags: ['CSS', 'Tailwind', 'Tokens'],
    chapters: [
      {
        id: 'ch4',
        number: 4,
        title: 'Fluid Typography & Grid Tokens',
        summary: 'Build editorial typographic scales, semantic light/dark CSS tokens, and container-aware grids.',
        duration: '46 min',
        resources: [
          {
            id: 'web-4-1',
            type: 'video',
            title: 'Designing light & dark token pairs',
            duration: '15:30',
            meta: 'HD walkthrough',
            description: 'Keep contrast ratios crisp across surfaces, borders, and muted copy without harsh pure black.',
            completed: true,
          },
          {
            id: 'web-4-2',
            type: 'pdf',
            title: 'Spacing & Rhythm Reference Guide',
            duration: '10 pages',
            meta: 'PDF guide',
            description: 'Practical 4px/8px spatial grids for dashboards, drawers, and mobile cards.',
            completed: true,
          },
          {
            id: 'web-4-3',
            type: 'practice',
            title: 'Refactor a fixed layout to fluid Grid',
            duration: '25 min',
            meta: 'Code lab',
            description: 'Convert a static 3-column layout into an accessible minmax() responsive grid.',
            completed: false,
            bullets: [
              'Replace breakpoint overrides with CSS clamp() headings',
              'Wire semantic color variables to dark theme attribute',
              'Verify 360px mobile overflow is zero',
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'python-data',
    title: 'Python for Data Analysis',
    category: 'Data',
    instructor: 'Dr. Elena Petrova',
    level: 'Beginner',
    progress: 58,
    lessonsDone: 14,
    lessonsTotal: 24,
    lastLesson: 'Ch 3 · Pandas Cleaning Pipelines',
    eta: '3h 40m left',
    gradient: 'linear-gradient(135deg, #1D7A4C 0%, #52B788 100%)',
    tags: ['Python', 'Pandas', 'EDA'],
    chapters: [
      {
        id: 'ch3',
        number: 3,
        title: 'Pandas Cleaning Pipelines',
        summary: 'Handle missing values, coerce timestamps, normalize strings, and chain reproducible transforms.',
        duration: '55 min',
        resources: [
          {
            id: 'py-3-1',
            type: 'video',
            title: 'Method chaining with .pipe() and .assign()',
            duration: '17:05',
            meta: 'HD screencast',
            description: 'Write readable ETL steps that stay easy to test and debug.',
            completed: true,
          },
          {
            id: 'py-3-2',
            type: 'practice',
            title: 'Clean 15k survey rows notebook',
            duration: '30 min',
            meta: 'Notebook exercise',
            description: 'Impute numeric gaps, strip whitespace, and export a tidy parquet dataset.',
            completed: false,
          },
        ],
      },
    ],
  },
  {
    slug: 'js-essentials',
    title: 'Modern TypeScript & React Patterns',
    category: 'Frontend',
    instructor: 'Liam O’Connor',
    level: 'Intermediate',
    progress: 45,
    lessonsDone: 9,
    lessonsTotal: 20,
    lastLesson: 'Ch 2 · Custom Hooks & State Composition',
    eta: '4h 05m left',
    gradient: 'linear-gradient(135deg, #273469 0%, #5E60CE 100%)',
    tags: ['TypeScript', 'React', 'Hooks'],
    chapters: [
      {
        id: 'ch2',
        number: 2,
        title: 'Custom Hooks & State Composition',
        summary: 'Extract reusable logic cleanly while avoiding stale closures and unnecessary re-renders.',
        duration: '42 min',
        resources: [
          {
            id: 'js-2-1',
            type: 'video',
            title: 'Thinking in derived state',
            duration: '12:50',
            meta: 'HD lecture',
            description: 'Compute filtered views during render instead of syncing duplicate useState copies.',
            completed: true,
          },
          {
            id: 'js-2-2',
            type: 'slides',
            title: 'TypeScript Generics for UI Components',
            duration: '19 slides',
            meta: 'Slide deck',
            description: 'Build reusable FilterTabs, Tables, and Modals with strict type inference.',
            completed: false,
          },
        ],
      },
    ],
  },
  {
    slug: 'data-structures',
    title: 'Algorithms & Data Structures',
    category: 'CS Core',
    instructor: 'Prof. Akmal Karimov',
    level: 'Advanced',
    progress: 34,
    lessonsDone: 10,
    lessonsTotal: 29,
    lastLesson: 'Ch 4 · Trees, Heaps & Graph Traversal',
    eta: '6h 30m left',
    gradient: 'linear-gradient(135deg, #7A2E3A 0%, #C05663 100%)',
    tags: ['Graphs', 'Big-O', 'Recursion'],
    chapters: [
      {
        id: 'ch4',
        number: 4,
        title: 'Trees, Heaps & Graph Traversal',
        summary: 'Implement BFS, DFS, priority queues, and shortest-path algorithms with complexity proofs.',
        duration: '1h 04m',
        resources: [
          {
            id: 'ds-4-1',
            type: 'video',
            title: 'BFS vs DFS visual trace',
            duration: '19:40',
            meta: 'HD lecture',
            description: 'Trace queue and stack frontiers across weighted and unweighted adjacency lists.',
            completed: true,
          },
          {
            id: 'ds-4-2',
            type: 'pdf',
            title: 'Graph Complexity Cheat Sheet',
            duration: '6 pages',
            meta: 'PDF reference',
            description: 'Time and space complexity comparison for Dijkstra, Bellman-Ford, and topological sort.',
            completed: false,
          },
        ],
      },
    ],
  },
  {
    slug: 'comm-tech',
    title: 'Technical Writing & System Docs',
    category: 'Career',
    instructor: 'Nadia Benali',
    level: 'Beginner',
    progress: 91,
    lessonsDone: 10,
    lessonsTotal: 11,
    lastLesson: 'Ch 5 · Writing Clear RFCs & ADRs',
    eta: '25m left',
    gradient: 'linear-gradient(135deg, #344E41 0%, #588157 100%)',
    tags: ['Writing', 'RFCs', 'Reviews'],
    chapters: [
      {
        id: 'ch5',
        number: 5,
        title: 'Writing Clear RFCs & ADRs',
        summary: 'Document architecture decisions, trade-offs, and rollout risks for engineering teams.',
        duration: '25 min',
        resources: [
          {
            id: 'ct-5-1',
            type: 'podcast',
            title: 'How great engineers review specs',
            duration: '14:15',
            meta: 'Podcast episode',
            description: 'Actionable advice on keeping design reviews focused on risks rather than bikeshedding.',
            completed: true,
          },
          {
            id: 'ct-5-2',
            type: 'practice',
            title: 'Draft a 1-page ADR',
            duration: '15 min',
            meta: 'Template exercise',
            description: 'Write context, decision, and consequences for an assessment platform change.',
            completed: false,
          },
        ],
      },
    ],
  },
];

export interface CatalogItem {
  id: string;
  title: string;
  category: 'Frontend' | 'Data' | 'Backend' | 'Design' | 'CS Core' | 'Career';
  type: 'Course' | 'Path' | 'Workshop';
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  durationHours: number;
  relevance: number;
  rating: number;
  learners: string;
  instructor: string;
  summary: string;
  skills: string[];
  gradient: string;
}

export const EXPLORE_CATALOG: CatalogItem[] = [
  { id: 'c1', title: 'React 19 Architecture & Patterns', category: 'Frontend', type: 'Course', level: 'Intermediate', durationHours: 14, relevance: 97, rating: 4.9, learners: '4.2k', instructor: 'Liam O’Connor', summary: 'Component composition, server-ready patterns, accessibility, and resilient state architecture.', skills: ['React', 'Hooks', 'Performance'], gradient: 'linear-gradient(135deg,#1D3E8F,#5E81F4)' },
  { id: 'c2', title: 'PostgreSQL Mastery for Developers', category: 'Backend', type: 'Course', level: 'Intermediate', durationHours: 11, relevance: 94, rating: 4.8, learners: '3.1k', instructor: 'Dr. Tariq Mansoor', summary: 'Schema modeling, foreign keys, migrations, indexing, and transactional safety.', skills: ['PostgreSQL', 'SQL', 'Indexing'], gradient: 'linear-gradient(135deg,#1B4332,#40916C)' },
  { id: 'c3', title: 'Design Systems & Token Craft', category: 'Design', type: 'Workshop', level: 'Intermediate', durationHours: 6, relevance: 92, rating: 4.9, learners: '1.9k', instructor: 'Maya Al-Khatib', summary: 'Build warm, accessible component libraries with consistent spacing and theme tokens.', skills: ['Tokens', 'Typography', 'Figma'], gradient: 'linear-gradient(135deg,#C6782B,#E9B478)' },
  { id: 'c4', title: 'Full-Stack TypeScript Path', category: 'Frontend', type: 'Path', level: 'Intermediate', durationHours: 42, relevance: 95, rating: 4.8, learners: '6.8k', instructor: 'WASL Faculty', summary: 'End-to-end typed development from React UI to Express APIs and relational schemas.', skills: ['TypeScript', 'Node.js', 'REST'], gradient: 'linear-gradient(135deg,#2B2D42,#5C677D)' },
  { id: 'c5', title: 'Algorithms & Interview Foundations', category: 'CS Core', type: 'Course', level: 'Advanced', durationHours: 22, relevance: 88, rating: 4.7, learners: '5.4k', instructor: 'Prof. Akmal Karimov', summary: 'Dynamic programming, graphs, trees, and practical complexity intuition.', skills: ['Graphs', 'DP', 'Big-O'], gradient: 'linear-gradient(135deg,#6A1B2E,#B5445E)' },
  { id: 'c6', title: 'REST API Design & RBAC Security', category: 'Backend', type: 'Course', level: 'Intermediate', durationHours: 9, relevance: 91, rating: 4.8, learners: '2.7k', instructor: 'Samir Haddad', summary: 'Validation, JWT auth, role-based access middleware, and clean error contracts.', skills: ['Express', 'JWT', 'Security'], gradient: 'linear-gradient(135deg,#0F4C5C,#2E8B9E)' },
  { id: 'c7', title: 'Data Storytelling & Dashboards', category: 'Data', type: 'Workshop', level: 'Beginner', durationHours: 5, relevance: 85, rating: 4.6, learners: '2.3k', instructor: 'Dr. Elena Petrova', summary: 'Design charts and executive metrics that surface decisions without visual clutter.', skills: ['Charts', 'KPIs', 'Analytics'], gradient: 'linear-gradient(135deg,#2D6A4F,#74C69D)' },
  { id: 'c8', title: 'CSS Grid & Layout Precision', category: 'Frontend', type: 'Course', level: 'Beginner', durationHours: 7, relevance: 89, rating: 4.8, learners: '4.9k', instructor: 'Maya Al-Khatib', summary: 'Modern responsive grids, subgrid, container queries, and editorial alignment.', skills: ['CSS', 'Grid', 'Responsive'], gradient: 'linear-gradient(135deg,#3A0CA3,#7209B7)' },
  { id: 'c9', title: 'Python Analytics Career Path', category: 'Data', type: 'Path', level: 'Beginner', durationHours: 36, relevance: 82, rating: 4.7, learners: '7.1k', instructor: 'WASL Faculty', summary: 'From Python basics through Pandas, SQL, visualization, and real business cases.', skills: ['Python', 'Pandas', 'SQL'], gradient: 'linear-gradient(135deg,#1D7A4C,#52B788)' },
  { id: 'c10', title: 'Testing React Apps with Confidence', category: 'Frontend', type: 'Course', level: 'Intermediate', durationHours: 8, relevance: 90, rating: 4.8, learners: '2.1k', instructor: 'Liam O’Connor', summary: 'Write maintainable integration tests covering user flows and edge states.', skills: ['Testing', 'Vitest', 'A11y'], gradient: 'linear-gradient(135deg,#1D3E8F,#2A52B0)' },
  { id: 'c11', title: 'UX Research & Usability Testing', category: 'Design', type: 'Course', level: 'Beginner', durationHours: 6, relevance: 78, rating: 4.6, learners: '1.8k', instructor: 'Nadia Benali', summary: 'Plan learner interviews, synthesize friction points, and measure task completion.', skills: ['UX', 'Interviews', 'Flows'], gradient: 'linear-gradient(135deg,#B5651D,#DDA15E)' },
  { id: 'c12', title: 'Technical Interview Studio', category: 'Career', type: 'Workshop', level: 'Intermediate', durationHours: 4, relevance: 93, rating: 4.9, learners: '3.6k', instructor: 'Hana Rahman', summary: 'Practice structured problem explanation, portfolio storytelling, and HR screens.', skills: ['Interviews', 'Portfolio', 'Story'], gradient: 'linear-gradient(135deg,#344E41,#588157)' },
  { id: 'c13', title: 'Node.js & Express Production Craft', category: 'Backend', type: 'Course', level: 'Advanced', durationHours: 13, relevance: 86, rating: 4.7, learners: '2.9k', instructor: 'Samir Haddad', summary: 'Structured logging, rate limiting, error boundaries, and graceful shutdowns.', skills: ['Node.js', 'Express', 'Ops'], gradient: 'linear-gradient(135deg,#222831,#4F5D75)' },
  { id: 'c14', title: 'Web Accessibility Deep Dive', category: 'Frontend', type: 'Workshop', level: 'Intermediate', durationHours: 5, relevance: 87, rating: 4.9, learners: '1.4k', instructor: 'Maya Al-Khatib', summary: 'Keyboard navigation, focus traps, ARIA semantics, and screen reader testing.', skills: ['ARIA', 'Keyboard', 'WCAG'], gradient: 'linear-gradient(135deg,#4361EE,#4895EF)' },
  { id: 'c15', title: 'SQL Query Optimization Lab', category: 'Data', type: 'Workshop', level: 'Advanced', durationHours: 6, relevance: 84, rating: 4.8, learners: '1.6k', instructor: 'Dr. Tariq Mansoor', summary: 'Read EXPLAIN ANALYZE plans and fix bottlenecks on large relational schemas.', skills: ['SQL', 'EXPLAIN', 'Indexes'], gradient: 'linear-gradient(135deg,#1A535C,#4ECDC4)' },
  { id: 'c16', title: 'Git Workflows & Peer Code Reviews', category: 'Career', type: 'Course', level: 'Beginner', durationHours: 4, relevance: 80, rating: 4.7, learners: '5.2k', instructor: 'Nadia Benali', summary: 'Rebasing cleanly, writing tight PR descriptions, and giving constructive reviews.', skills: ['Git', 'Reviews', 'Collab'], gradient: 'linear-gradient(135deg,#6D597A,#B56576)' },
  { id: 'c17', title: 'Operating Systems Essentials', category: 'CS Core', type: 'Course', level: 'Intermediate', durationHours: 16, relevance: 76, rating: 4.6, learners: '3.3k', instructor: 'Prof. Akmal Karimov', summary: 'Processes, threads, scheduling, virtual memory, and file systems explained clearly.', skills: ['OS', 'Threads', 'Memory'], gradient: 'linear-gradient(135deg,#3D405B,#81B29A)' },
  { id: 'c18', title: 'Product Thinking for Engineers', category: 'Career', type: 'Workshop', level: 'Intermediate', durationHours: 5, relevance: 81, rating: 4.8, learners: '2.0k', instructor: 'Nadia Benali', summary: 'Prioritize user impact, scope MVPs, and connect engineering craft to outcomes.', skills: ['Product', 'Scope', 'Metrics'], gradient: 'linear-gradient(135deg,#9B2226,#CA6702)' },
  { id: 'c19', title: 'State Machines & Complex UI Flows', category: 'Frontend', type: 'Course', level: 'Advanced', durationHours: 8, relevance: 83, rating: 4.7, learners: '1.2k', instructor: 'Liam O’Connor', summary: 'Model multi-step wizards, timers, and checkout flows without impossible states.', skills: ['State', 'TypeScript', 'UI'], gradient: 'linear-gradient(135deg,#240046,#5A189A)' },
  { id: 'c20', title: 'Database Modelling & Normalization', category: 'Backend', type: 'Course', level: 'Beginner', durationHours: 8, relevance: 89, rating: 4.8, learners: '3.8k', instructor: 'Dr. Tariq Mansoor', summary: 'Translate product requirements into clean ER diagrams and 3NF relational tables.', skills: ['ER Model', '3NF', 'SQL'], gradient: 'linear-gradient(135deg,#1D3E8F,#3D5A80)' },
  { id: 'c21', title: 'Micro-Interactions & Motion UI', category: 'Design', type: 'Workshop', level: 'Intermediate', durationHours: 4, relevance: 79, rating: 4.8, learners: '1.5k', instructor: 'Maya Al-Khatib', summary: 'Subtle, purposeful transitions that clarify state changes and honor reduced motion.', skills: ['Motion', 'CSS', 'UX'], gradient: 'linear-gradient(135deg,#B5179E,#7209B7)' },
  { id: 'c22', title: 'Docker & Local Dev Environments', category: 'Backend', type: 'Course', level: 'Beginner', durationHours: 7, relevance: 82, rating: 4.7, learners: '4.1k', instructor: 'Samir Haddad', summary: 'Containerize Postgres, Node APIs, and frontend builds for repeatable team setups.', skills: ['Docker', 'Compose', 'DevOps'], gradient: 'linear-gradient(135deg,#0077B6,#00B4D8)' },
  { id: 'c23', title: 'Computer Networks Fundamentals', category: 'CS Core', type: 'Course', level: 'Intermediate', durationHours: 15, relevance: 74, rating: 4.6, learners: '2.6k', instructor: 'Prof. Akmal Karimov', summary: 'HTTP/2, TLS handshakes, DNS resolution, and socket debugging for web engineers.', skills: ['HTTP', 'TCP/IP', 'DNS'], gradient: 'linear-gradient(135deg,#335C67,#540B0E)' },
  { id: 'c24', title: 'Frontend Portfolio Capstone Path', category: 'Career', type: 'Path', level: 'Intermediate', durationHours: 28, relevance: 96, rating: 4.9, learners: '3.9k', instructor: 'WASL Faculty', summary: 'Ship 3 peer-reviewed portfolio apps with case studies and employer visibility.', skills: ['Portfolio', 'React', 'Case Study'], gradient: 'linear-gradient(135deg,#1D3E8F,#C6782B)' },
];

export interface RecommendationItem {
  id: string;
  title: string;
  reasonType: 'interests' | 'skills' | 'performance' | 'career';
  reasonLabel: string;
  why: string;
  match: number;
  duration: string;
  level: string;
  category: string;
  gradient: string;
}

export const RECOMMENDATIONS: RecommendationItem[] = [
  { id: 'r1', title: 'TypeScript Generics Workshop', reasonType: 'skills', reasonLabel: 'Based on skills', why: 'Bridges your React proficiency with stricter component API typing.', match: 97, duration: '2h 10m', level: 'Intermediate', category: 'Frontend', gradient: 'linear-gradient(135deg,#1D3E8F,#5E81F4)' },
  { id: 'r2', title: 'SQL Join Performance Clinic', reasonType: 'performance', reasonLabel: 'Based on performance', why: 'Your last quiz showed 68% on query selectivity—this targets that gap.', match: 95, duration: '1h 35m', level: 'Intermediate', category: 'Data', gradient: 'linear-gradient(135deg,#1B4332,#40916C)' },
  { id: 'r3', title: 'Frontend Engineer Interview Lab', reasonType: 'career', reasonLabel: 'Based on career', why: 'Directly aligned with your Frontend Developer target role.', match: 94, duration: '3h 00m', level: 'Intermediate', category: 'Career', gradient: 'linear-gradient(135deg,#C6782B,#E9B478)' },
  { id: 'r4', title: 'Editorial Design Tokens', reasonType: 'interests', reasonLabel: 'Based on interests', why: 'Matches courses you bookmarked on typography and UI systems.', match: 92, duration: '1h 50m', level: 'Intermediate', category: 'Design', gradient: 'linear-gradient(135deg,#3A0CA3,#7209B7)' },
  { id: 'r5', title: 'Accessibility Audit Practice', reasonType: 'career', reasonLabel: 'Based on career', why: 'Requested by 82% of junior-to-mid frontend job postings this month.', match: 91, duration: '2h 20m', level: 'Intermediate', category: 'Frontend', gradient: 'linear-gradient(135deg,#0F4C5C,#2E8B9E)' },
  { id: 'r6', title: 'Graph Traversal Speed Drills', reasonType: 'performance', reasonLabel: 'Based on performance', why: 'Boosts your CS Core score before the upcoming Algorithms midterm.', match: 89, duration: '1h 15m', level: 'Advanced', category: 'CS Core', gradient: 'linear-gradient(135deg,#6A1B2E,#B5445E)' },
  { id: 'r7', title: 'Testing React Forms & Drawers', reasonType: 'skills', reasonLabel: 'Based on skills', why: 'Natural next step after completing UI Component Composition.', match: 93, duration: '2h 40m', level: 'Intermediate', category: 'Frontend', gradient: 'linear-gradient(135deg,#1D3E8F,#2A52B0)' },
  { id: 'r8', title: 'Building Portfolio Case Studies', reasonType: 'career', reasonLabel: 'Based on career', why: 'Helps HR reviewers grasp your impact in under 60 seconds.', match: 90, duration: '1h 40m', level: 'Beginner', category: 'Career', gradient: 'linear-gradient(135deg,#344E41,#588157)' },
  { id: 'r9', title: 'CSS Subgrid Real Layouts', reasonType: 'interests', reasonLabel: 'Based on interests', why: 'You watched 4 CSS layout shorts this week.', match: 88, duration: '55m', level: 'Intermediate', category: 'Frontend', gradient: 'linear-gradient(135deg,#2B2D42,#5C677D)' },
  { id: 'r10', title: 'PostgreSQL CTE Refactoring', reasonType: 'performance', reasonLabel: 'Based on performance', why: 'Reinforces Chapter 6 exercises still in progress.', match: 91, duration: '1h 20m', level: 'Intermediate', category: 'Data', gradient: 'linear-gradient(135deg,#1A535C,#4ECDC4)' },
  { id: 'r11', title: 'Motion Curves & Micro-UI', reasonType: 'interests', reasonLabel: 'Based on interests', why: 'Pairs well with your saved Design Systems workshop.', match: 86, duration: '1h 05m', level: 'Intermediate', category: 'Design', gradient: 'linear-gradient(135deg,#B5179E,#7209B7)' },
  { id: 'r12', title: 'REST Error Handling Patterns', reasonType: 'skills', reasonLabel: 'Based on skills', why: 'Complements your frontend data-fetching experience.', match: 85, duration: '1h 50m', level: 'Intermediate', category: 'Backend', gradient: 'linear-gradient(135deg,#222831,#4F5D75)' },
];
