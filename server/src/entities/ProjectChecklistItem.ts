import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Project } from './Project.ts';

@Entity({ name: 'project_checklist_items' })
@Index('idx_checklist_project', ['projectId'])
export class ProjectChecklistItem {
  @PrimaryGeneratedColumn() id!: number;
  @Column({ name: 'project_id', type: 'integer' }) projectId!: number;
  @ManyToOne(() => Project, (p) => p.checklist, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'project_id' }) project!: Project;
  @Column({ type: 'varchar', length: 240 }) label!: string;
  @Column({ type: 'integer', default: 0 }) position!: number;
}
