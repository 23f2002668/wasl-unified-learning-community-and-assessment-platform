import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { User } from './User.ts';

@Entity({ name: 'peer_sessions' })
@Index('idx_sessions_teacher', ['teacherId'])
@Index('idx_sessions_student', ['studentId'])
export class PeerSession {
  @PrimaryGeneratedColumn() id!: number;
  @Column({ name: 'teacher_id', type: 'integer' }) teacherId!: number;
  @ManyToOne(() => User, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'teacher_id' }) teacher!: User;
  @Column({ name: 'student_id', type: 'integer' }) studentId!: number;
  @ManyToOne(() => User, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'student_id' }) student!: User;
  @Column({ type: 'varchar', length: 120 }) topic!: string;
  @Column({ type: 'varchar', length: 64 }) day!: string;
  @Column({ type: 'varchar', length: 16 }) slot!: string;
  @Column({ name: 'duration_min', type: 'integer', default: 60 }) durationMin!: number;
  @Column({ type: 'integer', default: 0 }) cost!: number;
  @Column({ type: 'varchar', length: 24, default: 'CONFIRMED' }) status!: 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date;
}
