import { useEffect, useState } from 'react';
import { AdminCrudPage } from '../../components/ui/AdminCrudPage.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { adminFetch } from '../../lib/adminApi.ts';
import { mapAssessment, type ApiAssessment } from '../../lib/adminMappers.ts';
import type { CrudRecord } from '../../data/adminData.ts';

export function AdminAssessmentsPage() {
  const { showToast } = useToast();
  const [rows, setRows] = useState<CrudRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    adminFetch<{ assessments: ApiAssessment[] }>('/assessments')
        .then((data) => { if (alive) setRows(data.assessments.map(mapAssessment)); })
        .catch((e) => showToast(e instanceof Error ? e.message : 'Failed to load assessments', 'danger'))
        .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [showToast]);

  if (loading) return <div className="text-center py-12" style={{ color: 'var(--muted)' }}>Loading assessments…</div>;

  return (
      <AdminCrudPage
          eyebrow="Evaluation Bank"
          title="Assessments"
          accent="& Exams"
          subtitle="Oversee educator-created MCQ quizzes, practical labs, and average pass rates."
          itemLabel="Assessment"
          categoryLabel="Domain"
          categories={['Data', 'Frontend', 'CS Core', 'Backend']}
          initialRows={rows}
      />
  );
}