export type RoleName = 'ADMIN' | 'EDUCATOR' | 'HR' | 'STUDENT';
export type UserStatus = 'ACTIVE' | 'SUSPENDED';
export type AssessmentType = 'MCQ' | 'CODING';
export type AssessmentDifficulty = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
export type AssessmentStatus = 'DRAFT' | 'PUBLISHED' | 'CLOSED' | 'ARCHIVED';
export type QuestionType = 'MCQ' | 'CODING' | 'SHORT_TEXT';
export type AttemptStatus = 'IN_PROGRESS' | 'SUBMITTED' | 'GRADED' | 'EXPIRED';
export type NotificationType = 'ANNOUNCEMENT' | 'DEADLINE' | 'RESULT' | 'FEEDBACK' | 'SYSTEM';
export type CandidateStage = 'APPLIED' | 'SCREENING' | 'ASSESSMENT' | 'INTERVIEW' | 'OFFER' | 'HIRED' | 'REJECTED';
export type JobStatus = 'OPEN' | 'PAUSED' | 'CLOSED';
export type CourseStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
export type CourseLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type LessonType = 'video' | 'pdf' | 'podcast' | 'slides' | 'practice';

export interface RoleRecord {
  id: number;
  name: RoleName;
  description: string;
  createdAt: Date;
}

export interface UserRecord {
  id: number;
  email: string;
  passwordHash: string;
  roleId: number;
  status: UserStatus;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt: Date | null;
}

export interface UserProfileRecord {
  id: number;
  userId: number;
  displayName: string;
  bio: string;
  avatarUrl: string | null;
  location: string | null;
  organization: string | null;
  skills: string[];
  peerPoints: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CategoryRecord {
  id: number;
  name: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AssessmentRecord {
  id: number;
  title: string;
  description: string;
  type: AssessmentType;
  difficulty: AssessmentDifficulty;
  categoryId: number;
  ownerId: number;
  status: AssessmentStatus;
  capacity: number | null;
  attemptLimit: number;
  timeLimitMinutes: number | null;
  startAt: Date | null;
  endAt: Date | null;
  mediaUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface QuestionRecord {
  id: number;
  assessmentId: number;
  prompt: string;
  questionType: QuestionType;
  points: number;
  position: number;
  codeLanguage: string | null;
  starterCode: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface QuestionOptionRecord {
  id: number;
  questionId: number;
  optionText: string;
  position: number;
  isCorrect: boolean;
  createdAt: Date;
}

export interface AssessmentAttemptRecord {
  id: number;
  assessmentId: number;
  studentId: number;
  attemptNumber: number;
  status: AttemptStatus;
  startedAt: Date;
  submittedAt: Date | null;
  score: number | null;
  maxScore: number | null;
  feedback: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface AnswerRecord {
  id: number;
  attemptId: number;
  questionId: number;
  selectedOptionId: number | null;
  answerText: string | null;
  codeSubmission: string | null;
  awardedPoints: number | null;
  feedback: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface NotificationRecord {
  id: number;
  recipientId: number;
  type: NotificationType;
  title: string;
  message: string;
  relatedAssessmentId: number | null;
  isRead: boolean;
  createdAt: Date;
}

export interface JobRecord {
  id: number;
  title: string;
  department: string;
  location: string;
  employmentType: string;
  status: JobStatus;
  ownerId: number;
  description: string;
  salary: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CandidateRecord {
  id: number;
  jobId: number;
  name: string;
  email: string;
  roleTitle: string;
  stage: CandidateStage;
  matchScore: number;
  testScore: number;
  skills: string[];
  location: string | null;
  availability: string | null;
  gradient: string;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface InterviewRecord {
  id: number;
  candidateId: number;
  role: string;
  type: string;
  interviewer: string;
  day: string;
  month: string;
  time: string;
  duration: string;
  meetingRoom: string;
  status: 'today' | 'scheduled' | 'completed';
  createdAt: Date;
  updatedAt: Date;
}


export interface AuditLogRecord {
  id: number;
  actorId: number | null;
  actorEmail: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata: Record<string, unknown>;
  createdAt: Date;
}

export interface SafeUserDTO {
  id: number;
  email: string;
  role: RoleName;
  status: UserStatus;
  displayName: string;
  bio: string;
  avatarUrl: string | null;
  location: string | null;
  organization: string | null;
  skills: string[];
  initials: string;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface CourseRecord {
  id: number;
  slug: string;
  title: string;
  description: string;
  category: string;
  level: CourseLevel;
  gradient: string;
  instructor: string;
  tags: string[];
  eta: string;
  status: CourseStatus;
  position: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface LessonRecord {
  id: number;
  courseId: number;
  position: number;
  title: string;
  description: string;
  type: LessonType;
  durationMin: number;
  meta: string;
  contentUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface EnrollmentRecord {
  id: number;
  userId: number;
  courseId: number;
  completedLessonIds: number[];
  lastViewedLessonId: number | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ShortRecord {
  id: number;
  authorId: number;
  title: string;
  category: string;
  duration: string;
  youtubeId: string | null;
  caption: string;
  status: 'published' | 'draft' | 'processing';
  views: number;
  likes: number;
  saves: number;
  createdAt: Date;
  updatedAt: Date;
}

export function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'WS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export interface QuizActivityRecord { id: number; userId: number; questionId: number; pickedIndex: number; correct: boolean; createdAt: Date; }
export interface ProjectRecord { id: number; title: string; brief: string; category: string; difficulty: string; gradient: string; position: number; deliverables: string[]; createdAt: Date; updatedAt: Date; }
export interface ProjectChecklistItemRecord { id: number; projectId: number; label: string; position: number; }
export interface ProjectSubmissionRecord { id: number; userId: number; projectId: number; checklistDone: number[]; repoUrl: string | null; notes: string | null; status: 'IN_PROGRESS'|'SUBMITTED'|'REVIEWED'; submittedAt: Date | null; createdAt: Date; updatedAt: Date; }
export interface PeerReviewRequestRecord {
  id: number;
  authorId: number;
  projectTitle: string;
  summary: string;
  category: string;
  pointsOffered: number;
  projectLink: string | null;
  projectId: number | null;
  status: 'OPEN' | 'ASSIGNED' | 'DONE';
  createdAt: Date;
}
export interface PeerReviewRecord { id: number; requestId: number; reviewerId: number; scores: Record<string, number>; feedback: string; pointsAwarded: number; avgScore: number; createdAt: Date; }
export interface PeerSessionRecord { id: number; teacherId: number; studentId: number; topic: string; day: string; slot: string; durationMin: number; cost: number; status: 'CONFIRMED'|'COMPLETED'|'CANCELLED'; createdAt: Date; }

export interface ModerationReportRecord {
  id: number;
  reporterId: number | null;
  targetType: 'Short' | 'Project' | 'Assessment' | 'Post' | 'Course';
  targetId: number | null;
  targetTitle: string;
  reason: string;
  excerpt: string;
  status: 'pending' | 'flagged' | 'resolved';
  createdAt: Date;
  updatedAt: Date;
}