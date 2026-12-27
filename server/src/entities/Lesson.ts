import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn,
  ManyToOne, JoinColumn, Index,
} from 'typeorm';
import { Course } from './Course.ts';

@Entity({ name: 'lessons' })
@Index('idx_lessons_course_id', ['courseId'])
export class Lesson {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'course_id', type: 'integer' })
  courseId!: number;

  @ManyToOne(() => Course, (c) => c.lessons, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'course_id' })
  course!: Course;

  @Column({ type: 'integer', default: 1 })
  position!: number;

  @Column({ type: 'varchar', length: 200 })
  title!: string;

  @Column({ type: 'text', default: '' })
  description!: string;

  @Column({ type: 'varchar', length: 24, default: 'video' })
  type!: 'video' | 'pdf' | 'podcast' | 'slides' | 'practice';

  @Column({ name: 'duration_min', type: 'integer', default: 10 })
  durationMin!: number;

  @Column({ type: 'varchar', length: 120, default: '' })
  meta!: string;

  @Column({ name: 'content_url', type: 'varchar', length: 512, nullable: true })
  contentUrl!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
