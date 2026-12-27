import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import type {
  AssessmentType,
  AssessmentDifficulty,
  AssessmentStatus,
} from '../db/types.ts';
import { Category } from './Category.ts';
import { User } from './User.ts';
import { Question } from './Question.ts';
import { AssessmentAttempt } from './AssessmentAttempt.ts';

@Entity({ name: 'assessments' })
@Index('idx_assessments_status', ['status'])
@Index('idx_assessments_category_id', ['categoryId'])
@Index('idx_assessments_owner_id', ['ownerId'])
export class Assessment {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 200 })
  title!: string;

  @Column({ type: 'text' })
  description!: string;

  @Column({ type: 'varchar', length: 24, default: 'MCQ' })
  type!: AssessmentType;

  @Column({ type: 'varchar', length: 24, default: 'INTERMEDIATE' })
  difficulty!: AssessmentDifficulty;

  @Column({ name: 'category_id', type: 'integer' })
  categoryId!: number;

  @ManyToOne(() => Category, (category) => category.assessments, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'category_id' })
  category!: Category;

  @Column({ name: 'owner_id', type: 'integer' })
  ownerId!: number;

  @ManyToOne(() => User, (user) => user.ownedAssessments, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'owner_id' })
  owner!: User;

  @Column({ type: 'varchar', length: 24, default: 'DRAFT' })
  status!: AssessmentStatus;

  @Column({ type: 'integer', nullable: true })
  capacity!: number | null;

  @Column({ name: 'attempt_limit', type: 'integer', default: 3 })
  attemptLimit!: number;

  @Column({ name: 'time_limit_minutes', type: 'integer', nullable: true })
  timeLimitMinutes!: number | null;

  @Column({ name: 'start_at', type: 'timestamptz', nullable: true })
  startAt!: Date | null;

  @Column({ name: 'end_at', type: 'timestamptz', nullable: true })
  endAt!: Date | null;

  @Column({ name: 'media_url', type: 'varchar', length: 512, nullable: true })
  mediaUrl!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;

  @OneToMany(() => Question, (question) => question.assessment)
  questions!: Question[];

  @OneToMany(() => AssessmentAttempt, (attempt) => attempt.assessment)
  attempts!: AssessmentAttempt[];
}
