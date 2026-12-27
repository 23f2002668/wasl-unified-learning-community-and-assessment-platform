import { useEffect, useState } from 'react';
import { BarChartWeekly, HorizontalBars, LineChartSvg } from '../../components/ui/Charts.tsx';
import { PageHeader, StatCard } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { adminFetch } from '../../lib/adminApi.ts';

interface AnalyticsResponse {
    totals: {
        users: number;
        courses: number;
        projects: number;
        jobs: number;
        assessments: number;
        shorts: number;
    };
    recent: {
        users: number;
    };
    status: {
        publishedCourses: number;
        draftCourses: number;
        archivedCourses: number;
        openJobs: number;
        pausedJobs: number;
        closedJobs: number;
        publishedAssessments: number;
        draftAssessments: number;
        publishedShorts: number;
    };
}

export function AdminAnalyticsPage() {
    const { showToast } = useToast();
    const [stats, setStats] = useState<AnalyticsResponse | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let alive = true;
        adminFetch<AnalyticsResponse>('/analytics')
            .then((data) => { if (alive) setStats(data); })
            .catch((e) => showToast(e instanceof Error ? e.message : 'Failed to load analytics', 'danger'))
            .finally(() => { if (alive) setLoading(false); });
        return () => { alive = false; };
    }, [showToast]);

    if (loading || !stats) {
        return <div className="text-center py-12" style={{ color: 'var(--muted)' }}>Loading analytics…</div>;
    }

    const { totals, status, recent } = stats;
    const totalContent = totals.courses + totals.shorts + totals.projects;
    const courseStatusBars = [
        { label: 'Published', value: status.publishedCourses },
        { label: 'Draft', value: status.draftCourses },
        { label: 'Archived', value: status.archivedCourses },
    ];
    const jobStatusBars = [
        { label: 'Open', value: status.openJobs },
        { label: 'Paused', value: status.pausedJobs },
        { label: 'Closed', value: status.closedJobs },
    ];
    const contentBars = [
        { label: 'Courses', value: totals.courses },
        { label: 'Shorts', value: totals.shorts },
        { label: 'Projects', value: totals.projects },
        { label: 'Assessments', value: totals.assessments },
    ];
    const assessmentBars = [
        { label: 'Published', value: status.publishedAssessments },
        { label: 'Draft', value: status.draftAssessments },
    ];

    return (
        <div className="space-y-6 animate-rise">
            <PageHeader
                eyebrow="Platform Telemetry"
                title="System"
                accent="Analytics"
                subtitle="Aggregate counts across users, learning catalogues, assessment bank, and partner jobs."
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
                <StatCard label="Registered Users" value={String(totals.users)} sub={`+${recent.users} this week`} />
                <StatCard label="Courses" value={String(totals.courses)} sub={`${status.publishedCourses} published`} />
                <StatCard label="Projects" value={String(totals.projects)} sub="portfolio tracks" />
                <StatCard label="Assessments" value={String(totals.assessments)} sub={`${status.publishedAssessments} live`} />
                <StatCard label="Jobs" value={String(totals.jobs)} sub={`${status.openJobs} open`} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                <section className="wasl-card-flat p-6 lg:col-span-2">
                    <h2 className="font-display text-[26px] leading-tight mb-2">Content Volume</h2>
                    {totalContent === 0 ? (
                        <div className="text-center py-8 text-[13px]" style={{ color: 'var(--muted)' }}>
                            No published content yet.
                        </div>
                    ) : (
                        <LineChartSvg
                            labels={['Courses', 'Shorts', 'Projects', 'Assessments']}
                            values={[totals.courses, totals.shorts, totals.projects, totals.assessments]}
                        />
                    )}
                </section>
                <section className="wasl-card-flat p-6">
                    <h2 className="font-display text-[26px] leading-tight mb-2">Course Status</h2>
                    <BarChartWeekly unit="" items={courseStatusBars.map((b) => ({ label: b.label.slice(0, 3), value: b.value }))} />
                </section>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
                <section className="wasl-card-flat p-5">
                    <h3 className="font-display text-[22px] mb-3">Content by Type</h3>
                    <HorizontalBars items={contentBars} />
                </section>
                <section className="wasl-card-flat p-5">
                    <h3 className="font-display text-[22px] mb-3">Job Status</h3>
                    <HorizontalBars tone="success" items={jobStatusBars} />
                </section>
                <section className="wasl-card-flat p-5">
                    <h3 className="font-display text-[22px] mb-3">Assessment Status</h3>
                    <HorizontalBars tone="signal" items={assessmentBars} />
                </section>
                <section className="wasl-card-flat p-5">
                    <h3 className="font-display text-[22px] mb-3">Shorts</h3>
                    <HorizontalBars items={[
                        { label: 'Total', value: totals.shorts },
                        { label: 'Published', value: status.publishedShorts },
                    ]} />
                </section>
            </div>
        </div>
    );
}