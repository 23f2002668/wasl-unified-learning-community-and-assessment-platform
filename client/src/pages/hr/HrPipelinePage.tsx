import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { GripVertical } from 'lucide-react';
import { PageHeader, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { hrFetch, initialsOf, STAGE_TO_UI, STAGE_TO_API, type ApiStage, type UiStage } from '../../lib/hrApi.ts';

interface ApiCandidate {
    id: number; name: string; roleTitle: string; stage: ApiStage;
    matchScore: number; availability: string | null; gradient: string;
}

const PIPELINE_STAGES: UiStage[] = ['New', 'Screening', 'Assessment', 'Interview', 'Offer', 'Hired'];

export function HrPipelinePage() {
    const { showToast } = useToast();
    const [candidates, setCandidates] = useState<ApiCandidate[]>([]);
    const [loading, setLoading] = useState(true);
    const [dragId, setDragId] = useState<number | null>(null);
    const [hoverStage, setHoverStage] = useState<UiStage | null>(null);

    async function load() {
        setLoading(true);
        try {
            const res = await hrFetch<{ candidates: ApiCandidate[] }>('/hr/candidates');
            setCandidates(res.candidates.filter((c) => c.stage !== 'REJECTED'));
        } catch (e) {
            showToast(e instanceof Error ? e.message : 'Failed to load', 'danger');
        } finally { setLoading(false); }
    }
    useEffect(() => { void load(); }, []);

    async function moveCandidate(id: number, nextUiStage: UiStage) {
        const target = candidates.find((c) => c.id === id);
        if (!target) return;
        const nextApiStage = STAGE_TO_API[nextUiStage];
        if (target.stage === nextApiStage) return;
        // Optimistic update
        setCandidates((prev) => prev.map((c) => c.id === id ? { ...c, stage: nextApiStage } : c));
        try {
            await hrFetch(`/hr/candidates/${id}/stage`, {
                method: 'PATCH',
                body: JSON.stringify({ stage: nextApiStage }),
            });
            showToast(`Moved ${target.name} → ${nextUiStage}`, 'success');
        } catch (e) {
            showToast(e instanceof Error ? e.message : 'Move failed', 'danger');
            await load();
        }
    }

    return (
        <div className="space-y-6 animate-rise">
            <PageHeader
                eyebrow="Interactive Kanban"
                title="Hiring"
                accent="Pipeline"
                subtitle="Drag candidates between stages to keep hiring status synchronized in real time."
            />

            {loading ? (
                <div className="text-center py-12" style={{ color: 'var(--muted)' }}>Loading…</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-4 items-start">
                    {PIPELINE_STAGES.map((uiStage) => {
                        const apiStage = STAGE_TO_API[uiStage];
                        const list = candidates.filter((c) => c.stage === apiStage);
                        const isOver = hoverStage === uiStage;
                        return (
                            <section
                                key={uiStage}
                                onDragOver={(e) => { e.preventDefault(); setHoverStage(uiStage); }}
                                onDragLeave={() => setHoverStage(null)}
                                onDrop={(e) => {
                                    e.preventDefault();
                                    const idStr = e.dataTransfer.getData('text/plain') || String(dragId ?? '');
                                    const id = Number(idStr);
                                    if (id) void moveCandidate(id, uiStage);
                                    setDragId(null);
                                    setHoverStage(null);
                                }}
                                className="rounded-2xl border p-3.5 min-h-[380px] transition-colors"
                                style={{
                                    background: isOver ? 'var(--brand-soft)' : 'var(--surface-2)',
                                    borderColor: isOver ? 'var(--brand)' : 'var(--line)',
                                }}
                            >
                                <div className="flex items-center justify-between px-1 mb-3">
                                    <span className="font-semibold text-[13.5px]">{uiStage}</span>
                                    <span className="rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums" style={{ background: 'var(--surface)', color: 'var(--muted)' }}>
                    {list.length}
                  </span>
                                </div>
                                <div className="space-y-2.5">
                                    {list.map((c) => (
                                        <div
                                            key={c.id}
                                            draggable
                                            onDragStart={(e) => {
                                                setDragId(c.id);
                                                e.dataTransfer.setData('text/plain', String(c.id));
                                            }}
                                            className="wasl-card-flat p-3.5 cursor-grab active:cursor-grabbing hover:border-[var(--brand)] space-y-2"
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="flex items-center gap-2 min-w-0">
                          <span className="w-7 h-7 rounded-full grid place-items-center text-white text-[10.5px] font-bold shrink-0" style={{ background: c.gradient }}>
                            {initialsOf(c.name)}
                          </span>
                                                    <div className="min-w-0">
                                                        <Link to={`/hr/candidate-profile?id=${c.id}`} className="font-semibold text-[13px] truncate block hover:text-[var(--brand)]">
                                                            {c.name}
                                                        </Link>
                                                        <div className="text-[11px] truncate" style={{ color: 'var(--muted)' }}>{c.roleTitle}</div>
                                                    </div>
                                                </div>
                                                <GripVertical className="w-3.5 h-3.5 shrink-0 opacity-40" />
                                            </div>
                                            <div className="flex items-center justify-between text-[11.5px]">
                                                <StatusBadge tone="success">{c.matchScore}% match</StatusBadge>
                                                {c.availability && <span style={{ color: 'var(--faint)' }}>{c.availability}</span>}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        );
                    })}
                </div>
            )}
        </div>
    );
}