import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToOne,
  OneToMany,
  JoinColumn,
  Unique,
  Index,
} from 'typeorm';
import type { UserStatus } from '../db/types.ts';
import { Role } from './Role.ts';
import { UserProfile } from './UserProfile.ts';
import { Assessment } from './Assessment.ts';
import { AssessmentAttempt } from './AssessmentAttempt.ts';
import { Notification } from './Notification.ts';

@Entity({ name: 'users' })
@Unique(['email'])
@Index('idx_users_role_id', ['roleId'])
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 255 })
  email!: string;

  @Column({ name: 'password_hash', type: 'varchar', length: 255, select: false })
  passwordHash!: string;

  @Column({ name: 'role_id', type: 'integer' })
  roleId!: number;

  @ManyToOne(() => Role, (role) => role.users, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'role_id' })
  role!: Role;

  @Column({ type: 'varchar', length: 24, default: 'ACTIVE' })
  status!: UserStatus;

  @Column({ name: 'last_login_at', type: 'timestamptz', nullable: true })
  lastLoginAt!: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;

  @OneToOne(() => UserProfile, (profile) => profile.user)
  profile!: UserProfile;

  @OneToMany(() => Assessment, (assessment) => assessment.owner)
  ownedAssessments!: Assessment[];

  @OneToMany(() => AssessmentAttempt, (attempt) => attempt.student)
  attempts!: AssessmentAttempt[];

  @OneToMany(() => Notification, (notification) => notification.recipient)
  notifications!: Notification[];
}
