import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  ManyToOne, JoinColumn, Index,
} from 'typeorm';
import { User } from './User.ts';
import { Project } from './Project.ts';

@Entity({ name: 'peer_review_requests' })
@Index('idx_prr_status', ['status'])
export class PeerReviewRequest {
  @PrimaryGeneratedColumn() id!: number;

  @Column({ name: 'author_id', type: 'integer' }) authorId!: number;
  @ManyToOne(() => User, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'author_id' }) author!: User;

  @Column({ name: 'project_title', type: 'varchar', length: 200 }) projectTitle!: string;
  @Column({ type: 'text', default: '' }) summary!: string;
  @Column({ type: 'varchar', length: 80, default: 'Frontend' }) category!: string;
  @Column({ name: 'points_offered', type: 'integer', default: 50 }) pointsOffered!: number;

  @Column({ name: 'project_link', type: 'varchar', length: 512, nullable: true })
  projectLink!: string | null;

  @Column({ name: 'project_id', type: 'integer', nullable: true })
  projectId!: number | null;

  @ManyToOne(() => Project, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'project_id' })
  project!: Project | null;

  @Column({ type: 'varchar', length: 24, default: 'OPEN' }) status!: 'OPEN' | 'ASSIGNED' | 'DONE';
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date;
}