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
import type { QuestionType } from '../db/types.ts';
import { Assessment } from './Assessment.ts';
import { QuestionOption } from './QuestionOption.ts';

@Entity({ name: 'questions' })
@Index('idx_questions_assessment_id', ['assessmentId'])
export class Question {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'assessment_id', type: 'integer' })
  assessmentId!: number;

  @ManyToOne(() => Assessment, (assessment) => assessment.questions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'assessment_id' })
  assessment!: Assessment;

  @Column({ type: 'text' })
  prompt!: string;

  @Column({ name: 'question_type', type: 'varchar', length: 24, default: 'MCQ' })
  questionType!: QuestionType;

  @Column({ type: 'integer', default: 10 })
  points!: number;

  @Column({ type: 'integer', default: 1 })
  position!: number;

  @Column({ name: 'code_language', type: 'varchar', length: 48, nullable: true })
  codeLanguage!: string | null;

  @Column({ name: 'starter_code', type: 'text', nullable: true })
  starterCode!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;

  @OneToMany(() => QuestionOption, (option) => option.question)
  options!: QuestionOption[];
}
