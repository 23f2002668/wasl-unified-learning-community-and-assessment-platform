import { useCallback, useEffect, useMemo, useState } from 'react';
import { Award, ExternalLink, Plus, Star } from 'lucide-react';
import { Drawer } from '../../components/ui/Drawer.tsx';
import { Modal } from '../../components/ui/Modal.tsx';
import { FilterTabs, PageHeader, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api';

function readToken(): string | null {
    try {
        return (
            localStorage.getItem('wasl.token') ||
            localStorage.getItem('wasl-token') ||
            localStorage.getItem('token') ||
            null
        );
    } catch { return null; }
}

async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
    const token = readToken();
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(init.headers as Record<string, string> | undefined),
    };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(`${API_BASE}${path}`, { ...init, headers, credentials: 'include' });
    if (!res.ok) {
        let msg = `${path} → ${res.status}`;
        try { const d = await res.json(); if (d?.error) msg = d.error; } catch { /* ignore */ }
        throw new Error(msg);
    }
    return (await res.json()) as T;
}

interface ApiItem {
    id: number;
    projectTitle: string;
    summary: string;
    category: string;
    pointsOffered: number;
    projectLink: string | null;
    projectId: number | null;
    author: string;
    initials: string;
    submitted: string;
    status: 'OPEN' | 'ASSIGNED' | 'DONE';
    score?: number | null;
    pointsAwarded?: number;
}

interface Overview {
    points: number;
    available: ApiItem[];
    mine: ApiItem[];
    done: ApiItem[];
}

interface EligibleProject {
    projectId: number;
    title: string;
    category: string;
    difficulty: string;
    repoUrl: string | null;
    submittedAt: string | null;
    submissionStatus: 'SUBMITTED' | 'REVIEWED';
    alreadyRequested: boolean;
}

const RUBRIC = ['Code clarity', 'Accessibility', 'Visual polish', 'Edge cases'];

type Tab = 'available' | 'mine' | 'done';

