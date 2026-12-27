import { useEffect, useState } from 'react';
import { AdminCrudPage } from '../../components/ui/AdminCrudPage.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { adminFetch } from '../../lib/adminApi.ts';
import { mapShort, type ApiShort } from '../../lib/adminMappers.ts';
import type { CrudRecord } from '../../data/adminData.ts';

export function AdminShortsPage() {
  const { showToast } = useToast();
  const [rows, setRows] = useState<CrudRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    adminFetch<{ shorts: ApiShort[] }>('/shorts')
        .then((data) => { if (alive) setRows(data.shorts.map(mapShort)); })
        .catch((e) => showToast(e instanceof Error ? e.message : 'Failed to load shorts', 'danger'))
        .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [showToast]);

  if (loading) return <div className="text-center py-12" style={{ color: 'var(--muted)' }}>Loading shorts…</div>;

  return (
      <AdminCrudPage
          eyebrow="Video Moderation"
          title="Shorts &"
          accent="Videos"
          subtitle="Approve community micro-lessons, track views, and manage published shorts."
          itemLabel="Short"
          categoryLabel="Topic"
          categories={['Frontend', 'SQL', 'Career', 'Algorithms', 'Design']}
          initialRows={rows}
      />
  );
}