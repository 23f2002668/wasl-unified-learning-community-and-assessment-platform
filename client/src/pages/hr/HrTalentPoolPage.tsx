import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Search, Trash2 } from 'lucide-react';
import { PageHeader, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { INITIAL_CANDIDATES } from '../../data/hrData.ts';

export function HrTalentPoolPage() {
  const { showToast } = useToast();
  const [list, setList] = useState(INITIAL_CANDIDATES);
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<'match' | 'name' | 'recent'>('match');

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return list
      .filter((c) => !q || `${c.name} ${c.role} ${c.skills.join(' ')} ${c.notes}`.toLowerCase().includes(q))
      .sort((a, b) => {
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        if (sortBy === 'recent') return a.added.localeCompare(b.added);
        return b.match - a.match;
      });
  }, [list, query, sortBy]);

  return (
    <div className="space-y-6 animate-rise">
      <PageHeader
        eyebrow="Saved Opt-in Learners"
        title="Talent"
        accent="Pool"
        subtitle="Warm bench of learners who opted into employer discovery with verified WASL portfolios."
      />

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--faint)' }} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search skills, notes, or names…" className="wasl-input pl-9" />
        </div>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)} className="wasl-input w-auto sm:ml-auto">
          <option value="match">Sort: Best match</option>
          <option value="name">Sort: Name A–Z</option>
          <option value="recent">Sort: Recently added</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {visible.map((c) => (
          <article key={c.id} className="wasl-card-flat p-5 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-xl grid place-items-center text-white font-bold text-[13px]" style={{ background: c.gradient }}>{c.initials}</span>
                <div>
                  <div className="font-semibold text-[15px]">{c.name}</div>
                  <div className="text-[12.5px]" style={{ color: 'var(--muted)' }}>{c.role} · {c.availability}</div>
                </div>
              </div>
              <StatusBadge tone="success">{c.match}%</StatusBadge>
            </div>
            <p className="text-[13px] flex-1" style={{ color: 'var(--ink-2)' }}>{c.notes}</p>
            <div className="flex flex-wrap gap-1.5">{c.skills.map((s) => <StatusBadge key={s} tone="neutral">{s}</StatusBadge>)}</div>
            <div className="pt-3 border-t flex items-center justify-between gap-2" style={{ borderColor: 'var(--line)' }}>
              <button
                type="button"
                onClick={() => {
                  setList((p) => p.filter((x) => x.id !== c.id));
                  showToast(`${c.name} removed from talent pool.`);
                }}
                className="wasl-btn-ghost py-1.5 px-2.5 hover:border-[var(--danger)] hover:text-[var(--danger)]"
                aria-label="Remove from pool"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <Link to={`/hr/candidate-profile?id=${c.id}`} className="wasl-btn-primary py-1.5 px-4 text-[12.8px]">
                <MessageSquare className="w-3.5 h-3.5" /> Contact
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
