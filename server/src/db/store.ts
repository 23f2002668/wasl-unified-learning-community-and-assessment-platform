import type { DataSource } from 'typeorm';
import {
  Role,
  User,
  UserProfile,
  Category,
  Assessment,
  Question,
  QuestionOption,
  AssessmentAttempt,
  Answer,
  Notification,
  Job,
  Candidate,
  AuditLog,
  Short,
  ModerationReport as ModerationReportEntity,
  Course as CourseEntity,
  Lesson as LessonEntity,
  Enrollment as EnrollmentEntity,
  QuizActivity as QuizActivityEntity,
  Project as ProjectEntity,
  ProjectChecklistItem as ProjectChecklistItemEntity,
  ProjectSubmission as ProjectSubmissionEntity,
  PeerReviewRequest as PeerReviewRequestEntity,
  PeerReview as PeerReviewEntity,
  PeerSession as PeerSessionEntity,
} from '../entities/index.ts';

import { Interview } from '../entities/Interview.ts';

import type {
  RoleName,
  RoleRecord,
  UserRecord,
  UserProfileRecord,
  CategoryRecord,
  AssessmentRecord,
  QuestionRecord,
  QuestionOptionRecord,
  AssessmentAttemptRecord,
  AnswerRecord,
  NotificationRecord,
  JobRecord,
  CandidateRecord,
  AuditLogRecord,
  UserStatus,
  AssessmentType,
  AssessmentDifficulty,
  AssessmentStatus,
  QuestionType,
  AttemptStatus,
  NotificationType,
  JobStatus,
  CandidateStage,
  CourseRecord, CourseLevel, CourseStatus,
  LessonRecord, LessonType,
  EnrollmentRecord,
  QuizActivityRecord,
  ProjectRecord,
  ProjectChecklistItemRecord,
  ProjectSubmissionRecord,
  PeerReviewRequestRecord,
  PeerReviewRecord,
  PeerSessionRecord,
  InterviewRecord,
  ShortRecord,
  ModerationReportRecord,
} from './types.ts';

export class StoreConstraintError extends Error {
  constructor(message: string, public readonly code: 'UNIQUE' | 'NOT_FOUND' | 'FK' = 'UNIQUE') {
    super(message);
    this.name = 'StoreConstraintError';
  }
}

export interface DeleteUserResult {
  deleted: boolean;
  notFound?: boolean;
  dependencies?: { attempts: number; assessments: number; jobs: number };
  removedAttempts?: number;
  reassignedAssessments?: number;
  reassignedJobs?: number;
}

export interface WaslStore {
  readonly engine: 'postgres-typeorm' | 'in-memory';

  // Roles
  listRoles(): Promise<RoleRecord[]>;
  findRoleByName(name: RoleName): Promise<RoleRecord | null>;
  findRoleById(id: number): Promise<RoleRecord | null>;
  createRole(input: { name: RoleName; description: string }): Promise<RoleRecord>;

  // Users & Profiles
  listUsers(): Promise<UserRecord[]>;
  findUserByEmail(email: string): Promise<UserRecord | null>;
  findUserById(id: number): Promise<UserRecord | null>;
  createUser(input: {
    email: string;
    passwordHash: string;
    roleId: number;
    status?: UserStatus;
  }): Promise<UserRecord>;
  updateUser(
      id: number,
      patch: Partial<Pick<UserRecord, 'roleId' | 'status' | 'lastLoginAt'>>
  ): Promise<UserRecord | null>;
  updateUserPassword(id: number, passwordHash: string): Promise<UserRecord | null>;
  deleteUser(
      id: number,
      opts?: { force?: boolean; reassignToUserId?: number }
  ): Promise<DeleteUserResult>;
  findProfileByUserId(userId: number): Promise<UserProfileRecord | null>;
  listProfiles(): Promise<UserProfileRecord[]>;
  createProfile(input: {
    userId: number;
    displayName: string;
    bio?: string;
    avatarUrl?: string | null;
    location?: string | null;
    organization?: string | null;
    skills?: string[];
  }): Promise<UserProfileRecord>;
  updateProfile(
    userId: number,
    patch: Partial<
      Pick<UserProfileRecord, 'displayName' | 'bio' | 'avatarUrl' | 'location' | 'organization' | 'skills'>
    >
  ): Promise<UserProfileRecord | null>;

  addPeerPoints(userId: number, delta: number): Promise<number>;

  // Categories
  listCategories(): Promise<CategoryRecord[]>;
  findCategoryById(id: number): Promise<CategoryRecord | null>;
  findCategoryByName(name: string): Promise<CategoryRecord | null>;
  createCategory(input: { name: string; description: string }): Promise<CategoryRecord>;

  // Assessments
  listAssessments(): Promise<AssessmentRecord[]>;
  findAssessmentById(id: number): Promise<AssessmentRecord | null>;
  createAssessment(input: {
    title: string;
    description: string;
    type: AssessmentType;
    difficulty: AssessmentDifficulty;
    categoryId: number;
    ownerId: number;
    status?: AssessmentStatus;
    capacity?: number | null;
    attemptLimit?: number;
    timeLimitMinutes?: number | null;
    startAt?: Date | null;
    endAt?: Date | null;
    mediaUrl?: string | null;
  }): Promise<AssessmentRecord>;
  updateAssessment(
    id: number,
    patch: Partial<
      Pick<
        AssessmentRecord,
        | 'title'
        | 'description'
        | 'type'
        | 'difficulty'
        | 'categoryId'
        | 'status'
        | 'capacity'
        | 'attemptLimit'
        | 'timeLimitMinutes'
        | 'startAt'
        | 'endAt'
        | 'mediaUrl'
      >
    >
  ): Promise<AssessmentRecord | null>;
  deleteAssessment(id: number): Promise<boolean>;

  // Questions & Options
  listQuestionsByAssessment(assessmentId: number): Promise<QuestionRecord[]>;
  findQuestionById(id: number): Promise<QuestionRecord | null>;
  createQuestion(input: {
    assessmentId: number;
    prompt: string;
    questionType: QuestionType;
    points: number;
    position: number;
    codeLanguage?: string | null;
    starterCode?: string | null;
  }): Promise<QuestionRecord>;
  listOptionsByQuestion(questionId: number): Promise<QuestionOptionRecord[]>;
  listOptionsByQuestionIds(questionIds: number[]): Promise<QuestionOptionRecord[]>;
  createOption(input: {
    questionId: number;
    optionText: string;
    position: number;
    isCorrect: boolean;
  }): Promise<QuestionOptionRecord>;

  // Attempts & Answers
  listAttempts(): Promise<AssessmentAttemptRecord[]>;
  listAttemptsByAssessment(assessmentId: number): Promise<AssessmentAttemptRecord[]>;
  listAttemptsByStudent(studentId: number): Promise<AssessmentAttemptRecord[]>;
  findAttemptById(id: number): Promise<AssessmentAttemptRecord | null>;
  createAttempt(input: {
    assessmentId: number;
    studentId: number;
    attemptNumber: number;
    status?: AttemptStatus;
    startedAt?: Date;
    maxScore?: number | null;
  }): Promise<AssessmentAttemptRecord>;
  updateAttempt(
    id: number,
    patch: Partial<
      Pick<AssessmentAttemptRecord, 'status' | 'submittedAt' | 'score' | 'maxScore' | 'feedback'>
    >
  ): Promise<AssessmentAttemptRecord | null>;
  listAnswersByAttempt(attemptId: number): Promise<AnswerRecord[]>;
  upsertAnswer(input: {
    attemptId: number;
    questionId: number;
    selectedOptionId?: number | null;
    answerText?: string | null;
    codeSubmission?: string | null;
    awardedPoints?: number | null;
    feedback?: string | null;
  }): Promise<AnswerRecord>;

  // Courses & Lessons & Enrollments
  listCourses(): Promise<CourseRecord[]>;
  findCourseById(id: number): Promise<CourseRecord | null>;
  findCourseBySlug(slug: string): Promise<CourseRecord | null>;
  createCourse(input: {
    slug: string;
    title: string;
    description: string;
    category: string;
    level: CourseLevel;
    gradient: string;
    instructor: string;
    tags?: string[];
    eta?: string;
    status?: CourseStatus;
    position?: number;
  }): Promise<CourseRecord>;
  deleteCourse(id: number): Promise<boolean>;

  listLessonsByCourse(courseId: number): Promise<LessonRecord[]>;
  createLesson(input: {
    courseId: number;
    position: number;
    title: string;
    description: string;
    type: LessonType;
    durationMin: number;
    meta: string;
    contentUrl?: string | null;
  }): Promise<LessonRecord>;

  listEnrollmentsByUser(userId: number): Promise<EnrollmentRecord[]>;
  findEnrollment(userId: number, courseId: number): Promise<EnrollmentRecord | null>;
  createEnrollment(input: { userId: number; courseId: number }): Promise<EnrollmentRecord>;
  updateEnrollmentProgress(
      enrollmentId: number,
      patch: { completedLessonIds?: number[]; lastViewedLessonId?: number | null }
  ): Promise<EnrollmentRecord | null>;

  // Quiz
  listQuizActivitiesByUser(userId: number): Promise<QuizActivityRecord[]>;
  createQuizActivity(input: { userId: number; questionId: number; pickedIndex: number; correct: boolean }): Promise<QuizActivityRecord>;

  // Projects
  listProjects(): Promise<ProjectRecord[]>;
  findProjectById(id: number): Promise<ProjectRecord | null>;
  createProject(input: { title: string; brief: string; category: string; difficulty: string; gradient: string; position?: number; deliverables?: string[] }): Promise<ProjectRecord>;
  deleteProject(id: number): Promise<boolean>;
  listChecklistByProject(projectId: number): Promise<ProjectChecklistItemRecord[]>;
  createChecklistItem(input: { projectId: number; label: string; position: number }): Promise<ProjectChecklistItemRecord>;
  listSubmissionsByUser(userId: number): Promise<ProjectSubmissionRecord[]>;
  findSubmission(userId: number, projectId: number): Promise<ProjectSubmissionRecord | null>;
  createSubmission(input: { userId: number; projectId: number }): Promise<ProjectSubmissionRecord>;
  updateSubmission(id: number, patch: Partial<Pick<ProjectSubmissionRecord, 'checklistDone' | 'repoUrl' | 'notes' | 'status' | 'submittedAt'>>): Promise<ProjectSubmissionRecord | null>;

  // Peer reviews
  listReviewRequests(): Promise<PeerReviewRequestRecord[]>;
  findReviewRequestById(id: number): Promise<PeerReviewRequestRecord | null>;
  createReviewRequest(input: { authorId: number; projectTitle: string; summary: string; category: string; pointsOffered: number }): Promise<PeerReviewRequestRecord>;
  updateReviewRequest(id: number, patch: Partial<Pick<PeerReviewRequestRecord, 'status'>>): Promise<PeerReviewRequestRecord | null>;
  listReviewsByReviewer(userId: number): Promise<PeerReviewRecord[]>;
  findReviewByRequest(requestId: number): Promise<PeerReviewRecord | null>;
  createReview(input: { requestId: number; reviewerId: number; scores: Record<string, number>; feedback: string; pointsAwarded: number; avgScore: number }): Promise<PeerReviewRecord>;

  // Peer sessions
  listSessionsByUser(userId: number): Promise<PeerSessionRecord[]>;
  createSession(input: { teacherId: number; studentId: number; topic: string; day: string; slot: string; durationMin: number; cost: number }): Promise<PeerSessionRecord>;
  updateSession(id: number, patch: Partial<Pick<PeerSessionRecord, 'status'>>): Promise<PeerSessionRecord | null>;

  // Notifications
  listNotificationsByRecipient(recipientId: number): Promise<NotificationRecord[]>;
  findNotificationById(id: number): Promise<NotificationRecord | null>;
  createNotification(input: {
    recipientId: number;
    type: NotificationType;
    title: string;
    message: string;
    relatedAssessmentId?: number | null;
  }): Promise<NotificationRecord>;
  markNotificationRead(id: number, recipientId: number): Promise<NotificationRecord | null>;

  // HR Jobs & Candidates
  listJobs(): Promise<JobRecord[]>;

