import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MessageSquare, Search, Star } from 'lucide-react';
import { FilterTabs, PageHeader, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { hrFetch, initialsOf, STAGE_TO_UI, type ApiStage } from '../../lib/hrApi.ts';

interface ApiCandidate {
    id: number; jobId: number; name: string; email: string; roleTitle: string;
    stage: ApiStage; matchScore: number; testScore: number; skills: string[];
    location: string | null; availability: string | null; gradient: string; notes: string | null;
}

export function HrCandidatesPage() {
    const [params] = useSearchParams();
    const { showToast } = useToast();
    const [list, setList] = useState<ApiCandidate[]>([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState<'All' | ApiStage>('All');
    const [query, setQuery] = useState(params.get('q') || '');
    const [shortlisted, setShortlisted] = useState<Record<number, boolean>>({});

    useEffect(() => {
        (async () => {
            try {
                const res = await hrFetch<{ candidates: ApiCandidate[] }>('/hr/candidates');
                setList(res.candidates);
            } catch (e) {
                showToast(e instanceof Error ? e.message : 'Failed to load', 'danger');
            } finally { setLoading(false); }
        })();
    }, [showToast]);

    const visible = useMemo(() => {
        const q = query.trim().toLowerCase();
        return list.filter((c) => {
            if (tab !== 'All' && c.stage !== tab) return false;
            if (q && !`${c.name} ${c.roleTitle} ${c.skills.join(' ')}`.toLowerCase().includes(q)) return false;
            return true;
        });
    }, [list, tab, query]);

    const stages: ApiStage[] = ['APPLIED', 'SCREENING', 'ASSESSMENT', 'INTERVIEW', 'OFFER', 'HIRED', 'REJECTED'];

    return (
        <div className="space-y-6 animate-rise">
            <PageHeader
                eyebrow="Applicant Review"
                title="Candidate"
                accent="Directory"
                subtitle="Compare verified assessment scores, skill tags, and interview stages across applicants."
            />

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <FilterTabs
                    active={tab}
                    onChange={setTab}
                    tabs={[
                        { value: 'All', label: 'All', count: list.length },
                        ...stages.map((s) => ({ value: s, label: STAGE_TO_UI[s], count: list.filter((c) => c.stage === s).length })),
                    ]}
                />
                <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--faint)' }} />
                    <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search candidates…" className="wasl-input pl-9 w-64" />
                </div>
            </div>

            {loading ? (
                <div className="text-center py-12" style={{ color: 'var(--muted)' }}>Loading…</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {visible.map((c) => {
                        const uiStage = STAGE_TO_UI[c.stage];
                        const tone = uiStage === 'Offer' || uiStage === 'Hired' ? 'success'
                            : uiStage === 'Rejected' ? 'danger'
                                : uiStage === 'Interview' ? 'brand' : 'signal';
                        return (
                            <article key={c.id} className="wasl-card-flat p-5 flex flex-col gap-3">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-center gap-3">
                    <span className="w-11 h-11 rounded-full grid place-items-center text-white font-bold text-[13px] shrink-0" style={{ background: c.gradient }}>
                      {initialsOf(c.name)}
                    </span>
                                        <div>
                                            <div className="font-semibold text-[15px]">{c.name}</div>
                                            <div className="text-[12.5px]" style={{ color: 'var(--muted)' }}>{c.roleTitle}{c.location ? ` · ${c.location}` : ''}</div>
                                        </div>
                                    </div>
                                    <span className="text-[13.5px] font-bold" style={{ color: 'var(--success)' }}>{c.matchScore}%</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <StatusBadge tone={tone}>{uiStage}</StatusBadge>
                                    <span className="text-[12px]" style={{ color: 'var(--muted)' }}>Score {c.testScore}{c.availability ? ` · ${c.availability}` : ''}</span>
                                </div>
                                {c.skills.length > 0 && (
                                    <div className="flex flex-wrap gap-1.5">
                                        {c.skills.map((s) => <StatusBadge key={s} tone="neutral">{s}</StatusBadge>)}
                                    </div>
                                )}
                                <div className="mt-auto pt-3 border-t flex items-center gap-2" style={{ borderColor: 'var(--line)' }}>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShortlisted((p) => ({ ...p, [c.id]: !p[c.id] }));
                                            showToast(shortlisted[c.id] ? 'Removed from shortlist.' : `${c.name} shortlisted!`, 'success');
                                        }}
                                        className="wasl-btn-ghost flex-1 py-1.5 text-[12.5px]"
                                    >
                                        <Star className="w-3.5 h-3.5" fill={shortlisted[c.id] ? 'currentColor' : 'none'} />
                                        {shortlisted[c.id] ? 'Shortlisted' : 'Shortlist'}
                                    </button>
                                    <Link to={`/hr/candidate-profile?id=${c.id}`} className="wasl-btn-primary flex-1 py-1.5 text-[12.5px]">
                                        <MessageSquare className="w-3.5 h-3.5" /> Contact
                                    </Link>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </div>
    );
}