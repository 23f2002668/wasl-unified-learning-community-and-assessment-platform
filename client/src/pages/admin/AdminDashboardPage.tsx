import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Trash2 } from 'lucide-react';
import { ConfirmModal } from '../../components/ui/Modal.tsx';
import { Drawer } from '../../components/ui/Drawer.tsx';
import { FilterTabs, PageHeader, StatCard, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { adminFetch, AdminApiError } from '../../lib/adminApi.ts';
import {
    mapAssessment, mapCourse, mapJob, mapProject, mapUser,
    type ApiAssessment, type ApiCourse, type ApiJob, type ApiProject, type ApiUser,
} from '../../lib/adminMappers.ts';
import type { CrudRecord } from '../../data/adminData.ts';

type Tab = 'users' | 'courses' | 'projects' | 'jobs' | 'assessments';

interface ForceConflict {
    userId: string;
    userName: string;
    deps: { attempts: number; assessments: number; jobs: number };
}

export function AdminDashboardPage() {
    const { showToast } = useToast();
    const [tab, setTab] = useState<Tab>('users');
    const [query, setQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [rowsByTab, setRowsByTab] = useState<Record<Tab, CrudRecord[]>>({
        users: [], courses: [], projects: [], jobs: [], assessments: [],
    });
    const [deleteTarget, setDeleteTarget] = useState<CrudRecord | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [forceConflict, setForceConflict] = useState<ForceConflict | null>(null);
    const [working, setWorking] = useState(false);

    const loadAll = useCallback(async () => {
        const [u, c, p, j, a] = await Promise.all([
            adminFetch<{ users: ApiUser[] }>('/users'),
            adminFetch<{ courses: ApiCourse[] }>('/courses'),
            adminFetch<{ projects: ApiProject[] }>('/projects'),
            adminFetch<{ jobs: ApiJob[] }>('/jobs'),
            adminFetch<{ assessments: ApiAssessment[] }>('/assessments'),
        ]);
        setRowsByTab({
            users: u.users.map(mapUser),
            courses: c.courses.map(mapCourse),
            projects: p.projects.map(mapProject),
            jobs: j.jobs.map(mapJob),
            assessments: a.assessments.map(mapAssessment),
        });
    }, []);

    useEffect(() => {
        let alive = true;
        loadAll()
            .catch((e) => {
                if (alive) showToast(e instanceof Error ? e.message : 'Failed to load', 'danger');
            })
            .finally(() => { if (alive) setLoading(false); });
        return () => { alive = false; };
    }, [loadAll, showToast]);

    const rows = useMemo(() => {
        const q = query.trim().toLowerCase();
        return rowsByTab[tab].filter(
            (r) => !q || `${r.title} ${r.subtitle} ${r.category}`.toLowerCase().includes(q)
        );
    }, [rowsByTab, tab, query]);

    const totalCourses = rowsByTab.courses.length;
    const publishedCourses = rowsByTab.courses.filter((c) => c.status === 'Published').length;

    async function performDelete() {
        if (!deleteTarget) return;
        setDeleting(true);
        try {
            const res = await adminFetch<{ ok: boolean; removedCandidates?: number }>(
                `/${tab}/${deleteTarget.id}`,
                { method: 'DELETE' }
            );
            const extra =
                res.removedCandidates && res.removedCandidates > 0
                    ? ` Removed ${res.removedCandidates} linked candidate(s).`
                    : '';
            showToast(`${deleteTarget.title} deleted.${extra}`, 'success');
            setDeleteTarget(null);
            await loadAll();
        } catch (e) {
            if (
                tab === 'users' &&
                e instanceof AdminApiError &&
                e.status === 409 &&
                e.code === 'FK' &&
                e.dependencies
            ) {
                setForceConflict({
                    userId: deleteTarget.id,
                    userName: deleteTarget.title,
                    deps: e.dependencies,
                });
                setDeleteTarget(null);
            } else {
                showToast(e instanceof Error ? e.message : 'Delete failed', 'danger');
            }
        } finally {
            setDeleting(false);
        }
    }

    async function forceDeleteUser() {
        if (!forceConflict) return;
        setWorking(true);
        try {
            const res = await adminFetch<{
                ok: boolean;
                removedAttempts: number;
                reassignedAssessments: number;
                reassignedJobs: number;
            }>(`/users/${forceConflict.userId}?force=true`, { method: 'DELETE' });

            const parts: string[] = [];
            if (res.removedAttempts > 0) parts.push(`${res.removedAttempts} attempt(s) removed`);
            if (res.reassignedAssessments > 0) parts.push(`${res.reassignedAssessments} assessment(s) reassigned to you`);
            if (res.reassignedJobs > 0) parts.push(`${res.reassignedJobs} job(s) reassigned to you`);

            showToast(
                `${forceConflict.userName} deleted.${parts.length ? ' ' + parts.join(', ') : ''}`,
                'success'
            );
            setForceConflict(null);
            await loadAll();
        } catch (e) {
            showToast(e instanceof Error ? e.message : 'Force delete failed', 'danger');
        } finally {
            setWorking(false);
        }
    }

    async function suspendInstead() {
        if (!forceConflict) return;
        setWorking(true);
        try {
            await adminFetch(`/users/${forceConflict.userId}/status`, {
                method: 'PATCH',
                body: JSON.stringify({ status: 'SUSPENDED' }),
            });
            showToast(`${forceConflict.userName} suspended instead.`, 'success');
            setForceConflict(null);
            await loadAll();
        } catch (e) {
            showToast(e instanceof Error ? e.message : 'Suspend failed', 'danger');
        } finally {
            setWorking(false);
        }
    }

    if (loading) return <div className="text-center py-12" style={{ color: 'var(--muted)' }}>Loading dashboard…</div>;

    return (
        <div className="space-y-6 animate-rise">
            <PageHeader
                eyebrow="Platform Governance"
                title="Admin"
                accent="Console"
                subtitle="Manage users, learning catalogues, projects, and partner job listings from one unified console."
                actions={
                    <Link to="/admin/users/new" className="wasl-btn-primary">
                        <Plus className="w-4 h-4" /> New User
                    </Link>
                }
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
                <StatCard label="Total Users" value={String(rowsByTab.users.length)} sub="registered" />
                <StatCard label="Active Courses" value={String(publishedCourses)} sub={`${totalCourses} total`} />
                <StatCard label="Projects" value={String(rowsByTab.projects.length)} sub="portfolio tracks" />
                <StatCard label="Jobs" value={String(rowsByTab.jobs.length)} sub="partner listings" />
                <StatCard label="Assessments" value={String(rowsByTab.assessments.length)} sub="in bank" />
            </div>

            <div className="wasl-card-flat overflow-hidden">
                <div className="p-4 border-b flex flex-col lg:flex-row lg:items-center justify-between gap-3" style={{ borderColor: 'var(--line)' }}>
                    <FilterTabs
                        active={tab}
                        onChange={setTab}
                        tabs={[
                            { value: 'users', label: 'Users', count: rowsByTab.users.length },
                            { value: 'courses', label: 'Courses', count: rowsByTab.courses.length },
                            { value: 'projects', label: 'Projects', count: rowsByTab.projects.length },
                            { value: 'jobs', label: 'Jobs', count: rowsByTab.jobs.length },
                            { value: 'assessments', label: 'Assessments', count: rowsByTab.assessments.length },
                        ]}
                    />
                    <div className="relative">
                        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--faint)' }} />
                        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search ${tab}…`} className="wasl-input pl-9 w-64" />
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                        <tr className="border-b text-[11px] font-bold uppercase tracking-wider" style={{ borderColor: 'var(--line)', color: 'var(--faint)', background: 'var(--surface-2)' }}>
                            <th className="py-3 px-4">Item</th>
                            <th className="py-3 px-4">Category</th>
                            <th className="py-3 px-4">Status</th>
                            <th className="py-3 px-4">Metric</th>
                            <th className="py-3 px-4">Updated</th>
                            <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y" style={{ borderColor: 'var(--line)' }}>
                        {rows.length === 0 && (
                            <tr>
                                <td colSpan={6} className="py-8 text-center text-[13px]" style={{ color: 'var(--muted)' }}>
                                    No {tab} yet.
                                </td>
                            </tr>
                        )}
                        {rows.map((r) => (
                            <tr key={r.id} className="hover:bg-[var(--surface-2)]">
                                <td className="py-3.5 px-4">
                                    <div className="font-semibold text-[13.5px]">{r.title}</div>
                                    <div className="text-[12px]" style={{ color: 'var(--muted)' }}>{r.subtitle}</div>
                                </td>
                                <td className="py-3.5 px-4"><StatusBadge tone="brand">{r.category}</StatusBadge></td>
                                <td className="py-3.5 px-4">
                                    <StatusBadge tone={
                                                     r.status === 'Active' || r.status === 'Published' ? 'success'
                                                         : r.status === 'Pending' ? 'signal'
                                                             : r.status === 'Suspended' ? 'danger'
                                                                 : 'neutral'
                                                 }>{r.status}</StatusBadge>
                                </td>
                                <td className="py-3.5 px-4 text-[13px] tabular-nums">{r.metric}</td>
                                <td className="py-3.5 px-4 text-[12.5px]" style={{ color: 'var(--muted)' }}>{r.updated}</td>
                                <td className="py-3.5 px-4">
                                    <div className="flex justify-end gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() => setDeleteTarget(r)}
                                            className="grid h-8 w-8 place-items-center rounded-lg border hover:text-[var(--danger)] hover:border-[var(--danger)]"
                                            style={{ borderColor: 'var(--line-strong)', color: 'var(--muted)' }}
                                            aria-label="Delete"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <ConfirmModal
                open={Boolean(deleteTarget)}
                onClose={() => { if (!deleting) setDeleteTarget(null); }}
                onConfirm={() => void performDelete()}
                title="Delete record?"
                message={`Remove “${deleteTarget?.title ?? ''}” from ${tab}? This action cannot be undone.`}
                confirmLabel={deleting ? 'Deleting…' : 'Delete'}
            />

            <Drawer
                open={Boolean(forceConflict)}
                onClose={() => { if (!working) setForceConflict(null); }}
                title="User has dependencies"
                subtitle="Choose how to handle the dependent records before the account is removed."
                footer={
                    <>
                        <button
                            type="button"
                            className="wasl-btn-ghost"
                            disabled={working}
                            onClick={() => setForceConflict(null)}
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            className="wasl-btn-ghost"
                            disabled={working}
                            onClick={() => void suspendInstead()}
                        >
                            Suspend Instead
                        </button>
                        <button
                            type="button"
                            className="wasl-btn-primary"
                            disabled={working}
                            style={{ background: 'var(--danger, #dc2626)', borderColor: 'var(--danger, #dc2626)' }}
                            onClick={() => void forceDeleteUser()}
                        >
                            {working ? 'Working…' : 'Force Delete'}
                        </button>
                    </>
                }
            >
                {forceConflict && (
                    <div className="space-y-3 text-[13.5px]">
                        <p>
                            <strong>{forceConflict.userName}</strong> cannot be deleted because it has
                            dependent records:
                        </p>
                        <ul className="list-disc list-inside space-y-1" style={{ color: 'var(--ink-2)' }}>
                            {forceConflict.deps.attempts > 0 && (
                                <li>
                                    <strong>{forceConflict.deps.attempts}</strong> assessment attempt(s) — will be deleted
                                </li>
                            )}
                            {forceConflict.deps.assessments > 0 && (
                                <li>
                                    <strong>{forceConflict.deps.assessments}</strong> assessment(s) — will be reassigned to you
                                </li>
                            )}
                            {forceConflict.deps.jobs > 0 && (
                                <li>
                                    <strong>{forceConflict.deps.jobs}</strong> job posting(s) — will be reassigned to you
                                </li>
                            )}
                        </ul>
                        <div
                            className="rounded-lg p-3 text-[13px]"
                            style={{
                                background: 'var(--surface-2)',
                                border: '1px solid var(--line)',
                                color: 'var(--ink-2)',
                            }}
                        >
                            <strong>Force Delete</strong> removes the user's assessment attempts (deleting
                            the user's attempt history) and reassigns their assessments and jobs to you,
                            then deletes the account.
                            <br />
                            <br />
                            <strong>Suspend Instead</strong> keeps everything intact but prevents the user
                            from logging in — the recommended choice if you want to preserve attempt history.
                        </div>
                    </div>
                )}
            </Drawer>
        </div>
    );
}