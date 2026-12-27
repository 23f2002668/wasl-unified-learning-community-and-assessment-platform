import type { CrudRecord } from '../data/adminData.ts';
import { formatRelative } from './adminApi.ts';

type RoleName = 'ADMIN' | 'EDUCATOR' | 'HR' | 'STUDENT';

export interface ApiUser {
    id: number;
    email: string;
    roleName: RoleName;
    status: 'ACTIVE' | 'SUSPENDED';
    createdAt: string;
    updatedAt: string;
    lastLoginAt: string | null;
    displayName: string;
}

export interface ApiCourse {
    id: number;
    slug: string;
    title: string;
    description: string;
    category: string;
    level: string;
    instructor: string;
    status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
    lessonCount: number;
    updatedAt: string;
}

export interface ApiProject {
    id: number;
    title: string;
    brief: string;
    category: string;
    difficulty: string;
    checklistCount: number;
    updatedAt: string;
}

export interface ApiJob {
    id: number;
    title: string;
    department: string;
    location: string;
    employmentType: string;
    status: 'OPEN' | 'PAUSED' | 'CLOSED';
    applicantCount: number;
    salary: string | null;
    updatedAt: string;
}

export interface ApiAssessment {
    id: number;
    title: string;
    description: string;
    type: 'MCQ' | 'CODING';
    difficulty: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
    status: 'DRAFT' | 'PUBLISHED' | 'CLOSED' | 'ARCHIVED';
    attemptCount: number;
    updatedAt: string;
}

export interface ApiShort {
    id: number;
    title: string;
    category: string;
    duration: string;
    status: 'published' | 'draft' | 'processing';
    views: number;
    likes: number;
    updatedAt: string;
}

const ROLE_TO_UI: Record<RoleName, string> = {
    STUDENT: 'Learner',
    EDUCATOR: 'Educator',
    HR: 'HR Recruiter',
    ADMIN: 'Admin',
};

export function mapUser(u: ApiUser): CrudRecord {
    return {
        id: String(u.id),
        title: u.displayName || u.email,
        subtitle: u.email,
        category: ROLE_TO_UI[u.roleName],
        status: u.status === 'ACTIVE' ? 'Active' : 'Suspended',
        metric: u.lastLoginAt ? `Login ${formatRelative(u.lastLoginAt)}` : 'Never logged in',
        updated: formatRelative(u.updatedAt),
    };
}

export function mapCourse(c: ApiCourse): CrudRecord {
    const status = c.status === 'PUBLISHED' ? 'Published'
        : c.status === 'DRAFT' ? 'Draft' : 'Archived';
    return {
        id: String(c.id),
        title: c.title,
        subtitle: `${c.instructor} · ${c.level}`,
        category: c.category,
        status,
        metric: `${c.lessonCount} lesson${c.lessonCount === 1 ? '' : 's'}`,
        updated: formatRelative(c.updatedAt),
    };
}

export function mapProject(p: ApiProject): CrudRecord {
    return {
        id: String(p.id),
        title: p.title,
        subtitle: p.difficulty,
        category: p.category,
        status: 'Published',
        metric: `${p.checklistCount} step${p.checklistCount === 1 ? '' : 's'}`,
        updated: formatRelative(p.updatedAt),
    };
}

export function mapJob(j: ApiJob): CrudRecord {
    const status = j.status === 'OPEN' ? 'Published'
        : j.status === 'PAUSED' ? 'Paused' : 'Closed';
    return {
        id: String(j.id),
        title: j.title,
        subtitle: `${j.department} · ${j.location}`,
        category: j.department,
        status,
        metric: `${j.applicantCount} applicant${j.applicantCount === 1 ? '' : 's'}`,
        updated: formatRelative(j.updatedAt),
    };
}

export function mapAssessment(a: ApiAssessment): CrudRecord {
    const status = a.status === 'PUBLISHED' ? 'Published'
        : a.status === 'DRAFT' ? 'Draft'
            : a.status === 'CLOSED' ? 'Closed' : 'Archived';
    return {
        id: String(a.id),
        title: a.title,
        subtitle: `${a.type} · ${a.difficulty}`,
        category: a.type === 'CODING' ? 'Backend' : 'Frontend',
        status,
        metric: `${a.attemptCount} attempt${a.attemptCount === 1 ? '' : 's'}`,
        updated: formatRelative(a.updatedAt),
    };
}

export function mapShort(s: ApiShort): CrudRecord {
    const status = s.status === 'published' ? 'Published'
        : s.status === 'draft' ? 'Draft' : 'Processing';
    return {
        id: String(s.id),
        title: s.title,
        subtitle: s.duration,
        category: s.category,
        status,
        metric: `${s.views} view${s.views === 1 ? '' : 's'}`,
        updated: formatRelative(s.updatedAt),
    };
}