  listShorts(): Promise<ShortRecord[]>;
  findShortById(id: number): Promise<ShortRecord | null>;
  listShortsByAuthor(authorId: number): Promise<ShortRecord[]>;
  createShort(input: {
    authorId: number;
    title: string;
    category: string;
    duration?: string;
    youtubeId?: string | null;
    caption?: string;
    status?: 'published' | 'draft' | 'processing';
  }): Promise<ShortRecord>;
  updateShortStatus(
      id: number,
      status: 'published' | 'draft' | 'processing'
  ): Promise<ShortRecord | null>;
  incrementShortViews(id: number): Promise<ShortRecord | null>;
  incrementShortLikes(id: number, delta: number): Promise<ShortRecord | null>;
  deleteShort(id: number): Promise<boolean>;

  findJobById(id: number): Promise<JobRecord | null>;

  createJob(input: {
    title: string;
    department: string;
    location: string;
    employmentType?: string;
    status?: JobStatus;
    ownerId: number;
    description?: string;
    salary?: string | null;
  }): Promise<JobRecord>;

  deleteJob(id: number): Promise<boolean>;

  listCandidates(): Promise<CandidateRecord[]>;
  findCandidateById(id: number): Promise<CandidateRecord | null>;
  createCandidate(input: {
    jobId: number;
    name: string;
    email: string;
    roleTitle: string;
    stage?: CandidateStage;
    matchScore?: number;
    notes?: string | null;
  }): Promise<CandidateRecord>;
  updateCandidate(
    id: number,
    patch: Partial<Pick<CandidateRecord, 'stage' | 'notes' | 'matchScore'>>
  ): Promise<CandidateRecord | null>;

  updateJob(
      id: number,
      patch: Partial<Pick<JobRecord, 'title' | 'department' | 'location' | 'employmentType' | 'status' | 'description' | 'salary'>>
  ): Promise<JobRecord | null>;

  // Interviews
  listInterviews(): Promise<InterviewRecord[]>;
  findInterviewById(id: number): Promise<InterviewRecord | null>;
  createInterview(input: {
    candidateId: number; role: string; type: string; interviewer: string;
    day: string; month: string; time: string; duration: string;
    meetingRoom: string; status?: 'today' | 'scheduled' | 'completed';
  }): Promise<InterviewRecord>;
  updateInterview(
      id: number,
      patch: Partial<Pick<InterviewRecord, 'status' | 'day' | 'month' | 'time' | 'meetingRoom'>>
  ): Promise<InterviewRecord | null>;

  // Audit Logs
  listAuditLogs(limit?: number): Promise<AuditLogRecord[]>;
  createAuditLog(input: {
    actorId: number | null;
    actorEmail: string | null;
    action: string;
    entityType: string;
    entityId?: string | null;
    metadata?: Record<string, unknown>;
  }): Promise<AuditLogRecord>;

  // Moderation
  listModerationReports(): Promise<ModerationReportRecord[]>;
  findModerationReportById(id: number): Promise<ModerationReportRecord | null>;
  createModerationReport(input: {
    reporterId?: number | null;
    targetType: 'Short' | 'Project' | 'Assessment' | 'Post' | 'Course';
    targetId?: number | null;
    targetTitle: string;
    reason: string;
    excerpt?: string;
    status?: 'pending' | 'flagged' | 'resolved';
  }): Promise<ModerationReportRecord>;
  updateModerationReport(
      id: number,
      patch: Partial<Pick<ModerationReportRecord, 'status'>>
  ): Promise<ModerationReportRecord | null>;

  // ── Courses / Lessons / Enrollments ─────────────────
  listCourses(): Promise<CourseRecord[]>;
  findCourseById(id: number): Promise<CourseRecord | null>;
  findCourseBySlug(slug: string): Promise<CourseRecord | null>;
  createCourse(input: {
    slug: string;
    title: string;
    description: string;
    category: string;
    level: CourseLevel;
    gradient: string;
    instructor: string;
    tags?: string[];
    eta?: string;
    status?: CourseStatus;
    position?: number;
  }): Promise<CourseRecord>;

  listLessonsByCourse(courseId: number): Promise<LessonRecord[]>;
  createLesson(input: {
    courseId: number;
    position: number;
    title: string;
    description: string;
    type: LessonType;
    durationMin: number;
    meta: string;
    contentUrl?: string | null;
  }): Promise<LessonRecord>;

  listEnrollmentsByUser(userId: number): Promise<EnrollmentRecord[]>;
  findEnrollment(userId: number, courseId: number): Promise<EnrollmentRecord | null>;
  createEnrollment(input: { userId: number; courseId: number }): Promise<EnrollmentRecord>;
  updateEnrollmentProgress(
      enrollmentId: number,
      patch: { completedLessonIds?: number[]; lastViewedLessonId?: number | null }
  ): Promise<EnrollmentRecord | null>;
}

const clone = <T>(row: T): T => structuredClone(row);

class MemoryWaslStore implements WaslStore {
  readonly engine = 'in-memory' as const;

  private seq = {
    role: 1,
    user: 1,
    profile: 1,
    category: 1,
    assessment: 1,
    question: 1,
    option: 1,
    attempt: 1,
    answer: 1,
    notification: 1,
    job: 1,
    candidate: 1,
    audit: 1,
  };

  private seqCourse = 1;
  private seqLesson = 1;
  private seqEnrollment = 1;
  private roles: RoleRecord[] = [];
  private users: UserRecord[] = [];
  private profiles: UserProfileRecord[] = [];
  private categories: CategoryRecord[] = [];
  private assessments: AssessmentRecord[] = [];
  private questions: QuestionRecord[] = [];
  private options: QuestionOptionRecord[] = [];
  private attempts: AssessmentAttemptRecord[] = [];
  private answers: AnswerRecord[] = [];
  private notifications: NotificationRecord[] = [];
  private jobs: JobRecord[] = [];
  private candidates: CandidateRecord[] = [];
  private auditLogs: AuditLogRecord[] = [];
  private seqQuizActivity = 1;
  private quizActivities: QuizActivityRecord[] = [];
  private seqProject = 1;
  private seqChecklistItem = 1;
  private seqProjectSubmission = 1;
  private projects: ProjectRecord[] = [];
  private checklistItems: ProjectChecklistItemRecord[] = [];
  private projectSubmissions: ProjectSubmissionRecord[] = [];
  private seqPeerReviewRequest = 1;
  private seqPeerReview = 1;
  private peerReviewRequests: PeerReviewRequestRecord[] = [];
  private peerReviews: PeerReviewRecord[] = [];
  private seqPeerSession = 1;
  private peerSessions: PeerSessionRecord[] = [];
  private seqInterview = 1;
  private interviews: InterviewRecord[] = [];
  private seqModeration = 1;
  private moderationReports: ModerationReportRecord[] = [];

  async listRoles(): Promise<RoleRecord[]> {
    return this.roles.map(clone);
  }
  async findRoleByName(name: RoleName): Promise<RoleRecord | null> {
    const found = this.roles.find((r) => r.name === name);
    return found ? clone(found) : null;
  }
  async findRoleById(id: number): Promise<RoleRecord | null> {
    const found = this.roles.find((r) => r.id === id);
    return found ? clone(found) : null;
  }
  async createRole(input: { name: RoleName; description: string }): Promise<RoleRecord> {
    if (this.roles.some((r) => r.name === input.name)) {
      throw new StoreConstraintError(`Role '${input.name}' already exists`, 'UNIQUE');
    }
    const row: RoleRecord = {
      id: this.seq.role++,
      name: input.name,
      description: input.description,
      createdAt: new Date(),
    };
    this.roles.push(row);
    return clone(row);
  }

  async listUsers(): Promise<UserRecord[]> {
    return this.users.map(clone);
  }
  async findUserByEmail(email: string): Promise<UserRecord | null> {
    const normalized = email.trim().toLowerCase();
    const found = this.users.find((u) => u.email === normalized);
    return found ? clone(found) : null;
  }
  async findUserById(id: number): Promise<UserRecord | null> {
    const found = this.users.find((u) => u.id === id);
    return found ? clone(found) : null;
  }
  async createUser(input: {
    email: string;
    passwordHash: string;
    roleId: number;
    status?: UserStatus;
  }): Promise<UserRecord> {
    const normalized = input.email.trim().toLowerCase();
    if (this.users.some((u) => u.email === normalized)) {
      throw new StoreConstraintError('An account with this email already exists', 'UNIQUE');
    }
    if (!this.roles.some((r) => r.id === input.roleId)) {
      throw new StoreConstraintError('Referenced role does not exist', 'FK');
    }
    const now = new Date();
    const row: UserRecord = {
      id: this.seq.user++,
      email: normalized,
      passwordHash: input.passwordHash,
      roleId: input.roleId,
      status: input.status ?? 'ACTIVE',
      lastLoginAt: null,
      createdAt: now,
      updatedAt: now,
    };
    this.users.push(row);
    return clone(row);
  }
  async updateUser(
    id: number,
    patch: Partial<Pick<UserRecord, 'roleId' | 'status' | 'lastLoginAt'>>
  ): Promise<UserRecord | null> {
    const row = this.users.find((u) => u.id === id);
    if (!row) return null;
    if (patch.roleId !== undefined) {
      if (!this.roles.some((r) => r.id === patch.roleId)) {
        throw new StoreConstraintError('Referenced role does not exist', 'FK');
      }
      row.roleId = patch.roleId;
    }
    if (patch.status !== undefined) row.status = patch.status;
    if (patch.lastLoginAt !== undefined) row.lastLoginAt = patch.lastLoginAt;
    row.updatedAt = new Date();
    return clone(row);
  }

  async updateUserPassword(id: number, passwordHash: string): Promise<UserRecord | null> {
    const row = this.users.find((u) => u.id === id);
    if (!row) return null;
    row.passwordHash = passwordHash;
    row.updatedAt = new Date();
    return clone(row);
  }

  async deleteUser(
      id: number,
      opts?: { force?: boolean; reassignToUserId?: number }
  ): Promise<DeleteUserResult> {
    const idx = this.users.findIndex((u) => u.id === id);
    if (idx === -1) return { deleted: false, notFound: true };

    const attempts = this.attempts.filter((a) => a.studentId === id).length;
    const assessments = this.assessments.filter((a) => a.ownerId === id).length;
    const jobs = this.jobs.filter((j) => j.ownerId === id).length;

    if (!opts?.force && attempts + assessments + jobs > 0) {
      return { deleted: false, dependencies: { attempts, assessments, jobs } };
    }

    if (opts?.force && (!opts.reassignToUserId || opts.reassignToUserId === id)) {
      // Force without a valid reassign target — nothing we can safely do
      return { deleted: false, dependencies: { attempts, assessments, jobs } };
    }

    let removedAttempts = 0;
    let reassignedAssessments = 0;
    let reassignedJobs = 0;

    if (opts?.force) {
      const target = opts.reassignToUserId!;
      this.assessments.forEach((a) => {
        if (a.ownerId === id) { a.ownerId = target; reassignedAssessments++; }
      });
      this.jobs.forEach((j) => {
        if (j.ownerId === id) { j.ownerId = target; reassignedJobs++; }
      });
      const attemptIds = new Set(
          this.attempts.filter((a) => a.studentId === id).map((a) => a.id)
      );
      this.answers = this.answers.filter((a) => !attemptIds.has(a.attemptId));
      this.attempts = this.attempts.filter((a) => a.studentId !== id);
      removedAttempts = attemptIds.size;
    }

    this.profiles = this.profiles.filter((p) => p.userId !== id);
    this.enrollments = this.enrollments.filter((e) => e.userId !== id);
    this.quizActivities = this.quizActivities.filter((q) => q.userId !== id);
    this.projectSubmissions = this.projectSubmissions.filter((s) => s.userId !== id);
    this.notifications = this.notifications.filter((n) => n.recipientId !== id);
    this.peerReviewRequests = this.peerReviewRequests.filter((r) => r.authorId !== id);
    this.peerReviews = this.peerReviews.filter((r) => r.reviewerId !== id);
    this.peerSessions = this.peerSessions.filter(
        (s) => s.teacherId !== id && s.studentId !== id
    );
    this.auditLogs.forEach((l) => { if (l.actorId === id) l.actorId = null; });

    this.users.splice(idx, 1);
    return { deleted: true, removedAttempts, reassignedAssessments, reassignedJobs };
  }

