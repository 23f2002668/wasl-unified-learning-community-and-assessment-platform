import { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Flag, Trash2 } from 'lucide-react';
import { ConfirmModal } from '../../components/ui/Modal.tsx';
import { FilterTabs, PageHeader, StatCard, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { adminFetch } from '../../lib/adminApi.ts';

interface ApiReport {
    id: number;
    reporterId: number | null;
    reporterName: string | null;
    targetType: string;
    targetId: number | null;
    targetTitle: string;
    reason: string;
    excerpt: string;
    status: 'pending' | 'flagged' | 'resolved';
    createdAt: string;
    updatedAt: string;
}

type Tab = 'pending' | 'flagged' | 'resolved' | 'all';

function timeAgo(iso: string): string {
    const ms = Date.now() - new Date(iso).getTime();
    const mins = Math.round(ms / 60_000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.round(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.round(hrs / 24);
    if (days < 30) return `${days}d ago`;
    return new Date(iso).toLocaleDateString();
}

export function AdminModerationPage() {
    const { showToast } = useToast();
    const [reports, setReports] = useState<ApiReport[]>([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState<Tab>('pending');
    const [removeTarget, setRemoveTarget] = useState<ApiReport | null>(null);
    const [working, setWorking] = useState<number | null>(null);

    const load = useCallback(async () => {
        try {
            const data = await adminFetch<{ reports: ApiReport[] }>('/moderation');
            setReports(data.reports);
        } catch (e) {
            showToast(e instanceof Error ? e.message : 'Failed to load moderation queue', 'danger');
        } finally {
            setLoading(false);
        }
    }, [showToast]);

    useEffect(() => { void load(); }, [load]);

    const visible = useMemo(() => {
        if (tab === 'all') return reports;
        return reports.filter((r) => r.status === tab);
    }, [reports, tab]);

    const stats = useMemo(() => ({
        pending: reports.filter((r) => r.status === 'pending').length,
        flagged: reports.filter((r) => r.status === 'flagged').length,
        resolved: reports.filter((r) => r.status === 'resolved').length,
    }), [reports]);

    async function resolveReport(id: number) {
        setWorking(id);
        try {
            await adminFetch(`/moderation/${id}/status`, {
                method: 'PATCH',
                body: JSON.stringify({ status: 'resolved' }),
            });
            showToast('Report marked resolved.', 'success');
            await load();
        } catch (e) {
            showToast(e instanceof Error ? e.message : 'Resolve failed', 'danger');
        } finally {
            setWorking(null);
        }
    }

    async function performRemove() {
        if (!removeTarget) return;
        setWorking(removeTarget.id);
        try {
            const res = await adminFetch<{ report: ApiReport; removedTarget: boolean }>(
                `/moderation/${removeTarget.id}/remove`,
                { method: 'POST' }
            );
            const msg = res.removedTarget
                ? 'Content removed and report closed.'
                : 'Report closed (target could not be removed automatically).';
            showToast(msg, 'success');
            setRemoveTarget(null);
            await load();
        } catch (e) {
            showToast(e instanceof Error ? e.message : 'Remove failed', 'danger');
        } finally {
            setWorking(null);
        }
    }

    if (loading) {
        return <div className="text-center py-12" style={{ color: 'var(--muted)' }}>Loading moderation queue…</div>;
    }

    return (
        <div className="space-y-6 animate-rise">
            <PageHeader
                eyebrow="Trust & Safety"
                title="Moderation"
                accent="Queue"
                subtitle="Review flagged community posts, quiz ambiguities, and video quality reports."
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <StatCard label="Pending Review" value={String(stats.pending)} deltaTone="signal" sub="needs triage" />
                <StatCard label="Flagged" value={String(stats.flagged)} deltaTone="danger" sub="automated check" />
                <StatCard label="Resolved" value={String(stats.resolved)} deltaTone="success" sub="closed" />
            </div>

            <FilterTabs
                active={tab}
                onChange={setTab}
                tabs={[
                    { value: 'pending', label: 'Pending', count: stats.pending },
                    { value: 'flagged', label: 'Flagged', count: stats.flagged },
                    { value: 'resolved', label: 'Resolved', count: stats.resolved },
                    { value: 'all', label: 'All', count: reports.length },
                ]}
            />

            {visible.length === 0 ? (
                <div className="wasl-card-flat p-10 text-center" style={{ color: 'var(--muted)' }}>
                    <Flag className="w-6 h-6 mx-auto mb-3 opacity-50" />
                    <div className="text-[14px] font-semibold mb-1">Nothing in this queue</div>
                    <p className="text-[12.5px]">Reports appear here as users or automated checks flag content.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {visible.map((rep) => (
                        <article
                            key={rep.id}
                            className="wasl-card-flat p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                        >
                            <div className="space-y-1.5 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <StatusBadge tone={rep.status === 'resolved' ? 'success' : rep.status === 'flagged' ? 'danger' : 'signal'}>
                                        <Flag className="w-3 h-3" /> {rep.status.toUpperCase()}
                                    </StatusBadge>
                                    <StatusBadge tone="brand">{rep.targetType}</StatusBadge>
                                    <span className="text-[12px]" style={{ color: 'var(--faint)' }}>
                    {timeAgo(rep.createdAt)} · Reported by {rep.reporterName ?? 'Automated check'}
                  </span>
                                </div>
                                <h3 className="font-semibold text-[15px]">{rep.targetTitle}</h3>
                                <p className="text-[13px]" style={{ color: 'var(--muted)' }}>
                                    <strong>Reason:</strong> {rep.reason} — {rep.excerpt}
                                </p>
                            </div>

                            {rep.status !== 'resolved' && (
                                <div className="flex items-center gap-2 shrink-0">
                                    <button
                                        type="button"
                                        disabled={working === rep.id}
                                        onClick={() => void resolveReport(rep.id)}
                                        className="wasl-btn-ghost py-1.5 px-3 text-[12.5px]"
                                    >
                                        <CheckCircle2 className="w-3.5 h-3.5" /> Resolve
                                    </button>
                                    <button
                                        type="button"
                                        disabled={working === rep.id}
                                        onClick={() => setRemoveTarget(rep)}
                                        className="wasl-btn-danger py-1.5 px-3 text-[12.5px]"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" /> Remove
                                    </button>
                                </div>
                            )}
                        </article>
                    ))}
                </div>
            )}

            <ConfirmModal
                open={Boolean(removeTarget)}
                onClose={() => { if (!working) setRemoveTarget(null); }}
                onConfirm={() => void performRemove()}
                title="Remove reported item?"
                message={`This removes “${removeTarget?.targetTitle ?? ''}” from public view and closes the report. This action cannot be undone.`}
                confirmLabel={working ? 'Removing…' : 'Remove Item'}
            />
        </div>
    );
}