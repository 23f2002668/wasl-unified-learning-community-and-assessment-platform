// src/entities/UserSettings.ts
import {
  Entity, PrimaryGeneratedColumn, Column, UpdateDateColumn, OneToOne, JoinColumn, Unique,
} from 'typeorm';
import { User } from './User.ts';

@Entity({ name: 'user_settings' })
@Unique(['userId'])
export class UserSettings {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'user_id', type: 'integer' })
  userId!: number;

  @OneToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @Column({ type: 'boolean', default: true })
  personalize!: boolean;

  @Column({ name: 'public_portfolio', type: 'boolean', default: true })
  publicPortfolio!: boolean;

  @Column({ name: 'email_digest', type: 'boolean', default: false })
  emailDigest!: boolean;

  @Column({ name: 'learning_rate', type: 'integer', default: 65 })
  learningRate!: number;

  @Column({ type: 'integer', default: 72 })
  recency!: number;

  @Column({ type: 'varchar', length: 32, default: '12 months' })
  retention!: string;

  @Column({ type: 'varchar', length: 24, default: 'Balanced' })
  sensitivity!: 'Low' | 'Balanced' | 'High';

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}

