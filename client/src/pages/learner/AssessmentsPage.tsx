import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, FileCheck2, Play, Search } from 'lucide-react';
import { ScoreRing } from '../../components/ui/Charts.tsx';
import { Drawer } from '../../components/ui/Drawer.tsx';
import { ConfirmModal } from '../../components/ui/Modal.tsx';
import { EmptyState, FilterTabs, PageHeader, StatCard, StatusBadge } from '../../components/ui/Shared.tsx';
import { authApi } from '../../lib/api.ts';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api';

type Cat = 'available' | 'upcoming' | 'completed' | 'missed';

interface AssessmentRow {
    id: number;
    title: string;
    description?: string;
    type?: string;
    difficulty?: string;
    categoryName?: string;
    status?: string;
    timeLimitMinutes?: number | null;
    attemptLimit?: number;
    startAt?: string | null;
    endAt?: string | null;
    questionCount?: number;
}

interface AttemptRow {
    id: number;
    assessmentId: number;
    attemptNumber: number;
    status: string;
    score: number | null;
    maxScore: number | null;
    startedAt?: string;
    submittedAt?: string | null;
}

interface Item extends AssessmentRow {
    cat: Cat;
    attemptsUsed: number;
    maxAttempts: number;
    bestScore: number | null;
    hasInProgress: boolean;
    inProgressAttemptId: number | null;
}

function unwrap<T>(raw: any): T[] {
    if (Array.isArray(raw)) return raw as T[];
    if (Array.isArray(raw?.items)) return raw.items as T[];
    if (Array.isArray(raw?.data)) return raw.data as T[];
    return [];
}

function readToken(): string | null {
    try {
        return localStorage.getItem('wasl.token') || localStorage.getItem('wasl-token') || localStorage.getItem('token') || null;
    } catch { return null; }
}

async function apiFetch<T>(path: string): Promise<T> {
    const token = readToken();
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(`${API_BASE}${path}`, { headers, credentials: 'include' });
    if (!res.ok) throw new Error(`${path} → ${res.status}`);
    return (await res.json()) as T;
}

async function loadAttempts(userId: number): Promise<AttemptRow[]> {
    try {
        return unwrap<AttemptRow>(await apiFetch<any>('/attempts/mine'));
    } catch {
        try {
            const list = unwrap<AttemptRow>(await apiFetch<any>('/attempts'));
            return list.filter((a: any) => !a.studentId || a.studentId === userId);
        } catch { return []; }
    }
}

function deriveCategory(a: AssessmentRow, attempts: AttemptRow[], now: number) {
    const mine = attempts.filter((x) => x.assessmentId === a.id);
    const graded = mine.filter((x) => x.status === 'GRADED' && x.score !== null && x.maxScore);
    const bestScore = graded.length
        ? Math.max(...graded.map((x) => Math.round((x.score! / x.maxScore!) * 100)))
        : null;
    const inProg = mine.find((x) => x.status === 'IN_PROGRESS' || x.status === 'SUBMITTED');
    const startMs = a.startAt ? new Date(a.startAt).getTime() : null;
    const endMs = a.endAt ? new Date(a.endAt).getTime() : null;

    if (graded.length > 0) {
        return { cat: 'completed' as Cat, bestScore, hasInProgress: Boolean(inProg), inProgressAttemptId: inProg?.id ?? null };
    }
    if (startMs && startMs > now) {
        return { cat: 'upcoming' as Cat, bestScore: null, hasInProgress: false, inProgressAttemptId: null };
    }
    if (endMs && endMs < now) {
        return { cat: 'missed' as Cat, bestScore: null, hasInProgress: false, inProgressAttemptId: null };
    }
    return { cat: 'available' as Cat, bestScore: null, hasInProgress: Boolean(inProg), inProgressAttemptId: inProg?.id ?? null };
}