  async findProfileByUserId(userId: number): Promise<UserProfileRecord | null> {
    const found = this.profiles.find((p) => p.userId === userId);
    return found ? clone(found) : null;
  }
  async listProfiles(): Promise<UserProfileRecord[]> {
    return this.profiles.map(clone);
  }
  async createProfile(input: {
    userId: number;
    displayName: string;
    bio?: string;
    avatarUrl?: string | null;
    location?: string | null;
    organization?: string | null;
    skills?: string[];
  }): Promise<UserProfileRecord> {
    if (this.profiles.some((p) => p.userId === input.userId)) {
      throw new StoreConstraintError('Profile already exists for this user', 'UNIQUE');
    }
    if (!this.users.some((u) => u.id === input.userId)) {
      throw new StoreConstraintError('Referenced user does not exist', 'FK');
    }
    const now = new Date();
    const row: UserProfileRecord = {
      id: this.seq.profile++,
      userId: input.userId,
      displayName: input.displayName,
      bio: input.bio ?? '',
      avatarUrl: input.avatarUrl ?? null,
      location: input.location ?? null,
      organization: input.organization ?? null,
      skills: input.skills ? [...input.skills] : [],
      peerPoints: 0,
      createdAt: now,
      updatedAt: now,
    };
    this.profiles.push(row);
    return clone(row);
  }
  async updateProfile(
    userId: number,
    patch: Partial<
      Pick<UserProfileRecord, 'displayName' | 'bio' | 'avatarUrl' | 'location' | 'organization' | 'skills'>
    >
  ): Promise<UserProfileRecord | null> {
    const row = this.profiles.find((p) => p.userId === userId);
    if (!row) return null;
    if (patch.displayName !== undefined) row.displayName = patch.displayName;
    if (patch.bio !== undefined) row.bio = patch.bio;
    if (patch.avatarUrl !== undefined) row.avatarUrl = patch.avatarUrl;
    if (patch.location !== undefined) row.location = patch.location;
    if (patch.organization !== undefined) row.organization = patch.organization;
    if (patch.skills !== undefined) row.skills = [...patch.skills];
    row.updatedAt = new Date();
    return clone(row);
  }

  async addPeerPoints(userId: number, delta: number): Promise<number> {
    const row = this.profiles.find((p) => p.userId === userId);
    if (!row) return 0;
    row.peerPoints = Math.max(0, row.peerPoints + delta);
    row.updatedAt = new Date();
    return row.peerPoints;
  }

  async listCategories(): Promise<CategoryRecord[]> {
    return this.categories.map(clone);
  }
  async findCategoryById(id: number): Promise<CategoryRecord | null> {
    const found = this.categories.find((c) => c.id === id);
    return found ? clone(found) : null;
  }
  async findCategoryByName(name: string): Promise<CategoryRecord | null> {
    const lower = name.trim().toLowerCase();
    const found = this.categories.find((c) => c.name.toLowerCase() === lower);
    return found ? clone(found) : null;
  }
  async createCategory(input: { name: string; description: string }): Promise<CategoryRecord> {
    const lower = input.name.trim().toLowerCase();
    if (this.categories.some((c) => c.name.toLowerCase() === lower)) {
      throw new StoreConstraintError(`Category '${input.name}' already exists`, 'UNIQUE');
    }
    const now = new Date();
    const row: CategoryRecord = {
      id: this.seq.category++,
      name: input.name.trim(),
      description: input.description.trim(),
      createdAt: now,
      updatedAt: now,
    };
    this.categories.push(row);
    return clone(row);
  }

  async listAssessments(): Promise<AssessmentRecord[]> {
    return this.assessments.map(clone);
  }
  async findAssessmentById(id: number): Promise<AssessmentRecord | null> {
    const found = this.assessments.find((a) => a.id === id);
    return found ? clone(found) : null;
  }
  async createAssessment(input: {
    title: string;
    description: string;
    type: AssessmentType;
    difficulty: AssessmentDifficulty;
    categoryId: number;
    ownerId: number;
    status?: AssessmentStatus;
    capacity?: number | null;
    attemptLimit?: number;
    timeLimitMinutes?: number | null;
    startAt?: Date | null;
    endAt?: Date | null;
    mediaUrl?: string | null;
  }): Promise<AssessmentRecord> {
    if (!this.categories.some((c) => c.id === input.categoryId)) {
      throw new StoreConstraintError('Referenced category does not exist', 'FK');
    }
    if (!this.users.some((u) => u.id === input.ownerId)) {
      throw new StoreConstraintError('Referenced owner does not exist', 'FK');
    }
    const now = new Date();
    const row: AssessmentRecord = {
      id: this.seq.assessment++,
      title: input.title,
      description: input.description,
      type: input.type,
      difficulty: input.difficulty,
      categoryId: input.categoryId,
      ownerId: input.ownerId,
      status: input.status ?? 'DRAFT',
      capacity: input.capacity ?? null,
      attemptLimit: input.attemptLimit ?? 3,
      timeLimitMinutes: input.timeLimitMinutes ?? null,
      startAt: input.startAt ?? null,
      endAt: input.endAt ?? null,
      mediaUrl: input.mediaUrl ?? null,
      createdAt: now,
      updatedAt: now,
    };
    this.assessments.push(row);
    return clone(row);
  }
  async updateAssessment(
    id: number,
    patch: Partial<
      Pick<
        AssessmentRecord,
        | 'title'
        | 'description'
        | 'type'
        | 'difficulty'
        | 'categoryId'
        | 'status'
        | 'capacity'
        | 'attemptLimit'
        | 'timeLimitMinutes'
        | 'startAt'
        | 'endAt'
        | 'mediaUrl'
      >
    >
  ): Promise<AssessmentRecord | null> {
    const row = this.assessments.find((a) => a.id === id);
    if (!row) return null;
    if (patch.categoryId !== undefined && !this.categories.some((c) => c.id === patch.categoryId)) {
      throw new StoreConstraintError('Referenced category does not exist', 'FK');
    }
    Object.assign(row, patch, { updatedAt: new Date() });
    return clone(row);
  }
  async deleteAssessment(id: number): Promise<boolean> {
    const index = this.assessments.findIndex((a) => a.id === id);
    if (index === -1) return false;
    if (this.attempts.some((att) => att.assessmentId === id)) {
      throw new StoreConstraintError(
        'Cannot delete an assessment with existing learner attempts. Archive it instead.',
        'FK'
      );
    }
    const questionIds = new Set(this.questions.filter((q) => q.assessmentId === id).map((q) => q.id));
    this.options = this.options.filter((opt) => !questionIds.has(opt.questionId));
    this.questions = this.questions.filter((q) => q.assessmentId !== id);
    this.assessments.splice(index, 1);
    return true;
  }

  async listQuestionsByAssessment(assessmentId: number): Promise<QuestionRecord[]> {
    return this.questions
      .filter((q) => q.assessmentId === assessmentId)
      .sort((a, b) => a.position - b.position || a.id - b.id)
      .map(clone);
  }
  async findQuestionById(id: number): Promise<QuestionRecord | null> {
    const found = this.questions.find((q) => q.id === id);
    return found ? clone(found) : null;
  }
  async createQuestion(input: {
    assessmentId: number;
    prompt: string;
    questionType: QuestionType;
    points: number;
    position: number;
    codeLanguage?: string | null;
    starterCode?: string | null;
  }): Promise<QuestionRecord> {
    if (!this.assessments.some((a) => a.id === input.assessmentId)) {
      throw new StoreConstraintError('Referenced assessment does not exist', 'FK');
    }
    const now = new Date();
    const row: QuestionRecord = {
      id: this.seq.question++,
      assessmentId: input.assessmentId,
      prompt: input.prompt,
      questionType: input.questionType,
      points: input.points,
      position: input.position,
      codeLanguage: input.codeLanguage ?? null,
      starterCode: input.starterCode ?? null,
      createdAt: now,
      updatedAt: now,
    };
    this.questions.push(row);
    return clone(row);
  }
  async listOptionsByQuestion(questionId: number): Promise<QuestionOptionRecord[]> {
    return this.options
      .filter((o) => o.questionId === questionId)
      .sort((a, b) => a.position - b.position || a.id - b.id)
      .map(clone);
  }
  async listOptionsByQuestionIds(questionIds: number[]): Promise<QuestionOptionRecord[]> {
    const idSet = new Set(questionIds);
    return this.options
      .filter((o) => idSet.has(o.questionId))
      .sort((a, b) => a.position - b.position || a.id - b.id)
      .map(clone);
  }
  async createOption(input: {
    questionId: number;
    optionText: string;
    position: number;
    isCorrect: boolean;
  }): Promise<QuestionOptionRecord> {
    if (!this.questions.some((q) => q.id === input.questionId)) {
      throw new StoreConstraintError('Referenced question does not exist', 'FK');
    }
    const row: QuestionOptionRecord = {
      id: this.seq.option++,
      questionId: input.questionId,
      optionText: input.optionText,
      position: input.position,
      isCorrect: input.isCorrect,
      createdAt: new Date(),
    };
    this.options.push(row);
    return clone(row);
  }

