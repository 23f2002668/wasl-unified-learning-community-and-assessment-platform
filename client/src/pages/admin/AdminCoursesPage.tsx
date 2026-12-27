import { AdminCrudPage } from '../../components/ui/AdminCrudPage.tsx';
import { INITIAL_ADMIN_COURSES } from '../../data/adminData.ts';

export function AdminCoursesPage() {
  return (
    <AdminCrudPage
      eyebrow="Curriculum Management"
      title="Courses"
      accent="Catalogue"
      subtitle="Manage active courses, instructor assignments, enrollment volume, and draft releases."
      itemLabel="Course"
      categoryLabel="Subject"
      categories={['Frontend', 'Data', 'Backend', 'CS Core', 'Design', 'Career']}
      initialRows={INITIAL_ADMIN_COURSES}
    />
  );
}
