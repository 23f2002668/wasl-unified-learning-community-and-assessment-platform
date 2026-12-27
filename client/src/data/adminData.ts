export interface CrudRecord {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  status: 'Active' | 'Published' | 'Pending' | 'Draft' | 'Suspended' | 'Archived';
  metric: string;
  updated: string;
}

export const INITIAL_ADMIN_USERS: CrudRecord[] = [
  { id: 'u1', title: 'Amina Yusuf', subtitle: 'amina@wasl.app', category: 'Learner', status: 'Active', metric: '12 courses', updated: '2m ago' },
  { id: 'u2', title: 'Hana Rahman', subtitle: 'hana@techcorp.io', category: 'HR Recruiter', status: 'Active', metric: '6 jobs', updated: '14m ago' },
  { id: 'u3', title: 'Dr. Tariq Mansoor', subtitle: 'tariq@wasl.app', category: 'Educator', status: 'Active', metric: '4 courses', updated: '1h ago' },
  { id: 'u4', title: 'Layla Hassan', subtitle: 'layla.h@wasl.app', category: 'Learner', status: 'Active', metric: '38 sessions', updated: '2h ago' },
  { id: 'u5', title: 'Omar Farouk', subtitle: 'admin@wasl.app', category: 'Admin', status: 'Active', metric: 'Super admin', updated: 'Online' },
  { id: 'u6', title: 'Karim Nadir', subtitle: 'karim.n@wasl.app', category: 'Learner', status: 'Active', metric: '8 projects', updated: '5h ago' },
  { id: 'u7', title: 'Maya Al-Khatib', subtitle: 'maya@wasl.app', category: 'Educator', status: 'Active', metric: '5 workshops', updated: 'Yesterday' },
  { id: 'u8', title: 'Bilal Karim', subtitle: 'bilal.k@wasl.app', category: 'Learner', status: 'Pending', metric: 'Email check', updated: '2d ago' },
  { id: 'u9', title: 'Spam Bot Test', subtitle: 'bot99@temp.invalid', category: 'Learner', status: 'Suspended', metric: 'Flagged ×4', updated: '4d ago' },
  { id: 'u10', title: 'Samir Haddad', subtitle: 'samir@wasl.app', category: 'Educator', status: 'Active', metric: '3 courses', updated: 'Yesterday' },
];

export const INITIAL_ADMIN_COURSES: CrudRecord[] = [
  { id: 'ac1', title: 'SQL Fundamentals & Query Design', subtitle: 'Dr. Tariq Mansoor', category: 'Data', status: 'Published', metric: '1,420 enrolled', updated: '3h ago' },
  { id: 'ac2', title: 'Responsive Web & Design Systems', subtitle: 'Maya Al-Khatib', category: 'Frontend', status: 'Published', metric: '2,180 enrolled', updated: '1d ago' },
  { id: 'ac3', title: 'Modern TypeScript & React Patterns', subtitle: 'Liam O’Connor', category: 'Frontend', status: 'Published', metric: '1,890 enrolled', updated: '2d ago' },
  { id: 'ac4', title: 'Algorithms & Data Structures', subtitle: 'Prof. Akmal Karimov', category: 'CS Core', status: 'Published', metric: '980 enrolled', updated: '4d ago' },
  { id: 'ac5', title: 'Python for Data Analysis', subtitle: 'Dr. Elena Petrova', category: 'Data', status: 'Published', metric: '1,640 enrolled', updated: '5d ago' },
  { id: 'ac6', title: 'GraphQL API Design Lab', subtitle: 'Samir Haddad', category: 'Backend', status: 'Draft', metric: '0 enrolled', updated: 'Today' },
  { id: 'ac7', title: 'Legacy jQuery Migrations', subtitle: 'Archive Team', category: 'Frontend', status: 'Archived', metric: '112 enrolled', updated: '2m ago' },
];

