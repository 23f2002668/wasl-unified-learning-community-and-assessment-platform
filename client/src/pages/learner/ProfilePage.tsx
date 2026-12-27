import { useEffect, useState } from 'react';
import { Camera, CheckCircle2, Eye, EyeOff, Loader2, ShieldAlert } from 'lucide-react';
import { ConfirmModal } from '../../components/ui/Modal.tsx';
import { PageHeader, ProgressBar, StatCard, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';

interface ProfileUser {
  id: number;
  email: string;
  role: string;
  status: string;
  displayName: string;
  bio: string;
  avatarUrl: string | null;
  location: string | null;
  organization: string | null;
  skills: string[];
  initials: string;
  lastLoginAt: string | null;
  createdAt: string;
}

interface ProfileStats {
  coursesEnrolled: number;
  assessmentsAttempted: number;
  assessmentsCompleted: number;
  averageScore: number | null;
  peerReviewsCompleted: number;
}

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg,#1D3E8F,#6C8BF5)',
  'linear-gradient(135deg,#C6782B,#E9B478)',
  'linear-gradient(135deg,#1D7A4C,#52B788)',
  'linear-gradient(135deg,#3A0CA3,#7209B7)',
];

function getToken(): string | null {
  return localStorage.getItem('wasl.token');
}

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getToken();
  const res = await fetch(path, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
  });
  if (res.status === 401) {
    localStorage.removeItem('wasl_token');
    localStorage.removeItem('token');
    window.location.href = '/login';
    throw new Error('Session expired');
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { error?: string }).error || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

function roleTone(role: string): 'brand' | 'success' | 'signal' | 'danger' {
  if (role === 'ADMIN') return 'danger';
  if (role === 'EDUCATOR') return 'brand';
  if (role === 'HR') return 'signal';
  return 'success';
}

