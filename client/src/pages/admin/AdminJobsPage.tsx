import { AdminCrudPage } from '../../components/ui/AdminCrudPage.tsx';
import { INITIAL_ADMIN_JOBS } from '../../data/adminData.ts';

export function AdminJobsPage() {
  return (
    <AdminCrudPage
      eyebrow="Employer Listings"
      title="Partner"
      accent="Jobs"
      subtitle="Verify partner company listings and control visibility on the learner Jobs Board."
      itemLabel="Job"
      categoryLabel="Track"
      categories={['Frontend', 'Full-Stack', 'Data', 'Design', 'Backend']}
      initialRows={INITIAL_ADMIN_JOBS}
    />
  );
}
