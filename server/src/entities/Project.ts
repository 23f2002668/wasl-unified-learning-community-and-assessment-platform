import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany, Index } from 'typeorm';
import { ProjectChecklistItem } from './ProjectChecklistItem.ts';

@Entity({ name: 'projects' })
@Index('idx_projects_position', ['position'])
export class Project {
  @PrimaryGeneratedColumn() id!: number;
  @Column({ type: 'varchar', length: 200 }) title!: string;
  @Column({ type: 'text', default: '' }) brief!: string;
  @Column({ type: 'varchar', length: 80, default: 'General' }) category!: string;
  @Column({ type: 'varchar', length: 32, default: 'Intermediate' }) difficulty!: string;
  @Column({ type: 'varchar', length: 255, default: 'linear-gradient(135deg,#1D3E8F,#5B7CFA)' }) gradient!: string;
  @Column({ type: 'integer', default: 0 }) position!: number;
  @Column({ type: 'text', array: true, default: '{}' }) deliverables!: string[];
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt!: Date;
  @OneToMany(() => ProjectChecklistItem, (c) => c.project) checklist!: ProjectChecklistItem[];
}