  async listAttempts(): Promise<AssessmentAttemptRecord[]> {
    return this.attempts.map(clone);
  }
  async listAttemptsByAssessment(assessmentId: number): Promise<AssessmentAttemptRecord[]> {
    return this.attempts
      .filter((a) => a.assessmentId === assessmentId)
      .sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime())
      .map(clone);
  }
  async listAttemptsByStudent(studentId: number): Promise<AssessmentAttemptRecord[]> {
    return this.attempts
      .filter((a) => a.studentId === studentId)
      .sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime())
      .map(clone);
  }
  async findAttemptById(id: number): Promise<AssessmentAttemptRecord | null> {
    const found = this.attempts.find((a) => a.id === id);
    return found ? clone(found) : null;
  }
  async createAttempt(input: {
    assessmentId: number;
    studentId: number;
    attemptNumber: number;
    status?: AttemptStatus;
    startedAt?: Date;
    maxScore?: number | null;
  }): Promise<AssessmentAttemptRecord> {
    if (
      this.attempts.some(
        (a) =>
          a.assessmentId === input.assessmentId &&
          a.studentId === input.studentId &&
          a.attemptNumber === input.attemptNumber
      )
    ) {
      throw new StoreConstraintError('Duplicate attempt number for assessment and student', 'UNIQUE');
    }
    const now = new Date();
    const row: AssessmentAttemptRecord = {
      id: this.seq.attempt++,
      assessmentId: input.assessmentId,
      studentId: input.studentId,
      attemptNumber: input.attemptNumber,
      status: input.status ?? 'IN_PROGRESS',
      startedAt: input.startedAt ?? now,
      submittedAt: null,
      score: null,
      maxScore: input.maxScore ?? null,
      feedback: null,
      createdAt: now,
      updatedAt: now,
    };
    this.attempts.push(row);
    return clone(row);
  }
  async updateAttempt(
    id: number,
    patch: Partial<
      Pick<AssessmentAttemptRecord, 'status' | 'submittedAt' | 'score' | 'maxScore' | 'feedback'>
    >
  ): Promise<AssessmentAttemptRecord | null> {
    const row = this.attempts.find((a) => a.id === id);
    if (!row) return null;
    Object.assign(row, patch, { updatedAt: new Date() });
    return clone(row);
  }
  async listAnswersByAttempt(attemptId: number): Promise<AnswerRecord[]> {
    return this.answers.filter((a) => a.attemptId === attemptId).map(clone);
  }
  async upsertAnswer(input: {
    attemptId: number;
    questionId: number;
    selectedOptionId?: number | null;
    answerText?: string | null;
    codeSubmission?: string | null;
    awardedPoints?: number | null;
    feedback?: string | null;
  }): Promise<AnswerRecord> {
    const existing = this.answers.find(
      (a) => a.attemptId === input.attemptId && a.questionId === input.questionId
    );
    const now = new Date();
    if (existing) {
      existing.selectedOptionId = input.selectedOptionId ?? null;
      existing.answerText = input.answerText ?? null;
      existing.codeSubmission = input.codeSubmission ?? null;
      existing.awardedPoints = input.awardedPoints ?? null;
      existing.feedback = input.feedback ?? null;
      existing.updatedAt = now;
      return clone(existing);
    }
    const row: AnswerRecord = {
      id: this.seq.answer++,
      attemptId: input.attemptId,
      questionId: input.questionId,
      selectedOptionId: input.selectedOptionId ?? null,
      answerText: input.answerText ?? null,
      codeSubmission: input.codeSubmission ?? null,
      awardedPoints: input.awardedPoints ?? null,
      feedback: input.feedback ?? null,
      createdAt: now,
      updatedAt: now,
    };
    this.answers.push(row);
    return clone(row);
  }

  async listNotificationsByRecipient(recipientId: number): Promise<NotificationRecord[]> {
    return this.notifications
      .filter((n) => n.recipientId === recipientId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map(clone);
  }
  async findNotificationById(id: number): Promise<NotificationRecord | null> {
    const found = this.notifications.find((n) => n.id === id);
    return found ? clone(found) : null;
  }
  async createNotification(input: {
    recipientId: number;
    type: NotificationType;
    title: string;
    message: string;
    relatedAssessmentId?: number | null;
  }): Promise<NotificationRecord> {
    const row: NotificationRecord = {
      id: this.seq.notification++,
      recipientId: input.recipientId,
      type: input.type,
      title: input.title,
      message: input.message,
      relatedAssessmentId: input.relatedAssessmentId ?? null,
      isRead: false,
      createdAt: new Date(),
    };
    this.notifications.push(row);
    return clone(row);
  }
  async markNotificationRead(id: number, recipientId: number): Promise<NotificationRecord | null> {
    const found = this.notifications.find((n) => n.id === id && n.recipientId === recipientId);
    if (!found) return null;
    found.isRead = true;
    return clone(found);
  }

  async listJobs(): Promise<JobRecord[]> {
    return [...this.jobs].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).map(clone);
  }

  private shorts: ShortRecord[] = [];
  private seqShort = 1;

  async listShorts(): Promise<ShortRecord[]> {
    return [...this.shorts].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).map(clone);
  }

  async findShortById(id: number): Promise<ShortRecord | null> {
    const f = this.shorts.find((s) => s.id === id);
    return f ? clone(f) : null;
  }

  async listShortsByAuthor(authorId: number): Promise<ShortRecord[]> {
    return [...this.shorts]
        .filter((s) => s.authorId === authorId)
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .map(clone);
  }

  async createShort(input: {
    authorId: number; title: string; category: string;
    duration?: string; youtubeId?: string | null;
    caption?: string; status?: 'published' | 'draft' | 'processing';
  }): Promise<ShortRecord> {
    if (!this.users.some((u) => u.id === input.authorId)) {
      throw new StoreConstraintError('Referenced author does not exist', 'FK');
    }
    const now = new Date();
    const row: ShortRecord = {
      id: this.seqShort++,
      authorId: input.authorId,
      title: input.title,
      category: input.category,
      duration: input.duration ?? '0:45',
      youtubeId: input.youtubeId ?? null,
      caption: input.caption ?? '',
      status: input.status ?? 'published',
      views: 0,
      likes: 0,
      saves: 0,
      createdAt: now,
      updatedAt: now,
    };
    this.shorts.push(row);
    return clone(row);
  }

  async updateShortStatus(
      id: number,
      status: 'published' | 'draft' | 'processing'
  ): Promise<ShortRecord | null> {
    const row = this.shorts.find((s) => s.id === id);
    if (!row) return null;
    row.status = status;
    row.updatedAt = new Date();
    return clone(row);
  }

  async incrementShortViews(id: number): Promise<ShortRecord | null> {
    const row = this.shorts.find((s) => s.id === id);
    if (!row) return null;
    row.views += 1;
    row.updatedAt = new Date();
    return clone(row);
  }

  async incrementShortLikes(id: number, delta: number): Promise<ShortRecord | null> {
    const row = this.shorts.find((s) => s.id === id);
    if (!row) return null;
    row.likes = Math.max(0, row.likes + delta);
    row.updatedAt = new Date();
    return clone(row);
  }

  async deleteShort(id: number): Promise<boolean> {
    const idx = this.shorts.findIndex((s) => s.id === id);
    if (idx === -1) return false;
    this.shorts.splice(idx, 1);
    return true;
  }

  async findJobById(id: number): Promise<JobRecord | null> {
    const found = this.jobs.find((j) => j.id === id);
    return found ? clone(found) : null;
  }

  async createJob(input: {
    title: string;
    department: string;
    location: string;
    employmentType?: string;
    status?: JobStatus;
    ownerId: number;
    description?: string;
    salary?: string | null;
  }): Promise<JobRecord> {
    const now = new Date();
    const row: JobRecord = {
      id: this.seq.job++,
      title: input.title,
      department: input.department,
      location: input.location,
      employmentType: input.employmentType ?? 'Full-time',
      status: input.status ?? 'OPEN',
      ownerId: input.ownerId,
      description: input.description ?? '',
      salary: input.salary ?? null,
      createdAt: now,
      updatedAt: now,
    };
    this.jobs.push(row);
    return clone(row);
  }

  async updateJob(
      id: number,
      patch: Partial<Pick<JobRecord, 'title' | 'department' | 'location' | 'employmentType' | 'status' | 'description' | 'salary'>>
  ): Promise<JobRecord | null> {
    const row = this.jobs.find((j) => j.id === id);
    if (!row) return null;
    Object.assign(row, patch, { updatedAt: new Date() });
    return clone(row);
  }

  async deleteJob(id: number): Promise<boolean> {
    const idx = this.jobs.findIndex((j) => j.id === id);
    if (idx === -1) return false;

    // Cascade: remove interviews for candidates of this job, then the candidates,
    // then the job itself. Mirrors the Postgres ON DELETE CASCADE behaviour.
    const candidateIds = new Set(
        this.candidates.filter((c) => c.jobId === id).map((c) => c.id)
    );
    this.interviews = this.interviews.filter((i) => !candidateIds.has(i.candidateId));
    this.candidates = this.candidates.filter((c) => c.jobId !== id);

    this.jobs.splice(idx, 1);
    return true;
  }

  async listInterviews(): Promise<InterviewRecord[]> {
    return [...this.interviews].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).map(clone);
  }
  async findInterviewById(id: number): Promise<InterviewRecord | null> {
    const f = this.interviews.find((i) => i.id === id);
    return f ? clone(f) : null;
  }
  async createInterview(input: {
    candidateId: number; role: string; type: string; interviewer: string;
    day: string; month: string; time: string; duration: string;
    meetingRoom: string; status?: 'today' | 'scheduled' | 'completed';
  }): Promise<InterviewRecord> {
    if (!this.candidates.some((c) => c.id === input.candidateId)) {
      throw new StoreConstraintError('Referenced candidate does not exist', 'FK');
    }
    const now = new Date();
    const row: InterviewRecord = {
      id: this.seqInterview++,
      candidateId: input.candidateId,
      role: input.role,
      type: input.type,
      interviewer: input.interviewer,
      day: input.day,
      month: input.month,
      time: input.time,
      duration: input.duration,
      meetingRoom: input.meetingRoom,
      status: input.status ?? 'scheduled',
      createdAt: now,
      updatedAt: now,
    };
    this.interviews.push(row);
    return clone(row);
  }
  async updateInterview(
      id: number,
      patch: Partial<Pick<InterviewRecord, 'status' | 'day' | 'month' | 'time' | 'meetingRoom'>>
  ): Promise<InterviewRecord | null> {
    const row = this.interviews.find((i) => i.id === id);
    if (!row) return null;
    Object.assign(row, patch, { updatedAt: new Date() });
    return clone(row);
  }

  async listCandidates(): Promise<CandidateRecord[]> {
    return [...this.candidates]
      .sort((a, b) => b.matchScore - a.matchScore || b.createdAt.getTime() - a.createdAt.getTime())
      .map(clone);
  }
  async findCandidateById(id: number): Promise<CandidateRecord | null> {
    const found = this.candidates.find((c) => c.id === id);
    return found ? clone(found) : null;
  }

  async createCandidate(input: {
    jobId: number; name: string; email: string; roleTitle: string;
    stage?: CandidateStage; matchScore?: number; testScore?: number;
    skills?: string[]; location?: string | null; availability?: string | null;
    gradient?: string; notes?: string | null;
  }): Promise<CandidateRecord> {
    if (!this.jobs.some((j) => j.id === input.jobId)) {
      throw new StoreConstraintError('Referenced job does not exist', 'FK');
    }
    const now = new Date();
    const row: CandidateRecord = {
      id: this.seq.candidate++,
      jobId: input.jobId,
      name: input.name,
      email: input.email.trim().toLowerCase(),
      roleTitle: input.roleTitle,
      stage: input.stage ?? 'APPLIED',
      matchScore: input.matchScore ?? 75,
      testScore: input.testScore ?? 0,
      skills: input.skills ?? [],
      location: input.location ?? null,
      availability: input.availability ?? null,
      gradient: input.gradient ?? 'linear-gradient(135deg,#1D3E8F,#6C8BF5)',
      notes: input.notes ?? null,
      createdAt: now,
      updatedAt: now,
    };
    this.candidates.push(row);
    return clone(row);
  }

  async updateCandidate(
      id: number,
      patch: Partial<Pick<CandidateRecord,
          'stage' | 'notes' | 'matchScore' | 'testScore' | 'skills' | 'location' | 'availability' | 'gradient'>>
  ): Promise<CandidateRecord | null> {
    const found = this.candidates.find((c) => c.id === id);
    if (!found) return null;
    Object.assign(found, patch, { updatedAt: new Date() });
    return clone(found);
  }

  async listAuditLogs(limit = 100): Promise<AuditLogRecord[]> {
    return [...this.auditLogs]
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit)
      .map(clone);
  }
  async createAuditLog(input: {
    actorId: number | null;
    actorEmail: string | null;
    action: string;
    entityType: string;
    entityId?: string | null;
    metadata?: Record<string, unknown>;
  }): Promise<AuditLogRecord> {
    const row: AuditLogRecord = {
      id: this.seq.audit++,
      actorId: input.actorId,
      actorEmail: input.actorEmail,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId ?? null,
      metadata: input.metadata ? structuredClone(input.metadata) : {},
      createdAt: new Date(),
    };
    this.auditLogs.push(row);
    return clone(row);
  }

  async listModerationReports(): Promise<ModerationReportRecord[]> {
    return [...this.moderationReports]
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .map(clone);
  }

  async findModerationReportById(id: number): Promise<ModerationReportRecord | null> {
    const f = this.moderationReports.find((r) => r.id === id);
    return f ? clone(f) : null;
  }

  async createModerationReport(input: {
    reporterId?: number | null;
    targetType: 'Short' | 'Project' | 'Assessment' | 'Post' | 'Course';
    targetId?: number | null;
    targetTitle: string;
    reason: string;
    excerpt?: string;
    status?: 'pending' | 'flagged' | 'resolved';
  }): Promise<ModerationReportRecord> {
    const now = new Date();
    const row: ModerationReportRecord = {
      id: this.seqModeration++,
      reporterId: input.reporterId ?? null,
      targetType: input.targetType,
      targetId: input.targetId ?? null,
      targetTitle: input.targetTitle,
      reason: input.reason,
      excerpt: input.excerpt ?? '',
      status: input.status ?? 'pending',
      createdAt: now,
      updatedAt: now,
    };
    this.moderationReports.push(row);
    return clone(row);
  }

  async updateModerationReport(
      id: number,
      patch: Partial<Pick<ModerationReportRecord, 'status'>>
  ): Promise<ModerationReportRecord | null> {
    const row = this.moderationReports.find((r) => r.id === id);
    if (!row) return null;
    Object.assign(row, patch, { updatedAt: new Date() });
    return clone(row);
  }

  async listCourses(): Promise<CourseRecord[]> {
    return [...this.courses].sort((a, b) => a.position - b.position || a.id - b.id).map(clone);
  }
  async findCourseById(id: number): Promise<CourseRecord | null> {
    const f = this.courses.find((c) => c.id === id);
    return f ? clone(f) : null;
  }
  async findCourseBySlug(slug: string): Promise<CourseRecord | null> {
    const f = this.courses.find((c) => c.slug === slug);
    return f ? clone(f) : null;
  }
  async createCourse(input: { slug: string; title: string; description: string; category: string; level: CourseLevel; gradient: string; instructor: string; tags?: string[]; eta?: string; status?: CourseStatus; position?: number }): Promise<CourseRecord> {
    if (this.courses.some((c) => c.slug === input.slug)) throw new StoreConstraintError('Course slug already exists', 'UNIQUE');
    const now = new Date();
    const row: CourseRecord = {
      id: this.seqCourse++,
      slug: input.slug,
      title: input.title,
      description: input.description,
      category: input.category,
      level: input.level,
      gradient: input.gradient,
      instructor: input.instructor,
      tags: input.tags ?? [],
      eta: input.eta ?? '',
      status: input.status ?? 'PUBLISHED',
      position: input.position ?? 0,
      createdAt: now,
      updatedAt: now,
    };
    this.courses.push(row);
    return clone(row);
  }

  async deleteCourse(id: number): Promise<boolean> {
    const idx = this.courses.findIndex((c) => c.id === id);
    if (idx === -1) return false;
    this.lessons = this.lessons.filter((l) => l.courseId !== id);
    this.enrollments = this.enrollments.filter((e) => e.courseId !== id);
    this.courses.splice(idx, 1);
    return true;
  }

  async listLessonsByCourse(courseId: number): Promise<LessonRecord[]> {
    return this.lessons.filter((l) => l.courseId === courseId).sort((a, b) => a.position - b.position || a.id - b.id).map(clone);
  }
  async createLesson(input: { courseId: number; position: number; title: string; description: string; type: LessonType; durationMin: number; meta: string; contentUrl?: string | null }): Promise<LessonRecord> {
    if (!this.courses.some((c) => c.id === input.courseId)) throw new StoreConstraintError('Referenced course does not exist', 'FK');
    const now = new Date();
    const row: LessonRecord = {
      id: this.seqLesson++,
      courseId: input.courseId,
      position: input.position,
      title: input.title,
      description: input.description,
      type: input.type,
      durationMin: input.durationMin,
      meta: input.meta,
      contentUrl: input.contentUrl ?? null,
      createdAt: now,
      updatedAt: now,
    };
    this.lessons.push(row);
    return clone(row);
  }

  async listEnrollmentsByUser(userId: number): Promise<EnrollmentRecord[]> {
    return this.enrollments.filter((e) => e.userId === userId).map(clone);
  }
  async findEnrollment(userId: number, courseId: number): Promise<EnrollmentRecord | null> {
    const f = this.enrollments.find((e) => e.userId === userId && e.courseId === courseId);
    return f ? clone(f) : null;
  }
  async createEnrollment(input: { userId: number; courseId: number }): Promise<EnrollmentRecord> {
    if (!this.courses.some((c) => c.id === input.courseId)) throw new StoreConstraintError('Referenced course does not exist', 'FK');
    if (!this.users.some((u) => u.id === input.userId)) throw new StoreConstraintError('Referenced user does not exist', 'FK');
    const existing = this.enrollments.find((e) => e.userId === input.userId && e.courseId === input.courseId);
    if (existing) return clone(existing);
    const now = new Date();
    const row: EnrollmentRecord = {
      id: this.seqEnrollment++,
      userId: input.userId,
      courseId: input.courseId,
      completedLessonIds: [],
      lastViewedLessonId: null,
      createdAt: now,
      updatedAt: now,
    };
    this.enrollments.push(row);
    return clone(row);
  }
  async updateEnrollmentProgress(enrollmentId: number, patch: { completedLessonIds?: number[]; lastViewedLessonId?: number | null }): Promise<EnrollmentRecord | null> {
    const row = this.enrollments.find((e) => e.id === enrollmentId);
    if (!row) return null;
    if (patch.completedLessonIds !== undefined) row.completedLessonIds = [...new Set(patch.completedLessonIds)];
    if (patch.lastViewedLessonId !== undefined) row.lastViewedLessonId = patch.lastViewedLessonId;
    row.updatedAt = new Date();
    return clone(row);
  }

  // ── Quiz ────────────────────────────────────────────────────
  async listQuizActivitiesByUser(userId: number): Promise<QuizActivityRecord[]> {
    return this.quizActivities.filter((a) => a.userId === userId).map(clone);
  }
  async createQuizActivity(input: { userId: number; questionId: number; pickedIndex: number; correct: boolean }): Promise<QuizActivityRecord> {
    const row: QuizActivityRecord = { id: this.seqQuizActivity++, ...input, createdAt: new Date() };
    this.quizActivities.push(row);
    return clone(row);
  }

  // ── Projects ────────────────────────────────────────────────
  async listProjects(): Promise<ProjectRecord[]> {
    return [...this.projects].sort((a, b) => a.position - b.position || a.id - b.id).map(clone);
  }
  async findProjectById(id: number): Promise<ProjectRecord | null> {
    const f = this.projects.find((p) => p.id === id); return f ? clone(f) : null;
  }
  async createProject(input: { title: string; brief: string; category: string; difficulty: string; gradient: string; position?: number; deliverables?: string[] }): Promise<ProjectRecord> {
    const now = new Date();
    const row: ProjectRecord = {
      id: this.seqProject++, title: input.title, brief: input.brief, category: input.category,
      difficulty: input.difficulty, gradient: input.gradient, position: input.position ?? 0,
      deliverables: input.deliverables ?? [], createdAt: now, updatedAt: now,
    };
    this.projects.push(row); return clone(row);
  }

  async deleteProject(id: number): Promise<boolean> {
    const idx = this.projects.findIndex((p) => p.id === id);
    if (idx === -1) return false;
    this.checklistItems = this.checklistItems.filter((c) => c.projectId !== id);
    this.projectSubmissions = this.projectSubmissions.filter((s) => s.projectId !== id);
    this.projects.splice(idx, 1);
    return true;
  }

  async listChecklistByProject(projectId: number): Promise<ProjectChecklistItemRecord[]> {
    return this.checklistItems.filter((c) => c.projectId === projectId).sort((a, b) => a.position - b.position || a.id - b.id).map(clone);
  }
  async createChecklistItem(input: { projectId: number; label: string; position: number }): Promise<ProjectChecklistItemRecord> {
    const row: ProjectChecklistItemRecord = { id: this.seqChecklistItem++, ...input };
    this.checklistItems.push(row); return clone(row);
  }
  async listSubmissionsByUser(userId: number): Promise<ProjectSubmissionRecord[]> {
    return this.projectSubmissions.filter((s) => s.userId === userId).map(clone);
  }
  async findSubmission(userId: number, projectId: number): Promise<ProjectSubmissionRecord | null> {
    const f = this.projectSubmissions.find((s) => s.userId === userId && s.projectId === projectId);
    return f ? clone(f) : null;
  }
  async createSubmission(input: { userId: number; projectId: number }): Promise<ProjectSubmissionRecord> {
    const now = new Date();
    const row: ProjectSubmissionRecord = {
      id: this.seqProjectSubmission++, userId: input.userId, projectId: input.projectId,
      checklistDone: [], repoUrl: null, notes: null, status: 'IN_PROGRESS', submittedAt: null,
      createdAt: now, updatedAt: now,
    };
    this.projectSubmissions.push(row); return clone(row);
  }
  async updateSubmission(id: number, patch: Partial<Pick<ProjectSubmissionRecord, 'checklistDone' | 'repoUrl' | 'notes' | 'status' | 'submittedAt'>>): Promise<ProjectSubmissionRecord | null> {
    const row = this.projectSubmissions.find((s) => s.id === id); if (!row) return null;
    Object.assign(row, patch, { updatedAt: new Date() }); return clone(row);
  }

  // ── Peer reviews ────────────────────────────────────────────
  async listReviewRequests(): Promise<PeerReviewRequestRecord[]> {
    return [...this.peerReviewRequests].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).map(clone);
  }
  async findReviewRequestById(id: number): Promise<PeerReviewRequestRecord | null> {
    const f = this.peerReviewRequests.find((r) => r.id === id); return f ? clone(f) : null;
  }
  async createReviewRequest(input: {
    authorId: number;
    projectTitle: string;
    summary: string;
    category: string;
    pointsOffered: number;
    projectLink?: string | null;
    projectId?: number | null;
  }): Promise<PeerReviewRequestRecord> {
    const row: PeerReviewRequestRecord = {
      id: this.seqPeerReviewRequest++,
      authorId: input.authorId,
      projectTitle: input.projectTitle,
      summary: input.summary,
      category: input.category,
      pointsOffered: input.pointsOffered,
      projectLink: input.projectLink ?? null,
      projectId: input.projectId ?? null,
      status: 'OPEN',
      createdAt: new Date(),
    };
    this.peerReviewRequests.push(row);
    return clone(row);
  }
  async updateReviewRequest(id: number, patch: Partial<Pick<PeerReviewRequestRecord, 'status'>>): Promise<PeerReviewRequestRecord | null> {
    const row = this.peerReviewRequests.find((r) => r.id === id); if (!row) return null;
    Object.assign(row, patch); return clone(row);
  }
  async listReviewsByReviewer(userId: number): Promise<PeerReviewRecord[]> {
    return this.peerReviews.filter((r) => r.reviewerId === userId).map(clone);
  }
  async findReviewByRequest(requestId: number): Promise<PeerReviewRecord | null> {
    const f = this.peerReviews.find((r) => r.requestId === requestId); return f ? clone(f) : null;
  }
  async createReview(input: { requestId: number; reviewerId: number; scores: Record<string, number>; feedback: string; pointsAwarded: number; avgScore: number }): Promise<PeerReviewRecord> {
    const row: PeerReviewRecord = { id: this.seqPeerReview++, ...input, createdAt: new Date() };
    this.peerReviews.push(row); return clone(row);
  }

  // ── Peer sessions ───────────────────────────────────────────
  async listSessionsByUser(userId: number): Promise<PeerSessionRecord[]> {
    return this.peerSessions.filter((s) => s.teacherId === userId || s.studentId === userId).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).map(clone);
  }
  async createSession(input: { teacherId: number; studentId: number; topic: string; day: string; slot: string; durationMin: number; cost: number }): Promise<PeerSessionRecord> {
    const row: PeerSessionRecord = { id: this.seqPeerSession++, ...input, status: 'CONFIRMED', createdAt: new Date() };
    this.peerSessions.push(row); return clone(row);
  }
  async updateSession(id: number, patch: Partial<Pick<PeerSessionRecord, 'status'>>): Promise<PeerSessionRecord | null> {
    const row = this.peerSessions.find((s) => s.id === id); if (!row) return null;
    Object.assign(row, patch); return clone(row);
  }
}

