import { useEffect, useState } from 'react';
import { AdminCrudPage } from '../../components/ui/AdminCrudPage.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { adminFetch } from '../../lib/adminApi.ts';
import { mapJob, type ApiJob } from '../../lib/adminMappers.ts';
import type { CrudRecord } from '../../data/adminData.ts';

export function AdminJobsPage() {
  const { showToast } = useToast();
  const [rows, setRows] = useState<CrudRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    adminFetch<{ jobs: ApiJob[] }>('/jobs')
        .then((data) => { if (alive) setRows(data.jobs.map(mapJob)); })
        .catch((e) => showToast(e instanceof Error ? e.message : 'Failed to load jobs', 'danger'))
        .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [showToast]);

  if (loading) return <div className="text-center py-12" style={{ color: 'var(--muted)' }}>Loading jobs…</div>;

  return (
      <AdminCrudPage
          eyebrow="Employer Listings"
          title="Partner"
          accent="Jobs"
          subtitle="Verify partner company listings and control visibility on the learner Jobs Board."
          itemLabel="Job"
          categoryLabel="Department"
          categories={['Engineering', 'Design & UI', 'Analytics', 'Quality', 'Product', 'Operations']}
          initialRows={rows}
      />
  );
}