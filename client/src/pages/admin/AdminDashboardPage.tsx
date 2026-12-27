import { useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { Drawer } from '../../components/ui/Drawer.tsx';
import { ConfirmModal } from '../../components/ui/Modal.tsx';
import { FilterTabs, PageHeader, StatCard, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import {
  INITIAL_ADMIN_COURSES,
  INITIAL_ADMIN_JOBS,
  INITIAL_ADMIN_PROJECTS,
  INITIAL_ADMIN_SHORTS,
  INITIAL_ADMIN_USERS,
  type CrudRecord,
} from '../../data/adminData.ts';

type AdminTab = 'users' | 'courses' | 'shorts' | 'projects' | 'jobs';

export function AdminDashboardPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState<AdminTab>('users');
  const [query, setQuery] = useState('');
  const [dataMap, setDataMap] = useState<Record<AdminTab, CrudRecord[]>>({
    users: INITIAL_ADMIN_USERS,
    courses: INITIAL_ADMIN_COURSES,
    shorts: INITIAL_ADMIN_SHORTS,
    projects: INITIAL_ADMIN_PROJECTS,
    jobs: INITIAL_ADMIN_JOBS,
  });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<CrudRecord | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formSub, setFormSub] = useState('');
  const [formCat, setFormCat] = useState('General');
  const [deleteTarget, setDeleteTarget] = useState<CrudRecord | null>(null);

  const rows = dataMap[tab].filter((r) => {
    const q = query.trim().toLowerCase();
    return !q || `${r.title} ${r.subtitle} ${r.category}`.toLowerCase().includes(q);
  });

  const openAdd = () => {
    setEditing(null);
    setFormTitle('');
    setFormSub('');
    setFormCat(tab === 'users' ? 'Learner' : 'Frontend');
    setDrawerOpen(true);
  };

  const openEdit = (row: CrudRecord) => {
    setEditing(row);
    setFormTitle(row.title);
    setFormSub(row.subtitle);
    setFormCat(row.category);
    setDrawerOpen(true);
  };

  const save = () => {
    if (!formTitle.trim()) return;
    setDataMap((prev) => {
      const list = prev[tab];
      if (editing) {
        return {
          ...prev,
          [tab]: list.map((r) => (r.id === editing.id ? { ...r, title: formTitle.trim(), subtitle: formSub.trim(), category: formCat, updated: 'Just now' } : r)),
        };
      }
      return {
        ...prev,
        [tab]: [{ id: `${tab}-${Date.now()}`, title: formTitle.trim(), subtitle: formSub.trim() || 'Added by admin', category: formCat, status: 'Active', metric: 'New', updated: 'Just now' }, ...list],
      };
    });
    setDrawerOpen(false);
    showToast(editing ? 'Record updated.' : 'Record added.', 'success');
  };

  return (
    <div className="space-y-6 animate-rise">
      <PageHeader
        eyebrow="Platform Governance"
        title="Admin"
        accent="Console"
        subtitle="Manage users, learning catalogues, shorts, projects, and partner job listings from one unified console."
        actions={
          <button type="button" onClick={openAdd} className="wasl-btn-primary">
            <Plus className="w-4 h-4" /> Add Record
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <StatCard label="Total Users" value="4,812" delta="+14%" spark={[2800, 3200, 3600, 4100, 4450, 4812]} />
        <StatCard label="Active Courses" value={dataMap.courses.length} delta="+2" spark={[4, 4, 5, 5, 6, 7]} sparkColor="var(--success)" />
        <StatCard label="Published Shorts" value="186" delta="+19" spark={[95, 118, 134, 152, 169, 186]} sparkColor="var(--signal)" />
        <StatCard label="Pending Reports" value="3" deltaTone="danger" sub="moderation" spark={[6, 5, 7, 4, 4, 3]} sparkColor="var(--danger)" />
        <StatCard label="System Health" value="99.9%" deltaTone="success" sub="all healthy" spark={[99.6, 99.7, 99.8, 99.8, 99.9, 99.9]} sparkColor="var(--success)" />
      </div>

      <div className="wasl-card-flat overflow-hidden">
        <div className="p-4 border-b flex flex-col lg:flex-row lg:items-center justify-between gap-3" style={{ borderColor: 'var(--line)' }}>
          <FilterTabs
            active={tab}
            onChange={setTab}
            tabs={[
              { value: 'users', label: 'Users', count: dataMap.users.length },
              { value: 'courses', label: 'Courses', count: dataMap.courses.length },
              { value: 'shorts', label: 'Shorts', count: dataMap.shorts.length },
              { value: 'projects', label: 'Projects', count: dataMap.projects.length },
              { value: 'jobs', label: 'Jobs', count: dataMap.jobs.length },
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
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-[var(--surface-2)]">
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-[13.5px]">{r.title}</div>
                    <div className="text-[12px]" style={{ color: 'var(--muted)' }}>{r.subtitle}</div>
                  </td>
                  <td className="py-3.5 px-4"><StatusBadge tone="brand">{r.category}</StatusBadge></td>
                  <td className="py-3.5 px-4"><StatusBadge tone={r.status === 'Active' || r.status === 'Published' ? 'success' : r.status === 'Pending' ? 'signal' : r.status === 'Suspended' ? 'danger' : 'neutral'}>{r.status}</StatusBadge></td>
                  <td className="py-3.5 px-4 text-[13px] tabular-nums">{r.metric}</td>
                  <td className="py-3.5 px-4 text-[12.5px]" style={{ color: 'var(--muted)' }}>{r.updated}</td>
                  <td className="py-3.5 px-4">
                    <div className="flex justify-end gap-1.5">
                      <button type="button" onClick={() => openEdit(r)} className="grid h-8 w-8 place-items-center rounded-lg border" style={{ borderColor: 'var(--line-strong)', color: 'var(--muted)' }} aria-label="Edit">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button type="button" onClick={() => setDeleteTarget(r)} className="grid h-8 w-8 place-items-center rounded-lg border hover:text-[var(--danger)] hover:border-[var(--danger)]" style={{ borderColor: 'var(--line-strong)', color: 'var(--muted)' }} aria-label="Delete">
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

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? 'Edit Record' : 'Add Record'}
        footer={
          <>
            <button type="button" className="wasl-btn-ghost" onClick={() => setDrawerOpen(false)}>Cancel</button>
            <button type="button" className="wasl-btn-primary" onClick={save}>Save</button>
          </>
        }
      >
        <div className="space-y-4">
          <div><label className="block text-[12px] font-semibold mb-1">Title / Name</label><input value={formTitle} onChange={(e) => setFormTitle(e.target.value)} className="wasl-input" /></div>
          <div><label className="block text-[12px] font-semibold mb-1">Subtitle / Email</label><input value={formSub} onChange={(e) => setFormSub(e.target.value)} className="wasl-input" /></div>
          <div><label className="block text-[12px] font-semibold mb-1">Category / Role</label><input value={formCat} onChange={(e) => setFormCat(e.target.value)} className="wasl-input" /></div>
        </div>
      </Drawer>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            setDataMap((prev) => ({ ...prev, [tab]: prev[tab].filter((x) => x.id !== deleteTarget.id) }));
            showToast(`${deleteTarget.title} deleted.`, 'danger');
          }
        }}
        title="Delete record?"
        message={`Remove “${deleteTarget?.title ?? ''}” from ${tab}?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
