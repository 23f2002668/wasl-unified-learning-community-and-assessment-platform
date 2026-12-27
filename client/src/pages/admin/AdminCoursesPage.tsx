import { useEffect, useState } from 'react';
import { AdminCrudPage } from '../../components/ui/AdminCrudPage.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { adminFetch } from '../../lib/adminApi.ts';
import { mapCourse, type ApiCourse } from '../../lib/adminMappers.ts';
import type { CrudRecord } from '../../data/adminData.ts';

export function AdminCoursesPage() {
  const { showToast } = useToast();
  const [rows, setRows] = useState<CrudRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    adminFetch<{ courses: ApiCourse[] }>('/courses')
        .then((data) => { if (alive) setRows(data.courses.map(mapCourse)); })
        .catch((e) => showToast(e instanceof Error ? e.message : 'Failed to load courses', 'danger'))
        .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [showToast]);

  if (loading) return <div className="text-center py-12" style={{ color: 'var(--muted)' }}>Loading courses…</div>;

  return (
      <AdminCrudPage
          eyebrow="Curriculum Management"
          title="Courses"
          accent="Catalogue"
          subtitle="Manage active courses, instructor assignments, enrollment volume, and draft releases."
          itemLabel="Course"
          categoryLabel="Subject"
          categories={['Frontend', 'Data', 'Backend', 'CS Core', 'Design', 'Career']}
          initialRows={rows}
      />
  );
}