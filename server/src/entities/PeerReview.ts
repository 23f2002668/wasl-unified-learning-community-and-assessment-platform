import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Unique, Index } from 'typeorm';
import { PeerReviewRequest } from './PeerReviewRequest.ts';
import { User } from './User.ts';

@Entity({ name: 'peer_reviews' })
@Unique(['requestId', 'reviewerId'])
@Index('idx_pr_reviewer', ['reviewerId'])
export class PeerReview {
  @PrimaryGeneratedColumn() id!: number;
  @Column({ name: 'request_id', type: 'integer' }) requestId!: number;
  @ManyToOne(() => PeerReviewRequest, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'request_id' }) request!: PeerReviewRequest;
  @Column({ name: 'reviewer_id', type: 'integer' }) reviewerId!: number;
  @ManyToOne(() => User, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'reviewer_id' }) reviewer!: User;
  @Column({ type: 'jsonb', default: {} }) scores!: Record<string, number>;
  @Column({ type: 'text' }) feedback!: string;
  @Column({ name: 'points_awarded', type: 'integer', default: 0 }) pointsAwarded!: number;
  @Column({ name: 'avg_score', type: 'numeric', precision: 3, scale: 1, default: 0 }) avgScore!: number;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date;
}
