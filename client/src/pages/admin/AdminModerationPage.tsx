import { useState } from 'react';
import { CheckCircle2, Flag, Trash2 } from 'lucide-react';
import { ConfirmModal } from '../../components/ui/Modal.tsx';
import { FilterTabs, PageHeader, StatCard, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { INITIAL_MODERATION, type ModerationReport } from '../../data/adminData.ts';

export function AdminModerationPage() {
  const { showToast } = useToast();
  const [reports, setReports] = useState<ModerationReport[]>(INITIAL_MODERATION);
  const [tab, setTab] = useState<'pending' | 'flagged' | 'resolved' | 'all'>('pending');
  const [removeTarget, setRemoveTarget] = useState<ModerationReport | null>(null);

  const visible = tab === 'all' ? reports : reports.filter((r) => r.status === tab);

  const resolveReport = (id: string) => {
    setReports((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'resolved' } : r)));
    showToast('Report marked resolved.', 'success');
  };

  return (
    <div className="space-y-6 animate-rise">
      <PageHeader
        eyebrow="Trust & Safety"
        title="Moderation"
        accent="Queue"
        subtitle="Review flagged community posts, quiz ambiguities, and video quality reports."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Pending Review" value={reports.filter((r) => r.status === 'pending').length} deltaTone="signal" sub="needs triage" />
        <StatCard label="Flagged" value={reports.filter((r) => r.status === 'flagged').length} deltaTone="danger" sub="automated check" />
        <StatCard label="Resolved" value={reports.filter((r) => r.status === 'resolved').length} deltaTone="success" sub="closed" />
      </div>

      <FilterTabs
        active={tab}
        onChange={setTab}
        tabs={[
          { value: 'pending', label: 'Pending' },
          { value: 'flagged', label: 'Flagged' },
          { value: 'resolved', label: 'Resolved' },
          { value: 'all', label: 'All', count: reports.length },
        ]}
      />

      <div className="space-y-3">
        {visible.map((rep) => (
          <article key={rep.id} className="wasl-card-flat p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge tone={rep.status === 'resolved' ? 'success' : rep.status === 'flagged' ? 'danger' : 'signal'}>
                  <Flag className="w-3 h-3" /> {rep.status.toUpperCase()}
                </StatusBadge>
                <StatusBadge tone="brand">{rep.targetType}</StatusBadge>
                <span className="text-[12px]" style={{ color: 'var(--faint)' }}>{rep.submitted} · Reported by {rep.reporter}</span>
              </div>
              <h3 className="font-semibold text-[15px]">{rep.targetTitle}</h3>
              <p className="text-[13px]" style={{ color: 'var(--muted)' }}><strong>Reason:</strong> {rep.reason} — {rep.excerpt}</p>
            </div>
            {rep.status !== 'resolved' && (
              <div className="flex items-center gap-2 shrink-0">
                <button type="button" onClick={() => resolveReport(rep.id)} className="wasl-btn-ghost py-1.5 px-3 text-[12.5px]">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Resolve
                </button>
                <button type="button" onClick={() => setRemoveTarget(rep)} className="wasl-btn-danger py-1.5 px-3 text-[12.5px]">
                  <Trash2 className="w-3.5 h-3.5" /> Remove
                </button>
              </div>
            )}
          </article>
        ))}
      </div>

      <ConfirmModal
        open={Boolean(removeTarget)}
        onClose={() => setRemoveTarget(null)}
        onConfirm={() => {
          if (removeTarget) {
            setReports((prev) => prev.map((r) => (r.id === removeTarget.id ? { ...r, status: 'resolved' } : r)));
            showToast('Content removed and report closed.', 'danger');
          }
        }}
        title="Remove reported item?"
        message={`This removes “${removeTarget?.targetTitle ?? ''}” from public view and notifies the author.`}
        confirmLabel="Remove Item"
      />
    </div>
  );
}
