import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn,
  ManyToOne, JoinColumn, Unique, Index,
} from 'typeorm';
import { Course } from './Course.ts';
import { User } from './User.ts';

@Entity({ name: 'enrollments' })
@Unique(['userId', 'courseId'])
@Index('idx_enrollments_user_id', ['userId'])
export class Enrollment {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'user_id', type: 'integer' })
  userId!: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @Column({ name: 'course_id', type: 'integer' })
  courseId!: number;

  @ManyToOne(() => Course, (c) => c.enrollments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'course_id' })
  course!: Course;

  @Column({ name: 'completed_lesson_ids', type: 'integer', array: true, default: '{}' })
  completedLessonIds!: number[];

  @Column({ name: 'last_viewed_lesson_id', type: 'integer', nullable: true })
  lastViewedLessonId!: number | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
