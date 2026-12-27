import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  Clock,
  FileText,
  TrendingUp,
} from 'lucide-react';
import { HorizontalBars, LineChartSvg } from '../../components/ui/Charts.tsx';
import { StatCard, StatusBadge } from '../../components/ui/Shared.tsx';
import { authApi, type SafeUser } from '../../lib/api.ts';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api';

/* ─── backend shapes (match what the server returns) ──────────── */
interface AssessmentRow {
  id: number;
  title: string;
  description?: string;
  type?: string;
  difficulty?: string;
  status?: string;
  categoryName?: string;
  startAt?: string | null;
  endAt?: string | null;
  timeLimitMinutes?: number | null;
  attemptLimit?: number;
}

interface AttemptRow {
  id: number;
  assessmentId: number;
  studentId?: number;
  attemptNumber: number;
  status: string;
  startedAt?: string;
  submittedAt?: string | null;
  score: number | null;
  maxScore: number | null;
}

interface NotificationRow {
  id: number;
  title: string;
  message: string;
  isRead: boolean;
  createdAt?: string;
}

function unwrap<T>(raw: any): T[] {
  if (Array.isArray(raw)) return raw as T[];
  if (Array.isArray(raw?.items)) return raw.items as T[];
  if (Array.isArray(raw?.data)) return raw.data as T[];
  if (Array.isArray(raw?.results)) return raw.results as T[];
  return [];
}

function readToken(): string | null {
  try {
    return (
        localStorage.getItem('wasl.token') ||
        localStorage.getItem('wasl-token') ||
        localStorage.getItem('token') ||
        null
    );
  } catch {
    return null;
  }
}

async function apiFetch<T>(path: string): Promise<T> {
  const token = readToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, { headers, credentials: 'include' });
  if (!res.ok) throw new Error(`${path} → ${res.status}`);
  return (await res.json()) as T;
}

async function loadAttempts(userId: number): Promise<AttemptRow[]> {
  try {
    const raw = await apiFetch<any>('/attempts/mine');
    return unwrap<AttemptRow>(raw);
  } catch {
    try {
      const raw = await apiFetch<any>('/attempts');
      const list = unwrap<AttemptRow>(raw);
      return list.filter((a) => a.studentId === undefined || a.studentId === userId);
    } catch {
      return [];
    }
  }
}

