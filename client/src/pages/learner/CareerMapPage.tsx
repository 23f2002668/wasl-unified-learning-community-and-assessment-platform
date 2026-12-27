import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Circle, Sparkles, Target } from 'lucide-react';
import { HorizontalBars, RadarChartSvg } from '../../components/ui/Charts.tsx';
import { PageHeader, ProgressBar, StatCard, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api';

function readToken(): string | null {
    try {
        return (
            localStorage.getItem('wasl.token') ||
            localStorage.getItem('wasl-token') ||
            localStorage.getItem('token') ||
            null
        );
    } catch { return null; }
}

async function apiFetch<T>(path: string): Promise<T> {
    const token = readToken();
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(`${API_BASE}${path}`, { headers, credentials: 'include' });
    if (!res.ok) {
        let msg = `${path} → ${res.status}`;
        try { const d = await res.json(); if (d?.error) msg = d.error; } catch { /* ignore */ }
        throw new Error(msg);
    }
    return (await res.json()) as T;
}

interface CareerMapData {
    roleTarget: string;
    roleReadiness: number | null;
    matchedRoles: number;
    skillsVerified: number;
    skillsToClose: number | null;
    estimatedWeeks: number | null;
    radar: { axes: string[]; current: number[]; target: number[] } | null;
    skillBreakdown: Array<{ label: string; value: number }>;
    milestones: Array<{ title: string; status: 'done' | 'active' | 'next'; note: string }>;
    skillsToCloseList: Array<{ skill: string; gain: string; link: string }>;
    suggestedSkillsList: Array<{ skill: string; jobs: number }>;
    hasSkillsBaseline: boolean;
    overallProgress: number;
    hasAnyActivity: boolean;
}

export function CareerMapPage() {
    const { showToast } = useToast();
    const [data, setData] = useState<CareerMapData | null>(null);
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        try {
            const res = await apiFetch<CareerMapData>('/career/map');
            setData(res);
        } catch (e) {
            showToast(e instanceof Error ? e.message : 'Failed to load career map', 'danger');
        } finally {
            setLoading(false);
        }
    }, [showToast]);

    useEffect(() => { void load(); }, [load]);

    if (loading) {
        return (
            <div className="wasl-card-flat p-8 text-center text-[13px]" style={{ color: 'var(--muted)' }}>
                Loading career map…
            </div>
        );
    }

    if (!data) {
        return (
            <div className="wasl-card-flat p-8 text-center text-[13px]" style={{ color: 'var(--muted)' }}>
                Could not load career map.
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-rise">
            <PageHeader
                eyebrow={`Target Role · ${data.roleTarget}`}
                title="Career"
                accent="Map"
                subtitle="See how your verified skills stack up against hiring expectations and which milestones unlock the highest match."
                actions={
                    <Link to="/career" className="wasl-btn-primary">
                        Browse Matched Jobs <ArrowRight className="w-4 h-4" />
                    </Link>
                }
            />

            {!data.hasAnyActivity ? (
                <div className="wasl-card-flat p-10 text-center" style={{ color: 'var(--muted)' }}>
                    <div className="text-[15px] font-semibold mb-2" style={{ color: 'var(--ink)' }}>
                        Start your learning journey
                    </div>
                    <p className="text-[13px] mb-4">
                        Enroll in a course, take an assessment, or submit a project — your career map
                        will populate from real progress.
                    </p>
                    <Link to="/explore" className="wasl-btn-primary inline-flex">
                        Explore Courses
                    </Link>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
                        <StatCard
                            label="Role Readiness"
                            value={data.roleReadiness !== null ? `${data.roleReadiness}%` : '—'}
                            sub={data.roleReadiness !== null ? 'overall' : 'start a course or assessment'}
                        />
                        <StatCard label="Matched Roles" value={String(data.matchedRoles)} sub="above 75% fit" />
                        <StatCard label="Skills Verified" value={String(data.skillsVerified)} sub="via assessments" />
                        <StatCard
                            label={data.hasSkillsBaseline ? 'Skills to Close' : 'In-Demand Skills'}
                            value={
                                data.hasSkillsBaseline
                                    ? String(data.skillsToClose ?? 0)
                                    : String(data.suggestedSkillsList.length)
                            }
                            sub={data.hasSkillsBaseline ? 'high impact' : 'in open jobs'}
                        />
                        <StatCard
                            label="Est. Time to Ready"
                            value={data.estimatedWeeks !== null ? `${data.estimatedWeeks} wks` : '—'}
                            sub={data.estimatedWeeks !== null ? 'at current pace' : 'no active courses'}
                        />
                    </div>

                    {(data.radar || data.skillBreakdown.length > 0) && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                            {data.radar && (
                                <section className="wasl-card-flat p-6">
                                    <div className="flex items-center justify-between mb-4">
                                        <div>
                                            <h2 className="font-display text-[26px] leading-tight">Skill Radar</h2>
                                            <p className="text-[12.5px]" style={{ color: 'var(--muted)' }}>
                                                Current mastery vs benchmark
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-3 text-[11.5px]">
                      <span className="inline-flex items-center gap-1">
                        <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ background: 'var(--brand)' }}
                        />{' '}
                          You
                      </span>
                                            <span className="inline-flex items-center gap-1">
                        <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ background: 'var(--signal)' }}
                        />{' '}
                                                Target
                      </span>
                                        </div>
                                    </div>
                                    <RadarChartSvg
                                        axes={data.radar.axes}
                                        current={data.radar.current}
                                        target={data.radar.target}
                                    />
                                </section>
                            )}

                            {data.skillBreakdown.length > 0 && (
                                <section className="wasl-card-flat p-6 space-y-4">
                                    <div className="flex items-center gap-2">
                                        <Sparkles className="w-4 h-4" style={{ color: 'var(--signal)' }} />
                                        <h2 className="font-display text-[25px] leading-tight">
                                            {data.hasSkillsBaseline ? 'Skills to Close' : 'In-Demand Skills'}
                                        </h2>
                                    </div>

                                    {data.hasSkillsBaseline ? (
                                        data.skillsToCloseList.length === 0 ? (
                                            <p className="text-[13px]" style={{ color: 'var(--muted)' }}>
                                                {data.matchedRoles > 0
                                                    ? 'No high-impact skill gaps detected — you cover the tokens that appear in open jobs.'
                                                    : 'No open jobs to derive skill gaps from.'}
                                            </p>
                                        ) : (
                                            <div className="space-y-3">
                                                {data.skillsToCloseList.map((gap) => (
                                                    <Link
                                                        key={gap.skill}
                                                        to={gap.link}
                                                        className="block rounded-xl border p-3.5 hover:border-[var(--brand)] transition-colors"
                                                        style={{ background: 'var(--surface-2)', borderColor: 'var(--line)' }}
                                                    >
                                                        <div className="flex items-center justify-between">
                                                            <span className="font-semibold text-[13.5px]">{gap.skill}</span>
                                                            <StatusBadge tone="signal">{gap.gain}</StatusBadge>
                                                        </div>
                                                    </Link>
                                                ))}
                                            </div>
                                        )
                                    ) : data.suggestedSkillsList.length === 0 ? (
                                        <p className="text-[13px]" style={{ color: 'var(--muted)' }}>
                                            No open jobs to derive skill suggestions from.
                                        </p>
                                    ) : (
                                        <>
                                            <p className="text-[12.5px]" style={{ color: 'var(--muted)' }}>
                                                You haven't declared skills on your profile yet, so we can't score gaps
                                                against your baseline. Here are the skills most requested in open jobs —
                                                add them to your profile to unlock personalized gap analysis.
                                            </p>
                                            <div className="space-y-3">
                                                {data.suggestedSkillsList.map((s) => (
                                                    <div
                                                        key={s.skill}
                                                        className="rounded-xl border p-3.5 flex items-center justify-between"
                                                        style={{ background: 'var(--surface-2)', borderColor: 'var(--line)' }}
                                                    >
                                                        <span className="font-semibold text-[13.5px]">{s.skill}</span>
                                                        <StatusBadge tone="brand">
                                                            {s.jobs} job{s.jobs === 1 ? '' : 's'}
                                                        </StatusBadge>
                                                    </div>
                                                ))}
                                            </div>
                                            <Link
                                                to="/profile"
                                                className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold"
                                                style={{ color: 'var(--brand)' }}
                                            >
                                                Add skills to your profile <ArrowRight className="w-3.5 h-3.5" />
                                            </Link>
                                        </>
                                    )}
                                </section>
                            )}
                        </div>
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                        <section className="wasl-card-flat p-6 lg:col-span-2 space-y-5">
                            <div className="flex items-center justify-between">
                                <h2 className="font-display text-[26px] leading-tight">Pathway Timeline</h2>
                                <span className="text-[13px] font-semibold" style={{ color: 'var(--brand)' }}>
                  {data.overallProgress}% overall
                </span>
                            </div>
                            <ProgressBar value={data.overallProgress} />
                            {data.milestones.length === 0 ? (
                                <p className="text-[13px]" style={{ color: 'var(--muted)' }}>
                                    No courses available yet.
                                </p>
                            ) : (
                                <div className="space-y-4 pt-2">
                                    {data.milestones.map((m, i) => (
                                        <div key={i} className="flex items-start gap-3.5">
                                            {m.status === 'done' ? (
                                                <CheckCircle2
                                                    className="w-5 h-5 mt-0.5 shrink-0"
                                                    style={{ color: 'var(--success)' }}
                                                />
                                            ) : m.status === 'active' ? (
                                                <Target
                                                    className="w-5 h-5 mt-0.5 shrink-0"
                                                    style={{ color: 'var(--brand)' }}
                                                />
                                            ) : (
                                                <Circle
                                                    className="w-5 h-5 mt-0.5 shrink-0"
                                                    style={{ color: 'var(--faint)' }}
                                                />
                                            )}
                                            <div>
                                                <div className="font-semibold text-[14.5px]">{m.title}</div>
                                                <div className="text-[12.5px]" style={{ color: 'var(--muted)' }}>
                                                    {m.note}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>

                        <section className="wasl-card-flat p-6 space-y-4">
                            <div className="flex items-center gap-2">
                                <Sparkles className="w-4 h-4" style={{ color: 'var(--signal)' }} />
                                <h2 className="font-display text-[25px] leading-tight">Skills to Close</h2>
                            </div>
                            {data.skillsToCloseList.length === 0 ? (
                                <p className="text-[13px]" style={{ color: 'var(--muted)' }}>
                                    {data.matchedRoles > 0
                                        ? 'No high-impact skill gaps detected — you cover the tokens that appear in open jobs.'
                                        : 'No open jobs to derive skill gaps from.'}
                                </p>
                            ) : (
                                <div className="space-y-3">
                                    {data.skillsToCloseList.map((gap) => (
                                        <Link
                                            key={gap.skill}
                                            to={gap.link}
                                            className="block rounded-xl border p-3.5 hover:border-[var(--brand)] transition-colors"
                                            style={{ background: 'var(--surface-2)', borderColor: 'var(--line)' }}
                                        >
                                            <div className="flex items-center justify-between">
                                                <span className="font-semibold text-[13.5px]">{gap.skill}</span>
                                                <StatusBadge tone="signal">{gap.gain}</StatusBadge>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </section>
                    </div>
                </>
            )}
        </div>
    );
}