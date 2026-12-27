import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Trash2 } from 'lucide-react';
import { ConfirmModal } from '../../components/ui/Modal.tsx';
import { PageHeader, StatCard, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import {
  INITIAL_ADMIN_COURSES,
  INITIAL_ADMIN_JOBS,
  INITIAL_ADMIN_PROJECTS,
  INITIAL_ADMIN_SHORTS,
  type CrudRecord,
} from '../../data/adminData.ts';

type TypedItem = CrudRecord & { kind: 'Course' | 'Short' | 'Project' | 'Job' };

export function AdminContentPage() {
  const [params] = useSearchParams();
  const { showToast } = useToast();
  const [items, setItems] = useState<TypedItem[]>([
    ...INITIAL_ADMIN_COURSES.map((x) => ({ ...x, kind: 'Course' as const })),
    ...INITIAL_ADMIN_SHORTS.map((x) => ({ ...x, kind: 'Short' as const })),
    ...INITIAL_ADMIN_PROJECTS.map((x) => ({ ...x, kind: 'Project' as const })),
    ...INITIAL_ADMIN_JOBS.map((x) => ({ ...x, kind: 'Job' as const })),
  ]);
  const [query, setQuery] = useState(params.get('q') || '');
  const [kindFilter, setKindFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [delTarget, setDelTarget] = useState<TypedItem | null>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((i) => {
      if (kindFilter !== 'All' && i.kind !== kindFilter) return false;
      if (statusFilter !== 'All' && i.status !== statusFilter) return false;
      if (q && !`${i.title} ${i.subtitle} ${i.category} ${i.kind}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, query, kindFilter, statusFilter]);

  return (
    <div className="space-y-6 animate-rise">
      <PageHeader
        eyebrow="Unified Library"
        title="Content"
        accent="Library"
        subtitle="Audit every course, short video, project brief, and job listing published across WASL."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Assets" value={items.length} sub="across 4 catalogues" />
        <StatCard label="Courses" value={items.filter((i) => i.kind === 'Course').length} deltaTone="brand" />
        <StatCard label="Shorts & Projects" value={items.filter((i) => i.kind === 'Short' || i.kind === 'Project').length} deltaTone="signal" />
        <StatCard label="Live Jobs" value={items.filter((i) => i.kind === 'Job' && i.status === 'Published').length} deltaTone="success" />
      </div>

      <div className="wasl-card-flat overflow-hidden">
        <div className="p-4 border-b flex flex-col sm:flex-row gap-3" style={{ borderColor: 'var(--line)' }}>
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--faint)' }} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search unified library…" className="wasl-input pl-9" />
          </div>
          <div className="flex gap-2 sm:ml-auto">
            <select value={kindFilter} onChange={(e) => setKindFilter(e.target.value)} className="wasl-input w-auto">
              <option value="All">All types</option><option>Course</option><option>Short</option><option>Project</option><option>Job</option>
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="wasl-input w-auto">
              <option value="All">All statuses</option><option>Published</option><option>Pending</option><option>Draft</option><option>Archived</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b text-[11px] font-bold uppercase tracking-wider" style={{ borderColor: 'var(--line)', color: 'var(--faint)', background: 'var(--surface-2)' }}>
                <th className="py-3 px-4">Title</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Metric</th>
                <th className="py-3 px-4 text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--line)' }}>
              {visible.map((row) => (
                <tr key={`${row.kind}-${row.id}`} className="hover:bg-[var(--surface-2)]">
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-[13.5px]">{row.title}</div>
                    <div className="text-[12px]" style={{ color: 'var(--muted)' }}>{row.subtitle}</div>
                  </td>
                  <td className="py-3.5 px-4"><StatusBadge tone="brand">{row.kind}</StatusBadge></td>
                  <td className="py-3.5 px-4"><StatusBadge tone={row.status === 'Published' ? 'success' : row.status === 'Pending' ? 'signal' : 'neutral'}>{row.status}</StatusBadge></td>
                  <td className="py-3.5 px-4 text-[13px]">{row.metric}</td>
                  <td className="py-3.5 px-4 text-right">
                    <button type="button" onClick={() => setDelTarget(row)} className="grid h-8 w-8 ml-auto place-items-center rounded-lg border hover:text-[var(--danger)] hover:border-[var(--danger)]" style={{ borderColor: 'var(--line-strong)', color: 'var(--muted)' }} aria-label="Delete">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(delTarget)}
        onClose={() => setDelTarget(null)}
        onConfirm={() => {
          if (delTarget) {
            setItems((prev) => prev.filter((x) => !(x.id === delTarget.id && x.kind === delTarget.kind)));
            showToast(`${delTarget.title} removed.`, 'danger');
          }
        }}
        title="Remove content?"
        message={`Remove “${delTarget?.title ?? ''}” from the unified library?`}
        confirmLabel="Remove"
      />
    </div>
  );
}
