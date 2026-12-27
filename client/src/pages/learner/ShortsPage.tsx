import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronUp, Flame, Heart, Play, Plus, Share2, Video } from 'lucide-react';
import { Drawer } from '../../components/ui/Drawer.tsx';
import { FilterTabs, PageHeader, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import {
  shortsFetch, gradientFor, fmtCount, extractYoutubeId,
  type ShortDto,
} from '../../lib/shortsApi.ts';

type Category = 'All' | 'Frontend' | 'SQL' | 'Career' | 'Algorithms' | 'Design';

export function ShortsPage() {
  const { showToast } = useToast();
  const [shorts, setShorts] = useState<ShortDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [cat, setCat] = useState<Category>('All');
  const [activeIdx, setActiveIdx] = useState(0);
  const [liked, setLiked] = useState<Record<number, boolean>>({});
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newCat, setNewCat] = useState<Exclude<Category, 'All'>>('Frontend');
  const [newCaption, setNewCaption] = useState('');
  const [publishing, setPublishing] = useState(false);

  const load = useCallback(async () => {
    const data = await shortsFetch<{ items: ShortDto[] }>('');
    setShorts(data.items);
  }, []);

  useEffect(() => {
    let alive = true;
    load()
        .catch((e) => {
          if (alive) showToast(e instanceof Error ? e.message : 'Failed to load shorts', 'danger');
        })
        .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [load, showToast]);

  const visible = useMemo(
      () => (cat === 'All' ? shorts : shorts.filter((s) => s.category === cat)),
      [shorts, cat]
  );
  const current = visible[Math.min(activeIdx, Math.max(visible.length - 1, 0))];

  // Count a view each time the active short changes
  useEffect(() => {
    if (!current) return;
    shortsFetch(`/${current.id}/view`, { method: 'POST' })
        .then((res) => {
          const views = (res as { views: number }).views;
          setShorts((prev) =>
              prev.map((s) => (s.id === current.id ? { ...s, views } : s))
          );
        })
        .catch(() => { /* silent */ });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.id]);

  async function toggleLike(short: ShortDto) {
    const isLiked = liked[short.id];
    const delta = isLiked ? -1 : 1;
    try {
      const res = await shortsFetch<{ likes: number }>(`/${short.id}/like`, {
        method: 'POST',
        body: JSON.stringify({ delta }),
      });
      setLiked((p) => ({ ...p, [short.id]: !isLiked }));
      setShorts((prev) =>
          prev.map((s) => (s.id === short.id ? { ...s, likes: res.likes } : s))
      );
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Like failed', 'danger');
    }
  }

  async function publish() {
    if (newTitle.trim().length < 3) {
      showToast('Title must be at least 3 characters.', 'danger');
      return;
    }
    setPublishing(true);
    try {
      const youtubeId = extractYoutubeId(newUrl) ?? null;
      await shortsFetch('', {
        method: 'POST',
        body: JSON.stringify({
          title: newTitle.trim(),
          category: newCat,
          youtubeId,
          caption: newCaption.trim(),
          status: 'published',
        }),
      });
      setDrawerOpen(false);
      setNewTitle('');
      setNewUrl('');
      setNewCaption('');
      setCat('All');
      setActiveIdx(0);
      showToast('Short published to the feed!', 'success');
      await load();
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Publish failed', 'danger');
    } finally {
      setPublishing(false);
    }
  }

  if (loading) {
    return <div className="text-center py-12" style={{ color: 'var(--muted)' }}>Loading shorts…</div>;
  }

  return (
      <div className="space-y-6 animate-rise">
        <PageHeader
            eyebrow="Micro-Learning Video"
            title="WASL"
            accent="Shorts"
            subtitle="60-second visual lessons on CSS, SQL, React, algorithms, and interview storytelling."
            actions={
              <>
                <Link to="/my-shorts" className="wasl-btn-ghost">Creator Studio</Link>
                <button type="button" onClick={() => setDrawerOpen(true)} className="wasl-btn-primary">
                  <Plus className="w-4 h-4" /> Publish Short
                </button>
              </>
            }
        />

        <FilterTabs
            active={cat}
            onChange={(v) => { setCat(v as Category); setActiveIdx(0); }}
            tabs={[
              { value: 'All', label: 'All', count: shorts.length },
              { value: 'Frontend', label: 'Frontend' },
              { value: 'SQL', label: 'SQL' },
              { value: 'Career', label: 'Career' },
              { value: 'Algorithms', label: 'Algorithms' },
              { value: 'Design', label: 'Design' },
            ]}
        />

        {visible.length === 0 ? (
            <div className="wasl-card-flat p-10 text-center" style={{ color: 'var(--muted)' }}>
              <Video className="w-8 h-8 mx-auto mb-3 opacity-50" />
              <div className="text-[15px] font-semibold mb-1">No shorts in this view</div>
              <p className="text-[13px]">Publish the first one — it will appear in the feed here.</p>
            </div>
        ) : current && (
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] gap-6 items-start">
              <div className="mx-auto w-full max-w-[360px] flex items-center gap-3">
                <div
                    className="relative w-full aspect-[9/16] rounded-[28px] overflow-hidden border-4 shadow-2xl flex flex-col justify-between"
                    style={{ background: gradientFor(current.id), borderColor: 'var(--ink)' }}
                >
                  {current.youtubeId ? (
                      <iframe
                          key={current.youtubeId}
                          src={`https://www.youtube.com/embed/${current.youtubeId}?rel=0&modestbranding=1`}
                          title={current.title}
                          className="absolute inset-0 w-full h-full border-0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                      />
                  ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white">
                        <div className="w-16 h-16 rounded-full bg-white/15 backdrop-blur grid place-items-center mb-4">
                          <Play className="w-7 h-7 fill-white" />
                        </div>
                        <div className="font-display text-[28px] leading-tight">{current.title}</div>
                        <p className="mt-2 text-[13px] opacity-85">{current.caption}</p>
                      </div>
                  )}

                  {!current.youtubeId && (
                      <div className="relative mt-auto p-5 text-white bg-gradient-to-t from-black/80 via-black/30 to-transparent">
                        <div className="flex items-center gap-2 mb-1">
                    <span className="w-7 h-7 rounded-full bg-white/20 grid place-items-center text-[11px] font-bold">
                      {current.authorInitials}
                    </span>
                          <span className="text-[13px] font-semibold">{current.authorName}</span>
                        </div>
                        <div className="text-[12px] opacity-85">
                          {fmtCount(current.views)} views · {current.duration}
                        </div>
                      </div>
                  )}
                </div>

                <div className="flex flex-col gap-2 shrink-0">
                  <button
                      type="button"
                      onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
                      disabled={activeIdx === 0}
                      className="grid h-10 w-10 place-items-center rounded-full border disabled:opacity-35"
                      style={{ background: 'var(--surface)', borderColor: 'var(--line-strong)' }}
                      aria-label="Previous short"
                  >
                    <ChevronUp className="w-4 h-4" />
                  </button>
                  <button
                      type="button"
                      onClick={() => setActiveIdx((i) => Math.min(visible.length - 1, i + 1))}
                      disabled={activeIdx >= visible.length - 1}
                      className="grid h-10 w-10 place-items-center rounded-full border disabled:opacity-35"
                      style={{ background: 'var(--surface)', borderColor: 'var(--line-strong)' }}
                      aria-label="Next short"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                  <button
                      type="button"
                      onClick={() => void toggleLike(current)}
                      className="grid h-10 w-10 place-items-center rounded-full border mt-2"
                      style={{
                        background: 'var(--surface)',
                        borderColor: 'var(--line-strong)',
                        color: liked[current.id] ? 'var(--danger)' : 'var(--ink-2)',
                      }}
                      aria-label="Like short"
                  >
                    <Heart className="w-4 h-4" fill={liked[current.id] ? 'currentColor' : 'none'} />
                  </button>
                  <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard?.writeText(window.location.href);
                        showToast('Short link copied!');
                      }}
                      className="grid h-10 w-10 place-items-center rounded-full border"
                      style={{ background: 'var(--surface)', borderColor: 'var(--line-strong)', color: 'var(--ink-2)' }}
                      aria-label="Share short"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <div className="wasl-card-flat p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <StatusBadge tone="brand">Now Playing</StatusBadge>
                    <span className="text-[12px]" style={{ color: 'var(--muted)' }}>
                  {fmtCount(current.views)} views · {current.duration}
                </span>
                  </div>
                  <h2 className="font-display text-[28px] leading-tight">{current.title}</h2>
                  <p className="text-[13.5px]" style={{ color: 'var(--muted)' }}>
                    {current.caption || '—'}
                  </p>
                  <div className="flex items-center gap-4 pt-2 border-t text-[13px]" style={{ borderColor: 'var(--line)', color: 'var(--ink-2)' }}>
                    <span className="font-semibold">{current.authorName}</span>
                    <span className="inline-flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5" /> {fmtCount(current.likes)}
                </span>
                  </div>
                </div>

                <div className="wasl-card-flat p-5 space-y-3">
                  <div className="font-semibold text-[14px]">Up Next Queue</div>
                  <div className="space-y-2">
                    {visible.map((s, idx) => (
                        <button
                            key={s.id}
                            type="button"
                            onClick={() => setActiveIdx(idx)}
                            className="w-full rounded-xl border p-3 flex items-center gap-3 text-left transition-colors hover:border-[var(--brand)]"
                            style={{
                              background: idx === activeIdx ? 'var(--brand-soft)' : 'var(--surface-2)',
                              borderColor: idx === activeIdx ? 'var(--brand)' : 'var(--line)',
                            }}
                        >
                    <span className="w-9 h-9 rounded-lg grid place-items-center text-white shrink-0" style={{ background: gradientFor(s.id) }}>
                      <Video className="w-4 h-4" />
                    </span>
                          <div className="min-w-0 flex-1">
                            <div className="text-[13px] font-semibold truncate">{s.title}</div>
                            <div className="text-[11.5px]" style={{ color: 'var(--muted)' }}>
                              {s.authorName} · {s.duration}
                            </div>
                          </div>
                        </button>
                    ))}
                  </div>
                </div>

                <div className="wasl-card-flat p-5 flex items-center justify-between gap-4" style={{ background: 'var(--signal-soft)', borderColor: 'transparent' }}>
                  <div className="flex items-center gap-3">
                    <Flame className="w-6 h-6" style={{ color: 'var(--signal)' }} />
                    <div>
                      <div className="font-semibold text-[14px]">Daily Watch Streak</div>
                      <div className="text-[12.5px]" style={{ color: 'var(--muted)' }}>
                        Watch a short today to keep it alive.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
        )}

        <Drawer
            open={drawerOpen}
            onClose={() => { if (!publishing) setDrawerOpen(false); }}
            title="Publish a Short"
            subtitle="Paste a YouTube Shorts link or share a quick micro-lesson card."
            footer={
              <>
                <button
                    type="button"
                    className="wasl-btn-ghost"
                    disabled={publishing}
                    onClick={() => setDrawerOpen(false)}
                >
                  Cancel
                </button>
                <button
                    type="button"
                    className="wasl-btn-primary"
                    disabled={publishing}
                    onClick={() => void publish()}
                >
                  {publishing ? 'Publishing…' : 'Publish Short'}
                </button>
              </>
            }
        >
          <div className="space-y-4">
            <div>
              <label className="block text-[12px] font-semibold mb-1">Title</label>
              <input
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="wasl-input"
                  placeholder="e.g. Flexbox centering in 30 seconds"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold mb-1">Category</label>
              <select
                  value={newCat}
                  onChange={(e) => setNewCat(e.target.value as Exclude<Category, 'All'>)}
                  className="wasl-input"
              >
                <option value="Frontend">Frontend</option>
                <option value="SQL">SQL</option>
                <option value="Career">Career</option>
                <option value="Algorithms">Algorithms</option>
                <option value="Design">Design</option>
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-semibold mb-1">YouTube Shorts URL (optional)</label>
              <input
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  className="wasl-input"
                  placeholder="https://youtube.com/shorts/..."
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold mb-1">Caption</label>
              <textarea
                  rows={3}
                  value={newCaption}
                  onChange={(e) => setNewCaption(e.target.value)}
                  className="wasl-input resize-none"
                  placeholder="Key takeaway learners should remember…"
              />
            </div>
          </div>
        </Drawer>
      </div>
  );
}