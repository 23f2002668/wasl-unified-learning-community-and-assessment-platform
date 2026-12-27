import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
    ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Circle, Clock,
    FileText, Headphones, ListChecks, PlayCircle, Presentation,
} from 'lucide-react';
import { PageHeader, ProgressBar, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { authApi } from '../../lib/api.ts';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api';

interface CourseDetail {
    id: number;
    slug: string;
    title: string;
    description: string;
    category: string;
    level: string;
    gradient: string;
    instructor: string;
    tags: string[];
    eta: string;
}

interface LessonRow {
    id: number;
    courseId: number;
    position: number;
    title: string;
    description: string;
    type: 'video' | 'pdf' | 'podcast' | 'slides' | 'practice';
    durationMin: number;
    meta: string;
    contentUrl: string | null;
    completed: boolean;
}

interface EnrollmentRow {
    id: number;
    userId: number;
    courseId: number;
    completedLessonIds: number[];
    lastViewedLessonId: number | null;
}

interface DetailResponse {
    course: CourseDetail;
    lessons: LessonRow[];
    enrollment: EnrollmentRow | null;
    progress: number;
}

function readToken(): string | null {
    try {
        return localStorage.getItem('wasl.token') || localStorage.getItem('wasl-token') || localStorage.getItem('token') || null;
    } catch { return null; }
}

async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
    const token = readToken();
    const headers: Record<string, string> = { 'Content-Type': 'application/json', ...(init.headers as Record<string, string> | undefined) };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(`${API_BASE}${path}`, { ...init, headers, credentials: 'include' });
    if (!res.ok) {
        let msg = `${path} → ${res.status}`;
        try { const d = await res.json(); if (d?.error) msg = d.error; } catch { /* ignore */ }
        throw new Error(msg);
    }
    return (await res.json()) as T;
}

const iconForType = (type: LessonRow['type']) => {
    if (type === 'video') return <PlayCircle className="w-5 h-5" />;
    if (type === 'pdf') return <FileText className="w-5 h-5" />;
    if (type === 'podcast') return <Headphones className="w-5 h-5" />;
    if (type === 'slides') return <Presentation className="w-5 h-5" />;
    return <ListChecks className="w-5 h-5" />;
};

