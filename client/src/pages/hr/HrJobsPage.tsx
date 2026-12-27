import { useState } from 'react';
import { MapPin, Plus, Users } from 'lucide-react';
import { Drawer } from '../../components/ui/Drawer.tsx';
import { FilterTabs, PageHeader, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { INITIAL_HR_JOBS, type HrJob } from '../../data/hrData.ts';

export function HrJobsPage() {
  const { showToast } = useToast();
  const [jobs, setJobs] = useState<HrJob[]>(INITIAL_HR_JOBS);
  const [tab, setTab] = useState<'All' | HrJob['status']>('All');
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [dept, setDept] = useState('Engineering');

  const visible = tab === 'All' ? jobs : jobs.filter((j) => j.status === tab);

  const createJob = () => {
    if (!title.trim()) return;
    setJobs([
      { id: `hj-${Date.now()}`, title: title.trim(), department: dept, location: 'Remote', type: 'Full-time', status: 'Open', applicants: 0, shortlisted: 0, stage: 'New', posted: 'Just now', salary: '$3,200 – $4,400' },
      ...jobs,
    ]);
    setTitle('');
    setOpen(false);
    showToast('Job posting published!', 'success');
  };

  return (
    <div className="space-y-6 animate-rise">
      <PageHeader
        eyebrow="Requisitions"
        title="Job"
        accent="Postings"
        subtitle="Manage open, paused, and closed roles across all hiring departments."
        actions={
          <button type="button" onClick={() => setOpen(true)} className="wasl-btn-primary">
            <Plus className="w-4 h-4" /> Post a Job
          </button>
        }
      />

      <FilterTabs
        active={tab}
        onChange={setTab}
        tabs={[
          { value: 'All', label: 'All', count: jobs.length },
          { value: 'Open', label: 'Open' },
          { value: 'Paused', label: 'Paused' },
          { value: 'Closed', label: 'Closed' },
        ]}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {visible.map((j) => (
          <article key={j.id} className="wasl-card-flat p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <StatusBadge tone={j.status === 'Open' ? 'success' : j.status === 'Paused' ? 'signal' : 'neutral'}>{j.status}</StatusBadge>
              <span className="text-[12px]" style={{ color: 'var(--faint)' }}>{j.posted}</span>
            </div>
            <div>
              <h3 className="font-semibold text-[16px]">{j.title}</h3>
              <p className="text-[12.8px]" style={{ color: 'var(--muted)' }}>{j.department} · {j.type}</p>
            </div>
            <div className="flex flex-wrap gap-3 text-[12.5px]" style={{ color: 'var(--muted)' }}>
              <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {j.location}</span>
              <span className="inline-flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {j.applicants} applicants</span>
            </div>
            <div className="text-[13.5px] font-semibold">{j.salary}</div>
            <div className="mt-auto pt-3 border-t flex items-center justify-between" style={{ borderColor: 'var(--line)' }}>
              <span className="text-[12px]" style={{ color: 'var(--muted)' }}>Stage: <strong>{j.stage}</strong></span>
              <button
                type="button"
                onClick={() => {
                  setJobs((prev) =>
                    prev.map((x) =>
                      x.id === j.id ? { ...x, status: x.status === 'Open' ? 'Paused' : 'Open' } : x
                    )
                  );
                  showToast('Job status updated.');
                }}
                className="wasl-btn-ghost py-1 px-3 text-[12.5px]"
              >
                {j.status === 'Open' ? 'Pause' : 'Reopen'}
              </button>
            </div>
          </article>
        ))}
      </div>

      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        title="Post a Job"
        footer={
          <>
            <button type="button" className="wasl-btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
            <button type="button" className="wasl-btn-primary" onClick={createJob}>Publish</button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-[12px] font-semibold mb-1">Role Title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} className="wasl-input" placeholder="Product Designer" />
          </div>
          <div>
            <label className="block text-[12px] font-semibold mb-1">Department</label>
            <select value={dept} onChange={(e) => setDept(e.target.value)} className="wasl-input">
              <option>Engineering</option><option>Design & UI</option><option>Analytics</option><option>Quality</option>
            </select>
          </div>
        </div>
      </Drawer>
    </div>
  );
}
