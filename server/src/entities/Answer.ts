import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Unique,
  Index,
} from 'typeorm';
import { AssessmentAttempt } from './AssessmentAttempt.ts';
import { Question } from './Question.ts';
import { QuestionOption } from './QuestionOption.ts';

@Entity({ name: 'answers' })
@Unique(['attemptId', 'questionId'])
@Index('idx_answers_attempt_id', ['attemptId'])
export class Answer {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'attempt_id', type: 'integer' })
  attemptId!: number;

  @ManyToOne(() => AssessmentAttempt, (attempt) => attempt.answers, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'attempt_id' })
  attempt!: AssessmentAttempt;

  @Column({ name: 'question_id', type: 'integer' })
  questionId!: number;

  @ManyToOne(() => Question, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'question_id' })
  question!: Question;

  @Column({ name: 'selected_option_id', type: 'integer', nullable: true })
  selectedOptionId!: number | null;

  @ManyToOne(() => QuestionOption, { onDelete: 'RESTRICT', nullable: true })
  @JoinColumn({ name: 'selected_option_id' })
  selectedOption!: QuestionOption | null;

  @Column({ name: 'answer_text', type: 'text', nullable: true })
  answerText!: string | null;

  @Column({ name: 'code_submission', type: 'text', nullable: true })
  codeSubmission!: string | null;

  @Column({ name: 'awarded_points', type: 'integer', nullable: true })
  awardedPoints!: number | null;

  @Column({ type: 'text', nullable: true })
  feedback!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
