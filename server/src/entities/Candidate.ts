import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import type { CandidateStage } from '../db/types.ts';
import { Job } from './Job.ts';

@Entity({ name: 'candidates' })
@Index('idx_candidates_job_id', ['jobId'])
@Index('idx_candidates_stage', ['stage'])
export class Candidate {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'job_id', type: 'integer' })
  jobId!: number;

  @ManyToOne(() => Job, (job) => job.candidates, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'job_id' })
  job!: Job;

  @Column({ type: 'varchar', length: 120 })
  name!: string;

  @Column({ type: 'varchar', length: 255 })
  email!: string;

  @Column({ name: 'role_title', type: 'varchar', length: 140 })
  roleTitle!: string;

  @Column({ type: 'varchar', length: 32, default: 'APPLIED' })
  stage!: CandidateStage;

  @Column({ name: 'match_score', type: 'integer', default: 75 })
  matchScore!: number;

  @Column({ type: 'text', nullable: true })
  notes!: string | null;

  @Column({ type: 'integer', default: 0 })
  testScore!: number;

  @Column({ type: 'text', array: true, default: '{}' })
  skills!: string[];

  @Column({ type: 'varchar', length: 120, nullable: true })
  location!: string | null;

  @Column({ type: 'varchar', length: 60, nullable: true })
  availability!: string | null;

  @Column({ type: 'varchar', length: 255, default: 'linear-gradient(135deg,#1D3E8F,#6C8BF5)' })
  gradient!: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