/* ─── component ─────────────────────────────────────────────────── */
export function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<SafeUser | null>(null);
  const [assessments, setAssessments] = useState<AssessmentRow[]>([]);
  const [attempts, setAttempts] = useState<AttemptRow[]>([]);
  const [notifications, setNotifications] = useState<NotificationRow[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const me = await authApi.me();
        if (cancelled) return;
        const meUser = me.user as SafeUser;
        setUser(meUser);

        const isStudent = meUser.role === 'STUDENT';
        const tasks: Promise<unknown>[] = [
          apiFetch<any>('/assessments'),
          apiFetch<any>('/notifications'),
        ];
        if (isStudent) tasks.push(loadAttempts(meUser.id));

        const results = await Promise.allSettled(tasks);
        if (cancelled) return;

        const [aR, nR, atR] = results;
        if (aR.status === 'fulfilled') setAssessments(unwrap<AssessmentRow>(aR.value));
        if (nR.status === 'fulfilled') setNotifications(unwrap<NotificationRow>(nR.value));
        if (atR && atR.status === 'fulfilled') setAttempts(atR.value as AttemptRow[]);
      } catch (e) {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : 'Failed to load dashboard.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const available = useMemo(
      () => assessments.filter((a) => a.status === 'PUBLISHED'),
      [assessments]
  );

  const upcoming = useMemo(() => {
    const now = Date.now();
    return assessments.filter(
        (a) => a.status === 'PUBLISHED' && a.startAt && new Date(a.startAt).getTime() > now
    );
  }, [assessments]);

  const graded = useMemo(
      () =>
          attempts
              .filter(
                  (a) => a.status === 'GRADED' && a.score !== null && a.maxScore && a.maxScore > 0
              )
              .sort(
                  (a, b) =>
                      new Date(a.startedAt || '').getTime() - new Date(b.startedAt || '').getTime()
              ),
      [attempts]
  );

  const avgScore = graded.length
      ? Math.round(
      (graded.reduce((s, a) => s + (a.score! / a.maxScore!) * 100, 0) / graded.length) * 10
  ) / 10
      : null;

  const unread = notifications.filter((n) => !n.isRead).length;

  const titleById = useMemo(() => {
    const m = new Map<number, string>();
    for (const a of assessments) m.set(a.id, a.title);
    return m;
  }, [assessments]);

  const scoreSeries = useMemo(() => {
    const recent = graded.slice(-8);
    return {
      labels: recent.map((a) => {
        const t = titleById.get(a.assessmentId) || `#${a.assessmentId}`;
        return t.length > 12 ? t.slice(0, 10) + '…' : t;
      }),
      values: recent.map((a) => Math.round((a.score! / a.maxScore!) * 100)),
    };
  }, [graded, titleById]);

  const perAssessment = useMemo(() => {
    if (!graded.length) return [];
    const totals = new Map<number, { earned: number; max: number }>();
    for (const att of graded) {
      const cur = totals.get(att.assessmentId) ?? { earned: 0, max: 0 };
      cur.earned += att.score!;
      cur.max += att.maxScore!;
      totals.set(att.assessmentId, cur);
    }
    return Array.from(totals.entries())
        .map(([id, { earned, max }]) => ({
          label: titleById.get(id) || `Assessment #${id}`,
          value: max > 0 ? Math.round((earned / max) * 100) : 0,
        }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 5);
  }, [graded, titleById]);

  if (loading) {
    return (
        <div
            className="wasl-card-flat p-8 text-center text-[13px]"
            style={{ color: 'var(--muted)' }}
        >
          Loading your dashboard…
        </div>
    );
  }

  if (error) {
    return (
        <div className="wasl-card-flat p-8 text-center space-y-3">
          <div className="text-[15px] font-semibold" style={{ color: 'var(--ink)' }}>
            {error}
          </div>
          <Link to="/login" className="wasl-btn-primary inline-flex">
            Go to login <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
    );
  }

  if (!user) return null;

  const firstName = user.displayName.split(' ')[0] || user.displayName;
  const isStudent = user.role === 'STUDENT';

  return (
      <div className="space-y-6 animate-rise">
        {/* Welcome Hero — real user */}
        <section
            className="wasl-card p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative overflow-hidden"
            style={{ background: 'linear-gradient(125deg, var(--surface) 55%, var(--brand-soft) 100%)' }}
        >
          <div className="min-w-0 max-w-2xl">
            <div
                className="text-[11px] font-bold uppercase tracking-[0.15em] mb-2"
                style={{ color: 'var(--brand)' }}
            >
              {isStudent ? 'Learner Dashboard' : `${user.role} Dashboard`}
              {user.organization ? ` · ${user.organization}` : ''}
            </div>
            <h1
                className="font-display text-[36px] sm:text-[44px] leading-[1.04] font-normal"
                style={{ color: 'var(--ink)' }}
            >
              Welcome back, <em className="serif-em">{firstName}</em>.
            </h1>
            <p className="mt-2 text-[14.5px]" style={{ color: 'var(--muted)' }}>
              {attempts.length === 0
                  ? `Your account is active. You have ${available.length} published assessment${available.length === 1 ? '' : 's'} ready to start.`
                  : `You have completed ${attempts.length} attempt${attempts.length === 1 ? '' : 's'} across ${available.length} open assessment${available.length === 1 ? '' : 's'}.`}
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link to="/assessments" className="wasl-btn-primary">
                <FileText className="w-4 h-4" /> Browse Assessments
              </Link>
              <Link to="/profile" className="wasl-btn-ghost">
                View Profile <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 shrink-0 lg:w-[270px]">
            <div
                className="rounded-xl p-3.5 border"
                style={{ background: 'var(--surface)', borderColor: 'var(--line)' }}
            >
              <div
                  className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider"
                  style={{ color: 'var(--brand)' }}
              >
                <FileText className="w-3.5 h-3.5" /> Available
              </div>
              <div className="font-display text-[30px] leading-tight mt-1 tabular-nums">
                {available.length}
              </div>
            </div>
            <div
                className="rounded-xl p-3.5 border"
                style={{ background: 'var(--surface)', borderColor: 'var(--line)' }}
            >
              <div
                  className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider"
                  style={{ color: 'var(--signal)' }}
              >
                <Bell className="w-3.5 h-3.5" /> Unread
              </div>
              <div className="font-display text-[30px] leading-tight mt-1 tabular-nums">
                {unread}
              </div>
            </div>
          </div>
        </section>

        {/* KPI cards — real counts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
              label="Available assessments"
              value={String(available.length)}
              sub="published"
          />
          <StatCard label="Upcoming" value={String(upcoming.length)} sub="scheduled" />
          <StatCard
              label="Your attempts"
              value={String(attempts.length)}
              sub={attempts.length > 0 ? 'recorded' : 'none yet'}
          />
          <StatCard
              label="Average score"
              value={avgScore !== null ? `${avgScore}%` : '—'}
              sub={graded.length > 0 ? `across ${graded.length} graded` : 'no graded attempts'}
          />
        </div>

        {/* Charts — ONLY if user has graded attempts */}
        {graded.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <section className="wasl-card-flat p-5 lg:col-span-2">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h2 className="font-display text-[26px] leading-tight">
                      Assessment Performance
                    </h2>
                    <p className="text-[12.5px]" style={{ color: 'var(--muted)' }}>
                      Your last {Math.min(graded.length, 8)} graded attempts
                    </p>
                  </div>
                  <StatusBadge tone="success">
                    <TrendingUp className="w-3.5 h-3.5" /> {graded.length} graded
                  </StatusBadge>
                </div>
                <LineChartSvg
                    labels={scoreSeries.labels}
                    values={scoreSeries.values}
                    suffix="%"
                />
              </section>
              <section className="wasl-card-flat p-5">
                <h2 className="font-display text-[26px] leading-tight mb-4">
                  Best Assessment Scores
                </h2>
                <HorizontalBars items={perAssessment} />
              </section>
            </div>
        )}

        {/* Available Assessments + Your Attempts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <section className="wasl-card-flat p-5 lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-display text-[26px] leading-tight">
                  Available Assessments
                </h2>
                <p className="text-[12.8px]" style={{ color: 'var(--muted)' }}>
                  Published and open for attempts
                </p>
              </div>
              <Link
                  to="/assessments"
                  className="text-[13px] font-semibold inline-flex items-center gap-1"
                  style={{ color: 'var(--brand)' }}
              >
                See all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {available.length === 0 ? (
                <div
                    className="text-[13px] p-4 rounded-xl border text-center"
                    style={{
                      color: 'var(--muted)',
                      background: 'var(--surface-2)',
                      borderColor: 'var(--line)',
                    }}
                >
                  No assessments are open right now.
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {available.slice(0, 4).map((a) => (
                      <Link
                          key={a.id}
                          to={`/assessments?id=${a.id}`}
                          className="group flex items-center gap-3.5 rounded-xl border p-3 hover:border-[var(--brand)] transition-colors"
                          style={{ background: 'var(--surface-2)', borderColor: 'var(--line)' }}
                      >
                        <div
                            className="w-10 h-10 rounded-lg grid place-items-center shrink-0"
                            style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}
                        >
                          <FileText className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div
                              className="text-[13.5px] font-semibold truncate"
                              style={{ color: 'var(--ink)' }}
                          >
                            {a.title}
                          </div>
                          <div
                              className="text-[12px] truncate"
                              style={{ color: 'var(--muted)' }}
                          >
                            {a.categoryName || a.difficulty || a.type || 'Assessment'}
                            {a.timeLimitMinutes ? ` · ${a.timeLimitMinutes} min` : ''}
                          </div>
                        </div>
                        <ArrowRight
                            className="w-4 h-4 shrink-0"
                            style={{ color: 'var(--muted)' }}
                        />
                      </Link>
                  ))}
                </div>
            )}
          </section>

          <section className="wasl-card-flat p-5 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-[26px] leading-tight">Your Attempts</h2>
              <Clock className="w-4 h-4" style={{ color: 'var(--muted)' }} />
            </div>

            {attempts.length === 0 ? (
                <div
                    className="text-[13px] p-4 rounded-xl border text-center flex-1 grid place-items-center"
                    style={{
                      color: 'var(--muted)',
                      background: 'var(--surface-2)',
                      borderColor: 'var(--line)',
                    }}
                >
                  No attempts yet. Start an assessment to record your first score.
                </div>
            ) : (
                <div className="space-y-2.5">
                  {attempts.slice(0, 5).map((att) => (
                      <div
                          key={att.id}
                          className="flex items-center gap-3 rounded-xl border p-3"
                          style={{ background: 'var(--surface-2)', borderColor: 'var(--line)' }}
                      >
                        <div
                            className="w-10 h-10 rounded-lg grid place-items-center shrink-0"
                            style={{
                              background:
                                  att.status === 'GRADED' ? 'var(--success-soft)' : 'var(--brand-soft)',
                              color:
                                  att.status === 'GRADED' ? 'var(--success)' : 'var(--brand)',
                            }}
                        >
                          {att.status === 'GRADED' ? (
                              <CheckCircle2 className="w-4 h-4" />
                          ) : (
                              <Clock className="w-4 h-4" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div
                              className="text-[13px] font-semibold truncate"
                              style={{ color: 'var(--ink)' }}
                          >
                            {titleById.get(att.assessmentId) || `Assessment #${att.assessmentId}`}
                          </div>
                          <div
                              className="text-[11.5px] truncate"
                              style={{ color: 'var(--muted)' }}
                          >
                            Attempt #{att.attemptNumber} ·{' '}
                            {att.status === 'GRADED' &&
                            att.score !== null &&
                            att.maxScore !== null
                                ? `${att.score}/${att.maxScore} (${Math.round(
                                    (att.score / att.maxScore) * 100
                                )}%)`
                                : att.status.replace(/_/g, ' ')}
                          </div>
                        </div>
                      </div>
                  ))}
                </div>
            )}
          </section>
        </div>

        {/* Notifications */}
        <section className="wasl-card-flat p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-[26px] leading-tight">Notifications</h2>
              <p className="text-[12.8px]" style={{ color: 'var(--muted)' }}>
                Updates from your account and assessments
              </p>
            </div>
            <Bell className="w-4 h-4" style={{ color: 'var(--muted)' }} />
          </div>

          {notifications.length === 0 ? (
              <div
                  className="text-[13px] p-4 rounded-xl border text-center"
                  style={{
                    color: 'var(--muted)',
                    background: 'var(--surface-2)',
                    borderColor: 'var(--line)',
                  }}
              >
                You have no notifications yet.
              </div>
          ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {notifications.slice(0, 6).map((n) => (
                    <div
                        key={n.id}
                        className="rounded-xl p-3.5 border"
                        style={{ background: 'var(--surface-2)', borderColor: 'var(--line)' }}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <StatusBadge tone={n.isRead ? 'neutral' : 'brand'}>
                          {n.isRead ? 'Read' : 'New'}
                        </StatusBadge>
                        <span
                            className="text-[13px] font-semibold truncate"
                            style={{ color: 'var(--ink)' }}
                        >
                    {n.title}
                  </span>
                      </div>
                      <p className="text-[12.5px]" style={{ color: 'var(--muted)' }}>
                        {n.message}
                      </p>
                    </div>
                ))}
              </div>
          )}
        </section>
      </div>
  );
}