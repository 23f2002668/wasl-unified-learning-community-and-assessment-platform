import { AdminCrudPage } from '../../components/ui/AdminCrudPage.tsx';
import { INITIAL_ADMIN_ASSESSMENTS } from '../../data/adminData.ts';

export function AdminAssessmentsPage() {
  return (
    <AdminCrudPage
      eyebrow="Evaluation Bank"
      title="Assessments"
      accent="& Exams"
      subtitle="Oversee educator-created MCQ quizzes, practical labs, and average pass rates."
      itemLabel="Assessment"
      categoryLabel="Domain"
      categories={['Data', 'Frontend', 'CS Core', 'Backend']}
      initialRows={INITIAL_ADMIN_ASSESSMENTS}
    />
  );
}
