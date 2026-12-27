import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Bookmark, Search, Star, ThumbsUp } from 'lucide-react';
import { Drawer } from '../../components/ui/Drawer.tsx';
import { EmptyState, FilterTabs, PageHeader, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { EXPLORE_CATALOG, type CatalogItem } from '../../data/coursesData.ts';

export function ExplorePage() {
  const [params] = useSearchParams();
  const { showToast } = useToast();
  const [category, setCategory] = useState<'All' | CatalogItem['category']>('All');
  const [query, setQuery] = useState(params.get('q') || '');
  const [typeFilter, setTypeFilter] = useState<'All' | CatalogItem['type']>('All');
  const [levels, setLevels] = useState<Record<string, boolean>>({});
  const [minRel, setMinRel] = useState(70);
  const [sortBy, setSortBy] = useState<'relevance' | 'rating' | 'duration'>('relevance');
  const [saved, setSaved] = useState<Record<string, boolean>>({});
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const [selected, setSelected] = useState<CatalogItem | null>(null);

  const toggleLevel = (lvl: string) => setLevels((p) => ({ ...p, [lvl]: !p[lvl] }));

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const activeLevels = Object.keys(levels).filter((k) => levels[k]);
    return EXPLORE_CATALOG.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (typeFilter !== 'All' && item.type !== typeFilter) return false;
      if (activeLevels.length > 0 && !activeLevels.includes(item.level)) return false;
      if (item.relevance < minRel) return false;
      if (q && !`${item.title} ${item.summary} ${item.skills.join(' ')} ${item.instructor}`.toLowerCase().includes(q)) return false;
      return true;
    }).sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'duration') return a.durationHours - b.durationHours;
      return b.relevance - a.relevance;
    });
  }, [category, query, typeFilter, levels, minRel, sortBy]);

  return (
    <div className="space-y-6 animate-rise">
      <PageHeader
        eyebrow="Full Catalogue"
        title="Explore"
        accent="Courses & Paths"
        subtitle="Browse 24 curated courses, multi-week career paths, and focused hands-on workshops."
      />

      <FilterTabs
        active={category}
        onChange={setCategory}
        tabs={[
          { value: 'All', label: 'All', count: EXPLORE_CATALOG.length },
          { value: 'Frontend', label: 'Frontend' },
          { value: 'Data', label: 'Data' },
          { value: 'Backend', label: 'Backend' },
          { value: 'Design', label: 'Design' },
          { value: 'CS Core', label: 'CS Core' },
          { value: 'Career', label: 'Career' },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] gap-5">
        {/* Filter Sidebar */}
        <aside className="wasl-card-flat p-5 space-y-5 self-start">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider mb-2.5" style={{ color: 'var(--faint)' }}>Format</div>
            <div className="grid grid-cols-2 gap-1.5">
              {(['All', 'Course', 'Path', 'Workshop'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTypeFilter(t)}
                  className="rounded-lg border py-1.5 text-[12.2px] font-medium"
                  style={{
                    background: typeFilter === t ? 'var(--brand-soft)' : 'var(--surface)',
                    borderColor: typeFilter === t ? 'var(--brand)' : 'var(--line)',
                    color: typeFilter === t ? 'var(--brand-deep)' : 'var(--muted)',
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider mb-2.5" style={{ color: 'var(--faint)' }}>Level</div>
            <div className="space-y-2 text-[13px]">
              {['Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
                <label key={lvl} className="flex items-center gap-2 cursor-pointer" style={{ color: 'var(--ink-2)' }}>
                  <input type="checkbox" checked={Boolean(levels[lvl])} onChange={() => toggleLevel(lvl)} className="accent-[var(--brand)]" />
                  <span>{lvl}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <div className="flex justify-between text-[11px] font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--faint)' }}>
              <span>Min Relevance</span>
              <span style={{ color: 'var(--brand)' }}>{minRel}%</span>
            </div>
            <input type="range" min={70} max={96} value={minRel} onChange={(e) => setMinRel(Number(e.target.value))} className="w-full accent-[var(--brand)]" />
          </div>

          <button
            type="button"
            onClick={() => {
              setCategory('All');
              setTypeFilter('All');
              setLevels({});
              setMinRel(70);
              setQuery('');
            }}
            className="wasl-btn-ghost w-full py-1.5 text-[12.5px]"
          >
            Reset Filters
          </button>
        </aside>

        {/* Results */}
        <div className="space-y-4 min-w-0">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--faint)' }} />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by title, skill, or instructor…" className="wasl-input pl-9" />
            </div>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)} className="wasl-input w-auto">
              <option value="relevance">Sort: Relevance</option>
              <option value="rating">Sort: Highest rated</option>
              <option value="duration">Sort: Shortest first</option>
            </select>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={<Search className="w-5 h-5" />}
              title="No courses match those filters"
              description="Try loosening the relevance slider or selecting All categories."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filtered.map((item) => (
                <article key={item.id} className="wasl-card-flat overflow-hidden flex flex-col hover:border-[var(--brand)] transition-colors">
                  <button
                    type="button"
                    onClick={() => setSelected(item)}
                    className="h-24 p-4 flex items-end justify-between text-white text-left w-full"
                    style={{ background: item.gradient }}
                  >
                    <span className="rounded bg-black/25 px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide">{item.type}</span>
                    <span className="text-[11.5px] font-bold">{item.relevance}% match</span>
                  </button>
                  <div className="p-4 flex-1 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between text-[11.5px]" style={{ color: 'var(--muted)' }}>
                      <span>{item.category} · {item.level}</span>
                      <span className="inline-flex items-center gap-1 font-semibold" style={{ color: 'var(--signal)' }}>
                        <Star className="w-3 h-3" fill="currentColor" /> {item.rating}
                      </span>
                    </div>
                    <button type="button" onClick={() => setSelected(item)} className="text-left font-semibold text-[14.5px] leading-snug hover:text-[var(--brand)]" style={{ color: 'var(--ink)' }}>
                      {item.title}
                    </button>
                    <p className="text-[12.5px] line-clamp-2 flex-1" style={{ color: 'var(--muted)' }}>{item.summary}</p>
                    <div className="flex items-center justify-between pt-2 border-t text-[12px]" style={{ borderColor: 'var(--line)' }}>
                      <span style={{ color: 'var(--faint)' }}>{item.durationHours}h · {item.learners}</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setLiked((p) => ({ ...p, [item.id]: !p[item.id] }))}
                          style={{ color: liked[item.id] ? 'var(--brand)' : 'var(--muted)' }}
                          aria-label="Like course"
                        >
                          <ThumbsUp className="w-3.5 h-3.5" fill={liked[item.id] ? 'currentColor' : 'none'} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSaved((p) => ({ ...p, [item.id]: !p[item.id] }));
                            showToast(saved[item.id] ? 'Removed bookmark.' : 'Saved to wishlist.');
                          }}
                          style={{ color: saved[item.id] ? 'var(--brand)' : 'var(--muted)' }}
                          aria-label="Save course"
                        >
                          <Bookmark className="w-3.5 h-3.5" fill={saved[item.id] ? 'currentColor' : 'none'} />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.title || ''}
        subtitle={selected ? `${selected.type} · ${selected.instructor} · ${selected.durationHours} hours` : undefined}
        footer={
          <>
            <button type="button" className="wasl-btn-ghost" onClick={() => setSelected(null)}>Close</button>
            <Link to="/continue-learning" className="wasl-btn-primary">Enroll &amp; Start</Link>
          </>
        }
      >
        {selected && (
          <div className="space-y-4">
            <div className="h-36 rounded-xl p-5 flex items-end justify-between text-white" style={{ background: selected.gradient }}>
              <span className="font-semibold text-[14px]">{selected.category}</span>
              <span className="rounded-md bg-black/30 px-2.5 py-1 text-[12px] font-bold">{selected.relevance}% relevance</span>
            </div>
            <p className="text-[14px] leading-relaxed" style={{ color: 'var(--ink-2)' }}>{selected.summary}</p>
            <div className="flex flex-wrap gap-2">
              {selected.skills.map((s) => <StatusBadge key={s} tone="brand">{s}</StatusBadge>)}
            </div>
            <div className="rounded-xl border p-4 grid grid-cols-3 gap-3 text-center" style={{ background: 'var(--surface-2)', borderColor: 'var(--line)' }}>
              <div><div className="font-bold text-[16px]">{selected.rating}</div><div className="text-[11px]" style={{ color: 'var(--muted)' }}>Rating</div></div>
              <div><div className="font-bold text-[16px]">{selected.learners}</div><div className="text-[11px]" style={{ color: 'var(--muted)' }}>Learners</div></div>
              <div><div className="font-bold text-[16px]">{selected.level}</div><div className="text-[11px]" style={{ color: 'var(--muted)' }}>Level</div></div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