function extractPgCode(error: unknown): string | undefined {
  if (!error || typeof error !== 'object') return undefined;
  const e = error as { code?: string; driverError?: { code?: string } };
  // TypeORM's QueryFailedError stores the underlying pg error on `.driverError`;
  // some versions also copy `.code` onto the wrapper. Check both.
  return e.code ?? e.driverError?.code;
}

function mapPgError(error: unknown): Error {
  const code = extractPgCode(error);
  if (code === '23505') {
    return new StoreConstraintError('A record with that unique value already exists', 'UNIQUE');
  }
  if (code === '23503' || code === '23001') {
    // 23503 = FK violation (insert/update), 23001 = RESTRICT violation (delete blocked by dependents)
    return new StoreConstraintError('Operation violates a foreign-key relationship', 'FK');
  }
  return error instanceof Error ? error : new Error('Database operation failed');
}

class PostgresWaslStore implements WaslStore {
  readonly engine = 'postgres-typeorm' as const;

  constructor(private readonly ds: DataSource) {}

  async listRoles(): Promise<RoleRecord[]> {
    return (await this.ds.getRepository(Role).find({ order: { id: 'ASC' } })) as RoleRecord[];
  }
  async findRoleByName(name: RoleName): Promise<RoleRecord | null> {
    return (await this.ds.getRepository(Role).findOne({ where: { name } })) as RoleRecord | null;
  }
  async findRoleById(id: number): Promise<RoleRecord | null> {
    return (await this.ds.getRepository(Role).findOne({ where: { id } })) as RoleRecord | null;
  }
  async createRole(input: { name: RoleName; description: string }): Promise<RoleRecord> {
    try {
      const repo = this.ds.getRepository(Role);
      return (await repo.save(repo.create(input))) as RoleRecord;
    } catch (error) {
      throw mapPgError(error);
    }
  }

