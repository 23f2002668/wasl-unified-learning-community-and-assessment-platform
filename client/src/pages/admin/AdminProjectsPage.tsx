import { useEffect, useState } from 'react';
import { AdminCrudPage } from '../../components/ui/AdminCrudPage.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { adminFetch } from '../../lib/adminApi.ts';
import { mapProject, type ApiProject } from '../../lib/adminMappers.ts';
import type { CrudRecord } from '../../data/adminData.ts';

export function AdminProjectsPage() {
  const { showToast } = useToast();
  const [rows, setRows] = useState<CrudRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    adminFetch<{ projects: ApiProject[] }>('/projects')
        .then((data) => { if (alive) setRows(data.projects.map(mapProject)); })
        .catch((e) => showToast(e instanceof Error ? e.message : 'Failed to load projects', 'danger'))
        .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [showToast]);

  if (loading) return <div className="text-center py-12" style={{ color: 'var(--muted)' }}>Loading projects…</div>;

  return (
      <AdminCrudPage
          eyebrow="Hands-On Tracks"
          title="Projects"
          accent="Catalogue"
          subtitle="Publish portfolio project briefs, review submission counts, and archive outdated cohorts."
          itemLabel="Project"
          categoryLabel="Track"
          categories={['Frontend', 'Data', 'Backend', 'Design']}
          initialRows={rows}
      />
  );
}