export function AssessmentsPage() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [items, setItems] = useState<Item[]>([]);
    const [tab, setTab] = useState<'all' | Cat>('all');
    const [query, setQuery] = useState('');
    const [typeFilter, setTypeFilter] = useState('All');
    const [selected, setSelected] = useState<Item | null>(null);
    const [startTarget, setStartTarget] = useState<Item | null>(null);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const me = await authApi.me();
                const meUser: any = me.user;
                const tasks: Promise<unknown>[] = [apiFetch<any>('/assessments')];
                if (meUser?.role === 'STUDENT') tasks.push(loadAttempts(meUser.id));
                const [aR, atR] = await Promise.allSettled(tasks);
                if (cancelled) return;

                const rawAssessments = aR.status === 'fulfilled' ? unwrap<AssessmentRow>(aR.value) : [];
                const attempts = atR && atR.status === 'fulfilled' ? (atR.value as AttemptRow[]) : [];

                const now = Date.now();
                const derived: Item[] = rawAssessments
                    .filter((a) => a.status === 'PUBLISHED')
                    .map((a) => {
                        const d = deriveCategory(a, attempts, now);
                        const mine = attempts.filter((x) => x.assessmentId === a.id);
                        return {
                            ...a,
                            cat: d.cat,
                            attemptsUsed: mine.length,
                            maxAttempts: a.attemptLimit ?? 3,
                            bestScore: d.bestScore,
                            hasInProgress: d.hasInProgress,
                            inProgressAttemptId: d.inProgressAttemptId,
                        };
                    });
                setItems(derived);
            } catch (e) {
                if (cancelled) return;
                setError(e instanceof Error ? e.message : 'Failed to load assessments.');
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();
        return () => { cancelled = true; };
    }, []);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return items.filter((a) => {
            if (tab !== 'all' && a.cat !== tab) return false;
            if (typeFilter !== 'All' && a.type !== typeFilter) return false;
            if (q && !`${a.title} ${a.categoryName ?? ''} ${a.description ?? ''}`.toLowerCase().includes(q)) return false;
            return true;
        });
    }, [items, tab, query, typeFilter]);

    const badgeTone = (cat: Cat) =>
        cat === 'available' ? 'brand' : cat === 'completed' ? 'success' : cat === 'missed' ? 'danger' : 'signal';

    const typeLabel = (t?: string) => {
        if (t === 'MCQ') return 'MCQ Quiz';
        if (t === 'CODING') return 'Coding';
        return t || 'Assessment';
    };

    if (loading) {
        return <div className="wasl-card-flat p-8 text-center text-[13px]" style={{ color: 'var(--muted)' }}>Loading assessments…</div>;
    }
    if (error) {
        return (
            <div className="wasl-card-flat p-8 text-center space-y-3">
                <div className="text-[15px] font-semibold" style={{ color: 'var(--ink)' }}>{error}</div>
            </div>
        );
    }

    const counts = {
        available: items.filter((a) => a.cat === 'available').length,
        upcoming: items.filter((a) => a.cat === 'upcoming').length,
        completed: items.filter((a) => a.cat === 'completed').length,
        missed: items.filter((a) => a.cat === 'missed').length,
    };
    const scored = items.filter((a) => a.bestScore !== null);
    const avgScore = scored.length
        ? Math.round(scored.reduce((s, a) => s + (a.bestScore ?? 0), 0) / scored.length)
        : null;

    return (
        <div className="space-y-6 animate-rise">
            <PageHeader
                eyebrow="Graded Practice"
                title="Assessments"
                accent="& Exams"
                subtitle="Track open quizzes, upcoming assessments, and completed score breakdowns."
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard label="Available Now" value={String(counts.available)} deltaTone="brand" sub="ready to take" />
                <StatCard label="Upcoming" value={String(counts.upcoming)} deltaTone="signal" sub="opening soon" />
                <StatCard label="Completed" value={String(counts.completed)} deltaTone="success" sub={avgScore !== null ? `avg ${avgScore}%` : 'no scores yet'} />
                <StatCard label="Missed" value={String(counts.missed)} deltaTone="danger" sub="window closed" />
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <FilterTabs
                    active={tab}
                    onChange={setTab}
                    tabs={[
                        { value: 'all', label: 'All', count: items.length },
                        { value: 'available', label: 'Available' },
                        { value: 'upcoming', label: 'Upcoming' },
                        { value: 'completed', label: 'Completed' },
                        { value: 'missed', label: 'Missed' },
                    ]}
                />
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--faint)' }} />
                        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search assessments…" className="wasl-input pl-9 w-56" />
                    </div>
                    <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="wasl-input w-auto">
                        <option value="All">All types</option>
                        <option value="MCQ">MCQ Quiz</option>
                        <option value="CODING">Coding</option>
                    </select>
                </div>
            </div>

            {filtered.length === 0 ? (
                <div className="wasl-card-flat p-10 text-center">
                    <EmptyState
                        icon={<Search className="w-5 h-5" />}
                        title="No assessments match those filters"
                        description="Try clearing the search or switching tabs."
                    />
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filtered.map((item) => (
                        <article key={item.id} className="wasl-card-flat p-5 flex flex-col gap-3 hover:border-[var(--brand)] transition-colors">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                                        <StatusBadge tone={badgeTone(item.cat)}>{item.cat.toUpperCase()}</StatusBadge>
                                        <StatusBadge tone="neutral">{typeLabel(item.type)}</StatusBadge>
                                        {item.hasInProgress && <StatusBadge tone="signal">In progress</StatusBadge>}
                                    </div>
                                    <h3 className="text-[16px] font-semibold" style={{ color: 'var(--ink)' }}>{item.title}</h3>
                                    <p className="text-[12.8px]" style={{ color: 'var(--muted)' }}>
                                        {item.categoryName ?? 'Uncategorised'} · {item.difficulty ?? 'INTERMEDIATE'}
                                    </p>
                                </div>
                                {typeof item.bestScore === 'number' && (
                                    <div className="text-right shrink-0">
                                        <div className="font-display text-[28px] leading-none tabular-nums" style={{ color: 'var(--success)' }}>{item.bestScore}%</div>
                                        <div className="text-[10.5px] font-bold uppercase tracking-wider" style={{ color: 'var(--faint)' }}>Best</div>
                                    </div>
                                )}
                            </div>

                            <div className="flex flex-wrap items-center gap-4 text-[12.5px]" style={{ color: 'var(--muted)' }}>
                                {item.questionCount !== undefined && (
                                    <span className="inline-flex items-center gap-1"><FileCheck2 className="w-3.5 h-3.5" /> {item.questionCount} questions</span>
                                )}
                                {item.timeLimitMinutes && (
                                    <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {item.timeLimitMinutes} min</span>
                                )}
                                <span>{item.attemptsUsed}/{item.maxAttempts} attempts used</span>
                            </div>

                            <div className="mt-auto pt-3 border-t flex items-center justify-between gap-2" style={{ borderColor: 'var(--line)' }}>
                                <button type="button" onClick={() => setSelected(item)} className="wasl-btn-ghost py-1.5 px-3 text-[12.8px]">
                                    Details
                                </button>
                                {item.cat === 'available' && (
                                    <button type="button" onClick={() => setStartTarget(item)} className="wasl-btn-primary py-1.5 px-3.5 text-[12.8px]">
                                        <Play className="w-3.5 h-3.5" /> {item.hasInProgress ? 'Resume' : 'Start'}
                                    </button>
                                )}
                                {item.cat === 'completed' && (
                                    <button type="button" onClick={() => setSelected(item)} className="wasl-btn-ghost py-1.5 px-3 text-[12.8px]">
                                        View Results
                                    </button>
                                )}
                                {item.cat === 'upcoming' && <span className="text-[12px] font-medium" style={{ color: 'var(--signal)' }}>Scheduled</span>}
                                {item.cat === 'missed' && <span className="text-[12px] font-medium" style={{ color: 'var(--danger)' }}>Window closed</span>}
                            </div>
                        </article>
                    ))}
                </div>
            )}

            <Drawer
                open={Boolean(selected)}
                onClose={() => setSelected(null)}
                title={selected?.title || ''}
                subtitle={selected ? `${selected.categoryName ?? '—'} · ${typeLabel(selected.type)} · ${selected.timeLimitMinutes ?? '—'} min` : undefined}
                footer={
                    selected && (
                        <>
                            <button type="button" className="wasl-btn-ghost" onClick={() => setSelected(null)}>Close</button>
                            {selected.cat === 'available' && (
                                <button
                                    type="button"
                                    className="wasl-btn-primary"
                                    onClick={() => { const t = selected; setSelected(null); setStartTarget(t); }}
                                >
                                    {selected.hasInProgress ? 'Resume Now' : 'Start Now'}
                                </button>
                            )}
                        </>
                    )
                }
            >
                {selected && (
                    <div className="space-y-5">
                        {typeof selected.bestScore === 'number' && (
                            <div className="rounded-xl border p-5 flex items-center gap-5" style={{ background: 'var(--surface-2)', borderColor: 'var(--line)' }}>
                                <ScoreRing value={selected.bestScore} color="var(--success)" label="Best" />
                                <div>
                                    <div className="font-semibold text-[15px]">Best score achieved</div>
                                    <p className="text-[13px] mt-0.5" style={{ color: 'var(--muted)' }}>
                                        {selected.attemptsUsed} of {selected.maxAttempts} attempts used.
                                    </p>
                                </div>
                            </div>
                        )}
                        <div>
                            <div className="text-[11px] font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--faint)' }}>Description</div>
                            <p className="text-[13.5px]" style={{ color: 'var(--ink-2)' }}>
                                {selected.description || 'No description provided.'}
                            </p>
                        </div>
                        <div className="rounded-xl border p-4 grid grid-cols-3 gap-3 text-center" style={{ background: 'var(--surface-2)', borderColor: 'var(--line)' }}>
                            <div><div className="font-bold text-[15px]">{selected.questionCount ?? '—'}</div><div className="text-[11px]" style={{ color: 'var(--muted)' }}>Questions</div></div>
                            <div><div className="font-bold text-[15px]">{selected.timeLimitMinutes ?? '—'}m</div><div className="text-[11px]" style={{ color: 'var(--muted)' }}>Time Limit</div></div>
                            <div><div className="font-bold text-[15px]">{selected.attemptsUsed}/{selected.maxAttempts}</div><div className="text-[11px]" style={{ color: 'var(--muted)' }}>Attempts</div></div>
                        </div>
                    </div>
                )}
            </Drawer>

            <ConfirmModal
                open={Boolean(startTarget)}
                onClose={() => setStartTarget(null)}
                onConfirm={() => { if (startTarget) navigate(`/assessment-take?id=${startTarget.id}`); }}
                title={`${startTarget?.hasInProgress ? 'Resume' : 'Start'} “${startTarget?.title ?? ''}”?`}
                message={
                    startTarget?.hasInProgress
                        ? `You have an in-progress attempt. Continue where you left off. Timer: ${startTarget?.timeLimitMinutes ?? '—'} min.`
                        : `This opens exam mode with a ${startTarget?.timeLimitMinutes ?? '—'}-minute timer. Unanswered questions count as incorrect.`
                }
                confirmLabel={startTarget?.hasInProgress ? 'Resume Attempt' : 'Begin Assessment'}
                variant="brand"
            />
        </div>
    );
}