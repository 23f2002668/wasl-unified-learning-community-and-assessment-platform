import { useEffect, useState } from 'react';
import { Calendar, Clock, Video } from 'lucide-react';
import { FilterTabs, PageHeader, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { hrFetch } from '../../lib/hrApi.ts';

interface ApiInterview {
    id: number; candidateId: number; role: string; type: string; interviewer: string;
    day: string; month: string; time: string; duration: string; meetingRoom: string;
    status: 'today' | 'scheduled' | 'completed';
}
interface ApiCandidate { id: number; name: string; }

export function HrInterviewsPage() {
    const { showToast } = useToast();
    const [items, setItems] = useState<ApiInterview[]>([]);
    const [candidateNames, setCandidateNames] = useState<Record<number, string>>({});
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState<'all' | ApiInterview['status']>('all');

    async function load() {
        setLoading(true);
        try {
            const [iv, cands] = await Promise.all([
                hrFetch<{ interviews: ApiInterview[] }>('/hr/interviews'),
                hrFetch<{ candidates: ApiCandidate[] }>('/hr/candidates'),
            ]);
            setItems(iv.interviews);
            const map: Record<number, string> = {};
            cands.candidates.forEach((c) => { map[c.id] = c.name; });
            setCandidateNames(map);
        } catch (e) {
            showToast(e instanceof Error ? e.message : 'Failed to load', 'danger');
        } finally { setLoading(false); }
    }
    useEffect(() => { void load(); }, []);

    const visible = tab === 'all' ? items : items.filter((i) => i.status === tab);

    async function markCompleted(iv: ApiInterview) {
        try {
            await hrFetch(`/hr/interviews/${iv.id}`, { method: 'PATCH', body: JSON.stringify({ status: 'completed' }) });
            showToast('Interview marked as completed.', 'success');
            await load();
        } catch (e) {
            showToast(e instanceof Error ? e.message : 'Update failed', 'danger');
        }
    }

    return (
        <div className="space-y-6 animate-rise">
            <PageHeader
                eyebrow="Schedule & Calibration"
                title="Interview"
                accent="Sessions"
                subtitle="Track today’s portfolio reviews, technical screens, and completed hiring feedback."
            />

            <FilterTabs
                active={tab}
                onChange={setTab}
                tabs={[
                    { value: 'all', label: 'All', count: items.length },
                    { value: 'today', label: 'Today', count: items.filter((i) => i.status === 'today').length },
                    { value: 'scheduled', label: 'Scheduled', count: items.filter((i) => i.status === 'scheduled').length },
                    { value: 'completed', label: 'Completed', count: items.filter((i) => i.status === 'completed').length },
                ]}
            />

            {loading ? (
                <div className="text-center py-12" style={{ color: 'var(--muted)' }}>Loading…</div>
            ) : visible.length === 0 ? (
                <div className="wasl-card-flat p-8 text-center" style={{ color: 'var(--muted)' }}>No interviews in this view.</div>
            ) : (
                <div className="space-y-3">
                    {visible.map((s) => {
                        const candidate = candidateNames[s.candidateId] ?? `Candidate #${s.candidateId}`;
                        return (
                            <div key={s.id} className="wasl-card-flat p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="flex items-center gap-4">
                                    <div
                                        className="w-14 h-14 rounded-xl flex flex-col items-center justify-center shrink-0"
                                        style={{
                                            background: s.status === 'today' ? 'var(--signal-soft)' : s.status === 'completed' ? 'var(--success-soft)' : 'var(--brand-soft)',
                                            color: s.status === 'today' ? 'var(--signal)' : s.status === 'completed' ? 'var(--success)' : 'var(--brand-deep)',
                                        }}
                                    >
                                        <span className="text-[19px] font-bold leading-none tabular-nums">{s.day}</span>
                                        <span className="text-[10px] font-bold tracking-wider mt-0.5">{s.month}</span>
                                    </div>
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="font-semibold text-[15px]">{candidate}</span>
                                            <StatusBadge tone="brand">{s.type}</StatusBadge>
                                        </div>
                                        <div className="text-[13px] mt-0.5" style={{ color: 'var(--muted)' }}>
                                            {s.role} · Interviewer: {s.interviewer}
                                        </div>
                                        <div className="flex flex-wrap items-center gap-3 text-[12px] mt-1" style={{ color: 'var(--faint)' }}>
                                            <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {s.time} ({s.duration})</span>
                                            <span className="inline-flex items-center gap-1"><Video className="w-3.5 h-3.5" /> {s.meetingRoom}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                    {s.status !== 'completed' ? (
                                        <>
                                            <button type="button" onClick={() => showToast(`Reschedule request sent for ${candidate}.`)} className="wasl-btn-ghost py-1.5 px-3 text-[12.5px]">
                                                <Calendar className="w-3.5 h-3.5" /> Reschedule
                                            </button>
                                            <button type="button" onClick={() => void markCompleted(s)} className="wasl-btn-primary py-1.5 px-3.5 text-[12.5px]">
                                                Mark Done
                                            </button>
                                        </>
                                    ) : (
                                        <button type="button" onClick={() => showToast(`Feedback scorecard opened for ${candidate}.`)} className="wasl-btn-ghost py-1.5 px-3.5 text-[12.5px]">
                                            View Feedback
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}