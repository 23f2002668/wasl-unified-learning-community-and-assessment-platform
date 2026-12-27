import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn,
  ManyToOne, JoinColumn, Index,
} from 'typeorm';
import { User } from './User.ts';

@Entity({ name: 'shorts' })
@Index('idx_shorts_author_id', ['authorId'])
@Index('idx_shorts_status', ['status'])
export class Short {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'author_id', type: 'integer' })
  authorId!: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'author_id' })
  author!: User;

  @Column({ type: 'varchar', length: 180 })
  title!: string;

  @Column({ type: 'varchar', length: 40 })
  category!: string; // 'Frontend' | 'SQL' | 'Career' | 'Algorithms' | 'Design'

  @Column({ type: 'varchar', length: 16, default: '0:45' })
  duration!: string;

  @Column({ name: 'youtube_id', type: 'varchar', length: 32, nullable: true })
  youtubeId!: string | null;

  @Column({ type: 'text', default: '' })
  caption!: string;

  @Column({ type: 'varchar', length: 24, default: 'published' })
  status!: 'published' | 'draft' | 'processing';

  @Column({ type: 'integer', default: 0 })
  views!: number;

  @Column({ type: 'integer', default: 0 })
  likes!: number;

  @Column({ type: 'integer', default: 0 })
  saves!: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}

