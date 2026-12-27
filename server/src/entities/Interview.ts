import {
    Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn,
    ManyToOne, JoinColumn, Index,
} from 'typeorm';
import { Candidate } from './Candidate.ts';

@Entity({ name: 'interviews' })
@Index('idx_interviews_candidate', ['candidateId'])
@Index('idx_interviews_status', ['status'])
export class Interview {
    @PrimaryGeneratedColumn() id!: number;

    @Column({ name: 'candidate_id', type: 'integer' })
    candidateId!: number;

    @ManyToOne(() => Candidate, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'candidate_id' })
    candidate!: Candidate;

    @Column({ type: 'varchar', length: 120 }) role!: string;
    @Column({ type: 'varchar', length: 80 })  type!: string;
    @Column({ type: 'varchar', length: 120 }) interviewer!: string;
    @Column({ type: 'varchar', length: 4 })   day!: string;
    @Column({ type: 'varchar', length: 8 })   month!: string;
    @Column({ type: 'varchar', length: 8 })   time!: string;
    @Column({ type: 'varchar', length: 16 })  duration!: string;
    @Column({ name: 'meeting_room', type: 'varchar', length: 120 }) meetingRoom!: string;

    @Column({ type: 'varchar', length: 16, default: 'scheduled' })
    status!: 'today' | 'scheduled' | 'completed';

    @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date;
    @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt!: Date;
}