import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MessageSquare, Search, Star } from 'lucide-react';
import { FilterTabs, PageHeader, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { INITIAL_CANDIDATES, type CandidateItem } from '../../data/hrData.ts';

export function HrCandidatesPage() {
  const [params] = useSearchParams();
  const { showToast } = useToast();
  const [tab, setTab] = useState<'All' | CandidateItem['stage']>('All');
  const [query, setQuery] = useState(params.get('q') || '');
  const [shortlisted, setShortlisted] = useState<Record<string, boolean>>({});

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INITIAL_CANDIDATES.filter((c) => {
      if (tab !== 'All' && c.stage !== tab) return false;
      if (q && !`${c.name} ${c.role} ${c.skills.join(' ')}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [tab, query]);

  return (
    <div className="space-y-6 animate-rise">
      <PageHeader
        eyebrow="Applicant Review"
        title="Candidate"
        accent="Directory"
        subtitle="Compare verified assessment scores, skill tags, and interview stages across 12 applicants."
      />

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <FilterTabs
          active={tab}
          onChange={setTab}
          tabs={[
            { value: 'All', label: 'All', count: INITIAL_CANDIDATES.length },
            { value: 'New', label: 'New' },
            { value: 'Screening', label: 'Screening' },
            { value: 'Interview', label: 'Interview' },
            { value: 'Offer', label: 'Offer' },
            { value: 'Rejected', label: 'Rejected' },
          ]}
        />
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--faint)' }} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search candidates…" className="wasl-input pl-9 w-64" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {visible.map((c) => (
          <article key={c.id} className="wasl-card-flat p-5 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-full grid place-items-center text-white font-bold text-[13px] shrink-0" style={{ background: c.gradient }}>{c.initials}</span>
                <div>
                  <div className="font-semibold text-[15px]">{c.name}</div>
                  <div className="text-[12.5px]" style={{ color: 'var(--muted)' }}>{c.role} · {c.location}</div>
                </div>
              </div>
              <span className="text-[13.5px] font-bold" style={{ color: 'var(--success)' }}>{c.match}%</span>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge tone={c.stage === 'Offer' || c.stage === 'Hired' ? 'success' : c.stage === 'Rejected' ? 'danger' : c.stage === 'Interview' ? 'brand' : 'signal'}>
                {c.stage}
              </StatusBadge>
              <span className="text-[12px]" style={{ color: 'var(--muted)' }}>{c.score} · {c.availability}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">{c.skills.map((s) => <StatusBadge key={s} tone="neutral">{s}</StatusBadge>)}</div>
            <div className="mt-auto pt-3 border-t flex items-center gap-2" style={{ borderColor: 'var(--line)' }}>
              <button
                type="button"
                onClick={() => {
                  setShortlisted((p) => ({ ...p, [c.id]: !p[c.id] }));
                  showToast(shortlisted[c.id] ? 'Removed from shortlist.' : `${c.name} shortlisted!`, 'success');
                }}
                className="wasl-btn-ghost flex-1 py-1.5 text-[12.5px]"
              >
                <Star className="w-3.5 h-3.5" fill={shortlisted[c.id] ? 'currentColor' : 'none'} /> {shortlisted[c.id] ? 'Shortlisted' : 'Shortlist'}
              </button>
              <Link to={`/hr/candidate-profile?id=${c.id}`} className="wasl-btn-primary flex-1 py-1.5 text-[12.5px]">
                <MessageSquare className="w-3.5 h-3.5" /> Contact
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
