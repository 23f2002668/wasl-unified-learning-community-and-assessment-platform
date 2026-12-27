import { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Circle, FolderKanban, Search, Upload } from 'lucide-react';
import { Drawer } from '../../components/ui/Drawer.tsx';
import { Modal } from '../../components/ui/Modal.tsx';
import { FilterTabs, PageHeader, ProgressBar, StatCard, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { authApi } from '../../lib/api.ts';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api';

interface ChecklistItem {
    id: number;
    label: string;
    position: number;
    done: boolean;
}

interface SubmissionRow {
    id: number;
    status: 'IN_PROGRESS' | 'SUBMITTED' | 'REVIEWED';
    repoUrl: string | null;
    notes: string | null;
    submittedAt: string | null;
}

interface ProjectItem {
    id: number;
    title: string;
    brief: string;
    category: string;
    difficulty: string;
    gradient: string;
    deliverables: string[];
    checklist: ChecklistItem[];
    checklistTotal: number;
    checklistDone: number;
    progress: number;
    submission: SubmissionRow | null;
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

function statusLabel(s: SubmissionRow | null): string {
    if (!s) return 'Not started';
    if (s.status === 'IN_PROGRESS') return 'In Progress';
    if (s.status === 'SUBMITTED') return 'Submitted';
    return 'Reviewed';
}

export function ProjectsPage() {
    const { showToast } = useToast();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [projects, setProjects] = useState<ProjectItem[]>([]);
    const [cat, setCat] = useState<'All' | string>('All');
    const [query, setQuery] = useState('');
    const [selected, setSelected] = useState<ProjectItem | null>(null);
    const [submitOpen, setSubmitOpen] = useState(false);
    const [repoUrl, setRepoUrl] = useState('');
    const [notes, setNotes] = useState('');
    const [busy, setBusy] = useState<number | null>(null);

    const load = useCallback(async () => {
        try {
            await authApi.me();
            const data = await apiFetch<{ items: ProjectItem[] }>('/projects');
            setProjects(data.items ?? []);
            setError(null);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Failed to load projects.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { void load(); }, [load]);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return projects.filter((p) => {
            if (cat !== 'All' && p.category !== cat) return false;
            if (q && !`${p.title} ${p.brief} ${p.category}`.toLowerCase().includes(q)) return false;
            return true;
        });
    }, [projects, cat, query]);

    const categories = useMemo(() => {
        const set = new Set<string>(['All']);
        for (const p of projects) set.add(p.category);
        return Array.from(set);
    }, [projects]);

    const toggleCheck = async (project: ProjectItem, itemId: number) => {
        const currentDone = project.checklist.filter((c) => c.done).map((c) => c.id);
        const isDone = currentDone.includes(itemId);
        const nextDone = isDone
            ? currentDone.filter((id) => id !== itemId)
            : [...currentDone, itemId];

        setBusy(project.id);
        try {
            await apiFetch(`/projects/${project.id}/progress`, {
                method: 'POST',
                body: JSON.stringify({ checklistDone: nextDone }),
            });
            await load();
            // update selected drawer state
            if (selected?.id === project.id) {
                const updated = (await apiFetch<{ project: any; checklist: ChecklistItem[]; submission: any }>(`/projects/${project.id}`));
                setSelected((prev) => prev ? {
                    ...prev,
                    checklist: updated.checklist,
                    checklistDone: updated.checklist.filter((c) => c.done).length,
                    progress: updated.checklist.length > 0
                        ? Math.round((updated.checklist.filter((c) => c.done).length / updated.checklist.length) * 100)
                        : 0,
                    submission: updated.submission,
                } : prev);
            }
        } catch (e) {
            showToast(e instanceof Error ? e.message : 'Could not save checklist.', 'danger');
        } finally {
            setBusy(null);
        }
    };

    const openProject = async (project: ProjectItem) => {
        setSelected(project);
        try {
            const detail = await apiFetch<{ project: any; checklist: ChecklistItem[]; submission: any }>(`/projects/${project.id}`);
            const done = detail.checklist.filter((c) => c.done).length;
            setSelected((prev) => prev && prev.id === project.id ? {
                ...prev,
                checklist: detail.checklist,
                checklistDone: done,
                progress: detail.checklist.length > 0 ? Math.round((done / detail.checklist.length) * 100) : 0,
                submission: detail.submission,
            } : prev);
        } catch {
            // non-fatal; keep what we had
        }
    };

    const submitProject = async () => {
        if (!selected || !repoUrl.trim()) {
            showToast('Please paste your repository or preview URL.', 'danger');
            return;
        }
        setBusy(selected.id);
        try {
            await apiFetch(`/projects/${selected.id}/progress`, {
                method: 'POST',
                body: JSON.stringify({
                    repoUrl: repoUrl.trim(),
                    notes: notes.trim() || null,
                    action: 'submit',
                }),
            });
            showToast('Project submitted for review!', 'success');
            setSubmitOpen(false);
            setRepoUrl('');
            setNotes('');
            await load();
            const detail = await apiFetch<{ project: any; checklist: ChecklistItem[]; submission: any }>(`/projects/${selected.id}`);
            setSelected((prev) => prev ? {
                ...prev,
                submission: detail.submission,
            } : prev);
        } catch (e) {
            showToast(e instanceof Error ? e.message : 'Submit failed.', 'danger');
        } finally {
            setBusy(null);
        }
    };

    const toneForStatus = (s: SubmissionRow | null): 'neutral' | 'signal' | 'brand' | 'success' => {
        if (!s) return 'neutral';
        if (s.status === 'IN_PROGRESS') return 'signal';
        if (s.status === 'SUBMITTED') return 'brand';
        return 'success';
    };

    if (loading) {
        return <div className="wasl-card-flat p-8 text-center text-[13px]" style={{ color: 'var(--muted)' }}>Loading projects…</div>;
    }
    if (error) {
        return (
            <div className="wasl-card-flat p-8 text-center space-y-3">
                <div className="text-[15px] font-semibold" style={{ color: 'var(--ink)' }}>{error}</div>
            </div>
        );
    }

    const counts = {
        inProgress: projects.filter((p) => p.submission?.status === 'IN_PROGRESS').length,
        submitted: projects.filter((p) => p.submission?.status === 'SUBMITTED').length,
        reviewed: projects.filter((p) => p.submission?.status === 'REVIEWED').length,
    };

    return (
        <div className="space-y-6 animate-rise">
            <PageHeader
                eyebrow="Portfolio Builds"
                title="Hands-on"
                accent="Projects"
                subtitle="Ship real-world builds, tick off milestone checklists, and collect peer-reviewed portfolio evidence."
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard label="Total Projects" value={String(projects.length)} sub="available" />
                <StatCard label="In Progress" value={String(counts.inProgress)} deltaTone="signal" sub="active builds" />
                <StatCard label="Submitted" value={String(counts.submitted)} deltaTone="brand" sub="awaiting rubric" />
                <StatCard label="Reviewed" value={String(counts.reviewed)} deltaTone="success" sub="complete" />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <FilterTabs
                    active={cat}
                    onChange={setCat}
                    tabs={categories.map((c) => ({ value: c, label: c, count: c === 'All' ? projects.length : projects.filter((p) => p.category === c).length }))}
                />
                <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--faint)' }} />
                    <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search projects…" className="wasl-input pl-9 w-60" />
                </div>
            </div>

            {filtered.length === 0 ? (
                <div className="wasl-card-flat p-10 text-center text-[13px]" style={{ color: 'var(--muted)' }}>
                    No projects match your filters.
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {filtered.map((p) => (
                        <article key={p.id} className="wasl-card-flat overflow-hidden flex flex-col hover:border-[var(--brand)] transition-colors">
                            <div className="h-24 p-4 flex items-end justify-between text-white" style={{ background: p.gradient }}>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide">
                  <FolderKanban className="w-3.5 h-3.5" /> {p.category}
                </span>
                                <span className="rounded bg-black/25 px-2 py-0.5 text-[11px] font-semibold">{p.difficulty}</span>
                            </div>
                            <div className="p-5 flex-1 flex flex-col gap-3">
                                <div className="flex items-center justify-between gap-2">
                                    <StatusBadge tone={toneForStatus(p.submission)}>{statusLabel(p.submission)}</StatusBadge>
                                </div>
                                <h3 className="font-semibold text-[15.5px] leading-snug" style={{ color: 'var(--ink)' }}>{p.title}</h3>
                                <p className="text-[13px] line-clamp-2 flex-1" style={{ color: 'var(--muted)' }}>{p.brief}</p>
                                <div className="pt-1">
                                    <div className="flex justify-between text-[11.5px] font-semibold mb-1.5 tabular-nums">
                                        <span style={{ color: 'var(--muted)' }}>Checklist</span>
                                        <span>{p.checklistDone}/{p.checklistTotal} ({p.progress}%)</span>
                                    </div>
                                    <ProgressBar value={p.progress} tone={p.submission?.status === 'REVIEWED' ? 'success' : 'brand'} />
                                </div>
                                <button type="button" onClick={() => openProject(p)} className="wasl-btn-ghost w-full py-1.5 text-[13px] mt-1">
                                    Open Brief &amp; Checklist
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            <Drawer
                open={Boolean(selected)}
                onClose={() => setSelected(null)}
                title={selected?.title || ''}
                subtitle={selected ? `${selected.category} · ${selected.difficulty} · ${statusLabel(selected.submission)}` : undefined}
                footer={
                    selected && (
                        <>
                            <button type="button" className="wasl-btn-ghost" onClick={() => setSelected(null)}>Close</button>
                            <button
                                type="button"
                                className="wasl-btn-primary"
                                disabled={selected.submission?.status === 'SUBMITTED' || selected.submission?.status === 'REVIEWED'}
                                onClick={() => {
                                    setRepoUrl(selected.submission?.repoUrl ?? '');
                                    setNotes(selected.submission?.notes ?? '');
                                    setSubmitOpen(true);
                                }}
                            >
                                <Upload className="w-4 h-4" /> {selected.submission?.status === 'SUBMITTED' ? 'Already Submitted' : 'Submit Project'}
                            </button>
                        </>
                    )
                }
            >
                {selected && (
                    <div className="space-y-5">
                        <p className="text-[14px] leading-relaxed" style={{ color: 'var(--ink-2)' }}>{selected.brief}</p>
                        <div>
                            <div className="text-[11px] font-bold uppercase tracking-wider mb-2.5" style={{ color: 'var(--faint)' }}>Milestones (click to toggle)</div>
                            <div className="space-y-2">
                                {selected.checklist.map((item) => (
                                    <button
                                        key={item.id}
                                        type="button"
                                        disabled={busy === selected.id || selected.submission?.status === 'SUBMITTED' || selected.submission?.status === 'REVIEWED'}
                                        onClick={() => toggleCheck(selected, item.id)}
                                        className="w-full rounded-xl border p-3 flex items-center gap-2.5 text-left text-[13.5px] hover:border-[var(--brand)] disabled:opacity-60"
                                        style={{ background: 'var(--surface-2)', borderColor: 'var(--line)' }}
                                    >
                                        {item.done ? <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--success)' }} /> : <Circle className="w-4 h-4 shrink-0" style={{ color: 'var(--faint)' }} />}
                                        <span className={item.done ? 'line-through opacity-70' : ''}>{item.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                        {selected.deliverables && selected.deliverables.length > 0 && (
                            <div>
                                <div className="text-[11px] font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--faint)' }}>Required Deliverables</div>
                                <ul className="list-disc pl-5 text-[13.5px] space-y-1" style={{ color: 'var(--ink-2)' }}>
                                    {selected.deliverables.map((d) => <li key={d}>{d}</li>)}
                                </ul>
                            </div>
                        )}
                        {selected.submission?.status === 'SUBMITTED' && (
                            <div className="rounded-xl p-3.5 border text-[13px]" style={{ background: 'var(--signal-soft)', borderColor: 'transparent', color: 'var(--signal)' }}>
                                Submitted {selected.submission.submittedAt ? new Date(selected.submission.submittedAt).toLocaleString() : ''} — waiting for peer review.
                            </div>
                        )}
                    </div>
                )}
            </Drawer>

            <Modal
                open={submitOpen}
                onClose={() => setSubmitOpen(false)}
                title="Submit Project"
                subtitle={selected?.title}
                footer={
                    <>
                        <button type="button" className="wasl-btn-ghost" onClick={() => setSubmitOpen(false)}>Cancel</button>
                        <button type="button" className="wasl-btn-primary" disabled={busy === (selected?.id ?? null)} onClick={submitProject}>
                            {busy === (selected?.id ?? null) ? 'Submitting…' : 'Confirm Submission'}
                        </button>
                    </>
                }
            >
                <div className="space-y-3.5">
                    <div>
                        <label className="block text-[12px] font-semibold mb-1">Repository or Live Preview URL</label>
                        <input value={repoUrl} onChange={(e) => setRepoUrl(e.target.value)} className="wasl-input" placeholder="https://github.com/..." />
                    </div>
                    <div>
                        <label className="block text-[12px] font-semibold mb-1">Reviewer Notes</label>
                        <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className="wasl-input resize-none" placeholder="Highlight what feedback would help most…" />
                    </div>
                </div>
            </Modal>
        </div>
    );
}