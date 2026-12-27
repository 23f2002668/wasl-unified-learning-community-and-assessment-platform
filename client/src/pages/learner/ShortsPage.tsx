import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronUp, Flame, Heart, MessageCircle, Play, Plus, Share2, Video } from 'lucide-react';
import { Drawer } from '../../components/ui/Drawer.tsx';
import { FilterTabs, PageHeader, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { INITIAL_SHORTS, type ShortItem } from '../../data/learnerData.ts';

function extractYoutubeId(url: string): string | undefined {
  const m = url.match(/(?:shorts\/|youtu\.be\/|v=)([A-Za-z0-9_-]{11})/);
  return m?.[1];
}

export function ShortsPage() {
  const { showToast } = useToast();
  const [shorts, setShorts] = useState<ShortItem[]>(INITIAL_SHORTS);
  const [cat, setCat] = useState<ShortItem['category']>('All');
  const [activeIdx, setActiveIdx] = useState(0);
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newCat, setNewCat] = useState<ShortItem['category']>('Frontend');
  const [newCaption, setNewCaption] = useState('');

  const visible = cat === 'All' ? shorts : shorts.filter((s) => s.category === cat);
  const current = visible[Math.min(activeIdx, Math.max(visible.length - 1, 0))] || visible[0];

  const publish = () => {
    if (!newTitle.trim()) {
      showToast('Enter a title for your short.', 'danger');
      return;
    }
    const created: ShortItem = {
      id: `s-${Date.now()}`,
      title: newTitle.trim(),
      creator: 'Amina Yusuf',
      initials: 'AY',
      category: newCat,
      duration: '0:52',
      likes: 1,
      comments: 0,
      views: 'Just posted',
      youtubeId: extractYoutubeId(newUrl),
      gradient: 'linear-gradient(160deg,#1D3E8F,#0C1A3D)',
      caption: newCaption.trim() || 'Shared from WASL Shorts Creator Studio.',
    };
    setShorts([created, ...shorts]);
    setCat('All');
    setActiveIdx(0);
    setDrawerOpen(false);
    setNewTitle('');
    setNewUrl('');
    setNewCaption('');
    showToast('Short published to the feed!', 'success');
  };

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
        onChange={(v) => {
          setCat(v);
          setActiveIdx(0);
        }}
        tabs={[
          { value: 'All', label: 'All' },
          { value: 'Frontend', label: 'Frontend' },
          { value: 'SQL', label: 'SQL' },
          { value: 'Career', label: 'Career' },
          { value: 'Algorithms', label: 'Algorithms' },
          { value: 'Design', label: 'Design' },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] gap-6 items-start">
        {/* Vertical Phone Frame */}
        <div className="mx-auto w-full max-w-[360px] flex items-center gap-3">
          <div
            className="relative w-full aspect-[9/16] rounded-[28px] overflow-hidden border-4 shadow-2xl flex flex-col justify-between"
            style={{ background: current.gradient, borderColor: 'var(--ink)' }}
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

            {/* Overlay bottom info when no iframe or compact badge */}
            {!current.youtubeId && (
              <div className="relative mt-auto p-5 text-white bg-gradient-to-t from-black/80 via-black/30 to-transparent">
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-7 h-7 rounded-full bg-white/20 grid place-items-center text-[11px] font-bold">{current.initials}</span>
                  <span className="text-[13px] font-semibold">{current.creator}</span>
                </div>
                <div className="text-[12px] opacity-85">{current.views} views · {current.duration}</div>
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
              onClick={() => setLiked((p) => ({ ...p, [current.id]: !p[current.id] }))}
              className="grid h-10 w-10 place-items-center rounded-full border mt-2"
              style={{ background: 'var(--surface)', borderColor: 'var(--line-strong)', color: liked[current.id] ? 'var(--danger)' : 'var(--ink-2)' }}
              aria-label="Like short"
            >
              <Heart className="w-4 h-4" fill={liked[current.id] ? 'currentColor' : 'none'} />
            </button>
            <button
              type="button"
              onClick={() => showToast('Short link copied!')}
              className="grid h-10 w-10 place-items-center rounded-full border"
              style={{ background: 'var(--surface)', borderColor: 'var(--line-strong)', color: 'var(--ink-2)' }}
              aria-label="Share short"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right Side Panel */}
        <div className="space-y-4">
          <div className="wasl-card-flat p-5 space-y-3">
            <div className="flex items-center justify-between">
              <StatusBadge tone="brand">Now Playing</StatusBadge>
              <span className="text-[12px]" style={{ color: 'var(--muted)' }}>{current.views} views · {current.duration}</span>
            </div>
            <h2 className="font-display text-[28px] leading-tight">{current.title}</h2>
            <p className="text-[13.5px]" style={{ color: 'var(--muted)' }}>{current.caption}</p>
            <div className="flex items-center gap-4 pt-2 border-t text-[13px]" style={{ borderColor: 'var(--line)', color: 'var(--ink-2)' }}>
              <span className="font-semibold">{current.creator}</span>
              <span className="inline-flex items-center gap-1"><Heart className="w-3.5 h-3.5" /> {current.likes + (liked[current.id] ? 1 : 0)}</span>
              <span className="inline-flex items-center gap-1"><MessageCircle className="w-3.5 h-3.5" /> {current.comments}</span>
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
                  <span className="w-9 h-9 rounded-lg grid place-items-center text-white shrink-0" style={{ background: s.gradient }}>
                    <Video className="w-4 h-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-semibold truncate">{s.title}</div>
                    <div className="text-[11.5px]" style={{ color: 'var(--muted)' }}>{s.creator} · {s.duration}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="wasl-card-flat p-5 flex items-center justify-between gap-4" style={{ background: 'var(--signal-soft)', borderColor: 'transparent' }}>
            <div className="flex items-center gap-3">
              <Flame className="w-6 h-6" style={{ color: 'var(--signal)' }} />
              <div>
                <div className="font-semibold text-[14px]">Daily Watch Streak: 5 days</div>
                <div className="text-[12.5px]" style={{ color: 'var(--muted)' }}>Watch 1 more short today to keep it alive.</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Publish a Short"
        subtitle="Paste a YouTube Shorts link or share a quick micro-lesson card."
        footer={
          <>
            <button type="button" className="wasl-btn-ghost" onClick={() => setDrawerOpen(false)}>Cancel</button>
            <button type="button" className="wasl-btn-primary" onClick={publish}>Publish Short</button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-[12px] font-semibold mb-1">Title</label>
            <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className="wasl-input" placeholder="e.g. Flexbox centering in 30 seconds" />
          </div>
          <div>
            <label className="block text-[12px] font-semibold mb-1">Category</label>
            <select value={newCat} onChange={(e) => setNewCat(e.target.value as ShortItem['category'])} className="wasl-input">
              <option>Frontend</option><option>SQL</option><option>Career</option><option>Algorithms</option><option>Design</option>
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-semibold mb-1">YouTube Shorts URL (optional)</label>
            <input value={newUrl} onChange={(e) => setNewUrl(e.target.value)} className="wasl-input" placeholder="https://youtube.com/shorts/..." />
          </div>
          <div>
            <label className="block text-[12px] font-semibold mb-1">Caption</label>
            <textarea rows={3} value={newCaption} onChange={(e) => setNewCaption(e.target.value)} className="wasl-input resize-none" placeholder="Key takeaway learners should remember…" />
          </div>
        </div>
      </Drawer>
    </div>
  );
}
