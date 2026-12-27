import { useEffect, useMemo, useState } from 'react';
import { MapPin, Plus, Users, Pause, Play, XCircle, Trash2 } from 'lucide-react';
import { Drawer } from '../../components/ui/Drawer.tsx';
import { FilterTabs, PageHeader, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { hrFetch, timeAgo } from '../../lib/hrApi.ts';

interface ApiJob {
    id: number; title: string; department: string; location: string;
    employmentType: string; status: 'OPEN' | 'PAUSED' | 'CLOSED';
    description: string; salary: string | null; createdAt: string;
}
interface ApiCandidate { id: number; jobId: number; stage: string; }

type JobStatus = ApiJob['status'];

interface NewJobForm {
    title: string;
    department: string;
    location: string;
    employmentType: string;
    status: JobStatus;
    salary: string;
    description: string;
}

const EMPTY_FORM: NewJobForm = {
    title: '',
    department: 'Engineering',
    location: 'Remote',
    employmentType: 'Full-time',
    status: 'OPEN',
    salary: '',
    description: '',
};

export function HrJobsPage() {
    const { showToast } = useToast();
    const [jobs, setJobs] = useState<ApiJob[]>([]);
    const [candidates, setCandidates] = useState<ApiCandidate[]>([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState<'All' | JobStatus>('All');
    const [open, setOpen] = useState(false);
    const [form, setForm] = useState<NewJobForm>(EMPTY_FORM);
    const [submitting, setSubmitting] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState<(ApiJob & { applicants: number }) | null>(null);
    const [deleting, setDeleting] = useState(false);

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
            showToast(e instanceof Error ? e.message : 'Failed to load jobs', 'danger');
        } finally { setLoading(false); }
    }
    useEffect(() => { void load(); }, []);

    const withCounts = useMemo(() => jobs.map((j) => ({
        ...j,
        applicants: candidates.filter((c) => c.jobId === j.id).length,
        shortlisted: candidates.filter((c) => c.jobId === j.id && ['INTERVIEW', 'OFFER', 'HIRED'].includes(c.stage)).length,
    })), [jobs, candidates]);

    const visible = tab === 'All' ? withCounts : withCounts.filter((j) => j.status === tab);

    function openDrawer() {
        setForm(EMPTY_FORM);
        setOpen(true);
    }

    function setField<K extends keyof NewJobForm>(key: K, value: NewJobForm[K]) {
        setForm((f) => ({ ...f, [key]: value }));
    }

    async function createJob() {
        if (form.title.trim().length < 3) {
            showToast('Role title must be at least 3 characters.', 'danger');
            return;
        }
        if (form.department.trim().length < 2) {
            showToast('Department is required.', 'danger');
            return;
        }
        if (form.location.trim().length < 2) {
            showToast('Location is required.', 'danger');
            return;
        }

        setSubmitting(true);
        try {
            await hrFetch('/hr/jobs', {
                method: 'POST',
                body: JSON.stringify({
                    title: form.title.trim(),
                    department: form.department.trim(),
                    location: form.location.trim(),
                    employmentType: form.employmentType.trim(),
                    status: form.status,
                    description: form.description.trim(),
                    salary: form.salary.trim() ? form.salary.trim() : null,
                }),
            });
            setOpen(false);
            setForm(EMPTY_FORM);
            showToast('Job posting published!', 'success');
            await load();
        } catch (e) {
            showToast(e instanceof Error ? e.message : 'Create failed', 'danger');
        } finally { setSubmitting(false); }
    }

    async function updateStatus(j: ApiJob, next: JobStatus) {
        try {
            await hrFetch(`/hr/jobs/${j.id}`, {
                method: 'PATCH',
                body: JSON.stringify({ status: next }),
            });
            const label = next === 'OPEN' ? 'opened' : next === 'PAUSED' ? 'paused' : 'closed';
            showToast(`Job ${label}.`, 'success');
            await load();
        } catch (e) {
            showToast(e instanceof Error ? e.message : 'Update failed', 'danger');
        }
    }

    function promptDelete(j: ApiJob & { applicants: number }) {
        setConfirmDelete(j);
    }

    async function performDelete() {
        if (!confirmDelete) return;
        setDeleting(true);
        try {
            const res = await hrFetch<{ ok: boolean; deletedCandidates: number }>(
                `/hr/jobs/${confirmDelete.id}`,
                { method: 'DELETE' }
            );
            const extra = res.deletedCandidates > 0
                ? ` Removed ${res.deletedCandidates} candidate(s).`
                : '';
            showToast(`Job deleted.${extra}`, 'success');
            setConfirmDelete(null);
            await load();
        } catch (e) {
            showToast(e instanceof Error ? e.message : 'Delete failed', 'danger');
        } finally {
            setDeleting(false);
        }
    }

    const badgeTone = (s: JobStatus) => s === 'OPEN' ? 'success' : s === 'PAUSED' ? 'signal' : 'neutral';

    return (
        <div className="space-y-6 animate-rise">
            <PageHeader
                eyebrow="Requisitions"
                title="Job"
                accent="Postings"
                subtitle="Manage open, paused, and closed roles across all hiring departments."
                actions={
                    <button type="button" onClick={openDrawer} className="wasl-btn-primary">
                        <Plus className="w-4 h-4" /> Post a Job
                    </button>
                }
            />

            <FilterTabs
                active={tab}
                onChange={setTab}
                tabs={[
                    { value: 'All', label: 'All', count: jobs.length },
                    { value: 'OPEN', label: 'Open', count: jobs.filter((j) => j.status === 'OPEN').length },
                    { value: 'PAUSED', label: 'Paused', count: jobs.filter((j) => j.status === 'PAUSED').length },
                    { value: 'CLOSED', label: 'Closed', count: jobs.filter((j) => j.status === 'CLOSED').length },
                ]}
            />

            {loading ? (
                <div className="text-center py-12" style={{ color: 'var(--muted)' }}>Loading…</div>
            ) : visible.length === 0 ? (
                <div className="text-center py-12" style={{ color: 'var(--muted)' }}>
                    No jobs in this view yet.
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {visible.map((j) => (
                        <article key={j.id} className="wasl-card-flat p-5 flex flex-col gap-3">
                            <div className="flex items-center justify-between">
                                <StatusBadge tone={badgeTone(j.status)}>{j.status}</StatusBadge>
                                <span className="text-[12px]" style={{ color: 'var(--faint)' }}>{timeAgo(j.createdAt)}</span>
                            </div>
                            <div>
                                <h3 className="font-semibold text-[16px]">{j.title}</h3>
                                <p className="text-[12.8px]" style={{ color: 'var(--muted)' }}>{j.department} · {j.employmentType}</p>
                            </div>
                            <div className="flex flex-wrap gap-3 text-[12.5px]" style={{ color: 'var(--muted)' }}>
                                <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {j.location}</span>
                                <span className="inline-flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {j.applicants} applicants</span>
                            </div>
                            <div className="text-[13.5px] font-semibold">{j.salary ?? '—'}</div>

                            <div className="mt-auto pt-3 border-t space-y-2" style={{ borderColor: 'var(--line)' }}>
                                <div className="text-[12px]" style={{ color: 'var(--muted)' }}>
                                    Shortlisted: <strong>{j.shortlisted}</strong>
                                </div>
                                <div className="flex flex-wrap items-center gap-1.5">
                                    {j.status === 'OPEN' && (
                                        <button
                                            type="button"
                                            title="Pause this job (temporarily hide from listings)"
                                            onClick={() => void updateStatus(j, 'PAUSED')}
                                            className="wasl-btn-ghost py-1 px-2.5 text-[12px] inline-flex items-center gap-1"
                                        >
                                            <Pause className="w-3 h-3" /> Pause
                                        </button>
                                    )}
                                    {(j.status === 'PAUSED' || j.status === 'CLOSED') && (
                                        <button
                                            type="button"
                                            title="Open this job (visible to learners again)"
                                            onClick={() => void updateStatus(j, 'OPEN')}
                                            className="wasl-btn-ghost py-1 px-2.5 text-[12px] inline-flex items-center gap-1"
                                        >
                                            <Play className="w-3 h-3" /> Open
                                        </button>
                                    )}
                                    {j.status !== 'CLOSED' && (
                                        <button
                                            type="button"
                                            title="Close this job (no longer accepting applications)"
                                            onClick={() => void updateStatus(j, 'CLOSED')}
                                            className="wasl-btn-ghost py-1 px-2.5 text-[12px] inline-flex items-center gap-1"
                                        >
                                            <XCircle className="w-3 h-3" /> Close
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        title="Delete this job permanently"
                                        onClick={() => promptDelete(j)}
                                        className="wasl-btn-ghost py-1 px-2.5 text-[12px] inline-flex items-center gap-1 ml-auto"
                                        style={{ color: 'var(--danger, #dc2626)' }}
                                    >
                                        <Trash2 className="w-3 h-3" /> Delete
                                    </button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {/* Post-a-job drawer */}
            <Drawer
                open={open}
                onClose={() => { if (!submitting) setOpen(false); }}
                title="Post a Job"
                subtitle="Publish directly to matched WASL learners."
                footer={
                    <>
                        <button type="button" className="wasl-btn-ghost" disabled={submitting} onClick={() => setOpen(false)}>
                            Cancel
                        </button>
                        <button type="button" className="wasl-btn-primary" disabled={submitting} onClick={() => void createJob()}>
                            {submitting ? 'Publishing…' : 'Publish'}
                        </button>
                    </>
                }
            >
                <div className="space-y-4">
                    <div>
                        <label className="block text-[12px] font-semibold mb-1">Role Title</label>
                        <input
                            value={form.title}
                            onChange={(e) => setField('title', e.target.value)}
                            className="wasl-input"
                            placeholder="e.g. Frontend Systems Engineer"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-[12px] font-semibold mb-1">Department</label>
                            <select
                                value={form.department}
                                onChange={(e) => setField('department', e.target.value)}
                                className="wasl-input"
                            >
                                <option>Engineering</option>
                                <option>Design &amp; UI</option>
                                <option>Analytics</option>
                                <option>Quality</option>
                                <option>Product</option>
                                <option>Operations</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-[12px] font-semibold mb-1">Employment Type</label>
                            <select
                                value={form.employmentType}
                                onChange={(e) => setField('employmentType', e.target.value)}
                                className="wasl-input"
                            >
                                <option>Full-time</option>
                                <option>Part-time</option>
                                <option>Contract</option>
                                <option>Internship</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-[12px] font-semibold mb-1">Location</label>
                        <input
                            value={form.location}
                            onChange={(e) => setField('location', e.target.value)}
                            className="wasl-input"
                            placeholder="e.g. Remote / Hybrid, Tashkent"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-[12px] font-semibold mb-1">Status</label>
                            <select
                                value={form.status}
                                onChange={(e) => setField('status', e.target.value as JobStatus)}
                                className="wasl-input"
                            >
                                <option value="OPEN">Open</option>
                                <option value="PAUSED">Paused</option>
                                <option value="CLOSED">Closed</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-[12px] font-semibold mb-1">Salary</label>
                            <input
                                value={form.salary}
                                onChange={(e) => setField('salary', e.target.value)}
                                className="wasl-input"
                                placeholder="$4,000 – $5,500"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-[12px] font-semibold mb-1">Description</label>
                        <textarea
                            value={form.description}
                            onChange={(e) => setField('description', e.target.value)}
                            className="wasl-input"
                            rows={4}
                            placeholder="What the role involves, responsibilities, and must-have skills."
                        />
                    </div>
                </div>
            </Drawer>

            {/* Delete confirmation drawer */}
            <Drawer
                open={Boolean(confirmDelete)}
                onClose={() => { if (!deleting) setConfirmDelete(null); }}
                title="Delete Job Posting"
                subtitle="This action cannot be undone."
                footer={
                    <>
                        <button
                            type="button"
                            className="wasl-btn-ghost"
                            disabled={deleting}
                            onClick={() => setConfirmDelete(null)}
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            className="wasl-btn-primary"
                            disabled={deleting}
                            onClick={() => void performDelete()}
                            style={{ background: 'var(--danger, #dc2626)', borderColor: 'var(--danger, #dc2626)' }}
                        >
                            {deleting ? 'Deleting…' : 'Delete Permanently'}
                        </button>
                    </>
                }
            >
                {confirmDelete && (
                    <div className="space-y-3 text-[13.5px]">
                        <p>
                            Permanently delete <strong>{confirmDelete.title}</strong>?
                        </p>
                        {confirmDelete.applicants > 0 ? (
                            <div
                                className="rounded-lg p-3 text-[13px]"
                                style={{
                                    background: 'var(--surface-2)',
                                    border: '1px solid var(--line)',
                                    color: 'var(--ink-2)',
                                }}
                            >
                                <strong>{confirmDelete.applicants}</strong> candidate
                                {confirmDelete.applicants === 1 ? '' : 's'} are linked to this
                                posting. Deleting the job will also remove those candidate
                                records (and any scheduled interviews).
                                <br />
                                <br />
                                If you just want to stop accepting applications,{' '}
                                <strong>close</strong> the job instead — your candidate
                                pipeline will be preserved.
                            </div>
                        ) : (
                            <p style={{ color: 'var(--muted)' }}>
                                This posting has no candidates, so deleting it is safe.
                            </p>
                        )}
                    </div>
                )}
            </Drawer>
        </div>
    );
}