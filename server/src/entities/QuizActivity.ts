import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { User } from './User.ts';
import { Question } from './Question.ts';

@Entity({ name: 'quiz_activities' })
@Index('idx_quiz_activities_user', ['userId'])
export class QuizActivity {
  @PrimaryGeneratedColumn() id!: number;
  @Column({ name: 'user_id', type: 'integer' }) userId!: number;
  @ManyToOne(() => User, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'user_id' }) user!: User;
  @Column({ name: 'question_id', type: 'integer' }) questionId!: number;
  @ManyToOne(() => Question, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'question_id' }) question!: Question;
  @Column({ name: 'picked_index', type: 'integer' }) pickedIndex!: number;
  @Column({ type: 'boolean' }) correct!: boolean;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date;
}
