import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Trash2 } from 'lucide-react';
import { ConfirmModal } from '../../components/ui/Modal.tsx';
import { PageHeader, StatCard, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { adminFetch } from '../../lib/adminApi.ts';
import {
  mapCourse, mapJob, mapProject, mapShort,
  type ApiCourse, type ApiJob, type ApiProject, type ApiShort,
} from '../../lib/adminMappers.ts';
import type { CrudRecord } from '../../data/adminData.ts';

type Kind = 'Course' | 'Short' | 'Project' | 'Job';
type TypedItem = CrudRecord & { kind: Kind };

const KIND_TO_ENDPOINT: Record<Kind, string> = {
  Course: 'courses',
  Short: 'shorts',
  Project: 'projects',
  Job: 'jobs',
};

export function AdminContentPage() {
  const [params] = useSearchParams();
  const { showToast } = useToast();
  const [items, setItems] = useState<TypedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState(params.get('q') || '');
  const [kindFilter, setKindFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [delTarget, setDelTarget] = useState<TypedItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadLibrary = useCallback(async () => {
    const [c, s, p, j] = await Promise.all([
      adminFetch<{ courses: ApiCourse[] }>('/courses'),
      adminFetch<{ shorts: ApiShort[] }>('/shorts'),
      adminFetch<{ projects: ApiProject[] }>('/projects'),
      adminFetch<{ jobs: ApiJob[] }>('/jobs'),
    ]);
    setItems([
      ...c.courses.map((x) => ({ ...mapCourse(x), kind: 'Course' as const })),
      ...s.shorts.map((x) => ({ ...mapShort(x), kind: 'Short' as const })),
      ...p.projects.map((x) => ({ ...mapProject(x), kind: 'Project' as const })),
      ...j.jobs.map((x) => ({ ...mapJob(x), kind: 'Job' as const })),
    ]);
  }, []);

  useEffect(() => {
    let alive = true;
    loadLibrary()
        .catch((e) => {
          if (alive) showToast(e instanceof Error ? e.message : 'Failed to load library', 'danger');
        })
        .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [loadLibrary, showToast]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((i) => {
      if (kindFilter !== 'All' && i.kind !== kindFilter) return false;
      if (statusFilter !== 'All' && i.status !== statusFilter) return false;
      if (q && !`${i.title} ${i.subtitle} ${i.category} ${i.kind}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, query, kindFilter, statusFilter]);

  async function performDelete() {
    if (!delTarget) return;
    setDeleting(true);
    try {
      const endpoint = KIND_TO_ENDPOINT[delTarget.kind];
      await adminFetch(`/${endpoint}/${delTarget.id}`, { method: 'DELETE' });
      showToast(`${delTarget.title} removed.`, 'success');
      setDelTarget(null);
      await loadLibrary();
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Delete failed', 'danger');
    } finally {
      setDeleting(false);
    }
  }

  if (loading) return <div className="text-center py-12" style={{ color: 'var(--muted)' }}>Loading library…</div>;

  return (
      <div className="space-y-6 animate-rise">
        <PageHeader
            eyebrow="Unified Library"
            title="Content"
            accent="Library"
            subtitle="Audit every course, short video, project brief, and job listing published across WASL."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Assets" value={String(items.length)} sub="across 4 catalogues" />
          <StatCard label="Courses" value={String(items.filter((i) => i.kind === 'Course').length)} />
          <StatCard label="Shorts & Projects" value={String(items.filter((i) => i.kind === 'Short' || i.kind === 'Project').length)} />
          <StatCard label="Live Jobs" value={String(items.filter((i) => i.kind === 'Job' && i.status === 'Published').length)} />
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
                <option value="All">All statuses</option><option>Published</option><option>Draft</option><option>Paused</option><option>Archived</option><option>Closed</option>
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
              {visible.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-[13px]" style={{ color: 'var(--muted)' }}>
                      No content matches this filter.
                    </td>
                  </tr>
              )}
              {visible.map((row) => (
                  <tr key={`${row.kind}-${row.id}`} className="hover:bg-[var(--surface-2)]">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-[13.5px]">{row.title}</div>
                      <div className="text-[12px]" style={{ color: 'var(--muted)' }}>{row.subtitle}</div>
                    </td>
                    <td className="py-3.5 px-4"><StatusBadge tone="brand">{row.kind}</StatusBadge></td>
                    <td className="py-3.5 px-4">
                      <StatusBadge tone={row.status === 'Published' ? 'success' : row.status === 'Pending' ? 'signal' : 'neutral'}>{row.status}</StatusBadge>
                    </td>
                    <td className="py-3.5 px-4 text-[13px]">{row.metric}</td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                          type="button"
                          onClick={() => setDelTarget(row)}
                          className="grid h-8 w-8 ml-auto place-items-center rounded-lg border hover:text-[var(--danger)] hover:border-[var(--danger)]"
                          style={{ borderColor: 'var(--line-strong)', color: 'var(--muted)' }}
                          aria-label="Delete"
                      >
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
            onClose={() => { if (!deleting) setDelTarget(null); }}
            onConfirm={() => void performDelete()}
            title="Remove content?"
            message={`Remove “${delTarget?.title ?? ''}” from the unified library? This action cannot be undone.`}
            confirmLabel={deleting ? 'Removing…' : 'Remove'}
        />
      </div>
  );
}