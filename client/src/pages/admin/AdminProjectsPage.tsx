import { AdminCrudPage } from '../../components/ui/AdminCrudPage.tsx';
import { INITIAL_ADMIN_PROJECTS } from '../../data/adminData.ts';

export function AdminProjectsPage() {
  return (
    <AdminCrudPage
      eyebrow="Hands-On Tracks"
      title="Projects"
      accent="Catalogue"
      subtitle="Publish portfolio project briefs, review submission counts, and archive outdated cohorts."
      itemLabel="Project"
      categoryLabel="Track"
      categories={['Frontend', 'Data', 'Backend', 'Design']}
      initialRows={INITIAL_ADMIN_PROJECTS}
    />
  );
}
