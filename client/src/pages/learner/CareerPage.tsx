import { useEffect, useMemo, useState } from 'react';
import { Bookmark, MapPin, Search } from 'lucide-react';
import { Drawer } from '../../components/ui/Drawer.tsx';
import { FilterTabs, PageHeader, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { authApi } from '../../lib/api.ts';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api';

interface JobRow {
    id: number;
    title: string;
    department: string;
    location: string;
    employmentType: string;
    status: string;
    description: string;
    createdAt: string;
    initials?: string;
    match?: number;
}

function readToken(): string | null {
    try {
        return localStorage.getItem('wasl.token') || localStorage.getItem('wasl-token') || localStorage.getItem('token') || null;
    } catch { return null; }
}

async function apiFetch<T>(path: string): Promise<T> {
    const token = readToken();
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(`${API_BASE}${path}`, { headers, credentials: 'include' });
    if (!res.ok) throw new Error(`${path} → ${res.status}`);
    return (await res.json()) as T;
}

function unwrap<T>(raw: any): T[] {
    if (Array.isArray(raw)) return raw as T[];
    if (Array.isArray(raw?.items)) return raw.items as T[];
    if (Array.isArray(raw?.jobs)) return raw.jobs as T[];
    if (Array.isArray(raw?.data)) return raw.data as T[];
    return [];
}

function modeFromLocation(location: string): 'Remote' | 'Hybrid' | 'Onsite' {
    const l = location.toLowerCase();
    if (l.includes('hybrid')) return 'Hybrid';
    if (l.includes('remote')) return 'Remote';
    return 'Onsite';
}

function timeAgo(iso: string): string {
    const ms = Date.now() - new Date(iso).getTime();
    const days = Math.floor(ms / 86400000);
    if (days < 1) return 'Today';
    if (days === 1) return '1 day ago';
    if (days < 30) return `${days} days ago`;
    return `${Math.floor(days / 30)} months ago`;
}

export function CareerPage() {
    const { showToast } = useToast();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [jobs, setJobs] = useState<JobRow[]>([]);
    const [cat, setCat] = useState<'All' | string>('All');
    const [query, setQuery] = useState('');
    const [mode, setMode] = useState<'All' | 'Remote' | 'Hybrid' | 'Onsite'>('All');
    const [minMatch, setMinMatch] = useState(70);
    const [saved, setSaved] = useState<Record<number, boolean>>({});
    const [selected, setSelected] = useState<JobRow | null>(null);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                await authApi.me();
                let data: JobRow[];
                try {
                    data = unwrap<JobRow>(await apiFetch<any>('/career/jobs'));
                } catch {
                    data = unwrap<JobRow>(await apiFetch<any>('/hr/jobs'));
                }
                if (cancelled) return;
                setJobs(data.filter((j) => j.status === 'OPEN').map((j) => ({
                    ...j,
                    initials: j.initials ?? j.title.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase(),
                    match: j.match ?? 85,
                })));
                setError(null);
            } catch (e) {
                if (cancelled) return;
                setError(e instanceof Error ? e.message : 'Failed to load jobs.');
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();
        return () => { cancelled = true; };
    }, []);

    const categories = useMemo(() => {
        const set = new Set<string>(['All']);
        for (const j of jobs) set.add(j.department);
        return Array.from(set);
    }, [jobs]);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return jobs.filter((j) => {
            if (cat !== 'All' && j.department !== cat) return false;
            if (mode !== 'All' && modeFromLocation(j.location) !== mode) return false;
            if ((j.match ?? 0) < minMatch) return false;
            if (q && !`${j.title} ${j.department} ${j.description} ${j.location}`.toLowerCase().includes(q)) return false;
            return true;
        }).sort((a, b) => (b.match ?? 0) - (a.match ?? 0));
    }, [jobs, cat, query, mode, minMatch]);

    if (loading) {
        return <div className="wasl-card-flat p-8 text-center text-[13px]" style={{ color: 'var(--muted)' }}>Loading jobs…</div>;
    }
    if (error) {
        return (
            <div className="wasl-card-flat p-8 text-center space-y-3">
                <div className="text-[15px] font-semibold" style={{ color: 'var(--ink)' }}>{error}</div>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-rise">
            <PageHeader
                eyebrow="Partner Opportunities"
                title="Jobs"
                accent="Board"
                subtitle="Verified roles matched directly to your WASL assessments and peer-reviewed projects."
            />

            <FilterTabs
                active={cat}
                onChange={setCat}
                tabs={categories.map((c) => ({ value: c, label: c === 'All' ? 'All Roles' : c, count: c === 'All' ? jobs.length : jobs.filter((j) => j.department === c).length }))}
            />

            <div className="grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] gap-5">
                <aside className="wasl-card-flat p-5 space-y-5 self-start">
                    <div>
                        <div className="text-[11px] font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--faint)' }}>Work Mode</div>
                        <div className="grid grid-cols-2 gap-1.5">
                            {(['All', 'Remote', 'Hybrid', 'Onsite'] as const).map((m) => (
                                <button
                                    key={m}
                                    type="button"
                                    onClick={() => setMode(m)}
                                    className="rounded-lg border py-1.5 text-[12.2px] font-medium"
                                    style={{
                                        background: mode === m ? 'var(--brand-soft)' : 'var(--surface)',
                                        borderColor: mode === m ? 'var(--brand)' : 'var(--line)',
                                        color: mode === m ? 'var(--brand-deep)' : 'var(--muted)',
                                    }}
                                >
                                    {m}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div>
                        <div className="flex justify-between text-[11px] font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--faint)' }}>
                            <span>Min Match</span>
                            <span style={{ color: 'var(--brand)' }}>{minMatch}%</span>
                        </div>
                        <input type="range" min={50} max={94} value={minMatch} onChange={(e) => setMinMatch(Number(e.target.value))} className="w-full accent-[var(--brand)]" />
                    </div>
                </aside>

                <div className="space-y-4 min-w-0">
                    <div className="relative">
                        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--faint)' }} />
                        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search role, department, or location…" className="wasl-input pl-9" />
                    </div>

                    {filtered.length === 0 ? (
                        <div className="wasl-card-flat p-10 text-center text-[13px]" style={{ color: 'var(--muted)' }}>
                            No jobs match your filters. Try lowering the minimum match.
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {filtered.map((job) => (
                                <article key={job.id} className="wasl-card-flat p-5 flex flex-col gap-3 hover:border-[var(--brand)] transition-colors">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-center gap-3">
                      <span
                          className="w-11 h-11 rounded-xl grid place-items-center text-white font-bold text-[13px] shrink-0"
                          style={{ background: 'linear-gradient(135deg,#1D3E8F,#5B7CFA)' }}
                      >
                        {job.initials}
                      </span>
                                            <div>
                                                <h3 className="font-semibold text-[15px] leading-snug" style={{ color: 'var(--ink)' }}>{job.title}</h3>
                                                <div className="text-[12.5px]" style={{ color: 'var(--muted)' }}>
                                                    {job.department} · {timeAgo(job.createdAt)}
                                                </div>
                                            </div>
                                        </div>
                                        <StatusBadge tone="success">{job.match}%</StatusBadge>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-3 text-[12.5px]" style={{ color: 'var(--muted)' }}>
                                        <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {job.location}</span>
                                        <span>{modeFromLocation(job.location)}</span>
                                        <span>{job.employmentType}</span>
                                    </div>

                                    <p className="text-[13px] line-clamp-2" style={{ color: 'var(--muted)' }}>{job.description}</p>

                                    <div className="mt-auto pt-3 border-t flex items-center justify-between gap-2" style={{ borderColor: 'var(--line)' }}>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSaved((p) => ({ ...p, [job.id]: !p[job.id] }));
                                                showToast(saved[job.id] ? 'Removed bookmark.' : 'Job saved!');
                                            }}
                                            className="wasl-btn-ghost py-1.5 px-3 text-[12.5px]"
                                        >
                                            <Bookmark className="w-3.5 h-3.5" fill={saved[job.id] ? 'currentColor' : 'none'} /> {saved[job.id] ? 'Saved' : 'Save'}
                                        </button>
                                        <button type="button" onClick={() => setSelected(job)} className="wasl-btn-primary py-1.5 px-3.5 text-[12.8px]">
                                            View Role
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <Drawer
                open={Boolean(selected)}
                onClose={() => setSelected(null)}
                title={selected?.title || ''}
                subtitle={selected ? `${selected.department} · ${selected.location} · ${selected.employmentType}` : undefined}
                footer={
                    <>
                        <button type="button" className="wasl-btn-ghost" onClick={() => setSelected(null)}>Close</button>
                        <button
                            type="button"
                            className="wasl-btn-primary"
                            onClick={() => {
                                showToast(`Application sent to ${selected?.department}!`, 'success');
                                setSelected(null);
                            }}
                        >
                            Apply with WASL Profile
                        </button>
                    </>
                }
            >
                {selected && (
                    <div className="space-y-4">
                        <StatusBadge tone="success">{selected.match}% Skill Match</StatusBadge>
                        <p className="text-[14px] leading-relaxed" style={{ color: 'var(--ink-2)' }}>{selected.description}</p>
                        <div className="rounded-xl border p-4 grid grid-cols-3 gap-3 text-center" style={{ background: 'var(--surface-2)', borderColor: 'var(--line)' }}>
                            <div><div className="font-bold text-[14px]">{selected.department}</div><div className="text-[11px]" style={{ color: 'var(--muted)' }}>Dept</div></div>
                            <div><div className="font-bold text-[14px]">{modeFromLocation(selected.location)}</div><div className="text-[11px]" style={{ color: 'var(--muted)' }}>Mode</div></div>
                            <div><div className="font-bold text-[14px]">{selected.employmentType}</div><div className="text-[11px]" style={{ color: 'var(--muted)' }}>Type</div></div>
                        </div>
                    </div>
                )}
            </Drawer>
        </div>
    );
}