import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Clock, Play, Plus } from 'lucide-react';
import { PageHeader, ProgressBar, StatCard, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { authApi } from '../../lib/api.ts';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api';

interface CourseWithProgress {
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
    lessonCount: number;
    enrolled: boolean;
    completedCount: number;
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
    if (!res.ok) throw new Error(`${path} → ${res.status}`);
    return (await res.json()) as T;
}

export function LearningPage() {
    const { showToast } = useToast();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [courses, setCourses] = useState<CourseWithProgress[]>([]);
    const [busySlug, setBusySlug] = useState<string | null>(null);

    const load = useCallback(async () => {
        try {
            const me = await authApi.me();
            void me;
            const data = await apiFetch<{ items: CourseWithProgress[] }>('/courses');
            setCourses(data.items ?? []);
            setError(null);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Failed to load courses.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { void load(); }, [load]);

    const enrolled = useMemo(() => courses.filter((c) => c.enrolled), [courses]);
    const available = useMemo(() => courses.filter((c) => !c.enrolled), [courses]);

    const avgProgress = enrolled.length
        ? Math.round(enrolled.reduce((s, c) => s + c.progress, 0) / enrolled.length)
        : 0;
    const totalCompleted = enrolled.reduce((s, c) => s + c.completedCount, 0);

    const enroll = async (slug: string) => {
        setBusySlug(slug);
        try {
            await apiFetch(`/courses/${slug}/enroll`, { method: 'POST' });
            showToast('Enrolled. Start the first lesson whenever you like.', 'success');
            await load();
        } catch (e) {
            showToast(e instanceof Error ? e.message : 'Could not enroll.', 'danger');
        } finally {
            setBusySlug(null);
        }
    };

    if (loading) {
        return <div className="wasl-card-flat p-8 text-center text-[13px]" style={{ color: 'var(--muted)' }}>Loading courses…</div>;
    }
    if (error) {
        return (
            <div className="wasl-card-flat p-8 text-center space-y-3">
                <div className="text-[15px] font-semibold" style={{ color: 'var(--ink)' }}>{error}</div>
                <Link to="/login" className="wasl-btn-primary inline-flex">Go to login</Link>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-rise">
            <PageHeader
                eyebrow="Enrolled Programmes"
                title="My"
                accent="Learning"
                subtitle="Track every active course, pick up your latest lesson, and keep momentum steady."
                actions={<Link to="/explore" className="wasl-btn-ghost">Browse Catalogue</Link>}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <StatCard label="Active Courses" value={String(enrolled.length)} sub="enrolled" />
                <StatCard label="Average Completion" value={`${avgProgress}%`} sub="across your courses" />
                <StatCard label="Lessons Completed" value={String(totalCompleted)} deltaTone="brand" sub="saved to your account" />
            </div>

            {/* Enrolled */}
            {enrolled.length > 0 && (
                <section>
                    <div className="flex items-center justify-between mb-3">
                        <h2 className="font-display text-[22px] leading-tight">Continue Learning</h2>
                        <StatusBadge tone="brand">{enrolled.length}</StatusBadge>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                        {enrolled.map((course) => (
                            <div key={course.slug} className="wasl-card-flat overflow-hidden flex flex-col hover:border-[var(--brand)] transition-colors">
                                <div className="h-28 p-5 flex flex-col justify-between text-white" style={{ background: course.gradient }}>
                                    <div className="flex items-center justify-between">
                                        <span className="rounded-md bg-black/25 backdrop-blur px-2 py-0.5 text-[11px] font-semibold">{course.category}</span>
                                        <span className="text-[11.5px] font-medium opacity-90">{course.level}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-[12px] opacity-90">
                                        <BookOpen className="w-3.5 h-3.5" /> {course.instructor}
                                    </div>
                                </div>
                                <div className="p-5 flex-1 flex flex-col gap-3">
                                    <div>
                                        <h3 className="text-[16px] font-semibold leading-snug" style={{ color: 'var(--ink)' }}>{course.title}</h3>
                                        <p className="text-[12.5px] mt-1 line-clamp-2" style={{ color: 'var(--muted)' }}>{course.description}</p>
                                    </div>
                                    {course.tags.length > 0 && (
                                        <div className="flex flex-wrap gap-1.5">
                                            {course.tags.slice(0, 3).map((t) => <StatusBadge key={t} tone="neutral">{t}</StatusBadge>)}
                                        </div>
                                    )}
                                    <div className="mt-auto pt-2 space-y-3">
                                        <div>
                                            <div className="flex justify-between text-[12px] font-semibold mb-1.5 tabular-nums">
                                                <span style={{ color: 'var(--muted)' }}>{course.completedCount}/{course.lessonCount} lessons</span>
                                                <span style={{ color: 'var(--ink)' }}>{course.progress}%</span>
                                            </div>
                                            <ProgressBar value={course.progress} />
                                        </div>
                                        <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="inline-flex items-center gap-1 text-[12px]" style={{ color: 'var(--faint)' }}>
                        <Clock className="w-3.5 h-3.5" /> {course.eta || `${course.lessonCount} lessons`}
                      </span>
                                            <Link to={`/continue-learning?course=${course.slug}`} className="wasl-btn-primary py-1.5 px-3.5 text-[12.8px]">
                                                <Play className="w-3.5 h-3.5" /> Continue
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Available to enroll */}
            {available.length > 0 && (
                <section>
                    <div className="flex items-center justify-between mb-3">
                        <h2 className="font-display text-[22px] leading-tight">Available to Enroll</h2>
                        <StatusBadge tone="signal">{available.length}</StatusBadge>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                        {available.map((course) => (
                            <div key={course.slug} className="wasl-card-flat overflow-hidden flex flex-col hover:border-[var(--brand)] transition-colors">
                                <div className="h-28 p-5 flex flex-col justify-between text-white" style={{ background: course.gradient }}>
                                    <div className="flex items-center justify-between">
                                        <span className="rounded-md bg-black/25 backdrop-blur px-2 py-0.5 text-[11px] font-semibold">{course.category}</span>
                                        <span className="text-[11.5px] font-medium opacity-90">{course.level}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-[12px] opacity-90">
                                        <BookOpen className="w-3.5 h-3.5" /> {course.instructor}
                                    </div>
                                </div>
                                <div className="p-5 flex-1 flex flex-col gap-3">
                                    <div>
                                        <h3 className="text-[16px] font-semibold leading-snug" style={{ color: 'var(--ink)' }}>{course.title}</h3>
                                        <p className="text-[12.5px] mt-1 line-clamp-3" style={{ color: 'var(--muted)' }}>{course.description}</p>
                                    </div>
                                    <div className="mt-auto pt-2 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-[12px]" style={{ color: 'var(--faint)' }}>
                      <Clock className="w-3.5 h-3.5" /> {course.eta || `${course.lessonCount} lessons`}
                    </span>
                                        <button
                                            type="button"
                                            onClick={() => enroll(course.slug)}
                                            disabled={busySlug === course.slug}
                                            className="wasl-btn-primary py-1.5 px-3.5 text-[12.8px]"
                                        >
                                            <Plus className="w-3.5 h-3.5" /> {busySlug === course.slug ? 'Enrolling…' : 'Enroll'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {enrolled.length === 0 && available.length === 0 && (
                <div className="wasl-card-flat p-8 text-center text-[13px]" style={{ color: 'var(--muted)' }}>
                    No courses are available yet.
                </div>
            )}
        </div>
    );
}