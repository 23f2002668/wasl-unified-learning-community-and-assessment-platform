import { useMemo, useState, type ReactNode } from 'react';
import { Pencil, Plus, RefreshCw, Search, Trash2 } from 'lucide-react';
import { useToast } from '../../context/ToastContext.tsx';
import type { CrudRecord } from '../../data/adminData.ts';
import { Drawer } from './Drawer.tsx';
import { ConfirmModal } from './Modal.tsx';
import { PageHeader, StatCard, StatusBadge } from './Shared.tsx';

const STATUS_ORDER: CrudRecord['status'][] = ['Active', 'Published', 'Pending', 'Draft', 'Suspended', 'Archived'];

function toneForStatus(status: CrudRecord['status']) {
  if (status === 'Active' || status === 'Published') return 'success';
  if (status === 'Pending') return 'signal';
  if (status === 'Suspended') return 'danger';
  return 'neutral';
}

export function AdminCrudPage({
                                eyebrow,
                                title,
                                accent,
                                subtitle,
                                itemLabel,
                                categoryLabel,
                                categories,
                                initialRows,
                                defaultStatus = 'Published',
                                customAddAction,
                              }: {
  eyebrow: string;
  title: string;
  accent: string;
  subtitle: string;
  itemLabel: string;
  categoryLabel: string;
  categories: string[];
  initialRows: CrudRecord[];
  defaultStatus?: CrudRecord['status'];
  customAddAction?: ReactNode;
}) {
  const { showToast } = useToast();
  const [rows, setRows] = useState<CrudRecord[]>(initialRows);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [catFilter, setCatFilter] = useState<string>('All');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<CrudRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CrudRecord | null>(null);

  const [formTitle, setFormTitle] = useState('');
  const [formSubtitle, setFormSubtitle] = useState('');
  const [formCat, setFormCat] = useState(categories[0] || 'General');
  const [formStatus, setFormStatus] = useState<CrudRecord['status']>(defaultStatus);
  const [formMetric, setFormMetric] = useState('');

  const openAdd = () => {
    setEditing(null);
    setFormTitle('');
    setFormSubtitle('');
    setFormCat(categories[0] || 'General');
    setFormStatus(defaultStatus);
    setFormMetric('0 items');
    setDrawerOpen(true);
  };

  const openEdit = (row: CrudRecord) => {
    setEditing(row);
    setFormTitle(row.title);
    setFormSubtitle(row.subtitle);
    setFormCat(row.category);
    setFormStatus(row.status);
    setFormMetric(row.metric);
    setDrawerOpen(true);
  };

  const saveForm = () => {
    if (!formTitle.trim()) {
      showToast(`Please enter a ${itemLabel.toLowerCase()} title.`, 'danger');
      return;
    }
    if (editing) {
      setRows((prev) =>
          prev.map((r) =>
              r.id === editing.id
                  ? {
                    ...r,
                    title: formTitle.trim(),
                    subtitle: formSubtitle.trim() || '—',
                    category: formCat,
                    status: formStatus,
                    metric: formMetric.trim() || r.metric,
                    updated: 'Just now',
                  }
                  : r
          )
      );
      showToast(`${itemLabel} updated.`, 'success');
    } else {
      const next: CrudRecord = {
        id: `${itemLabel.toLowerCase()}-${Date.now()}`,
        title: formTitle.trim(),
        subtitle: formSubtitle.trim() || 'Added by admin',
        category: formCat,
        status: formStatus,
        metric: formMetric.trim() || 'New',
        updated: 'Just now',
      };
      setRows((prev) => [next, ...prev]);
      showToast(`${itemLabel} created.`, 'success');
    }
    setDrawerOpen(false);
  };

  const cycleStatus = (id: string) => {
    setRows((prev) =>
        prev.map((r) => {
          if (r.id !== id) return r;
          const pool = STATUS_ORDER.filter(
              (s) => s === r.status || ['Active', 'Published', 'Pending', 'Draft', 'Suspended', 'Archived'].includes(s)
          );
          const nextStatus = pool[(pool.indexOf(r.status) + 1) % pool.length];
          showToast(`Status set to ${nextStatus}.`);
          return { ...r, status: nextStatus, updated: 'Just now' };
        })
    );
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (statusFilter !== 'All' && r.status !== statusFilter) return false;
      if (catFilter !== 'All' && r.category !== catFilter) return false;
      if (q && !`${r.title} ${r.subtitle} ${r.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [rows, query, statusFilter, catFilter]);

  const activeCount = rows.filter((r) => r.status === 'Active' || r.status === 'Published').length;
  const pendingCount = rows.filter((r) => r.status === 'Pending').length;
  const draftCount = rows.filter((r) => r.status === 'Draft' || r.status === 'Archived' || r.status === 'Suspended').length;

  return (
      <div className="space-y-6 animate-rise">
        <PageHeader
            eyebrow={eyebrow}
            title={title}
            accent={accent}
            subtitle={subtitle}
            actions={
                customAddAction ?? (
                    <button type="button" className="wasl-btn-primary" onClick={openAdd}>
                      <Plus className="w-4 h-4" /> Add {itemLabel}
                    </button>
                )
            }
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label={`Total ${itemLabel}s`} value={rows.length} sub="across platform" />
          <StatCard label="Live / Active" value={activeCount} deltaTone="success" delta={`${Math.round((activeCount / Math.max(rows.length, 1)) * 100)}%`} sub="of total" />
          <StatCard label="Pending Review" value={pendingCount} deltaTone="signal" sub="awaiting action" />
          <StatCard label="Draft / Other" value={draftCount} sub="not publicly listed" />
        </div>

        <div className="wasl-card-flat overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 border-b" style={{ borderColor: 'var(--line)' }}>
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--faint)' }} />
              <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`Search ${itemLabel.toLowerCase()}s…`}
                  className="wasl-input pl-9"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
              <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="wasl-input w-auto">
                <option value="All">All {categoryLabel}</option>
                {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                ))}
              </select>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="wasl-input w-auto">
                <option value="All">All statuses</option>
                {STATUS_ORDER.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
              <tr className="border-b text-[11px] font-bold uppercase tracking-[0.11em]" style={{ borderColor: 'var(--line)', color: 'var(--faint)', background: 'var(--surface-2)' }}>
                <th className="py-3 px-4">{itemLabel}</th>
                <th className="py-3 px-4">{categoryLabel}</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Metric</th>
                <th className="py-3 px-4">Updated</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--line)' }}>
              {filtered.map((row) => (
                  <tr key={row.id} className="hover:bg-[var(--surface-2)] transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-[13.5px]" style={{ color: 'var(--ink)' }}>
                        {row.title}
                      </div>
                      <div className="text-[12px]" style={{ color: 'var(--muted)' }}>
                        {row.subtitle}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge tone="brand">{row.category}</StatusBadge>
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge tone={toneForStatus(row.status)}>{row.status}</StatusBadge>
                    </td>
                    <td className="py-3.5 px-4 text-[13px] font-medium tabular-nums" style={{ color: 'var(--ink-2)' }}>
                      {row.metric}
                    </td>
                    <td className="py-3.5 px-4 text-[12.5px]" style={{ color: 'var(--muted)' }}>
                      {row.updated}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                            type="button"
                            onClick={() => cycleStatus(row.id)}
                            title="Cycle status"
                            className="grid h-8 w-8 place-items-center rounded-lg border hover:border-[var(--brand)] hover:text-[var(--brand)]"
                            style={{ borderColor: 'var(--line-strong)', color: 'var(--muted)' }}
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                        </button>
                        <button
                            type="button"
                            onClick={() => openEdit(row)}
                            title="Edit"
                            className="grid h-8 w-8 place-items-center rounded-lg border hover:border-[var(--brand)] hover:text-[var(--brand)]"
                            style={{ borderColor: 'var(--line-strong)', color: 'var(--muted)' }}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                            type="button"
                            onClick={() => setDeleteTarget(row)}
                            title="Delete"
                            className="grid h-8 w-8 place-items-center rounded-lg border hover:border-[var(--danger)] hover:text-[var(--danger)]"
                            style={{ borderColor: 'var(--line-strong)', color: 'var(--muted)' }}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
              ))}
              {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-[13.5px]" style={{ color: 'var(--muted)' }}>
                      No matching {itemLabel.toLowerCase()}s found. Try clearing your filters.
                    </td>
                  </tr>
              )}
              </tbody>
            </table>
          </div>
        </div>

        <Drawer
            open={drawerOpen}
            onClose={() => setDrawerOpen(false)}
            title={editing ? `Edit ${itemLabel}` : `Add ${itemLabel}`}
            subtitle={`Configure details and visibility for this ${itemLabel.toLowerCase()}.`}
            footer={
              <>
                <button type="button" className="wasl-btn-ghost" onClick={() => setDrawerOpen(false)}>
                  Cancel
                </button>
                <button type="button" className="wasl-btn-primary" onClick={saveForm}>
                  {editing ? 'Save Changes' : `Create ${itemLabel}`}
                </button>
              </>
            }
        >
          <div className="space-y-4">
            <div>
              <label className="block text-[12px] font-semibold mb-1.5" style={{ color: 'var(--ink-2)' }}>
                Title / Name
              </label>
              <input className="wasl-input" value={formTitle} onChange={(e) => setFormTitle(e.target.value)} placeholder={`Enter ${itemLabel.toLowerCase()} name`} />
            </div>
            <div>
              <label className="block text-[12px] font-semibold mb-1.5" style={{ color: 'var(--ink-2)' }}>
                Subtitle / Owner / Email
              </label>
              <input className="wasl-input" value={formSubtitle} onChange={(e) => setFormSubtitle(e.target.value)} placeholder="Short metadata" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-semibold mb-1.5" style={{ color: 'var(--ink-2)' }}>
                  {categoryLabel}
                </label>
                <select className="wasl-input" value={formCat} onChange={(e) => setFormCat(e.target.value)}>
                  {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-semibold mb-1.5" style={{ color: 'var(--ink-2)' }}>
                  Status
                </label>
                <select className="wasl-input" value={formStatus} onChange={(e) => setFormStatus(e.target.value as CrudRecord['status'])}>
                  {STATUS_ORDER.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-[12px] font-semibold mb-1.5" style={{ color: 'var(--ink-2)' }}>
                Summary Metric
              </label>
              <input className="wasl-input" value={formMetric} onChange={(e) => setFormMetric(e.target.value)} placeholder="e.g. 120 enrolled" />
            </div>
          </div>
        </Drawer>

        <ConfirmModal
            open={Boolean(deleteTarget)}
            onClose={() => setDeleteTarget(null)}
            onConfirm={() => {
              if (deleteTarget) {
                setRows((prev) => prev.filter((r) => r.id !== deleteTarget.id));
                showToast(`${deleteTarget.title} deleted.`, 'danger');
              }
            }}
            title={`Delete ${itemLabel}?`}
            message={`Are you sure you want to permanently remove “${deleteTarget?.title ?? ''}” from the platform catalogue?`}
            confirmLabel="Delete"
        />
      </div>
  );
}