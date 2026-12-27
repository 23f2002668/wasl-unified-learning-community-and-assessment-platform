import { useEffect, useMemo, useState } from 'react';
import { Calendar, Download, FileText } from 'lucide-react';
import { PageHeader, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { hrFetch } from '../../lib/hrApi.ts';

interface ApiJob { id: number; title: string; department: string; status: string; }
interface ApiCandidate { id: number; jobId: number; name: string; email: string; roleTitle: string; stage: string; matchScore: number; testScore: number; skills: string[]; }

export function HrReportsPage() {
    const { showToast } = useToast();
    const [jobs, setJobs] = useState<ApiJob[]>([]);
    const [candidates, setCandidates] = useState<ApiCandidate[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        (async () => {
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
        })();
    }, [showToast]);

    const reports = useMemo(() => [
        {
            id: 'candidates-csv', title: 'Candidate Roster',
            desc: `Export of ${candidates.length} candidates with role, stage, match score, and skills.`,
            format: 'CSV' as const, size: `${candidates.length} rows`, updated: 'Live',
        },
        {
            id: 'jobs-csv', title: 'Job Postings Report',
            desc: `Summary of ${jobs.length} job postings by department and status.`,
            format: 'CSV' as const, size: `${jobs.length} rows`, updated: 'Live',
        },
        {
            id: 'pipeline-pdf', title: 'Pipeline Snapshot',
            desc: 'Executive view of the current hiring funnel with stage counts.',
            format: 'PDF' as const, size: '1 page', updated: 'Live',
        },
    ], [jobs.length, candidates.length]);

    function downloadCandidatesCsv() {
        const header = 'Name,Email,Role,Stage,Match,Score,Skills';
        const rows = candidates.map((c) => [
            c.name, c.email, c.roleTitle, c.stage, c.matchScore, c.testScore, c.skills.join(';'),
        ].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','));
        const csv = [header, ...rows].join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'candidates.csv'; a.click();
        URL.revokeObjectURL(url);
        showToast('Downloaded candidates.csv', 'success');
    }

    function downloadJobsCsv() {
        const header = 'Title,Department,Status';
        const rows = jobs.map((j) => [j.title, j.department, j.status].map((v) => `"${v}"`).join(','));
        const csv = [header, ...rows].join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'jobs.csv'; a.click();
        URL.revokeObjectURL(url);
        showToast('Downloaded jobs.csv', 'success');
    }

    function download(id: string) {
        if (id === 'candidates-csv') return downloadCandidatesCsv();
        if (id === 'jobs-csv') return downloadJobsCsv();
        showToast('PDF generation not yet implemented — use CSV exports for now.', 'signal');
    }

    if (loading) return <div className="text-center py-12" style={{ color: 'var(--muted)' }}>Loading…</div>;

    return (
        <div className="space-y-6 animate-rise">
            <PageHeader
                eyebrow="Exports & Digests"
                title="HR"
                accent="Reports"
                subtitle="Download executive-ready PDF summaries and raw CSV exports for recruiting reviews."
            />

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {reports.map((r) => (
                    <article key={r.id} className="wasl-card-flat p-5 flex flex-col gap-3">
                        <div className="flex items-center justify-between">
                            <div className="w-10 h-10 rounded-xl grid place-items-center" style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}>
                                <FileText className="w-5 h-5" />
                            </div>
                            <StatusBadge tone={r.format === 'PDF' ? 'brand' : 'success'}>{r.format}</StatusBadge>
                        </div>
                        <h3 className="font-semibold text-[15.5px]">{r.title}</h3>
                        <p className="text-[13px] flex-1" style={{ color: 'var(--muted)' }}>{r.desc}</p>
                        <div className="text-[12px]" style={{ color: 'var(--faint)' }}>{r.updated} · {r.size}</div>
                        <div className="pt-3 border-t flex gap-2" style={{ borderColor: 'var(--line)' }}>
                            <button type="button" onClick={() => showToast(`Previewing ${r.title}.`)} className="wasl-btn-ghost flex-1 py-1.5 text-[12.5px]">Preview</button>
                            <button type="button" onClick={() => download(r.id)} className="wasl-btn-primary flex-1 py-1.5 text-[12.5px]">
                                <Download className="w-3.5 h-3.5" /> Download
                            </button>
                        </div>
                    </article>
                ))}
            </div>

            <section className="wasl-card-flat p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-xl grid place-items-center" style={{ background: 'var(--signal-soft)', color: 'var(--signal)' }}>
                        <Calendar className="w-5 h-5" />
                    </div>
                    <div>
                        <div className="font-semibold text-[15px]">Scheduled Weekly Pipeline Digest</div>
                        <div className="text-[13px]" style={{ color: 'var(--muted)' }}>Recipients and schedule are managed in Admin → Notifications.</div>
                    </div>
                </div>
                <button type="button" onClick={() => showToast('Schedule preferences are read-only in preview mode.')} className="wasl-btn-ghost">
                    Manage Schedule
                </button>
            </section>
        </div>
    );
}