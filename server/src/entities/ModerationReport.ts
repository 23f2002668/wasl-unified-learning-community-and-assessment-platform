import {
    Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn,
    ManyToOne, JoinColumn, Index,
} from 'typeorm';
import { User } from './User.ts';

@Entity({ name: 'moderation_reports' })
@Index('idx_moderation_status', ['status'])
@Index('idx_moderation_target', ['targetType', 'targetId'])
export class ModerationReport {
    @PrimaryGeneratedColumn() id!: number;

    @Column({ name: 'reporter_id', type: 'integer', nullable: true })
    reporterId!: number | null;

    @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
    @JoinColumn({ name: 'reporter_id' })
    reporter!: User | null;

    @Column({ name: 'target_type', type: 'varchar', length: 32 })
    targetType!: 'Short' | 'Project' | 'Assessment' | 'Post' | 'Course';

    @Column({ name: 'target_id', type: 'integer', nullable: true })
    targetId!: number | null;

    @Column({ name: 'target_title', type: 'varchar', length: 200 })
    targetTitle!: string;

    @Column({ type: 'varchar', length: 200 })
    reason!: string;

    @Column({ type: 'text', default: '' })
    excerpt!: string;

    @Column({ type: 'varchar', length: 24, default: 'pending' })
    status!: 'pending' | 'flagged' | 'resolved';

    @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
    createdAt!: Date;

    @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
    updatedAt!: Date;
}