export const INITIAL_ADMIN_SHORTS: CrudRecord[] = [
  { id: 'as1', title: 'CSS Grid auto-fill vs auto-fit in 45s', subtitle: 'Maya Al-Khatib', category: 'Frontend', status: 'Published', metric: '18.4k views', updated: '1d ago' },
  { id: 'as2', title: 'Why LEFT JOIN beats subqueries here', subtitle: 'Tariq Mansoor', category: 'SQL', status: 'Published', metric: '14.1k views', updated: '2d ago' },
  { id: 'as3', title: 'One React hook mistake everyone makes', subtitle: 'Liam O’Connor', category: 'Frontend', status: 'Published', metric: '24.7k views', updated: '3d ago' },
  { id: 'as4', title: '3 ways to explain your project in HR calls', subtitle: 'Hana Rahman', category: 'Career', status: 'Published', metric: '11.2k views', updated: '4d ago' },
  { id: 'as5', title: 'PostgreSQL Composite Keys Deep Tip', subtitle: 'Amina Yusuf', category: 'SQL', status: 'Pending', metric: 'In review', updated: '1h ago' },
];

export const INITIAL_ADMIN_PROJECTS: CrudRecord[] = [
  { id: 'ap1', title: 'WASL Learner Dashboard Redesign', subtitle: 'Frontend Cohort', category: 'Frontend', status: 'Published', metric: '142 submissions', updated: 'Today' },
  { id: 'ap2', title: 'Cohort Assessment Analytics Notebook', subtitle: 'Data Track', category: 'Data', status: 'Published', metric: '89 submissions', updated: '2d ago' },
  { id: 'ap3', title: 'Express RBAC Assessment API', subtitle: 'Backend Track', category: 'Backend', status: 'Published', metric: '114 submissions', updated: '3d ago' },
  { id: 'ap4', title: 'Design Token Audit & Component Spec', subtitle: 'Design Track', category: 'Design', status: 'Published', metric: '76 submissions', updated: '5d ago' },
  { id: 'ap5', title: 'WebRTC Study Room Spike', subtitle: 'Future Phase', category: 'Backend', status: 'Draft', metric: 'Not opened', updated: 'Yesterday' },
];

export const INITIAL_ADMIN_ASSESSMENTS: CrudRecord[] = [
  { id: 'aa1', title: 'SQL Joins & CTE Mastery Check', subtitle: 'MCQ · 8 questions', category: 'Data', status: 'Published', metric: '84% avg score', updated: 'Today' },
  { id: 'aa2', title: 'React Hooks & Derived State Exam', subtitle: 'Mixed · 10 questions', category: 'Frontend', status: 'Published', metric: '79% avg score', updated: '2d ago' },
  { id: 'aa3', title: 'Graph Traversal Midterm', subtitle: 'Coding · 5 tasks', category: 'CS Core', status: 'Pending', metric: 'Opens Monday', updated: '1d ago' },
  { id: 'aa4', title: 'Semantic HTML & ARIA Foundations', subtitle: 'MCQ · 10 questions', category: 'Frontend', status: 'Published', metric: '91% avg score', updated: '1w ago' },
  { id: 'aa5', title: 'Legacy REST v1 Quiz', subtitle: 'MCQ · 12 questions', category: 'Backend', status: 'Archived', metric: '72% avg score', updated: '1m ago' },
];

export const INITIAL_ADMIN_JOBS: CrudRecord[] = [
  { id: 'aj1', title: 'Frontend Engineer (React & TS)', subtitle: 'TechCorp Labs', category: 'Frontend', status: 'Published', metric: '48 applicants', updated: '2d ago' },
  { id: 'aj2', title: 'Junior UI Systems Developer', subtitle: 'SilkRoad Studio', category: 'Frontend', status: 'Published', metric: '34 applicants', updated: '3d ago' },
  { id: 'aj3', title: 'Full-Stack Product Engineer', subtitle: 'Noor Fintech', category: 'Full-Stack', status: 'Published', metric: '61 applicants', updated: '5d ago' },
  { id: 'aj4', title: 'Data Analyst Intern', subtitle: 'Meridian Analytics', category: 'Data', status: 'Pending', metric: 'Partner verify', updated: 'Today' },
  { id: 'aj5', title: 'Product Designer', subtitle: 'Atlas Cloud', category: 'Design', status: 'Draft', metric: 'Awaiting band', updated: '4d ago' },
];

