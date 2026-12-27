import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Eye, Heart, Plus, Trash2, UploadCloud } from 'lucide-react';
import { ConfirmModal } from '../../components/ui/Modal.tsx';
import { FilterTabs, PageHeader, ProgressBar, StatCard, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { INITIAL_MY_SHORTS, type MyShortItem } from '../../data/learnerData.ts';

export function MyShortsPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<MyShortItem[]>(INITIAL_MY_SHORTS);
  const [tab, setTab] = useState<'all' | MyShortItem['status']>('all');
  const [deleteTarget, setDeleteTarget] = useState<MyShortItem | null>(null);

  const visible = tab === 'all' ? items : items.filter((s) => s.status === tab);

  const publishDraft = (id: string) => {
    setItems((prev) => prev.map((s) => (s.id === id ? { ...s, status: 'published', views: '12', updated: 'Just now' } : s)));
    showToast('Short published to community feed!', 'success');
  };

  return (
    <div className="space-y-6 animate-rise">
      <PageHeader
        eyebrow="Creator Studio"
        title="My"
        accent="Shorts"
        subtitle="Manage published micro-lessons, monitor engagement metrics, and finish drafts."
        actions={
          <Link to="/shorts" className="wasl-btn-primary">
            <Plus className="w-4 h-4" /> New Short
          </Link>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <StatCard label="Total Views" value="7.9k" delta="+18%" spark={[12, 18, 22, 29, 34, 41]} />
        <StatCard label="Likes" value="560" delta="+24" spark={[180, 240, 310, 410, 490, 560]} sparkColor="var(--signal)" />
        <StatCard label="Saves" value="212" delta="+15%" spark={[60, 88, 120, 152, 188, 212]} sparkColor="var(--success)" />
        <StatCard label="Published" value={items.filter((i) => i.status === 'published').length} sub="live clips" />
        <StatCard label="In Pipeline" value={items.filter((i) => i.status !== 'published').length} sub="draft / processing" />
      </div>

      <FilterTabs
        active={tab}
        onChange={setTab}
        tabs={[
          { value: 'all', label: 'All', count: items.length },
          { value: 'published', label: 'Published' },
          { value: 'draft', label: 'Drafts' },
          { value: 'processing', label: 'Processing' },
        ]}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        {visible.map((s) => (
          <article key={s.id} className="wasl-card-flat overflow-hidden flex flex-col">
            <div className="h-36 p-4 flex flex-col justify-between text-white" style={{ background: s.gradient }}>
              <div className="flex justify-between items-center">
                <StatusBadge tone={s.status === 'published' ? 'success' : s.status === 'processing' ? 'signal' : 'neutral'}>
                  {s.status.toUpperCase()}
                </StatusBadge>
                <span className="text-[11px] font-semibold bg-black/30 rounded px-1.5 py-0.5">{s.duration}</span>
              </div>
              <div className="font-semibold text-[15px] leading-snug">{s.title}</div>
            </div>
            <div className="p-4 flex-1 flex flex-col gap-3">
              <div className="text-[12px]" style={{ color: 'var(--muted)' }}>{s.category} · {s.updated}</div>
              {s.status === 'processing' && typeof s.progress === 'number' && (
                <div>
                  <div className="flex justify-between text-[11.5px] font-semibold mb-1">
                    <span>Encoding video</span><span>{s.progress}%</span>
                  </div>
                  <ProgressBar value={s.progress} tone="signal" />
                </div>
              )}
              {s.status === 'published' && (
                <div className="grid grid-cols-3 gap-2 text-center rounded-xl py-2" style={{ background: 'var(--surface-2)' }}>
                  <div><div className="text-[13px] font-bold flex items-center justify-center gap-1"><Eye className="w-3 h-3" /> {s.views}</div><div className="text-[10px]" style={{ color: 'var(--faint)' }}>Views</div></div>
                  <div><div className="text-[13px] font-bold flex items-center justify-center gap-1"><Heart className="w-3 h-3" /> {s.likes}</div><div className="text-[10px]" style={{ color: 'var(--faint)' }}>Likes</div></div>
                  <div><div className="text-[13px] font-bold flex items-center justify-center gap-1"><Bookmark className="w-3 h-3" /> {s.saves}</div><div className="text-[10px]" style={{ color: 'var(--faint)' }}>Saves</div></div>
                </div>
              )}
              <div className="mt-auto pt-2 flex items-center gap-2">
                {s.status === 'draft' && (
                  <button type="button" onClick={() => publishDraft(s.id)} className="wasl-btn-primary flex-1 py-1.5 text-[12.5px]">
                    <UploadCloud className="w-3.5 h-3.5" /> Publish
                  </button>
                )}
                {s.status === 'published' && (
                  <Link to="/shorts" className="wasl-btn-ghost flex-1 py-1.5 text-[12.5px]">View in Feed</Link>
                )}
                <button
                  type="button"
                  onClick={() => setDeleteTarget(s)}
                  className="wasl-btn-ghost py-1.5 px-2.5 hover:border-[var(--danger)] hover:text-[var(--danger)]"
                  aria-label="Delete short"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            setItems((prev) => prev.filter((x) => x.id !== deleteTarget.id));
            showToast('Short removed.', 'danger');
          }
        }}
        title="Delete short?"
        message={`Remove “${deleteTarget?.title ?? ''}” from your Creator Studio?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