export function ContinueLearningPage() {
    const [params] = useSearchParams();
    const { showToast } = useToast();
    const requestedSlug = params.get('course');

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [detail, setDetail] = useState<DetailResponse | null>(null);
    const [busyLessonId, setBusyLessonId] = useState<number | null>(null);

    const load = useCallback(async (slugOverride?: string) => {
        try {
            await authApi.me();
            // If no ?course param, fetch the list and pick the first enrolled course
            let slug = slugOverride ?? requestedSlug;
            if (!slug) {
                const list = await apiFetch<{ items: any[] }>('/courses');
                const first = (list.items ?? []).find((c) => c.enrolled) ?? (list.items ?? [])[0];
                if (!first) {
                    setDetail(null);
                    setLoading(false);
                    return;
                }
                slug = first.slug;
            }
            const d = await apiFetch<DetailResponse>(`/courses/${slug}`);
            setDetail(d);
            setError(null);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Failed to load course.');
        } finally {
            setLoading(false);
        }
    }, [requestedSlug]);

    useEffect(() => { void load(); }, [load]);

    // Optimistic toggle
    const toggleLesson = async (lesson: LessonRow) => {
        if (!detail) return;
        const nextCompleted = !lesson.completed;
        setBusyLessonId(lesson.id);
        // optimistic
        setDetail((prev) => prev ? {
            ...prev,
            lessons: prev.lessons.map((l) => l.id === lesson.id ? { ...l, completed: nextCompleted } : l),
        } : prev);
        try {
            await apiFetch(`/courses/${detail.course.slug}/progress`, {
                method: 'POST',
                body: JSON.stringify({ lessonId: lesson.id, completed: nextCompleted }),
            });
            // refresh counts
            await load(detail.course.slug);
            showToast(nextCompleted ? 'Lesson marked complete.' : 'Lesson marked incomplete.', nextCompleted ? 'success' : 'default');
        } catch (e) {
            // revert
            setDetail((prev) => prev ? {
                ...prev,
                lessons: prev.lessons.map((l) => l.id === lesson.id ? { ...l, completed: !nextCompleted } : l),
            } : prev);
            showToast(e instanceof Error ? e.message : 'Could not save progress.', 'danger');
        } finally {
            setBusyLessonId(null);
        }
    };

    const enrollNow = async () => {
        if (!detail) return;
        try {
            await apiFetch(`/courses/${detail.course.slug}/enroll`, { method: 'POST' });
            showToast('Enrolled.', 'success');
            await load(detail.course.slug);
        } catch (e) {
            showToast(e instanceof Error ? e.message : 'Could not enroll.', 'danger');
        }
    };

    const completedCount = useMemo(
        () => detail?.lessons.filter((l) => l.completed).length ?? 0,
        [detail]
    );

    if (loading) {
        return <div className="wasl-card-flat p-8 text-center text-[13px]" style={{ color: 'var(--muted)' }}>Loading course…</div>;
    }
    if (error) {
        return (
            <div className="wasl-card-flat p-8 text-center space-y-3">
                <div className="text-[15px] font-semibold" style={{ color: 'var(--ink)' }}>{error}</div>
                <Link to="/learning" className="wasl-btn-primary inline-flex">Back to Learning</Link>
            </div>
        );
    }
    if (!detail) {
        return (
            <div className="space-y-6 animate-rise">
                <PageHeader eyebrow="Focus" title="Continue" accent="Learning" subtitle="Pick a course to work on next." />
                <div className="wasl-card-flat p-10 text-center space-y-3">
                    <div className="font-display text-[24px]">No courses yet</div>
                    <p style={{ color: 'var(--muted)' }}>Browse the catalogue and enroll in a course.</p>
                    <Link to="/learning" className="wasl-btn-primary inline-flex"><BookOpen className="w-4 h-4" /> Go to Learning</Link>
                </div>
            </div>
        );
    }

    const { course, lessons, enrollment } = detail;
    const pct = lessons.length > 0 ? Math.round((completedCount / lessons.length) * 100) : 0;
    const enrolled = Boolean(enrollment);

    return (
        <div className="space-y-6 animate-rise">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-[13px]" style={{ color: 'var(--muted)' }}>
                <Link to="/learning" className="hover:text-[var(--brand)] font-medium inline-flex items-center gap-1">
                    <ArrowLeft className="w-3.5 h-3.5" /> My Learning
                </Link>
                <span>/</span>
                <span style={{ color: 'var(--ink)' }} className="font-semibold">{course.title}</span>
            </div>

            {/* Hero */}
            <section className="wasl-card p-6 sm:p-7" style={{ background: 'linear-gradient(125deg, var(--surface) 60%, var(--brand-soft) 100%)' }}>
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div className="max-w-2xl min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                            <StatusBadge tone="brand">{course.category}</StatusBadge>
                            <StatusBadge tone="neutral">{course.level}</StatusBadge>
                            {enrolled && <StatusBadge tone="success">Enrolled</StatusBadge>}
                        </div>
                        <h1 className="font-display text-[32px] sm:text-[40px] leading-[1.05] font-normal" style={{ color: 'var(--ink)' }}>
                            {course.title}
                        </h1>
                        <p className="mt-3 text-[14.5px] leading-relaxed" style={{ color: 'var(--muted)' }}>{course.description}</p>
                        <div className="mt-4 flex items-center gap-2 text-[13px]" style={{ color: 'var(--muted)' }}>
                            <BookOpen className="w-4 h-4" /> {course.instructor}
                        </div>
                        <div className="mt-5 flex flex-wrap gap-2.5">
                            {enrolled ? (
                                <Link to={`/continue-learning?course=${course.slug}`} className="wasl-btn-primary">
                                    <PlayCircle className="w-4 h-4" /> {completedCount > 0 ? 'Continue Course' : 'Start Course'}
                                </Link>
                            ) : (
                                <button type="button" onClick={enrollNow} className="wasl-btn-primary">
                                    <PlayCircle className="w-4 h-4" /> Enroll in Course
                                </button>
                            )}
                            <Link to="/learning" className="wasl-btn-ghost">
                                All Courses <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                    </div>
                    <div className="wasl-card-flat p-4 min-w-[240px] shrink-0 space-y-3">
                        <div>
                            <div className="flex justify-between text-[12px] font-semibold mb-1.5 tabular-nums">
                                <span style={{ color: 'var(--muted)' }}>Course progress</span>
                                <span style={{ color: 'var(--brand)' }}>{pct}%</span>
                            </div>
                            <ProgressBar value={pct} height={8} />
                        </div>
                        <div className="flex items-center justify-between text-[13px]">
                            <span style={{ color: 'var(--muted)' }}>Lessons</span>
                            <span className="font-semibold tabular-nums" style={{ color: 'var(--ink)' }}>
                {completedCount}/{lessons.length}
              </span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Lessons */}
            <section className="wasl-card-flat p-5">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display text-[22px] leading-tight">Lessons</h2>
                    <StatusBadge tone="neutral">{lessons.length}</StatusBadge>
                </div>
                {lessons.length === 0 ? (
                    <div className="text-[13px] p-4 rounded-xl border text-center" style={{ color: 'var(--muted)', background: 'var(--surface-2)', borderColor: 'var(--line)' }}>
                        No lessons yet.
                    </div>
                ) : (
                    <div className="space-y-3">
                        {lessons.map((lesson) => (
                            <div
                                key={lesson.id}
                                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border p-3.5"
                                style={{ background: 'var(--surface-2)', borderColor: 'var(--line)' }}
                            >
                                <div className="flex items-start gap-3.5 min-w-0">
                                    <button
                                        type="button"
                                        onClick={() => toggleLesson(lesson)}
                                        disabled={busyLessonId === lesson.id}
                                        className="mt-0.5 shrink-0 transition-transform active:scale-90"
                                        style={{ color: lesson.completed ? 'var(--success)' : 'var(--faint)' }}
                                        aria-label={lesson.completed ? 'Mark incomplete' : 'Mark complete'}
                                    >
                                        {lesson.completed ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                                    </button>
                                    <div className="w-10 h-10 rounded-xl grid place-items-center shrink-0" style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}>
                                        {iconForType(lesson.type)}
                                    </div>
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                      <span
                          className={`font-semibold text-[14.5px] ${lesson.completed ? 'line-through opacity-75' : ''}`}
                          style={{ color: 'var(--ink)' }}
                      >
                        {lesson.title}
                      </span>
                                            <StatusBadge tone="neutral">{lesson.type.toUpperCase()}</StatusBadge>
                                            <StatusBadge tone="neutral">{lesson.durationMin} min</StatusBadge>
                                        </div>
                                        <p className="text-[13px] mt-1" style={{ color: 'var(--muted)' }}>{lesson.description}</p>
                                        {lesson.meta && (
                                            <div className="text-[11.8px] mt-1.5" style={{ color: 'var(--faint)' }}>{lesson.meta}</div>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 shrink-0 sm:pl-4">
                                    <button
                                        type="button"
                                        onClick={() => toggleLesson(lesson)}
                                        disabled={busyLessonId === lesson.id}
                                        className={lesson.completed ? 'wasl-btn-ghost py-1.5 px-3 text-[12.5px]' : 'wasl-btn-primary py-1.5 px-3 text-[12.5px]'}
                                    >
                                        {busyLessonId === lesson.id ? 'Saving…' : lesson.completed ? 'Undo' : 'Complete'}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}