import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Unique,
  Index,
} from 'typeorm';
import type { AttemptStatus } from '../db/types.ts';
import { Assessment } from './Assessment.ts';
import { User } from './User.ts';
import { Answer } from './Answer.ts';

@Entity({ name: 'assessment_attempts' })
@Unique(['assessmentId', 'studentId', 'attemptNumber'])
@Index('idx_attempts_student_id', ['studentId'])
@Index('idx_attempts_assessment_id', ['assessmentId'])
export class AssessmentAttempt {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'assessment_id', type: 'integer' })
  assessmentId!: number;

  @ManyToOne(() => Assessment, (assessment) => assessment.attempts, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'assessment_id' })
  assessment!: Assessment;

  @Column({ name: 'student_id', type: 'integer' })
  studentId!: number;

  @ManyToOne(() => User, (user) => user.attempts, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'student_id' })
  student!: User;

  @Column({ name: 'attempt_number', type: 'integer' })
  attemptNumber!: number;

  @Column({ type: 'varchar', length: 24, default: 'IN_PROGRESS' })
  status!: AttemptStatus;

  @Column({ name: 'started_at', type: 'timestamptz' })
  startedAt!: Date;

  @Column({ name: 'submitted_at', type: 'timestamptz', nullable: true })
  submittedAt!: Date | null;

  @Column({ type: 'integer', nullable: true })
  score!: number | null;

  @Column({ name: 'max_score', type: 'integer', nullable: true })
  maxScore!: number | null;

  @Column({ type: 'text', nullable: true })
  feedback!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;

  @OneToMany(() => Answer, (answer) => answer.attempt)
  answers!: Answer[];
}
