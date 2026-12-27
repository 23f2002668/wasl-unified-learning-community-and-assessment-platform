import { useMemo, useState } from 'react';
import { Bookmark, MapPin, Search } from 'lucide-react';
import { Drawer } from '../../components/ui/Drawer';
import { FilterTabs, PageHeader, StatusBadge } from '../../components/ui/Shared';
import { useToast } from '../../context/ToastContext';
import { JOB_LISTINGS, type JobListing } from '../../data/learnerData';

export function CareerPage() {
  const { showToast } = useToast();
  const [cat, setCat] = useState<'All' | JobListing['category']>('All');
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<'All' | JobListing['mode']>('All');
  const [minMatch, setMinMatch] = useState(70);
  const [saved, setSaved] = useState<Record<string, boolean>>({});
  const [selected, setSelected] = useState<JobListing | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return JOB_LISTINGS.filter((j) => {
      if (cat !== 'All' && j.category !== cat) return false;
      if (mode !== 'All' && j.mode !== mode) return false;
      if (j.match < minMatch) return false;
      if (q && !`${j.title} ${j.company} ${j.skills.join(' ')}`.toLowerCase().includes(q)) return false;
      return true;
    }).sort((a, b) => b.match - a.match);
  }, [cat, query, mode, minMatch]);

  return (
    <div className="space-y-6 animate-rise">
      <PageHeader
        eyebrow="Partner Opportunities"
        title="Jobs"
        accent="Board"
        subtitle="Verified roles matched directly to your WASL assessments and peer-reviewed projects."
      />

      <FilterTabs
        active={cat}
        onChange={setCat}
        tabs={[
          { value: 'All', label: 'All Roles', count: JOB_LISTINGS.length },
          { value: 'Frontend', label: 'Frontend' },
          { value: 'Full-Stack', label: 'Full-Stack' },
          { value: 'Data', label: 'Data' },
          { value: 'Design', label: 'Design' },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] gap-5">
        <aside className="wasl-card-flat p-5 space-y-5 self-start">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--faint)' }}>Work Mode</div>
            <div className="grid grid-cols-2 gap-1.5">
              {(['All', 'Remote', 'Hybrid', 'Onsite'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className="rounded-lg border py-1.5 text-[12.2px] font-medium"
                  style={{
                    background: mode === m ? 'var(--brand-soft)' : 'var(--surface)',
                    borderColor: mode === m ? 'var(--brand)' : 'var(--line)',
                    color: mode === m ? 'var(--brand-deep)' : 'var(--muted)',
                  }}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="flex justify-between text-[11px] font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--faint)' }}>
              <span>Min Match</span>
              <span style={{ color: 'var(--brand)' }}>{minMatch}%</span>
            </div>
            <input type="range" min={70} max={94} value={minMatch} onChange={(e) => setMinMatch(Number(e.target.value))} className="w-full accent-[var(--brand)]" />
          </div>
        </aside>

        <div className="space-y-4 min-w-0">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--faint)' }} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search role, company, or skill…" className="wasl-input pl-9" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((job) => (
              <article key={job.id} className="wasl-card-flat p-5 flex flex-col gap-3 hover:border-[var(--brand)] transition-colors">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="w-11 h-11 rounded-xl grid place-items-center text-white font-bold text-[13px] shrink-0" style={{ background: job.gradient }}>{job.initials}</span>
                    <div>
                      <h3 className="font-semibold text-[15px] leading-snug">{job.title}</h3>
                      <div className="text-[12.5px]" style={{ color: 'var(--muted)' }}>{job.company} · {job.posted}</div>
                    </div>
                  </div>
                  <StatusBadge tone="success">{job.match}%</StatusBadge>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-[12.5px]" style={{ color: 'var(--muted)' }}>
                  <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {job.location}</span>
                  <span>{job.mode}</span>
                  <span>{job.type}</span>
                </div>
                <div className="text-[13.5px] font-semibold" style={{ color: 'var(--ink)' }}>{job.salary}</div>
                <div className="flex flex-wrap gap-1.5">{job.skills.map((s) => <StatusBadge key={s} tone="neutral">{s}</StatusBadge>)}</div>
                <div className="mt-auto pt-3 border-t flex items-center justify-between gap-2" style={{ borderColor: 'var(--line)' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setSaved((p) => ({ ...p, [job.id]: !p[job.id] }));
                      showToast(saved[job.id] ? 'Removed bookmark.' : 'Job saved!');
                    }}
                    className="wasl-btn-ghost py-1.5 px-3 text-[12.5px]"
                  >
                    <Bookmark className="w-3.5 h-3.5" fill={saved[job.id] ? 'currentColor' : 'none'} /> {saved[job.id] ? 'Saved' : 'Save'}
                  </button>
                  <button type="button" onClick={() => setSelected(job)} className="wasl-btn-primary py-1.5 px-3.5 text-[12.8px]">
                    View Role
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.title || ''}
        subtitle={selected ? `${selected.company} · ${selected.location} · ${selected.salary}` : undefined}
        footer={
          <>
            <button type="button" className="wasl-btn-ghost" onClick={() => setSelected(null)}>Close</button>
            <button
              type="button"
              className="wasl-btn-primary"
              onClick={() => {
                showToast(`Application sent to ${selected?.company}!`, 'success');
                setSelected(null);
              }}
            >
              Apply with WASL Profile
            </button>
          </>
        }
      >
        {selected && (
          <div className="space-y-4">
            <StatusBadge tone="success">{selected.match}% Skill Match</StatusBadge>
            <p className="text-[14px] leading-relaxed" style={{ color: 'var(--ink-2)' }}>{selected.description}</p>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--faint)' }}>Highlights</div>
              <ul className="list-disc pl-5 text-[13.5px] space-y-1.5" style={{ color: 'var(--ink-2)' }}>
                {selected.highlights.map((h) => <li key={h}>{h}</li>)}
              </ul>
            </div>
            <div className="flex flex-wrap gap-1.5">{selected.skills.map((s) => <StatusBadge key={s} tone="brand">{s}</StatusBadge>)}</div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
