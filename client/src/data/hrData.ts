export interface HrJob {
  id: string;
  title: string;
  department: string;
  location: string;
  type: 'Full-time' | 'Internship' | 'Contract';
  status: 'Open' | 'Paused' | 'Closed';
  applicants: number;
  shortlisted: number;
  stage: string;
  posted: string;
  salary: string;
}

export const INITIAL_HR_JOBS: HrJob[] = [
  { id: 'hj1', title: 'Senior Frontend Engineer', department: 'Engineering', location: 'Tashkent · Hybrid', type: 'Full-time', status: 'Open', applicants: 48, shortlisted: 9, stage: 'Interviewing', posted: '4d ago', salary: '$4,200 – $5,600' },
  { id: 'hj2', title: 'UI Systems Developer', department: 'Design & UI', location: 'Remote', type: 'Full-time', status: 'Open', applicants: 34, shortlisted: 7, stage: 'Screening', posted: '1w ago', salary: '$2,600 – $3,600' },
  { id: 'hj3', title: 'Full-Stack Product Engineer', department: 'Engineering', location: 'Remote EMEA', type: 'Full-time', status: 'Open', applicants: 61, shortlisted: 12, stage: 'Offer stage', posted: '2w ago', salary: '$4,500 – $6,000' },
  { id: 'hj4', title: 'Data Analyst Intern', department: 'Analytics', location: 'Samarkand', type: 'Internship', status: 'Open', applicants: 27, shortlisted: 5, stage: 'Screening', posted: '5d ago', salary: '$900 – $1,200' },
  { id: 'hj5', title: 'Product Designer', department: 'Design & UI', location: 'Hybrid', type: 'Contract', status: 'Paused', applicants: 19, shortlisted: 4, stage: 'On hold', posted: '3w ago', salary: '$3,500 – $4,300' },
  { id: 'hj6', title: 'Backend QA Engineer', department: 'Quality', location: 'Tashkent', type: 'Full-time', status: 'Closed', applicants: 42, shortlisted: 8, stage: 'Filled', posted: '1m ago', salary: '$2,800 – $3,800' },
];

export type PipelineStage = 'New' | 'Screening' | 'Interview' | 'Offer' | 'Hired';

export interface CandidateItem {
  id: string;
  name: string;
  initials: string;
  role: string;
  stage: PipelineStage | 'Rejected';
  match: number;
  location: string;
  availability: 'Immediate' | '2 weeks' | '1 month' | 'Passive';
  email: string;
  score: string;
  skills: string[];
  notes: string;
  added: string;
  gradient: string;
}

