import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Eye, Heart, Plus, Trash2, UploadCloud } from 'lucide-react';
import { ConfirmModal } from '../../components/ui/Modal.tsx';
import { FilterTabs, PageHeader, StatCard, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import {
    shortsFetch, gradientFor, fmtCount, formatRelative,
    type ShortDto,
} from '../../lib/shortsApi.ts';

type Status = ShortDto['status'];

export function MyShortsPage() {
    const { showToast } = useToast();
    const [items, setItems] = useState<ShortDto[]>([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState<'all' | Status>('all');
    const [deleteTarget, setDeleteTarget] = useState<ShortDto | null>(null);
    const [deleting, setDeleting] = useState(false);

    const load = useCallback(async () => {
        const data = await shortsFetch<{ items: ShortDto[] }>('/mine');
        setItems(data.items);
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
        () => (tab === 'all' ? items : items.filter((s) => s.status === tab)),
        [items, tab]
    );

    const stats = useMemo(() => ({
        views: items.reduce((s, i) => s + i.views, 0),
        likes: items.reduce((s, i) => s + i.likes, 0),
        saves: items.reduce((s, i) => s + i.saves, 0),
        published: items.filter((i) => i.status === 'published').length,
        inPipeline: items.filter((i) => i.status !== 'published').length,
    }), [items]);

    async function publishDraft(id: number) {
        try {
            await shortsFetch(`/${id}/status`, {
                method: 'PATCH',
                body: JSON.stringify({ status: 'published' }),
            });
            showToast('Short published to community feed!', 'success');
            await load();
        } catch (e) {
            showToast(e instanceof Error ? e.message : 'Publish failed', 'danger');
        }
    }

    async function performDelete() {
        if (!deleteTarget) return;
        setDeleting(true);
        try {
            await shortsFetch(`/${deleteTarget.id}`, { method: 'DELETE' });
            showToast('Short removed.', 'success');
            setDeleteTarget(null);
            await load();
        } catch (e) {
            showToast(e instanceof Error ? e.message : 'Delete failed', 'danger');
        } finally {
            setDeleting(false);
        }
    }

    if (loading) {
        return <div className="text-center py-12" style={{ color: 'var(--muted)' }}>Loading your shorts…</div>;
    }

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
                <StatCard label="Total Views" value={fmtCount(stats.views)} sub="across all clips" />
                <StatCard label="Likes" value={fmtCount(stats.likes)} sub="total" />
                <StatCard label="Saves" value={fmtCount(stats.saves)} sub="total" />
                <StatCard label="Published" value={String(stats.published)} sub="live clips" />
                <StatCard label="In Pipeline" value={String(stats.inPipeline)} sub="draft / processing" />
            </div>

            <FilterTabs
                active={tab}
                onChange={setTab}
                tabs={[
                    { value: 'all', label: 'All', count: items.length },
                    { value: 'published', label: 'Published', count: items.filter((i) => i.status === 'published').length },
                    { value: 'draft', label: 'Drafts', count: items.filter((i) => i.status === 'draft').length },
                    { value: 'processing', label: 'Processing', count: items.filter((i) => i.status === 'processing').length },
                ]}
            />

            {visible.length === 0 ? (
                <div className="wasl-card-flat p-10 text-center" style={{ color: 'var(--muted)' }}>
                    <div className="text-[15px] font-semibold mb-1">You haven't created any shorts yet</div>
                    <p className="text-[13px] mb-4">Head to the feed and click "Publish Short" to add one.</p>
                    <Link to="/shorts" className="wasl-btn-primary inline-flex">
                        <Plus className="w-4 h-4" /> Create Your First Short
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
                    {visible.map((s) => (
                        <article key={s.id} className="wasl-card-flat overflow-hidden flex flex-col">
                            <div
                                className="h-36 p-4 flex flex-col justify-between text-white"
                                style={{ background: gradientFor(s.id) }}
                            >
                                <div className="flex justify-between items-center">
                                    <StatusBadge tone={s.status === 'published' ? 'success' : s.status === 'processing' ? 'signal' : 'neutral'}>
                                        {s.status.toUpperCase()}
                                    </StatusBadge>
                                    <span className="text-[11px] font-semibold bg-black/30 rounded px-1.5 py-0.5">
                    {s.duration}
                  </span>
                                </div>
                                <div className="font-semibold text-[15px] leading-snug">{s.title}</div>
                            </div>
                            <div className="p-4 flex-1 flex flex-col gap-3">
                                <div className="text-[12px]" style={{ color: 'var(--muted)' }}>
                                    {s.category} · {formatRelative(s.updatedAt)}
                                </div>

                                {s.status === 'processing' && (
                                    <div
                                        className="text-[12px] px-3 py-2 rounded-lg text-center"
                                        style={{ background: 'var(--surface-2)', color: 'var(--muted)' }}
                                    >
                                        Encoding video — this can take a minute.
                                    </div>
                                )}

                                {s.status === 'published' && (
                                    <div className="grid grid-cols-3 gap-2 text-center rounded-xl py-2" style={{ background: 'var(--surface-2)' }}>
                                        <div>
                                            <div className="text-[13px] font-bold flex items-center justify-center gap-1">
                                                <Eye className="w-3 h-3" /> {fmtCount(s.views)}
                                            </div>
                                            <div className="text-[10px]" style={{ color: 'var(--faint)' }}>Views</div>
                                        </div>
                                        <div>
                                            <div className="text-[13px] font-bold flex items-center justify-center gap-1">
                                                <Heart className="w-3 h-3" /> {fmtCount(s.likes)}
                                            </div>
                                            <div className="text-[10px]" style={{ color: 'var(--faint)' }}>Likes</div>
                                        </div>
                                        <div>
                                            <div className="text-[13px] font-bold flex items-center justify-center gap-1">
                                                <Bookmark className="w-3 h-3" /> {fmtCount(s.saves)}
                                            </div>
                                            <div className="text-[10px]" style={{ color: 'var(--faint)' }}>Saves</div>
                                        </div>
                                    </div>
                                )}

                                <div className="mt-auto pt-2 flex items-center gap-2">
                                    {s.status === 'draft' && (
                                        <button
                                            type="button"
                                            onClick={() => void publishDraft(s.id)}
                                            className="wasl-btn-primary flex-1 py-1.5 text-[12.5px]"
                                        >
                                            <UploadCloud className="w-3.5 h-3.5" /> Publish
                                        </button>
                                    )}
                                    {s.status === 'published' && (
                                        <Link to="/shorts" className="wasl-btn-ghost flex-1 py-1.5 text-[12.5px]">
                                            View in Feed
                                        </Link>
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
            )}

            <ConfirmModal
                open={Boolean(deleteTarget)}
                onClose={() => { if (!deleting) setDeleteTarget(null); }}
                onConfirm={() => void performDelete()}
                title="Delete short?"
                message={`Remove “${deleteTarget?.title ?? ''}” from your Creator Studio? This cannot be undone.`}
                confirmLabel={deleting ? 'Deleting…' : 'Delete'}
            />
        </div>
    );
}