  async listCourses(): Promise<CourseRecord[]> {
    return (await this.ds.getRepository(CourseEntity).find({
      order: { position: 'ASC', id: 'ASC' },
    })) as CourseRecord[];
  }
  async findCourseById(id: number): Promise<CourseRecord | null> {
    return (await this.ds.getRepository(CourseEntity).findOne({ where: { id } })) as CourseRecord | null;
  }
  async findCourseBySlug(slug: string): Promise<CourseRecord | null> {
    return (await this.ds.getRepository(CourseEntity).findOne({ where: { slug } })) as CourseRecord | null;
  }
  async createCourse(input: { slug: string; title: string; description: string; category: string; level: CourseLevel; gradient: string; instructor: string; tags?: string[]; eta?: string; status?: CourseStatus; position?: number }): Promise<CourseRecord> {
    try {
      const repo = this.ds.getRepository(CourseEntity);
      return (await repo.save(repo.create({
        ...input,
        tags: input.tags ?? [],
        eta: input.eta ?? '',
        status: input.status ?? 'PUBLISHED',
        position: input.position ?? 0,
      }))) as CourseRecord;
    } catch (e) { throw mapPgError(e); }
  }

  async deleteCourse(id: number): Promise<boolean> {
    try {
      const result = await this.ds.getRepository(CourseEntity).delete({ id });
      return (result.affected ?? 0) > 0;
    } catch (e) { throw mapPgError(e); }
  }

  async listLessonsByCourse(courseId: number): Promise<LessonRecord[]> {
    return (await this.ds.getRepository(LessonEntity).find({
      where: { courseId },
      order: { position: 'ASC', id: 'ASC' },
    })) as LessonRecord[];
  }
  async createLesson(input: { courseId: number; position: number; title: string; description: string; type: LessonType; durationMin: number; meta: string; contentUrl?: string | null }): Promise<LessonRecord> {
    try {
      const repo = this.ds.getRepository(LessonEntity);
      return (await repo.save(repo.create({ ...input, contentUrl: input.contentUrl ?? null }))) as LessonRecord;
    } catch (e) { throw mapPgError(e); }
  }

  async listEnrollmentsByUser(userId: number): Promise<EnrollmentRecord[]> {
    return (await this.ds.getRepository(EnrollmentEntity).find({ where: { userId } })) as EnrollmentRecord[];
  }
  async findEnrollment(userId: number, courseId: number): Promise<EnrollmentRecord | null> {
    return (await this.ds.getRepository(EnrollmentEntity).findOne({ where: { userId, courseId } })) as EnrollmentRecord | null;
  }
  async createEnrollment(input: { userId: number; courseId: number }): Promise<EnrollmentRecord> {
    try {
      const repo = this.ds.getRepository(EnrollmentEntity);
      const existing = await repo.findOne({ where: { userId: input.userId, courseId: input.courseId } });
      if (existing) return existing as EnrollmentRecord;
      return (await repo.save(repo.create({
        userId: input.userId,
        courseId: input.courseId,
        completedLessonIds: [],
        lastViewedLessonId: null,
      }))) as EnrollmentRecord;
    } catch (e) { throw mapPgError(e); }
  }
  async updateEnrollmentProgress(enrollmentId: number, patch: { completedLessonIds?: number[]; lastViewedLessonId?: number | null }): Promise<EnrollmentRecord | null> {
    const repo = this.ds.getRepository(EnrollmentEntity);
    const existing = await repo.findOne({ where: { id: enrollmentId } });
    if (!existing) return null;
    if (patch.completedLessonIds !== undefined) existing.completedLessonIds = [...new Set(patch.completedLessonIds)];
    if (patch.lastViewedLessonId !== undefined) existing.lastViewedLessonId = patch.lastViewedLessonId;
    return (await repo.save(existing)) as EnrollmentRecord;
  }

  async listUsers(): Promise<UserRecord[]> {
    return (await this.ds
      .getRepository(User)
      .createQueryBuilder('u')
      .addSelect('u.passwordHash')
      .orderBy('u.id', 'ASC')
      .getMany()) as UserRecord[];
  }
  async findUserByEmail(email: string): Promise<UserRecord | null> {
    return (await this.ds
      .getRepository(User)
      .createQueryBuilder('u')
      .addSelect('u.passwordHash')
      .where('u.email = :email', { email: email.trim().toLowerCase() })
      .getOne()) as UserRecord | null;
  }
  async findUserById(id: number): Promise<UserRecord | null> {
    return (await this.ds
      .getRepository(User)
      .createQueryBuilder('u')
      .addSelect('u.passwordHash')
      .where('u.id = :id', { id })
      .getOne()) as UserRecord | null;
  }
  async createUser(input: {
    email: string;
    passwordHash: string;
    roleId: number;
    status?: UserStatus;
  }): Promise<UserRecord> {
    try {
      const repo = this.ds.getRepository(User);
      const created = repo.create({
        email: input.email.trim().toLowerCase(),
        passwordHash: input.passwordHash,
        roleId: input.roleId,
        status: input.status ?? 'ACTIVE',
      });
      return (await repo.save(created)) as UserRecord;
    } catch (error) {
      throw mapPgError(error);
    }
  }
  async updateUser(
    id: number,
    patch: Partial<Pick<UserRecord, 'roleId' | 'status' | 'lastLoginAt'>>
  ): Promise<UserRecord | null> {
    try {
      const repo = this.ds.getRepository(User);
      const existing = await repo.findOne({ where: { id } });
      if (!existing) return null;
      Object.assign(existing, patch);
      return (await repo.save(existing)) as UserRecord;
    } catch (error) {
      throw mapPgError(error);
    }
  }

  async updateUserPassword(id: number, passwordHash: string): Promise<UserRecord | null> {
    try {
      const repo = this.ds.getRepository(User);
      const result = await repo.update({ id }, { passwordHash });
      if (!result.affected) return null;
      return (await repo
          .createQueryBuilder('u')
          .addSelect('u.passwordHash')
          .where('u.id = :id', { id })
          .getOne()) as UserRecord | null;
    } catch (error) {
      throw mapPgError(error);
    }
  }

  async deleteUser(
      id: number,
      opts?: { force?: boolean; reassignToUserId?: number }
  ): Promise<DeleteUserResult> {
    const ds = this.ds;
    const user = await ds.getRepository(User).findOne({ where: { id } });
    if (!user) return { deleted: false, notFound: true };

    const [attempts, assessments, jobs] = await Promise.all([
      ds.getRepository(AssessmentAttempt).count({ where: { studentId: id } }),
      ds.getRepository(Assessment).count({ where: { ownerId: id } }),
      ds.getRepository(Job).count({ where: { ownerId: id } }),
    ]);

    if (!opts?.force && attempts + assessments + jobs > 0) {
      return { deleted: false, dependencies: { attempts, assessments, jobs } };
    }

    if (opts?.force && (!opts.reassignToUserId || opts.reassignToUserId === id)) {
      return { deleted: false, dependencies: { attempts, assessments, jobs } };
    }

    let removedAttempts = 0;
    let reassignedAssessments = 0;
    let reassignedJobs = 0;

    try {
      await ds.transaction(async (manager) => {
        if (opts?.force) {
          const target = opts.reassignToUserId!;
          if (assessments > 0) {
            const r = await manager
                .getRepository(Assessment)
                .update({ ownerId: id }, { ownerId: target });
            reassignedAssessments = r.affected ?? 0;
          }
          if (jobs > 0) {
            const r = await manager
                .getRepository(Job)
                .update({ ownerId: id }, { ownerId: target });
            reassignedJobs = r.affected ?? 0;
          }
          if (attempts > 0) {
            // Answers cascade via FK from AssessmentAttempt
            const r = await manager
                .getRepository(AssessmentAttempt)
                .delete({ studentId: id });
            removedAttempts = r.affected ?? 0;
          }
        }
        await manager.getRepository(User).delete({ id });
      });
    } catch (e) {
      const code = extractPgCode(e);
      if (code === '23503' || code === '23001') {
        throw new StoreConstraintError(
            'User still has dependents that could not be reassigned or removed.',
            'FK'
        );
      }
      throw mapPgError(e);
    }

    return { deleted: true, removedAttempts, reassignedAssessments, reassignedJobs };
  }

  async findProfileByUserId(userId: number): Promise<UserProfileRecord | null> {
    return (await this.ds.getRepository(UserProfile).findOne({ where: { userId } })) as UserProfileRecord | null;
  }
  async listProfiles(): Promise<UserProfileRecord[]> {
    return (await this.ds.getRepository(UserProfile).find()) as UserProfileRecord[];
  }
  async createProfile(input: {
    userId: number;
    displayName: string;
    bio?: string;
    avatarUrl?: string | null;
    location?: string | null;
    organization?: string | null;
    skills?: string[];
  }): Promise<UserProfileRecord> {
    try {
      const repo = this.ds.getRepository(UserProfile);
      const created = repo.create({
        userId: input.userId,
        displayName: input.displayName,
        bio: input.bio ?? '',
        avatarUrl: input.avatarUrl ?? null,
        location: input.location ?? null,
        organization: input.organization ?? null,
        skills: input.skills ?? [],
        peerPoints: 0,
      });
      return (await repo.save(created)) as UserProfileRecord;
    } catch (error) {
      throw mapPgError(error);
    }
  }
  async updateProfile(
    userId: number,
    patch: Partial<
      Pick<UserProfileRecord, 'displayName' | 'bio' | 'avatarUrl' | 'location' | 'organization' | 'skills'>
    >
  ): Promise<UserProfileRecord | null> {
    const repo = this.ds.getRepository(UserProfile);
    const existing = await repo.findOne({ where: { userId } });
    if (!existing) return null;
    Object.assign(existing, patch);
    return (await repo.save(existing)) as UserProfileRecord;
  }

  async addPeerPoints(userId: number, delta: number): Promise<number> {
    const repo = this.ds.getRepository(UserProfile);
    const existing = await repo.findOne({ where: { userId } });
    if (!existing) return 0;
    existing.peerPoints = Math.max(0, existing.peerPoints + delta);
    const saved = await repo.save(existing);
    return saved.peerPoints;
  }

  async listCategories(): Promise<CategoryRecord[]> {
    return (await this.ds.getRepository(Category).find({ order: { name: 'ASC' } })) as CategoryRecord[];
  }
  async findCategoryById(id: number): Promise<CategoryRecord | null> {
    return (await this.ds.getRepository(Category).findOne({ where: { id } })) as CategoryRecord | null;
  }
  async findCategoryByName(name: string): Promise<CategoryRecord | null> {
    return (await this.ds
      .getRepository(Category)
      .createQueryBuilder('c')
      .where('LOWER(c.name) = LOWER(:name)', { name: name.trim() })
      .getOne()) as CategoryRecord | null;
  }
  async createCategory(input: { name: string; description: string }): Promise<CategoryRecord> {
    try {
      const repo = this.ds.getRepository(Category);
      return (await repo.save(repo.create(input))) as CategoryRecord;
    } catch (error) {
      throw mapPgError(error);
    }
  }

