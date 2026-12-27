import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Plus, Users } from 'lucide-react';
import { BarChartWeekly, HorizontalBars } from '../../components/ui/Charts.tsx';
import { Drawer } from '../../components/ui/Drawer.tsx';
import { PageHeader, StatCard, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { INITIAL_CANDIDATES, INITIAL_HR_JOBS, type HrJob } from '../../data/hrData.ts';

export function HrDashboardPage() {
  const { showToast } = useToast();
  const [jobs, setJobs] = useState<HrJob[]>(INITIAL_HR_JOBS);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [dept, setDept] = useState('Engineering');
  const [loc, setLoc] = useState('Remote');
  const [salary, setSalary] = useState('$3,000 – $4,200');

  const postJob = () => {
    if (!title.trim()) {
      showToast('Enter a role title to publish.', 'danger');
      return;
    }
    const created: HrJob = {
      id: `hj-${Date.now()}`,
      title: title.trim(),
      department: dept,
      location: loc,
      type: 'Full-time',
      status: 'Open',
      applicants: 0,
      shortlisted: 0,
      stage: 'New',
      posted: 'Just now',
      salary,
    };
    setJobs([created, ...jobs]);
    setTitle('');
    setDrawerOpen(false);
    showToast('Job posting published!', 'success');
  };

  return (
    <div className="space-y-6 animate-rise">
      <PageHeader
        eyebrow="TechCorp Talent Suite"
        title="HR"
        accent="Dashboard"
        subtitle="Track open requisitions, pipeline conversion, and top opt-in learners ready to interview."
        actions={
          <button type="button" onClick={() => setDrawerOpen(true)} className="wasl-btn-primary">
            <Plus className="w-4 h-4" /> Post a Job
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <StatCard label="Open Roles" value={jobs.filter((j) => j.status === 'Open').length} delta="+2" sub="this month" spark={[3, 3, 4, 4, 5, 4]} />
        <StatCard label="Applicants" value="231" delta="+18%" sub="last 30d" spark={[110, 134, 152, 180, 205, 231]} sparkColor="var(--success)" />
        <StatCard label="Shortlisted" value="45" delta="+9" sub="active" spark={[22, 26, 30, 34, 40, 45]} sparkColor="var(--signal)" />
        <StatCard label="Interviews" value="14" sub="this week" spark={[6, 8, 9, 11, 12, 14]} />
        <StatCard label="Avg Time-to-Hire" value="19d" delta="-3d" sub="faster" spark={[28, 26, 24, 22, 21, 19]} sparkColor="var(--success)" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <section className="wasl-card-flat p-5 lg:col-span-2 overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-[26px] leading-tight">Active Job Postings</h2>
            <Link to="/hr/jobs" className="text-[13px] font-semibold inline-flex items-center gap-1" style={{ color: 'var(--brand)' }}>
              All jobs <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b text-[11px] font-bold uppercase tracking-wider" style={{ borderColor: 'var(--line)', color: 'var(--faint)' }}>
                  <th className="py-2.5 pr-4">Role</th>
                  <th className="py-2.5 px-3">Department</th>
                  <th className="py-2.5 px-3">Applicants</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--line)' }}>
                {jobs.slice(0, 5).map((j) => (
                  <tr key={j.id} className="hover:bg-[var(--surface-2)]">
                    <td className="py-3 pr-4">
                      <div className="font-semibold text-[13.5px]">{j.title}</div>
                      <div className="text-[12px]" style={{ color: 'var(--muted)' }}>{j.location} · {j.salary}</div>
                    </td>
                    <td className="py-3 px-3 text-[13px]" style={{ color: 'var(--ink-2)' }}>{j.department}</td>
                    <td className="py-3 px-3 text-[13px] font-semibold tabular-nums">{j.applicants}</td>
                    <td className="py-3 px-3">
                      <StatusBadge tone={j.status === 'Open' ? 'success' : j.status === 'Paused' ? 'signal' : 'neutral'}>{j.status}</StatusBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="wasl-card-flat p-5">
          <h2 className="font-display text-[26px] leading-tight mb-4">Pipeline Funnel</h2>
          <HorizontalBars
            maxValue={231}
            suffix=""
            items={[
              { label: 'New Applications', value: 231, sub: '100%' },
              { label: 'Screening', value: 112, sub: '48%' },
              { label: 'Interview', value: 45, sub: '19%' },
              { label: 'Offer Sent', value: 9, sub: '4%' },
              { label: 'Hired', value: 4, sub: '2%' },
            ]}
          />
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <section className="wasl-card-flat p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-[26px] leading-tight">Top Matched Candidates</h2>
            <Link to="/hr/candidates" className="text-[13px] font-semibold inline-flex items-center gap-1" style={{ color: 'var(--brand)' }}>
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {INITIAL_CANDIDATES.slice(0, 4).map((c) => (
              <div key={c.id} className="rounded-xl border p-4 flex items-center justify-between gap-3" style={{ background: 'var(--surface-2)', borderColor: 'var(--line)' }}>
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-10 h-10 rounded-full grid place-items-center text-white text-[12.5px] font-bold shrink-0" style={{ background: c.gradient }}>{c.initials}</span>
                  <div className="min-w-0">
                    <div className="font-semibold text-[14px] truncate">{c.name}</div>
                    <div className="text-[12px] truncate" style={{ color: 'var(--muted)' }}>{c.role} · {c.stage}</div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[13px] font-bold" style={{ color: 'var(--success)' }}>{c.match}%</div>
                  <Link to={`/hr/candidate-profile?id=${c.id}`} className="text-[11.5px] font-semibold" style={{ color: 'var(--brand)' }}>Contact</Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="wasl-card-flat p-5">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-display text-[25px] leading-tight">Weekly Applicants</h2>
            <Users className="w-4 h-4" style={{ color: 'var(--muted)' }} />
          </div>
          <BarChartWeekly
            unit=""
            items={[
              { label: 'Mon', value: 18 },
              { label: 'Tue', value: 27 },
              { label: 'Wed', value: 22 },
              { label: 'Thu', value: 39 },
              { label: 'Fri', value: 31 },
              { label: 'Sat', value: 12 },
              { label: 'Sun', value: 9 },
            ]}
          />
        </section>
      </div>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Post a New Job"
        subtitle="Publish directly to matched WASL learners."
        footer={
          <>
            <button type="button" className="wasl-btn-ghost" onClick={() => setDrawerOpen(false)}>Cancel</button>
            <button type="button" className="wasl-btn-primary" onClick={postJob}>Publish Role</button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-[12px] font-semibold mb-1">Role Title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} className="wasl-input" placeholder="e.g. Frontend Systems Engineer" />
          </div>
          <div>
            <label className="block text-[12px] font-semibold mb-1">Department</label>
            <select value={dept} onChange={(e) => setDept(e.target.value)} className="wasl-input">
              <option>Engineering</option><option>Design & UI</option><option>Analytics</option><option>Quality</option>
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-semibold mb-1">Location</label>
            <input value={loc} onChange={(e) => setLoc(e.target.value)} className="wasl-input" />
          </div>
          <div>
            <label className="block text-[12px] font-semibold mb-1">Compensation Range</label>
            <input value={salary} onChange={(e) => setSalary(e.target.value)} className="wasl-input" />
          </div>
        </div>
      </Drawer>
    </div>
  );
}