export const INITIAL_CANDIDATES: CandidateItem[] = [
  { id: 'cd1', name: 'Amina Yusuf', initials: 'AY', role: 'Frontend Engineer', stage: 'Interview', match: 96, location: 'Samarkand', availability: 'Immediate', email: 'amina@wasl.app', score: '92% avg', skills: ['React', 'TypeScript', 'CSS Tokens', 'A11y'], notes: 'Standout editorial dashboard portfolio and strong peer review ratings.', added: '2d ago', gradient: 'linear-gradient(135deg,#1D3E8F,#6C8BF5)' },
  { id: 'cd2', name: 'Layla Hassan', initials: 'LH', role: 'UI Systems Developer', stage: 'Offer', match: 94, location: 'Tashkent', availability: '2 weeks', email: 'layla.h@wasl.app', score: '90% avg', skills: ['Design Systems', 'React', 'Tailwind'], notes: 'Great technical communication during design review interview.', added: '4d ago', gradient: 'linear-gradient(135deg,#C6782B,#E9B478)' },
  { id: 'cd3', name: 'Karim Nadir', initials: 'KN', role: 'Full-Stack Engineer', stage: 'Screening', match: 91, location: 'Remote', availability: 'Immediate', email: 'karim.n@wasl.app', score: '88% avg', skills: ['Node.js', 'PostgreSQL', 'TypeScript'], notes: 'Built clean 10-table TypeORM RBAC backend project.', added: '5d ago', gradient: 'linear-gradient(135deg,#1D7A4C,#52B788)' },
  { id: 'cd4', name: 'Sara Qureshi', initials: 'SQ', role: 'Data Analyst', stage: 'Interview', match: 89, location: 'Samarkand', availability: '1 month', email: 'sara.q@wasl.app', score: '91% avg', skills: ['SQL', 'Python', 'Pandas'], notes: 'Mentors cohorts on cohort retention and SQL CTEs.', added: '1w ago', gradient: 'linear-gradient(135deg,#0F4C5C,#2E8B9E)' },
  { id: 'cd5', name: 'Omar Zein', initials: 'OZ', role: 'Full-Stack Engineer', stage: 'New', match: 85, location: 'Tashkent', availability: '2 weeks', email: 'omar.z@wasl.app', score: '84% avg', skills: ['Express', 'React', 'Docker'], notes: 'Strong project velocity across three assessments.', added: '1d ago', gradient: 'linear-gradient(135deg,#3A0CA3,#7209B7)' },
  { id: 'cd6', name: 'Dina Al-Sayed', initials: 'DS', role: 'Frontend Engineer', stage: 'Hired', match: 93, location: 'Remote', availability: 'Immediate', email: 'dina.s@wasl.app', score: '94% avg', skills: ['React', 'Testing', 'Grid'], notes: 'Accepted offer for May onboarding cohort.', added: '3w ago', gradient: 'linear-gradient(135deg,#344E41,#588157)' },
  { id: 'cd7', name: 'Farid Rustamov', initials: 'FR', role: 'Backend Engineer', stage: 'New', match: 82, location: 'Tashkent', availability: 'Passive', email: 'farid.r@wasl.app', score: '81% avg', skills: ['PostgreSQL', 'Node.js', 'Redis'], notes: 'Solid systems fundamentals, worth screening call.', added: '3d ago', gradient: 'linear-gradient(135deg,#222831,#4F5D75)' },
  { id: 'cd8', name: 'Noor Maliki', initials: 'NM', role: 'Product Designer', stage: 'Screening', match: 88, location: 'Remote', availability: '2 weeks', email: 'noor.m@wasl.app', score: '89% avg', skills: ['Figma', 'Tokens', 'UX Research'], notes: 'Clear usability testing writeups and polished typography.', added: '6d ago', gradient: 'linear-gradient(135deg,#6D597A,#B56576)' },
  { id: 'cd9', name: 'Timur Azimov', initials: 'TA', role: 'Data Analyst', stage: 'New', match: 78, location: 'Samarkand', availability: 'Immediate', email: 'timur.a@wasl.app', score: '79% avg', skills: ['SQL', 'Excel', 'Python'], notes: 'Completed SQL fundamentals with top marks on aggregations.', added: '2d ago', gradient: 'linear-gradient(135deg,#1A535C,#4ECDC4)' },
  { id: 'cd10', name: 'Zara Ibrahim', initials: 'ZI', role: 'Frontend Engineer', stage: 'Offer', match: 92, location: 'Remote', availability: '1 month', email: 'zara.i@wasl.app', score: '91% avg', skills: ['TypeScript', 'React', 'Motion'], notes: 'Strong system-thinking during live UI architecture call.', added: '10d ago', gradient: 'linear-gradient(135deg,#6A1B2E,#B5445E)' },
  { id: 'cd11', name: 'Bilal Karim', initials: 'BK', role: 'Full-Stack Engineer', stage: 'Rejected', match: 64, location: 'Remote', availability: 'Immediate', email: 'bilal.k@wasl.app', score: '70% avg', skills: ['HTML', 'CSS', 'JS'], notes: 'Encouraged to complete SQL & React paths and reapply.', added: '2w ago', gradient: 'linear-gradient(135deg,#4A5568,#718096)' },
  { id: 'cd12', name: 'Malika Said', initials: 'MS', role: 'UI Systems Developer', stage: 'Interview', match: 90, location: 'Tashkent', availability: '2 weeks', email: 'malika.s@wasl.app', score: '89% avg', skills: ['CSS', 'React', 'Accessibility'], notes: 'Consistent WCAG AA focus in every peer-reviewed build.', added: '8d ago', gradient: 'linear-gradient(135deg,#1D3E8F,#2A52B0)' },
];