export function PeerReviewPage() {
    const { showToast } = useToast();
    const [loading, setLoading] = useState(true);
    const [overview, setOverview] = useState<Overview>({ points: 0, available: [], mine: [], done: [] });
    const [eligible, setEligible] = useState<EligibleProject[]>([]);
    const [tab, setTab] = useState<Tab>('available');
    const [active, setActive] = useState<ApiItem | null>(null);
    const [scores, setScores] = useState<number[]>([4, 4, 4, 4]);
    const [feedback, setFeedback] = useState('');
    const [submitting, setSubmitting] = useState(false);

    // Submit modal
    const [submitOpen, setSubmitOpen] = useState(false);
    const [selectedId, setSelectedId] = useState<string>('');   // '' | projectId | 'other'
    const [otherTitle, setOtherTitle] = useState('');
    const [otherLink, setOtherLink] = useState('');
    const [otherCategory, setOtherCategory] = useState('Frontend');
    const [summary, setSummary] = useState('');
    const [pointsOffered, setPointsOffered] = useState(50);

    const load = useCallback(async () => {
        try {
            const [ov, elig] = await Promise.all([
                apiFetch<Overview>('/peer-review/overview'),
                apiFetch<{ items: EligibleProject[] }>('/peer-review/eligible-projects'),
            ]);
            setOverview(ov);
            setEligible(elig.items);
        } catch (e) {
            showToast(e instanceof Error ? e.message : 'Failed to load peer review data', 'danger');
        } finally {
            setLoading(false);
        }
    }, [showToast]);

    useEffect(() => { void load(); }, [load]);

    const visible = useMemo(() => {
        if (tab === 'available') return overview.available;
        if (tab === 'mine') return overview.mine;
        return overview.done;
    }, [overview, tab]);

    const avgScore = (scores.reduce((s, n) => s + n, 0) / scores.length).toFixed(1);

    const openRubric = (item: ApiItem) => {
        setActive(item);
        setScores(RUBRIC.map(() => 4));
        setFeedback('');
    };

    const finishReview = async () => {
        if (!active) return;
        if (feedback.trim().length < 10) {
            showToast('Please write at least 10 characters of feedback.', 'danger');
            return;
        }
        setSubmitting(true);
        try {
            const scoreMap: Record<string, number> = {};
            RUBRIC.forEach((c, i) => { scoreMap[c] = scores[i]; });
            const res = await apiFetch<{ pointsAwarded: number; totalPoints: number }>(
                `/peer-review/requests/${active.id}/review`,
                {
                    method: 'POST',
                    body: JSON.stringify({ scores: scoreMap, feedback: feedback.trim() }),
                }
            );
            showToast(`Review submitted! +${res.pointsAwarded} peer points earned.`, 'success');
            setActive(null);
            await load();
        } catch (e) {
            showToast(e instanceof Error ? e.message : 'Could not submit review', 'danger');
        } finally {
            setSubmitting(false);
        }
    };

    const openSubmitModal = () => {
        setSelectedId('');
        setOtherTitle('');
        setOtherLink('');
        setOtherCategory('Frontend');
        setSummary('');
        setPointsOffered(50);
        setSubmitOpen(true);
        // refresh eligible in case the learner just submitted a project on the Projects page
        apiFetch<{ items: EligibleProject[] }>('/peer-review/eligible-projects')
            .then((d) => setEligible(d.items))
            .catch(() => { /* silent */ });
    };

    const selectedProject = useMemo(() => {
        if (!selectedId || selectedId === 'other') return null;
        const num = Number(selectedId);
        return eligible.find((e) => e.projectId === num) ?? null;
    }, [selectedId, eligible]);

    const submitMine = async () => {
        if (selectedId === 'other') {
            if (otherTitle.trim().length < 3) {
                showToast('Project title must be at least 3 characters.', 'danger');
                return;
            }
            if (!/^https?:\/\/\S+$/i.test(otherLink.trim())) {
                showToast('Paste a valid project link (e.g. GitHub URL).', 'danger');
                return;
            }
        } else if (!selectedProject) {
            showToast('Pick a submitted project or choose "Other project".', 'danger');
            return;
        }

        setSubmitting(true);
        try {
            if (selectedProject) {
                await apiFetch('/peer-review/requests', {
                    method: 'POST',
                    body: JSON.stringify({
                        projectId: selectedProject.projectId,
                        summary: summary.trim(),
                        pointsOffered,
                    }),
                });
            } else {
                await apiFetch('/peer-review/requests', {
                    method: 'POST',
                    body: JSON.stringify({
                        projectTitle: otherTitle.trim(),
                        projectLink: otherLink.trim(),
                        category: otherCategory,
                        summary: summary.trim(),
                        pointsOffered,
                    }),
                });
            }
            setSubmitOpen(false);
            setTab('mine');
            showToast('Submitted your project for peer review!', 'success');
            await load();
        } catch (e) {
            showToast(e instanceof Error ? e.message : 'Could not submit', 'danger');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="wasl-card-flat p-8 text-center text-[13px]" style={{ color: 'var(--muted)' }}>
                Loading peer review…
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-rise">
            <PageHeader
                eyebrow="Structured Feedback"
                title="Peer"
                accent="Review"
                subtitle="Give thoughtful rubric critiques to earn points and unlock faster feedback on your own projects."
                actions={
                    <button type="button" onClick={openSubmitModal} className="wasl-btn-primary">
                        <Plus className="w-4 h-4" /> Submit for Review
                    </button>
                }
            />

            <div
                className="wasl-card p-5 flex flex-wrap items-center justify-between gap-4"
                style={{ background: 'linear-gradient(120deg, var(--surface) 55%, var(--signal-soft) 100%)' }}
            >
                <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-xl grid place-items-center" style={{ background: 'var(--signal-soft)', color: 'var(--signal)' }}>
                        <Award className="w-5 h-5" />
                    </div>
                    <div>
                        <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--faint)' }}>
                            Reviewer Balance
                        </div>
                        <div className="font-display text-[32px] leading-none tabular-nums" style={{ color: 'var(--ink)' }}>
                            {overview.points} pts
                        </div>
                    </div>
                </div>
                <span className="text-[13px]" style={{ color: 'var(--muted)' }}>
          Complete a review to earn points you can spend in Peer Learning.
        </span>
            </div>

            <FilterTabs
                active={tab}
                onChange={setTab}
                tabs={[
                    { value: 'available', label: 'Available to review', count: overview.available.length },
                    { value: 'mine', label: 'My submissions', count: overview.mine.length },
                    { value: 'done', label: 'My reviews', count: overview.done.length },
                ]}
            />

            {visible.length === 0 ? (
                <div className="wasl-card-flat p-10 text-center text-[13px]" style={{ color: 'var(--muted)' }}>
                    {tab === 'available' && 'No open requests from peers yet.'}
                    {tab === 'mine' && 'You haven\u2019t submitted any projects for review yet.'}
                    {tab === 'done' && 'You haven\u2019t completed any reviews yet.'}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {visible.map((r) => (
                        <article key={r.id} className="wasl-card-flat p-5 flex flex-col gap-3">
                            <div className="flex items-center justify-between">
                                <StatusBadge tone="brand">{r.category}</StatusBadge>
                                <span className="text-[12px] font-bold" style={{ color: 'var(--signal)' }}>
                  +{r.pointsOffered} pts
                </span>
                            </div>
                            <h3 className="font-semibold text-[15.5px]">{r.projectTitle}</h3>
                            {r.projectLink && (
                                <a
                                    href={r.projectLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-[12px] font-semibold truncate"
                                    style={{ color: 'var(--brand)' }}
                                >
                                    <ExternalLink className="w-3 h-3 shrink-0" /> {r.projectLink.replace(/^https?:\/\//, '').slice(0, 48)}
                                </a>
                            )}
                            <p className="text-[13px] flex-1" style={{ color: 'var(--muted)' }}>
                                {r.summary || 'No summary provided.'}
                            </p>
                            <div
                                className="flex items-center justify-between pt-3 border-t text-[12.5px]"
                                style={{ borderColor: 'var(--line)' }}
                            >
                                <span style={{ color: 'var(--muted)' }}>{r.author} · {r.submitted}</span>
                                {tab === 'available' ? (
                                    <button
                                        type="button"
                                        onClick={() => openRubric(r)}
                                        className="wasl-btn-primary py-1.5 px-3 text-[12.5px]"
                                    >
                                        Review
                                    </button>
                                ) : tab === 'mine' ? (
                                    r.score != null ? (
                                        <span className="inline-flex items-center gap-1 font-bold" style={{ color: 'var(--success)' }}>
                      <Star className="w-3.5 h-3.5" fill="currentColor" /> {r.score}
                    </span>
                                    ) : (
                                        <span className="text-[12px]" style={{ color: 'var(--muted)' }}>Awaiting peer</span>
                                    )
                                ) : (
                                    <span className="inline-flex items-center gap-1 font-bold" style={{ color: 'var(--success)' }}>
                    <Star className="w-3.5 h-3.5" fill="currentColor" /> {r.score}
                  </span>
                                )}
                            </div>
                        </article>
                    ))}
                </div>
            )}

            <Drawer
                open={Boolean(active)}
                onClose={() => { if (!submitting) setActive(null); }}
                title={active?.projectTitle || ''}
                subtitle={active ? `Submitted by ${active.author} · Earn +${active.pointsOffered} pts` : undefined}
                footer={
                    <>
                        <button
                            type="button"
                            className="wasl-btn-ghost"
                            disabled={submitting}
                            onClick={() => setActive(null)}
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            className="wasl-btn-primary"
                            disabled={submitting}
                            onClick={() => void finishReview()}
                        >
                            {submitting ? 'Submitting…' : `Submit Review (${avgScore}/5)`}
                        </button>
                    </>
                }
            >
                {active && (
                    <div className="space-y-5">
                        {active.projectLink && (
                            <a
                                href={active.projectLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-[13px] font-semibold"
                                style={{ color: 'var(--brand)' }}
                            >
                                <ExternalLink className="w-3.5 h-3.5" /> Open project link
                            </a>
                        )}
                        <p className="text-[13.5px]" style={{ color: 'var(--muted)' }}>
                            {active.summary || 'No summary provided.'}
                        </p>
                        <div className="space-y-4">
                            {RUBRIC.map((c, idx) => (
                                <div key={c}>
                                    <div className="flex justify-between text-[13px] font-semibold mb-1.5">
                                        <span>{c}</span>
                                        <span style={{ color: 'var(--brand)' }}>{scores[idx]} / 5</span>
                                    </div>
                                    <input
                                        type="range"
                                        min={1}
                                        max={5}
                                        step={0.5}
                                        value={scores[idx]}
                                        onChange={(e) =>
                                            setScores((p) => p.map((v, i) => (i === idx ? Number(e.target.value) : v)))
                                        }
                                        className="w-full accent-[var(--brand)]"
                                    />
                                </div>
                            ))}
                        </div>
                        <div>
                            <label className="block text-[12px] font-semibold mb-1.5">Written Feedback (required)</label>
                            <textarea
                                rows={4}
                                value={feedback}
                                onChange={(e) => setFeedback(e.target.value)}
                                className="wasl-input resize-none"
                                placeholder="Share specific strengths and one actionable improvement…"
                            />
                        </div>
                    </div>
                )}
            </Drawer>

            <Modal
                open={submitOpen}
                onClose={() => { if (!submitting) setSubmitOpen(false); }}
                title="Submit Project for Peer Review"
                footer={
                    <>
                        <button
                            type="button"
                            className="wasl-btn-ghost"
                            disabled={submitting}
                            onClick={() => setSubmitOpen(false)}
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            className="wasl-btn-primary"
                            disabled={submitting}
                            onClick={() => void submitMine()}
                        >
                            {submitting ? 'Publishing…' : 'Publish Submission'}
                        </button>
                    </>
                }
            >
                <div className="space-y-3.5">
                    <div>
                        <label className="block text-[12px] font-semibold mb-1">Project</label>
                        <select
                            value={selectedId}
                            onChange={(e) => setSelectedId(e.target.value)}
                            className="wasl-input"
                        >
                            <option value="">Choose a submitted project…</option>
                            {eligible.map((p) => (
                                <option
                                    key={p.projectId}
                                    value={String(p.projectId)}
                                    disabled={p.alreadyRequested || !p.repoUrl}
                                >
                                    {p.title}
                                    {p.alreadyRequested ? ' — already in review' : !p.repoUrl ? ' — no link on submission' : ''}
                                </option>
                            ))}
                            <option value="other">Other project (paste a link)…</option>
                        </select>
                        <p className="text-[11.5px] mt-1" style={{ color: 'var(--faint)' }}>
                            Projects you finished on the Projects page appear here with their GitHub link attached.
                        </p>
                    </div>

                    {selectedProject && (
                        <div
                            className="rounded-lg p-3 text-[12.5px]"
                            style={{ background: 'var(--surface-2)', border: '1px solid var(--line)', color: 'var(--ink-2)' }}
                        >
                            Link attached from your submission:
                            <div className="font-semibold mt-1 break-all" style={{ color: 'var(--brand)' }}>
                                {selectedProject.repoUrl ?? 'No link on submission'}
                            </div>
                        </div>
                    )}

                    {selectedId === 'other' && (
                        <>
                            <div>
                                <label className="block text-[12px] font-semibold mb-1">Project Title</label>
                                <input
                                    value={otherTitle}
                                    onChange={(e) => setOtherTitle(e.target.value)}
                                    className="wasl-input"
                                    placeholder="e.g. Responsive Grid Landing Page"
                                />
                            </div>
                            <div>
                                <label className="block text-[12px] font-semibold mb-1">Project Link (GitHub / live demo)</label>
                                <input
                                    value={otherLink}
                                    onChange={(e) => setOtherLink(e.target.value)}
                                    className="wasl-input"
                                    placeholder="https://github.com/you/project"
                                />
                            </div>
                            <div>
                                <label className="block text-[12px] font-semibold mb-1">Category</label>
                                <select
                                    value={otherCategory}
                                    onChange={(e) => setOtherCategory(e.target.value)}
                                    className="wasl-input"
                                >
                                    <option value="Frontend">Frontend</option>
                                    <option value="Backend">Backend</option>
                                    <option value="Data">Data</option>
                                    <option value="Design">Design</option>
                                    <option value="SQL">SQL</option>
                                </select>
                            </div>
                        </>
                    )}

                    <div>
                        <label className="block text-[12px] font-semibold mb-1">What should reviewers focus on?</label>
                        <textarea
                            rows={3}
                            value={summary}
                            onChange={(e) => setSummary(e.target.value)}
                            className="wasl-input resize-none"
                            placeholder="Accessibility, code organization, responsiveness…"
                        />
                    </div>

                    <div>
                        <label className="block text-[12px] font-semibold mb-1">Points Offered</label>
                        <input
                            type="number"
                            min={10}
                            max={200}
                            value={pointsOffered}
                            onChange={(e) => setPointsOffered(Number(e.target.value) || 50)}
                            className="wasl-input"
                        />
                    </div>
                </div>
            </Modal>
        </div>
    );
}