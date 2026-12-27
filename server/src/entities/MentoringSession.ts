// src/entities/MentoringSession.ts
import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn,
} from 'typeorm';
import { User } from './User.ts';

@Entity({ name: 'mentoring_sessions' })
export class MentoringSession {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'mentor_id', type: 'integer' })
  mentorId!: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'mentor_id' })
  mentor!: User;

  @Column({ name: 'learner_id', type: 'integer' })
  learnerId!: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'learner_id' })
  learner!: User;

  @Column({ type: 'varchar', length: 140 })
  topic!: string;

  @Column({ name: 'slot_label', type: 'varchar', length: 80 })
  slotLabel!: string;

  @Column({ name: 'duration_minutes', type: 'integer', default: 60 })
  durationMinutes!: number;

  @Column({ name: 'points_cost', type: 'integer' })
  pointsCost!: number;

  @Column({ type: 'varchar', length: 24, default: 'Confirmed' })
  status!: 'Confirmed' | 'Completed';

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}

