import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { AdminCrudPage } from '../../components/ui/AdminCrudPage.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { adminFetch } from '../../lib/adminApi.ts';
import { mapUser, type ApiUser } from '../../lib/adminMappers.ts';
import type { CrudRecord } from '../../data/adminData.ts';

export function AdminUsersPage() {
    const { showToast } = useToast();
    const [rows, setRows] = useState<CrudRecord[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let alive = true;
        adminFetch<{ users: ApiUser[] }>('/users')
            .then((data) => { if (alive) setRows(data.users.map(mapUser)); })
            .catch((e) => showToast(e instanceof Error ? e.message : 'Failed to load users', 'danger'))
            .finally(() => { if (alive) setLoading(false); });
        return () => { alive = false; };
    }, [showToast]);

    if (loading) {
        return <div className="text-center py-12" style={{ color: 'var(--muted)' }}>Loading users…</div>;
    }

    return (
        <AdminCrudPage
            eyebrow="Identity & RBAC"
            title="Platform"
            accent="Users"
            subtitle="Manage learner, educator, HR recruiter, and administrator accounts and access status."
            itemLabel="User"
            categoryLabel="Role"
            categories={['Learner', 'Educator', 'HR Recruiter', 'Admin']}
            initialRows={rows}
            defaultStatus="Active"
            customAddAction={
                <Link to="/admin/users/new" className="wasl-btn-primary">
                    <Plus className="w-4 h-4" /> New User
                </Link>
            }
        />
    );
}