export interface InterviewItem {
  id: string;
  candidate: string;
  initials: string;
  role: string;
  day: string;
  month: string;
  time: string;
  duration: string;
  type: 'Technical Screen' | 'System Design' | 'Culture & HR' | 'Portfolio Review';
  interviewer: string;
  status: 'today' | 'scheduled' | 'completed';
  meetingRoom: string;
}

export const INITIAL_INTERVIEWS: InterviewItem[] = [
  { id: 'i1', candidate: 'Amina Yusuf', initials: 'AY', role: 'Senior Frontend Engineer', day: '26', month: 'DEC', time: '14:00', duration: '45m', type: 'Portfolio Review', interviewer: 'Hana Rahman & Liam', status: 'today', meetingRoom: 'Studio Room B · Video' },
  { id: 'i2', candidate: 'Sara Qureshi', initials: 'SQ', role: 'Data Analyst Intern', day: '26', month: 'DEC', time: '16:30', duration: '30m', type: 'Technical Screen', interviewer: 'Dr. Elena Petrova', status: 'today', meetingRoom: 'Data Lab · Video' },
  { id: 'i3', candidate: 'Malika Said', initials: 'MS', role: 'UI Systems Developer', day: '28', month: 'DEC', time: '11:00', duration: '60m', type: 'System Design', interviewer: 'Maya Al-Khatib', status: 'scheduled', meetingRoom: 'Design Sync · Video' },
  { id: 'i4', candidate: 'Karim Nadir', initials: 'KN', role: 'Full-Stack Product Engineer', day: '29', month: 'DEC', time: '15:00', duration: '45m', type: 'Technical Screen', interviewer: 'Samir Haddad', status: 'scheduled', meetingRoom: 'Engineering · Video' },
  { id: 'i5', candidate: 'Layla Hassan', initials: 'LH', role: 'UI Systems Developer', day: '22', month: 'DEC', time: '10:30', duration: '45m', type: 'Culture & HR', interviewer: 'Hana Rahman', status: 'completed', meetingRoom: 'Completed · Strong Hire' },
  { id: 'i6', candidate: 'Zara Ibrahim', initials: 'ZI', role: 'Frontend Engineer', day: '20', month: 'DEC', time: '13:00', duration: '60m', type: 'System Design', interviewer: 'Liam O’Connor', status: 'completed', meetingRoom: 'Completed · Offer Sent' },
];

export const HR_REPORTS = [
  { id: 'rp1', title: 'Monthly Hiring Pipeline Summary', desc: 'Stage conversion rates, time-in-stage bottlenecks, and active open roles.', format: 'PDF', updated: 'Updated today', size: '1.8 MB' },
  { id: 'rp2', title: 'Candidate Source Attribution', desc: 'Applicant volume and offer acceptance split across WASL Talent Pool, referrals, and boards.', format: 'CSV', updated: 'Updated 2d ago', size: '420 KB' },
  { id: 'rp3', title: 'Time-to-Hire Executive Brief', desc: 'Quarter-over-quarter hiring speed breakdown across Engineering, Design, and Analytics.', format: 'PDF', updated: 'Updated 1w ago', size: '2.1 MB' },
  { id: 'rp4', title: 'Interview Calibration Scorecard', desc: 'Average rubric ratings and feedback turnaround times per interviewer.', format: 'PDF', updated: 'Updated 5d ago', size: '1.2 MB' },
  { id: 'rp5', title: 'Open Roles Compensation Export', desc: 'Budget ranges, candidate expectations, and accepted offer bands.', format: 'CSV', updated: 'Updated 3d ago', size: '280 KB' },
  { id: 'rp6', title: 'Talent Pool Engagement Digest', desc: 'Outreach response rates, saved candidates, and availability trends.', format: 'PDF', updated: 'Updated yesterday', size: '950 KB' },
];