  async listAssessments(): Promise<AssessmentRecord[]> {
    return (await this.ds.getRepository(Assessment).find({ order: { createdAt: 'DESC' } })) as AssessmentRecord[];
  }
  async findAssessmentById(id: number): Promise<AssessmentRecord | null> {
    return (await this.ds.getRepository(Assessment).findOne({ where: { id } })) as AssessmentRecord | null;
  }
  async createAssessment(input: {
    title: string;
    description: string;
    type: AssessmentType;
    difficulty: AssessmentDifficulty;
    categoryId: number;
    ownerId: number;
    status?: AssessmentStatus;
    capacity?: number | null;
    attemptLimit?: number;
    timeLimitMinutes?: number | null;
    startAt?: Date | null;
    endAt?: Date | null;
    mediaUrl?: string | null;
  }): Promise<AssessmentRecord> {
    try {
      const repo = this.ds.getRepository(Assessment);
      const created = repo.create({
        ...input,
        status: input.status ?? 'DRAFT',
        attemptLimit: input.attemptLimit ?? 3,
      });
      return (await repo.save(created)) as AssessmentRecord;
    } catch (error) {
      throw mapPgError(error);
    }
  }
  async updateAssessment(
    id: number,
    patch: Partial<
      Pick<
        AssessmentRecord,
        | 'title'
        | 'description'
        | 'type'
        | 'difficulty'
        | 'categoryId'
        | 'status'
        | 'capacity'
        | 'attemptLimit'
        | 'timeLimitMinutes'
        | 'startAt'
        | 'endAt'
        | 'mediaUrl'
      >
    >
  ): Promise<AssessmentRecord | null> {
    try {
      const repo = this.ds.getRepository(Assessment);
      const existing = await repo.findOne({ where: { id } });
      if (!existing) return null;
      Object.assign(existing, patch);
      return (await repo.save(existing)) as AssessmentRecord;
    } catch (error) {
      throw mapPgError(error);
    }
  }
  async deleteAssessment(id: number): Promise<boolean> {
    try {
      const result = await this.ds.getRepository(Assessment).delete({ id });
      return (result.affected ?? 0) > 0;
    } catch (error) {
      throw mapPgError(error);
    }
  }

  async listQuestionsByAssessment(assessmentId: number): Promise<QuestionRecord[]> {
    return (await this.ds
      .getRepository(Question)
      .find({ where: { assessmentId }, order: { position: 'ASC', id: 'ASC' } })) as QuestionRecord[];
  }
  async findQuestionById(id: number): Promise<QuestionRecord | null> {
    return (await this.ds.getRepository(Question).findOne({ where: { id } })) as QuestionRecord | null;
  }
  async createQuestion(input: {
    assessmentId: number;
    prompt: string;
    questionType: QuestionType;
    points: number;
    position: number;
    codeLanguage?: string | null;
    starterCode?: string | null;
  }): Promise<QuestionRecord> {
    try {
      const repo = this.ds.getRepository(Question);
      return (await repo.save(repo.create(input))) as QuestionRecord;
    } catch (error) {
      throw mapPgError(error);
    }
  }
  async listOptionsByQuestion(questionId: number): Promise<QuestionOptionRecord[]> {
    return (await this.ds
      .getRepository(QuestionOption)
      .find({ where: { questionId }, order: { position: 'ASC', id: 'ASC' } })) as QuestionOptionRecord[];
  }
  async listOptionsByQuestionIds(questionIds: number[]): Promise<QuestionOptionRecord[]> {
    if (questionIds.length === 0) return [];
    return (await this.ds
      .getRepository(QuestionOption)
      .createQueryBuilder('opt')
      .where('opt.questionId IN (:...ids)', { ids: questionIds })
      .orderBy('opt.position', 'ASC')
      .addOrderBy('opt.id', 'ASC')
      .getMany()) as QuestionOptionRecord[];
  }
  async createOption(input: {
    questionId: number;
    optionText: string;
    position: number;
    isCorrect: boolean;
  }): Promise<QuestionOptionRecord> {
    try {
      const repo = this.ds.getRepository(QuestionOption);
      return (await repo.save(repo.create(input))) as QuestionOptionRecord;
    } catch (error) {
      throw mapPgError(error);
    }
  }

  async listAttempts(): Promise<AssessmentAttemptRecord[]> {
    return (await this.ds
      .getRepository(AssessmentAttempt)
      .find({ order: { startedAt: 'DESC' } })) as AssessmentAttemptRecord[];
  }
  async listAttemptsByAssessment(assessmentId: number): Promise<AssessmentAttemptRecord[]> {
    return (await this.ds
      .getRepository(AssessmentAttempt)
      .find({ where: { assessmentId }, order: { startedAt: 'DESC' } })) as AssessmentAttemptRecord[];
  }
  async listAttemptsByStudent(studentId: number): Promise<AssessmentAttemptRecord[]> {
    return (await this.ds
      .getRepository(AssessmentAttempt)
      .find({ where: { studentId }, order: { startedAt: 'DESC' } })) as AssessmentAttemptRecord[];
  }
  async findAttemptById(id: number): Promise<AssessmentAttemptRecord | null> {
    return (await this.ds.getRepository(AssessmentAttempt).findOne({ where: { id } })) as AssessmentAttemptRecord | null;
  }
  async createAttempt(input: {
    assessmentId: number;
    studentId: number;
    attemptNumber: number;
    status?: AttemptStatus;
    startedAt?: Date;
    maxScore?: number | null;
  }): Promise<AssessmentAttemptRecord> {
    try {
      const repo = this.ds.getRepository(AssessmentAttempt);
      const created = repo.create({
        assessmentId: input.assessmentId,
        studentId: input.studentId,
        attemptNumber: input.attemptNumber,
        status: input.status ?? 'IN_PROGRESS',
        startedAt: input.startedAt ?? new Date(),
        maxScore: input.maxScore ?? null,
      });
      return (await repo.save(created)) as AssessmentAttemptRecord;
    } catch (error) {
      throw mapPgError(error);
    }
  }
  async updateAttempt(
    id: number,
    patch: Partial<
      Pick<AssessmentAttemptRecord, 'status' | 'submittedAt' | 'score' | 'maxScore' | 'feedback'>
    >
  ): Promise<AssessmentAttemptRecord | null> {
    const repo = this.ds.getRepository(AssessmentAttempt);
    const existing = await repo.findOne({ where: { id } });
    if (!existing) return null;
    Object.assign(existing, patch);
    return (await repo.save(existing)) as AssessmentAttemptRecord;
  }
  async listAnswersByAttempt(attemptId: number): Promise<AnswerRecord[]> {
    return (await this.ds.getRepository(Answer).find({ where: { attemptId } })) as AnswerRecord[];
  }
  async upsertAnswer(input: {
    attemptId: number;
    questionId: number;
    selectedOptionId?: number | null;
    answerText?: string | null;
    codeSubmission?: string | null;
    awardedPoints?: number | null;
    feedback?: string | null;
  }): Promise<AnswerRecord> {
    const repo = this.ds.getRepository(Answer);
    const existing = await repo.findOne({
      where: { attemptId: input.attemptId, questionId: input.questionId },
    });
    if (existing) {
      existing.selectedOptionId = input.selectedOptionId ?? null;
      existing.answerText = input.answerText ?? null;
      existing.codeSubmission = input.codeSubmission ?? null;
      existing.awardedPoints = input.awardedPoints ?? null;
      existing.feedback = input.feedback ?? null;
      return (await repo.save(existing)) as AnswerRecord;
    }
    return (await repo.save(repo.create(input))) as AnswerRecord;
  }

  async listNotificationsByRecipient(recipientId: number): Promise<NotificationRecord[]> {
    return (await this.ds
      .getRepository(Notification)
      .find({ where: { recipientId }, order: { createdAt: 'DESC' } })) as NotificationRecord[];
  }
  async findNotificationById(id: number): Promise<NotificationRecord | null> {
    return (await this.ds.getRepository(Notification).findOne({ where: { id } })) as NotificationRecord | null;
  }
  async createNotification(input: {
    recipientId: number;
    type: NotificationType;
    title: string;
    message: string;
    relatedAssessmentId?: number | null;
  }): Promise<NotificationRecord> {
    const repo = this.ds.getRepository(Notification);
    return (await repo.save(repo.create({ ...input, isRead: false }))) as NotificationRecord;
  }
  async markNotificationRead(id: number, recipientId: number): Promise<NotificationRecord | null> {
    const repo = this.ds.getRepository(Notification);
    const existing = await repo.findOne({ where: { id, recipientId } });
    if (!existing) return null;
    existing.isRead = true;
    return (await repo.save(existing)) as NotificationRecord;
  }

  async listJobs(): Promise<JobRecord[]> {
    return (await this.ds.getRepository(Job).find({ order: { createdAt: 'DESC' } })) as JobRecord[];
  }

  async listShorts(): Promise<ShortRecord[]> {
    return (await this.ds
        .getRepository(Short)
        .find({ order: { createdAt: 'DESC' } })) as ShortRecord[];
  }

  async findShortById(id: number): Promise<ShortRecord | null> {
    return (await this.ds.getRepository(Short).findOne({ where: { id } })) as ShortRecord | null;
  }

  async listShortsByAuthor(authorId: number): Promise<ShortRecord[]> {
    return (await this.ds.getRepository(Short).find({
      where: { authorId },
      order: { createdAt: 'DESC' },
    })) as ShortRecord[];
  }

  async createShort(input: {
    authorId: number; title: string; category: string;
    duration?: string; youtubeId?: string | null;
    caption?: string; status?: 'published' | 'draft' | 'processing';
  }): Promise<ShortRecord> {
    try {
      const repo = this.ds.getRepository(Short);
      return (await repo.save(repo.create({
        authorId: input.authorId,
        title: input.title,
        category: input.category,
        duration: input.duration ?? '0:45',
        youtubeId: input.youtubeId ?? null,
        caption: input.caption ?? '',
        status: input.status ?? 'published',
        views: 0,
        likes: 0,
        saves: 0,
      }))) as ShortRecord;
    } catch (e) { throw mapPgError(e); }
  }

  async updateShortStatus(
      id: number,
      status: 'published' | 'draft' | 'processing'
  ): Promise<ShortRecord | null> {
    const repo = this.ds.getRepository(Short);
    const existing = await repo.findOne({ where: { id } });
    if (!existing) return null;
    existing.status = status;
    return (await repo.save(existing)) as ShortRecord;
  }

  async incrementShortViews(id: number): Promise<ShortRecord | null> {
    const repo = this.ds.getRepository(Short);
    const existing = await repo.findOne({ where: { id } });
    if (!existing) return null;
    existing.views += 1;
    return (await repo.save(existing)) as ShortRecord;
  }

  async incrementShortLikes(id: number, delta: number): Promise<ShortRecord | null> {
    const repo = this.ds.getRepository(Short);
    const existing = await repo.findOne({ where: { id } });
    if (!existing) return null;
    existing.likes = Math.max(0, existing.likes + delta);
    return (await repo.save(existing)) as ShortRecord;
  }

  async deleteShort(id: number): Promise<boolean> {
    try {
      const result = await this.ds.getRepository(Short).delete({ id });
      return (result.affected ?? 0) > 0;
    } catch (e) { throw mapPgError(e); }
  }

  async findJobById(id: number): Promise<JobRecord | null> {
    return (await this.ds.getRepository(Job).findOne({ where: { id } })) as JobRecord | null;
  }

  async createJob(input: {
    title: string;
    department: string;
    location: string;
    employmentType?: string;
    status?: JobStatus;
    ownerId: number;
    description?: string;
    salary?: string | null;
  }): Promise<JobRecord> {
    const repo = this.ds.getRepository(Job);
    return (await repo.save(repo.create({
      ...input,
      employmentType: input.employmentType ?? 'Full-time',
      status: input.status ?? 'OPEN',
      description: input.description ?? '',
      salary: input.salary ?? null,
    }))) as JobRecord;
  }

  async updateJob(
      id: number,
      patch: Partial<Pick<JobRecord, 'title' | 'department' | 'location' | 'employmentType' | 'status' | 'description' | 'salary'>>
  ): Promise<JobRecord | null> {
    const repo = this.ds.getRepository(Job);
    const existing = await repo.findOne({ where: { id } });
    if (!existing) return null;
    Object.assign(existing, patch);
    return (await repo.save(existing)) as JobRecord;
  }

  async deleteJob(id: number): Promise<boolean> {
    try {
      const result = await this.ds.getRepository(Job).delete({ id });
      return (result.affected ?? 0) > 0;
    } catch (error) {
      throw mapPgError(error);
    }
  }

  async createCandidate(input: {
    jobId: number; name: string; email: string; roleTitle: string;
    stage?: CandidateStage; matchScore?: number; testScore?: number;
    skills?: string[]; location?: string | null; availability?: string | null;
    gradient?: string; notes?: string | null;
  }): Promise<CandidateRecord> {
    try {
      const repo = this.ds.getRepository(Candidate);
      return (await repo.save(repo.create({
        ...input,
        email: input.email.trim().toLowerCase(),
        stage: input.stage ?? 'APPLIED',
        matchScore: input.matchScore ?? 75,
        testScore: input.testScore ?? 0,
        skills: input.skills ?? [],
        gradient: input.gradient ?? 'linear-gradient(135deg,#1D3E8F,#6C8BF5)',
      }))) as CandidateRecord;
    } catch (error) { throw mapPgError(error); }
  }

