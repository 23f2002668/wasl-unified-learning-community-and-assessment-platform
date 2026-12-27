import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn,
  OneToMany, Unique, Index,
} from 'typeorm';
import { Lesson } from './Lesson.ts';
import { Enrollment } from './Enrollment.ts';

@Entity({ name: 'courses' })
@Unique(['slug'])
@Index('idx_courses_status', ['status'])
export class Course {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 120 })
  slug!: string;

  @Column({ type: 'varchar', length: 200 })
  title!: string;

  @Column({ type: 'text', default: '' })
  description!: string;

  @Column({ type: 'varchar', length: 80, default: 'General' })
  category!: string;

  @Column({ type: 'varchar', length: 24, default: 'Beginner' })
  level!: 'Beginner' | 'Intermediate' | 'Advanced';

  @Column({ type: 'varchar', length: 255, default: 'linear-gradient(135deg,#1D3E8F,#5B7CFA)' })
  gradient!: string;

  @Column({ type: 'varchar', length: 120, default: 'WASL Faculty' })
  instructor!: string;

  @Column({ type: 'text', array: true, default: '{}' })
  tags!: string[];

  @Column({ type: 'varchar', length: 60, default: '' })
  eta!: string;

  @Column({ type: 'varchar', length: 24, default: 'PUBLISHED' })
  status!: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

  @Column({ type: 'integer', default: 0 })
  position!: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;

  @OneToMany(() => Lesson, (l) => l.course)
  lessons!: Lesson[];

  @OneToMany(() => Enrollment, (e) => e.course)
  enrollments!: Enrollment[];
}
