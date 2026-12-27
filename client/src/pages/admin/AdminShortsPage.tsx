import { AdminCrudPage } from '../../components/ui/AdminCrudPage.tsx';
import { INITIAL_ADMIN_SHORTS } from '../../data/adminData.ts';

export function AdminShortsPage() {
  return (
    <AdminCrudPage
      eyebrow="Video Moderation"
      title="Shorts &"
      accent="Videos"
      subtitle="Approve community micro-lessons, track views, and manage published shorts."
      itemLabel="Short"
      categoryLabel="Topic"
      categories={['Frontend', 'SQL', 'Career', 'Algorithms', 'Design']}
      initialRows={INITIAL_ADMIN_SHORTS}
    />
  );
}
