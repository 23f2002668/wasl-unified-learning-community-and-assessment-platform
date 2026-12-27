import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Plus, Users } from 'lucide-react';
import { BarChartWeekly, HorizontalBars } from '../../components/ui/Charts.tsx';
import { Drawer } from '../../components/ui/Drawer.tsx';
import { PageHeader, StatCard, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { hrFetch, initialsOf, STAGE_TO_UI, timeAgo, type ApiStage } from '../../lib/hrApi.ts';

interface ApiJob {
  id: number; title: string; department: string; location: string;
  employmentType: string; status: 'OPEN' | 'PAUSED' | 'CLOSED';
  salary: string | null; createdAt: string;
}
interface ApiCandidate {
  id: number; jobId: number; name: string; roleTitle: string;
  stage: ApiStage; matchScore: number; gradient: string;
  createdAt: string;
}

export function HrDashboardPage() {
  const { showToast } = useToast();
  const [jobs, setJobs] = useState<ApiJob[]>([]);
  const [candidates, setCandidates] = useState<ApiCandidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [dept, setDept] = useState('Engineering');
  const [loc, setLoc] = useState('Remote');

  async function load() {
    setLoading(true);
    try {
      const [j, c] = await Promise.all([
        hrFetch<{ jobs: ApiJob[] }>('/hr/jobs'),
        hrFetch<{ candidates: ApiCandidate[] }>('/hr/candidates'),
      ]);
      setJobs(j.jobs);
      setCandidates(c.candidates);
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Failed to load', 'danger');
    } finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);

  const stats = useMemo(() => {
    const openJobs = jobs.filter((j) => j.status === 'OPEN').length;
    const totalApplicants = candidates.length;
    const shortlisted = candidates.filter((c) => ['INTERVIEW', 'OFFER', 'HIRED'].includes(c.stage)).length;
    const interviews = candidates.filter((c) => c.stage === 'INTERVIEW').length;
    const avgMatch = totalApplicants === 0 ? 0
        : Math.round(candidates.reduce((s, c) => s + c.matchScore, 0) / totalApplicants);
    return { openJobs, totalApplicants, shortlisted, interviews, avgMatch };
  }, [jobs, candidates]);

  const funnel = useMemo(() => {
    const stages: ApiStage[] = ['APPLIED', 'SCREENING', 'ASSESSMENT', 'INTERVIEW', 'OFFER', 'HIRED'];
    const total = candidates.length || 1;
    return stages.map((s) => {
      const count = candidates.filter((c) => c.stage === s).length;
      return { label: STAGE_TO_UI[s], value: count, sub: `${Math.round((count / total) * 100)}%` };
    });
  }, [candidates]);

  // Weekly applicants — derived from real candidate.createdAt timestamps
  // over the last 7 calendar days. No fabricated values.
  const weeklyApplicants = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - (6 - i));
      const dayKey = d.toDateString();
      const value = candidates.filter((c) => {
        if (!c.createdAt) return false;
        return new Date(c.createdAt).toDateString() === dayKey;
      }).length;
      return {
        label: d.toLocaleDateString('en-US', { weekday: 'short' }),
        value,
      };
    });
  }, [candidates]);

  async function postJob() {
    if (!title.trim()) { showToast('Enter a role title to publish.', 'danger'); return; }
    try {
      await hrFetch('/hr/jobs', {
        method: 'POST',
        body: JSON.stringify({ title: title.trim(), department: dept, location: loc }),
      });
      setTitle('');
      setDrawerOpen(false);
      showToast('Job posting published!', 'success');
      await load();
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Publish failed', 'danger');
    }
  }

  const topCandidates = useMemo(
      () => [...candidates].sort((a, b) => b.matchScore - a.matchScore).slice(0, 4),
      [candidates]
  );

  if (loading) return <div className="text-center py-12" style={{ color: 'var(--muted)' }}>Loading…</div>;

  return (
      <div className="space-y-6 animate-rise">
        <PageHeader
            eyebrow="TechCorp Talent Suite"
            title="HR"
            accent="Dashboard"
            subtitle="Track open requisitions, pipeline conversion, and top opt-in learners ready to interview."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
          <StatCard label="Open Roles" value={String(stats.openJobs)} sub="active postings" />
          <StatCard label="Applicants" value={String(stats.totalApplicants)} sub="total candidates" />
          <StatCard label="Shortlisted" value={String(stats.shortlisted)} sub="in late stages" />
          <StatCard label="In Interview" value={String(stats.interviews)} sub="active" />
          <StatCard label="Avg Match" value={`${stats.avgMatch}%`} sub="across candidates" />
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
                {jobs.slice(0, 5).map((j) => {
                  const applicants = candidates.filter((c) => c.jobId === j.id).length;
                  return (
                      <tr key={j.id} className="hover:bg-[var(--surface-2)]">
                        <td className="py-3 pr-4">
                          <div className="font-semibold text-[13.5px]">{j.title}</div>
                          <div className="text-[12px]" style={{ color: 'var(--muted)' }}>{j.location}{j.salary ? ` · ${j.salary}` : ''}</div>
                        </td>
                        <td className="py-3 px-3 text-[13px]" style={{ color: 'var(--ink-2)' }}>{j.department}</td>
                        <td className="py-3 px-3 text-[13px] font-semibold tabular-nums">{applicants}</td>
                        <td className="py-3 px-3">
                          <StatusBadge tone={j.status === 'OPEN' ? 'success' : j.status === 'PAUSED' ? 'signal' : 'neutral'}>{j.status}</StatusBadge>
                        </td>
                      </tr>
                  );
                })}
                </tbody>
              </table>
            </div>
          </section>

          <section className="wasl-card-flat p-5">
            <h2 className="font-display text-[26px] leading-tight mb-4">Pipeline Funnel</h2>
            <HorizontalBars maxValue={Math.max(1, ...funnel.map((f) => f.value))} suffix="" items={funnel} />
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
              {topCandidates.map((c) => (
                  <div key={c.id} className="rounded-xl border p-4 flex items-center justify-between gap-3" style={{ background: 'var(--surface-2)', borderColor: 'var(--line)' }}>
                    <div className="flex items-center gap-3 min-w-0">
                  <span className="w-10 h-10 rounded-full grid place-items-center text-white text-[12.5px] font-bold shrink-0" style={{ background: c.gradient }}>
                    {initialsOf(c.name)}
                  </span>
                      <div className="min-w-0">
                        <div className="font-semibold text-[14px] truncate">{c.name}</div>
                        <div className="text-[12px] truncate" style={{ color: 'var(--muted)' }}>{c.roleTitle} · {STAGE_TO_UI[c.stage]}</div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-[13px] font-bold" style={{ color: 'var(--success)' }}>{c.matchScore}%</div>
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
            <BarChartWeekly unit="" items={weeklyApplicants} />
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
                <button type="button" className="wasl-btn-primary" onClick={() => void postJob()}>Publish Role</button>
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
          </div>
        </Drawer>
      </div>
  );
}