export function ProfilePage() {
  const { showToast } = useToast();

  const [user, setUser] = useState<ProfileUser | null>(null);
  const [stats, setStats] = useState<ProfileStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form state — seeded from real data on load / edit toggle
  const [name, setName] = useState('');
  const [headline, setHeadline] = useState('');
  const [location, setLocation] = useState('');
  const [bio, setBio] = useState('');

  // Password state
  const [showPw, setShowPw] = useState(false);
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [changingPw, setChangingPw] = useState(false);

  // Delete state
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Avatar gradient is a purely local UI preference (no DB column)
  const [gradIdx, setGradIdx] = useState(() => {
    const saved = localStorage.getItem('wasl_avatar_grad');
    return saved ? Number.parseInt(saved, 10) || 0 : 0;
  });

  useEffect(() => {
    void loadAll();
  }, []);

  function seedFormFromUser(u: ProfileUser) {
    setName(u.displayName);
    setHeadline(u.organization ?? '');
    setLocation(u.location ?? '');
    setBio(u.bio);
  }

  async function loadAll() {
    setLoading(true);
    setError(null);
    try {
      const [meRes, statsRes] = await Promise.all([
        apiRequest<{ user: ProfileUser }>('/api/profile/me'),
        apiRequest<{ stats: ProfileStats }>('/api/profile/stats').catch(() => ({ stats: null })),
      ]);
      setUser(meRes.user);
      setStats(statsRes.stats as ProfileStats | null);
      seedFormFromUser(meRes.user);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  }

  const initials = user?.initials ?? 'WS';

  async function saveProfile() {
    setSaving(true);
    try {
      const res = await apiRequest<{ user: ProfileUser }>('/api/profile/me', {
        method: 'PATCH',
        body: JSON.stringify({
          displayName: name.trim(),
          bio: bio.trim(),
          location: location.trim() || null,
          organization: headline.trim() || null,
        }),
      });
      setUser(res.user);
      seedFormFromUser(res.user);
      setEditing(false);
      showToast('Profile saved.', 'success');
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Save failed', 'danger');
    } finally {
      setSaving(false);
    }
  }

  const pwRules = [
    { label: 'At least 8 characters', ok: newPw.length >= 8 },
    { label: 'One uppercase letter', ok: /[A-Z]/.test(newPw) },
    { label: 'One number', ok: /\d/.test(newPw) },
    { label: 'One symbol (!@#$%)', ok: /[^A-Za-z0-9]/.test(newPw) },
  ];
  const pwScore = pwRules.filter((r) => r.ok).length * 25;
  const pwReady = pwScore === 100 && currentPw.length > 0;

  async function changePassword() {
    if (!pwReady) return;
    setChangingPw(true);
    try {
      await apiRequest('/api/profile/password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword: currentPw, newPassword: newPw }),
      });
      setCurrentPw('');
      setNewPw('');
      showToast('Password updated securely.', 'success');
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Password change failed', 'danger');
    } finally {
      setChangingPw(false);
    }
  }

  async function deactivateAccount() {
    setDeleting(true);
    try {
      await apiRequest('/api/profile/account', { method: 'DELETE' });
      showToast('Account deactivated. Signing you out…', 'success');
      setTimeout(() => {
        localStorage.removeItem('wasl_token');
        localStorage.removeItem('token');
        window.location.href = '/login';
      }, 1200);
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Deactivation failed', 'danger');
    } finally {
      setDeleting(false);
      setDeleteOpen(false);
    }
  }

  function cycleAvatarGradient() {
    const next = (gradIdx + 1) % AVATAR_GRADIENTS.length;
    setGradIdx(next);
    localStorage.setItem('wasl_avatar_grad', String(next));
    showToast('Avatar theme updated.');
  }

  if (loading) {
    return (
        <div className="flex items-center justify-center h-[60vh]" style={{ color: 'var(--muted)' }}>
          <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading profile…
        </div>
    );
  }

  if (error || !user) {
    return (
        <div className="wasl-card p-6 space-y-3">
          <h2 className="font-display text-[24px]">Could not load profile</h2>
          <p style={{ color: 'var(--muted)' }}>{error ?? 'User not found'}</p>
          <button type="button" onClick={() => void loadAll()} className="wasl-btn-primary">
            Retry
          </button>
        </div>
    );
  }

  const subtitleParts = [user.organization, user.location].filter(Boolean);
  const subtitle = subtitleParts.length > 0 ? subtitleParts.join(' · ') : 'No organization or location set';

  return (
      <div className="space-y-6 animate-rise">
        <PageHeader
            eyebrow="Account & Identity"
            title="Learner"
            accent="Profile"
            subtitle="Manage how mentors, peers, and partner recruiters see your WASL profile."
        />

        {/* Profile Hero */}
        <section className="wasl-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div
                  className="w-20 h-20 rounded-2xl grid place-items-center text-white text-[26px] font-bold shadow-md"
                  style={{ background: AVATAR_GRADIENTS[gradIdx] }}
              >
                {initials}
              </div>
              <button
                  type="button"
                  onClick={cycleAvatarGradient}
                  className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full border grid place-items-center shadow"
                  style={{ background: 'var(--surface)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
                  aria-label="Change avatar gradient"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>
            <div>
              <h2 className="font-display text-[32px] leading-tight">{user.displayName}</h2>
              <p className="text-[13.5px]" style={{ color: 'var(--muted)' }}>
                {subtitle}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <StatusBadge tone="brand">{user.email}</StatusBadge>
                <StatusBadge tone={roleTone(user.role)}>{user.role}</StatusBadge>
                {user.status === 'SUSPENDED' && <StatusBadge tone="danger">Suspended</StatusBadge>}
              </div>
            </div>
          </div>
          <button
              type="button"
              onClick={() => {
                if (editing) {
                  void saveProfile();
                } else {
                  seedFormFromUser(user);
                  setEditing(true);
                }
              }}
              disabled={saving}
              className={editing ? 'wasl-btn-primary' : 'wasl-btn-ghost'}
          >
            {saving ? 'Saving…' : editing ? 'Save Changes' : 'Edit Profile'}
          </button>
        </section>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Courses" value={String(stats?.coursesEnrolled ?? 0)} sub="enrolled" />
          <StatCard
              label="Assessments"
              value={stats?.averageScore != null ? `${stats.averageScore}%` : '—'}
              sub="average score"
          />
          <StatCard
              label="Completed"
              value={String(stats?.assessmentsCompleted ?? 0)}
              sub="graded attempts"
          />
          <StatCard
              label="Peer Reviews"
              value={String(stats?.peerReviewsCompleted ?? 0)}
              sub="completed"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <section className="wasl-card-flat p-6 space-y-4">
            <h3 className="font-display text-[25px] leading-tight">Personal Information</h3>
            <div className="space-y-3.5">
              <div>
                <label className="block text-[12px] font-semibold mb-1">Full Name</label>
                <input
                    value={name}
                    disabled={!editing}
                    onChange={(e) => setName(e.target.value)}
                    className="wasl-input disabled:opacity-70"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold mb-1">Organization</label>
                <input
                    value={headline}
                    disabled={!editing}
                    onChange={(e) => setHeadline(e.target.value)}
                    className="wasl-input disabled:opacity-70"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold mb-1">Location</label>
                <input
                    value={location}
                    disabled={!editing}
                    onChange={(e) => setLocation(e.target.value)}
                    className="wasl-input disabled:opacity-70"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold mb-1">Bio</label>
                <textarea
                    rows={3}
                    value={bio}
                    disabled={!editing}
                    onChange={(e) => setBio(e.target.value)}
                    className="wasl-input resize-none disabled:opacity-70"
                />
              </div>
              {editing && (
                  <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={() => void saveProfile()}
                        disabled={saving}
                        className="wasl-btn-primary"
                    >
                      {saving ? 'Saving…' : 'Save Changes'}
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                          seedFormFromUser(user);
                          setEditing(false);
                        }}
                        disabled={saving}
                        className="wasl-btn-ghost"
                    >
                      Cancel
                    </button>
                  </div>
              )}
            </div>
          </section>

          <div className="space-y-5">
            <section className="wasl-card-flat p-6 space-y-4">
              <h3 className="font-display text-[25px] leading-tight">Password Management</h3>

              <div>
                <label className="block text-[12px] font-semibold mb-1">Current Password</label>
                <input
                    type="password"
                    value={currentPw}
                    onChange={(e) => setCurrentPw(e.target.value)}
                    placeholder="Enter your current password…"
                    className="wasl-input"
                    autoComplete="current-password"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold mb-1">New Password</label>
                <div className="relative">
                  <input
                      type={showPw ? 'text' : 'password'}
                      value={newPw}
                      onChange={(e) => setNewPw(e.target.value)}
                      placeholder="Enter a new strong password…"
                      className="wasl-input pr-10"
                      autoComplete="new-password"
                  />
                  <button
                      type="button"
                      onClick={() => setShowPw((s) => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2"
                      style={{ color: 'var(--muted)' }}
                      aria-label="Toggle visibility"
                  >
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <ProgressBar
                  value={pwScore}
                  tone={pwScore >= 75 ? 'success' : pwScore >= 50 ? 'signal' : 'danger'}
              />
              <div className="grid grid-cols-2 gap-2 text-[12px]">
                {pwRules.map((r) => (
                    <div
                        key={r.label}
                        className="flex items-center gap-1.5"
                        style={{ color: r.ok ? 'var(--success)' : 'var(--muted)' }}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> {r.label}
                    </div>
                ))}
              </div>
              <button
                  type="button"
                  disabled={!pwReady || changingPw}
                  onClick={() => void changePassword()}
                  className="wasl-btn-primary"
              >
                {changingPw ? 'Updating…' : 'Update Password'}
              </button>
            </section>

            <section
                className="wasl-card-flat p-6 border"
                style={{ borderColor: 'var(--danger-soft)' }}
            >
              <div
                  className="flex items-center gap-2 font-semibold text-[14.5px]"
                  style={{ color: 'var(--danger)' }}
              >
                <ShieldAlert className="w-4 h-4" /> Danger Zone
              </div>
              <p className="text-[13px] mt-1.5 mb-4" style={{ color: 'var(--muted)' }}>
                Deactivating your account suspends sign-in and hides you from the talent pool. Your
                assessment history is retained for audit purposes.
              </p>
              <button
                  type="button"
                  onClick={() => setDeleteOpen(true)}
                  className="wasl-btn-danger"
              >
                Deactivate Account
              </button>
            </section>
          </div>
        </div>

        <ConfirmModal
            open={deleteOpen}
            onClose={() => !deleting && setDeleteOpen(false)}
            onConfirm={() => void deactivateAccount()}
            title="Deactivate WASL account?"
            message="You will be signed out and unable to log in until an administrator reactivates your account."
            confirmLabel={deleting ? 'Deactivating…' : 'Deactivate Account'}
            requireText="DEACTIVATE"
        />
      </div>
  );
}