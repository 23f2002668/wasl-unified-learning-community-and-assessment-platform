import { useEffect, useMemo, useState } from 'react';
import { BarChartWeekly, HorizontalBars } from '../../components/ui/Charts.tsx';
import { PageHeader, StatCard } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { hrFetch, STAGE_TO_UI, type ApiStage } from '../../lib/hrApi.ts';

interface ApiJob { id: number; title: string; department: string; status: string; }
interface ApiCandidate { id: number; jobId: number; roleTitle: string; stage: ApiStage; matchScore: number; }

export function HrAnalyticsPage() {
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

    const stats = useMemo(() => {
        const total = candidates.length || 1;
        const offers = candidates.filter((c) => c.stage === 'OFFER' || c.stage === 'HIRED').length;
        const hires = candidates.filter((c) => c.stage === 'HIRED').length;
        const avgMatch = total === 0 ? 0 : Math.round(candidates.reduce((s, c) => s + c.matchScore, 0) / total);
        return {
            applications: candidates.length,
            offerRate: offers === 0 ? 0 : Math.round((hires / offers) * 100),
            avgMatch,
            openRoles: jobs.filter((j) => j.status === 'OPEN').length,
        };
    }, [jobs, candidates]);

    const byStage = useMemo(() => {
        const stages: ApiStage[] = ['APPLIED', 'SCREENING', 'ASSESSMENT', 'INTERVIEW', 'OFFER', 'HIRED', 'REJECTED'];
        return stages.map((s) => ({
            label: STAGE_TO_UI[s],
            value: candidates.filter((c) => c.stage === s).length,
        }));
    }, [candidates]);

    const byDepartment = useMemo(() => {
        const map: Record<string, number> = {};
        jobs.forEach((j) => { map[j.department] = (map[j.department] ?? 0) + 1; });
        return Object.entries(map).map(([label, value]) => ({ label, value }));
    }, [jobs]);

    const byRole = useMemo(() => {
        const map: Record<string, number> = {};
        candidates.forEach((c) => { map[c.roleTitle] = (map[c.roleTitle] ?? 0) + 1; });
        return Object.entries(map).map(([label, value]) => ({ label, value }));
    }, [candidates]);

    if (loading) return <div className="text-center py-12" style={{ color: 'var(--muted)' }}>Loading…</div>;

    return (
        <div className="space-y-6 animate-rise">
            <PageHeader
                eyebrow="Recruiting Intelligence"
                title="Hiring"
                accent="Analytics"
                subtitle="Understand source efficiency, funnel drop-offs, and department hiring velocity."
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <StatCard label="Applications" value={String(stats.applications)} sub="total candidates" />
                <StatCard label="Offer Acceptance" value={`${stats.offerRate}%`} sub="hired vs offers" />
                <StatCard label="Avg Match Score" value={`${stats.avgMatch}%`} sub="across candidates" />
                <StatCard label="Open Roles" value={String(stats.openRoles)} sub="active postings" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                <section className="wasl-card-flat p-6 lg:col-span-2">
                    <h2 className="font-display text-[26px] leading-tight mb-2">Candidates by Stage</h2>
                    <BarChartWeekly unit="" items={byStage} />
                </section>
                <section className="wasl-card-flat p-6">
                    <h2 className="font-display text-[26px] leading-tight mb-4">Jobs by Department</h2>
                    {byDepartment.length === 0
                        ? <div style={{ color: 'var(--muted)' }}>No jobs yet.</div>
                        : <HorizontalBars items={byDepartment} />}
                </section>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <section className="wasl-card-flat p-6">
                    <h2 className="font-display text-[24px] leading-tight mb-4">Candidates by Role</h2>
                    {byRole.length === 0
                        ? <div style={{ color: 'var(--muted)' }}>No candidates yet.</div>
                        : <HorizontalBars tone="signal" items={byRole} />}
                </section>
                <section className="wasl-card-flat p-6">
                    <h2 className="font-display text-[24px] leading-tight mb-4">Pipeline Breakdown</h2>
                    {byStage.every((s) => s.value === 0)
                        ? <div style={{ color: 'var(--muted)' }}>No pipeline data yet.</div>
                        : <HorizontalBars tone="success" items={byStage} />}
                </section>
            </div>
        </div>
    );
}