  async updateCandidate(
      id: number,
      patch: Partial<Pick<CandidateRecord,
          'stage' | 'notes' | 'matchScore' | 'testScore' | 'skills' | 'location' | 'availability' | 'gradient'>>
  ): Promise<CandidateRecord | null> {
    const repo = this.ds.getRepository(Candidate);
    const existing = await repo.findOne({ where: { id } });
    if (!existing) return null;
    Object.assign(existing, patch);
    return (await repo.save(existing)) as CandidateRecord;
  }

  async listInterviews(): Promise<InterviewRecord[]> {
    return (await this.ds.getRepository(Interview).find({ order: { createdAt: 'DESC' } })) as InterviewRecord[];
  }
  async findInterviewById(id: number): Promise<InterviewRecord | null> {
    return (await this.ds.getRepository(Interview).findOne({ where: { id } })) as InterviewRecord | null;
  }
  async createInterview(input: {
    candidateId: number; role: string; type: string; interviewer: string;
    day: string; month: string; time: string; duration: string;
    meetingRoom: string; status?: 'today' | 'scheduled' | 'completed';
  }): Promise<InterviewRecord> {
    const repo = this.ds.getRepository(Interview);
    return (await repo.save(repo.create(input))) as InterviewRecord;
  }
  async updateInterview(
      id: number,
      patch: Partial<Pick<InterviewRecord, 'status' | 'day' | 'month' | 'time' | 'meetingRoom'>>
  ): Promise<InterviewRecord | null> {
    const repo = this.ds.getRepository(Interview);
    const existing = await repo.findOne({ where: { id } });
    if (!existing) return null;
    Object.assign(existing, patch);
    return (await repo.save(existing)) as InterviewRecord;
  }

  async listCandidates(): Promise<CandidateRecord[]> {
    return (await this.ds
      .getRepository(Candidate)
      .find({ order: { matchScore: 'DESC', createdAt: 'DESC' } })) as CandidateRecord[];
  }
  async findCandidateById(id: number): Promise<CandidateRecord | null> {
    return (await this.ds.getRepository(Candidate).findOne({ where: { id } })) as CandidateRecord | null;
  }

  async listAuditLogs(limit = 100): Promise<AuditLogRecord[]> {
    return (await this.ds
      .getRepository(AuditLog)
      .find({ order: { createdAt: 'DESC' }, take: limit })) as AuditLogRecord[];
  }
  async createAuditLog(input: {
    actorId: number | null;
    actorEmail: string | null;
    action: string;
    entityType: string;
    entityId?: string | null;
    metadata?: Record<string, unknown>;
  }): Promise<AuditLogRecord> {
    const repo = this.ds.getRepository(AuditLog);
    return (await repo.save(repo.create(input))) as AuditLogRecord;
  }

  async listModerationReports(): Promise<ModerationReportRecord[]> {
    return (await this.ds
        .getRepository(ModerationReportEntity)
        .find({ order: { createdAt: 'DESC' } })) as ModerationReportRecord[];
  }

  async findModerationReportById(id: number): Promise<ModerationReportRecord | null> {
    return (await this.ds
        .getRepository(ModerationReportEntity)
        .findOne({ where: { id } })) as ModerationReportRecord | null;
  }

  async createModerationReport(input: {
    reporterId?: number | null;
    targetType: 'Short' | 'Project' | 'Assessment' | 'Post' | 'Course';
    targetId?: number | null;
    targetTitle: string;
    reason: string;
    excerpt?: string;
    status?: 'pending' | 'flagged' | 'resolved';
  }): Promise<ModerationReportRecord> {
    try {
      const repo = this.ds.getRepository(ModerationReportEntity);
      return (await repo.save(repo.create({
        reporterId: input.reporterId ?? null,
        targetType: input.targetType,
        targetId: input.targetId ?? null,
        targetTitle: input.targetTitle,
        reason: input.reason,
        excerpt: input.excerpt ?? '',
        status: input.status ?? 'pending',
      }))) as ModerationReportRecord;
    } catch (e) {
      throw mapPgError(e);
    }
  }

  async updateModerationReport(
      id: number,
      patch: Partial<Pick<ModerationReportRecord, 'status'>>
  ): Promise<ModerationReportRecord | null> {
    const repo = this.ds.getRepository(ModerationReportEntity);
    const existing = await repo.findOne({ where: { id } });
    if (!existing) return null;
    Object.assign(existing, patch);
    return (await repo.save(existing)) as ModerationReportRecord;
  }

  async listQuizActivitiesByUser(userId: number): Promise<QuizActivityRecord[]> {
    return (await this.ds.getRepository(QuizActivityEntity).find({ where: { userId }, order: { createdAt: 'DESC' } })) as QuizActivityRecord[];
  }
  async createQuizActivity(input: { userId: number; questionId: number; pickedIndex: number; correct: boolean }): Promise<QuizActivityRecord> {
    const repo = this.ds.getRepository(QuizActivityEntity);
    return (await repo.save(repo.create(input))) as QuizActivityRecord;
  }

  async listProjects(): Promise<ProjectRecord[]> {
    return (await this.ds.getRepository(ProjectEntity).find({ order: { position: 'ASC', id: 'ASC' } })) as ProjectRecord[];
  }
  async findProjectById(id: number): Promise<ProjectRecord | null> {
    return (await this.ds.getRepository(ProjectEntity).findOne({ where: { id } })) as ProjectRecord | null;
  }
  async createProject(input: { title: string; brief: string; category: string; difficulty: string; gradient: string; position?: number; deliverables?: string[] }): Promise<ProjectRecord> {
    const repo = this.ds.getRepository(ProjectEntity);
    return (await repo.save(repo.create({ ...input, position: input.position ?? 0, deliverables: input.deliverables ?? [] }))) as ProjectRecord;
  }

  async deleteProject(id: number): Promise<boolean> {
    try {
      const result = await this.ds.getRepository(ProjectEntity).delete({ id });
      return (result.affected ?? 0) > 0;
    } catch (e) { throw mapPgError(e); }
  }

  async listChecklistByProject(projectId: number): Promise<ProjectChecklistItemRecord[]> {
    return (await this.ds.getRepository(ProjectChecklistItemEntity).find({ where: { projectId }, order: { position: 'ASC', id: 'ASC' } })) as ProjectChecklistItemRecord[];
  }
  async createChecklistItem(input: { projectId: number; label: string; position: number }): Promise<ProjectChecklistItemRecord> {
    const repo = this.ds.getRepository(ProjectChecklistItemEntity);
    return (await repo.save(repo.create(input))) as ProjectChecklistItemRecord;
  }
  async listSubmissionsByUser(userId: number): Promise<ProjectSubmissionRecord[]> {
    return (await this.ds.getRepository(ProjectSubmissionEntity).find({ where: { userId } })) as ProjectSubmissionRecord[];
  }
  async findSubmission(userId: number, projectId: number): Promise<ProjectSubmissionRecord | null> {
    return (await this.ds.getRepository(ProjectSubmissionEntity).findOne({ where: { userId, projectId } })) as ProjectSubmissionRecord | null;
  }
  async createSubmission(input: { userId: number; projectId: number }): Promise<ProjectSubmissionRecord> {
    const repo = this.ds.getRepository(ProjectSubmissionEntity);
    const existing = await repo.findOne({ where: { userId: input.userId, projectId: input.projectId } });
    if (existing) return existing as ProjectSubmissionRecord;
    return (await repo.save(repo.create({ userId: input.userId, projectId: input.projectId, checklistDone: [], repoUrl: null, notes: null, status: 'IN_PROGRESS', submittedAt: null }))) as ProjectSubmissionRecord;
  }
  async updateSubmission(id: number, patch: Partial<Pick<ProjectSubmissionRecord, 'checklistDone' | 'repoUrl' | 'notes' | 'status' | 'submittedAt'>>): Promise<ProjectSubmissionRecord | null> {
    const repo = this.ds.getRepository(ProjectSubmissionEntity);
    const existing = await repo.findOne({ where: { id } }); if (!existing) return null;
    Object.assign(existing, patch);
    return (await repo.save(existing)) as ProjectSubmissionRecord;
  }

  async listReviewRequests(): Promise<PeerReviewRequestRecord[]> {
    return (await this.ds.getRepository(PeerReviewRequestEntity).find({ order: { createdAt: 'DESC' } })) as PeerReviewRequestRecord[];
  }
  async findReviewRequestById(id: number): Promise<PeerReviewRequestRecord | null> {
    return (await this.ds.getRepository(PeerReviewRequestEntity).findOne({ where: { id } })) as PeerReviewRequestRecord | null;
  }
  async createReviewRequest(input: {
    authorId: number;
    projectTitle: string;
    summary: string;
    category: string;
    pointsOffered: number;
    projectLink?: string | null;
    projectId?: number | null;
  }): Promise<PeerReviewRequestRecord> {
    const repo = this.ds.getRepository(PeerReviewRequestEntity);
    return (await repo.save(repo.create({
      authorId: input.authorId,
      projectTitle: input.projectTitle,
      summary: input.summary,
      category: input.category,
      pointsOffered: input.pointsOffered,
      projectLink: input.projectLink ?? null,
      projectId: input.projectId ?? null,
      status: 'OPEN',
    }))) as PeerReviewRequestRecord;
  }
  async updateReviewRequest(id: number, patch: Partial<Pick<PeerReviewRequestRecord, 'status'>>): Promise<PeerReviewRequestRecord | null> {
    const repo = this.ds.getRepository(PeerReviewRequestEntity);
    const existing = await repo.findOne({ where: { id } }); if (!existing) return null;
    Object.assign(existing, patch); return (await repo.save(existing)) as PeerReviewRequestRecord;
  }
  async listReviewsByReviewer(userId: number): Promise<PeerReviewRecord[]> {
    return (await this.ds.getRepository(PeerReviewEntity).find({ where: { reviewerId: userId }, order: { createdAt: 'DESC' } })) as PeerReviewRecord[];
  }
  async findReviewByRequest(requestId: number): Promise<PeerReviewRecord | null> {
    return (await this.ds.getRepository(PeerReviewEntity).findOne({ where: { requestId } })) as PeerReviewRecord | null;
  }
  async createReview(input: { requestId: number; reviewerId: number; scores: Record<string, number>; feedback: string; pointsAwarded: number; avgScore: number }): Promise<PeerReviewRecord> {
    const repo = this.ds.getRepository(PeerReviewEntity);
    return (await repo.save(repo.create(input))) as PeerReviewRecord;
  }

  async listSessionsByUser(userId: number): Promise<PeerSessionRecord[]> {
    return (await this.ds.getRepository(PeerSessionEntity).createQueryBuilder('s').where('s.teacherId = :u OR s.studentId = :u', { u: userId }).orderBy('s.createdAt', 'DESC').getMany()) as PeerSessionRecord[];
  }
  async createSession(input: { teacherId: number; studentId: number; topic: string; day: string; slot: string; durationMin: number; cost: number }): Promise<PeerSessionRecord> {
    const repo = this.ds.getRepository(PeerSessionEntity);
    return (await repo.save(repo.create({ ...input, status: 'CONFIRMED' }))) as PeerSessionRecord;
  }
  async updateSession(id: number, patch: Partial<Pick<PeerSessionRecord, 'status'>>): Promise<PeerSessionRecord | null> {
    const repo = this.ds.getRepository(PeerSessionEntity);
    const existing = await repo.findOne({ where: { id } }); if (!existing) return null;
    Object.assign(existing, patch); return (await repo.save(existing)) as PeerSessionRecord;
  }
}

let activeStore: WaslStore = new MemoryWaslStore();

export function configurePostgresStore(ds: DataSource): WaslStore {
  activeStore = new PostgresWaslStore(ds);
  return activeStore;
}

export function getStore(): WaslStore {
  return activeStore;
}
