import { AdminCrudPage } from '../../components/ui/AdminCrudPage.tsx';
import { INITIAL_ADMIN_USERS } from '../../data/adminData.ts';

export function AdminUsersPage() {
  return (
    <AdminCrudPage
      eyebrow="Identity & RBAC"
      title="Platform"
      accent="Users"
      subtitle="Manage learner, educator, HR recruiter, and administrator accounts and access status."
      itemLabel="User"
      categoryLabel="Role"
      categories={['Learner', 'Educator', 'HR Recruiter', 'Admin']}
      initialRows={INITIAL_ADMIN_USERS}
      defaultStatus="Active"
    />
  );
}
