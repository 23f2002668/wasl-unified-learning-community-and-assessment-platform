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
import type { JobStatus } from '../db/types.ts';
import { User } from './User.ts';
import { Candidate } from './Candidate.ts';

@Entity({ name: 'jobs' })
@Index('idx_jobs_owner_id', ['ownerId'])
@Index('idx_jobs_status', ['status'])
export class Job {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 160 })
  title!: string;

  @Column({ type: 'varchar', length: 100 })
  department!: string;

  @Column({ type: 'varchar', length: 120 })
  location!: string;

  @Column({ name: 'employment_type', type: 'varchar', length: 60, default: 'Full-time' })
  employmentType!: string;

  @Column({ type: 'varchar', length: 60, nullable: true })
  salary!: string | null;

  @Column({ type: 'varchar', length: 24, default: 'OPEN' })
  status!: JobStatus;

  @Column({ name: 'owner_id', type: 'integer' })
  ownerId!: number;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'owner_id' })
  owner!: User;

  @Column({ type: 'text', default: '' })
  description!: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;

  @OneToMany(() => Candidate, (candidate) => candidate.job)
  candidates!: Candidate[];
}
