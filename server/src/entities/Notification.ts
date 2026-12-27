import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import type { NotificationType } from '../db/types.ts';
import { User } from './User.ts';
import { Assessment } from './Assessment.ts';

@Entity({ name: 'notifications' })
@Index('idx_notifications_recipient_read', ['recipientId', 'isRead'])
export class Notification {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'recipient_id', type: 'integer' })
  recipientId!: number;

  @ManyToOne(() => User, (user) => user.notifications, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'recipient_id' })
  recipient!: User;

  @Column({ type: 'varchar', length: 32, default: 'SYSTEM' })
  type!: NotificationType;

  @Column({ type: 'varchar', length: 180 })
  title!: string;

  @Column({ type: 'text' })
  message!: string;

  @Column({ name: 'related_assessment_id', type: 'integer', nullable: true })
  relatedAssessmentId!: number | null;

  @ManyToOne(() => Assessment, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'related_assessment_id' })
  relatedAssessment!: Assessment | null;

  @Column({ name: 'is_read', type: 'boolean', default: false })
  isRead!: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
