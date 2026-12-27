import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Unique, Index } from 'typeorm';
import { User } from './User.ts';
import { Project } from './Project.ts';

@Entity({ name: 'project_submissions' })
@Unique(['userId', 'projectId'])
@Index('idx_submissions_user', ['userId'])
export class ProjectSubmission {
  @PrimaryGeneratedColumn() id!: number;
  @Column({ name: 'user_id', type: 'integer' }) userId!: number;
  @ManyToOne(() => User, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'user_id' }) user!: User;
  @Column({ name: 'project_id', type: 'integer' }) projectId!: number;
  @ManyToOne(() => Project, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'project_id' }) project!: Project;
  @Column({ name: 'checklist_done', type: 'integer', array: true, default: '{}' }) checklistDone!: number[];
  @Column({ name: 'repo_url', type: 'varchar', length: 512, nullable: true }) repoUrl!: string | null;
  @Column({ type: 'text', nullable: true }) notes!: string | null;
  @Column({ type: 'varchar', length: 24, default: 'IN_PROGRESS' }) status!: 'IN_PROGRESS' | 'SUBMITTED' | 'REVIEWED';
  @Column({ name: 'submitted_at', type: 'timestamptz', nullable: true }) submittedAt!: Date | null;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt!: Date;
}