export interface ModerationReport {
  id: string;
  targetTitle: string;
  targetType: 'Community Post' | 'Short Video' | 'Comment' | 'Quiz Question';
  reporter: string;
  reason: string;
  status: 'pending' | 'flagged' | 'resolved';
  submitted: string;
  excerpt: string;
}

export const INITIAL_MODERATION: ModerationReport[] = [
  { id: 'm1', targetTitle: 'Unverified paid course link in #CareerReady', targetType: 'Community Post', reporter: 'Layla Hassan', reason: 'External spam / self-promotion', status: 'pending', submitted: '18m ago', excerpt: '“DM me for discounted exam answers and external coupon links…”' },
  { id: 'm2', targetTitle: 'Short: Fast SQL trick with audio glitch', targetType: 'Short Video', reporter: 'Automated check', reason: 'Audio distortion report', status: 'flagged', submitted: '2h ago', excerpt: 'Multiple viewers reported clipping during the final 15 seconds.' },
  { id: 'm3', targetTitle: 'Quiz option ambiguity on BFS complexity', targetType: 'Quiz Question', reporter: 'Karim Nadir', reason: 'Content accuracy', status: 'pending', submitted: '5h ago', excerpt: 'Question did not clarify whether V+E assumes an adjacency list.' },
  { id: 'm4', targetTitle: 'Off-topic reply on dashboard critique thread', targetType: 'Comment', reporter: 'Maya Al-Khatib', reason: 'Off-topic', status: 'resolved', submitted: 'Yesterday', excerpt: 'Comment removed and author notified with community guidelines.' },
];

export interface AuditEvent {
  id: string;
  actor: string;
  initials: string;
  category: 'users' | 'content' | 'moderation' | 'settings';
  action: string;
  target: string;
  time: string;
  ip: string;
}

export const AUDIT_EVENTS: AuditEvent[] = [
  { id: 'au1', actor: 'Omar Farouk', initials: 'OF', category: 'moderation', action: 'Removed reported comment', target: '#DashboardCritique thread', time: '14m ago', ip: '10.14.2.18' },
  { id: 'au2', actor: 'Hana Rahman', initials: 'HR', category: 'content', action: 'Published job listing', target: 'Frontend Engineer · TechCorp', time: '1h ago', ip: '10.14.5.91' },
  { id: 'au3', actor: 'Omar Farouk', initials: 'OF', category: 'users', action: 'Suspended spam account', target: 'bot99@temp.invalid', time: '3h ago', ip: '10.14.2.18' },
  { id: 'au4', actor: 'Omar Farouk', initials: 'OF', category: 'settings', action: 'Updated session timeout policy', target: 'Security → 12 hours', time: 'Yesterday', ip: '10.14.2.18' },
  { id: 'au5', actor: 'Tariq Mansoor', initials: 'TM', category: 'content', action: 'Published assessment', target: 'SQL Joins & CTE Mastery Check', time: 'Yesterday', ip: '10.14.8.42' },
  { id: 'au6', actor: 'Omar Farouk', initials: 'OF', category: 'users', action: 'Granted Educator role', target: 'maya@wasl.app', time: '2d ago', ip: '10.14.2.18' },
  { id: 'au7', actor: 'Omar Farouk', initials: 'OF', category: 'settings', action: 'Ran nightly database snapshot', target: 'Backup #2026-12-26', time: '2d ago', ip: 'System' },
];
