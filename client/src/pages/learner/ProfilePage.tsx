import { useState } from 'react';
import { Camera, CheckCircle2, Eye, EyeOff, ShieldAlert } from 'lucide-react';
import { ConfirmModal } from '../../components/ui/Modal.tsx';
import { PageHeader, ProgressBar, StatCard, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg,#1D3E8F,#6C8BF5)',
  'linear-gradient(135deg,#C6782B,#E9B478)',
  'linear-gradient(135deg,#1D7A4C,#52B788)',
  'linear-gradient(135deg,#3A0CA3,#7209B7)',
];

export function ProfilePage() {
  const { showToast } = useToast();
  const [gradIdx, setGradIdx] = useState(0);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('Amina Yusuf');
  const [headline, setHeadline] = useState('Frontend Developer Learner · School 21');
  const [location, setLocation] = useState('Samarkand, Uzbekistan');
  const [bio, setBio] = useState('Building accessible React & TypeScript interfaces backed by clean relational schemas.');
  const [showPw, setShowPw] = useState(false);
  const [newPw, setNewPw] = useState('');
  const [deleteOpen, setDeleteOpen] = useState(false);

  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || 'AY';

  const pwRules = [
    { label: 'At least 8 characters', ok: newPw.length >= 8 },
    { label: 'One uppercase letter', ok: /[A-Z]/.test(newPw) },
    { label: 'One number', ok: /\d/.test(newPw) },
    { label: 'One symbol (!@#$%)', ok: /[^A-Za-z0-9]/.test(newPw) },
  ];
  const pwScore = pwRules.filter((r) => r.ok).length * 25;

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
            <div className="w-20 h-20 rounded-2xl grid place-items-center text-white text-[26px] font-bold shadow-md" style={{ background: AVATAR_GRADIENTS[gradIdx] }}>
              {initials}
            </div>
            <button
              type="button"
              onClick={() => {
                setGradIdx((i) => (i + 1) % AVATAR_GRADIENTS.length);
                showToast('Avatar theme updated.');
              }}
              className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full border grid place-items-center shadow"
              style={{ background: 'var(--surface)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
              aria-label="Change avatar gradient"
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
          </div>
          <div>
            <h2 className="font-display text-[32px] leading-tight">{name}</h2>
            <p className="text-[13.5px]" style={{ color: 'var(--muted)' }}>{headline} · {location}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <StatusBadge tone="brand">amina@wasl.app</StatusBadge>
              <StatusBadge tone="success">Opt-in Talent Pool</StatusBadge>
            </div>
          </div>
        </div>
        <button type="button" onClick={() => setEditing((e) => !e)} className={editing ? 'wasl-btn-primary' : 'wasl-btn-ghost'}>
          {editing ? 'Done Editing' : 'Edit Profile'}
        </button>
      </section>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Courses" value="6" sub="enrolled" />
        <StatCard label="Assessments" value="89%" sub="average score" />
        <StatCard label="Peer Reviews" value="11" sub="completed" />
        <StatCard label="Shorts Views" value="7.9k" sub="creator studio" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="wasl-card-flat p-6 space-y-4">
          <h3 className="font-display text-[25px] leading-tight">Personal Information</h3>
          <div className="space-y-3.5">
            <div>
              <label className="block text-[12px] font-semibold mb-1">Full Name</label>
              <input value={name} disabled={!editing} onChange={(e) => setName(e.target.value)} className="wasl-input disabled:opacity-70" />
            </div>
            <div>
              <label className="block text-[12px] font-semibold mb-1">Headline</label>
              <input value={headline} disabled={!editing} onChange={(e) => setHeadline(e.target.value)} className="wasl-input disabled:opacity-70" />
            </div>
            <div>
              <label className="block text-[12px] font-semibold mb-1">Location</label>
              <input value={location} disabled={!editing} onChange={(e) => setLocation(e.target.value)} className="wasl-input disabled:opacity-70" />
            </div>
            <div>
              <label className="block text-[12px] font-semibold mb-1">Bio</label>
              <textarea rows={3} value={bio} disabled={!editing} onChange={(e) => setBio(e.target.value)} className="wasl-input resize-none disabled:opacity-70" />
            </div>
            {editing && (
              <button
                type="button"
                onClick={() => {
                  setEditing(false);
                  showToast('Profile saved.', 'success');
                }}
                className="wasl-btn-primary"
              >
                Save Changes
              </button>
            )}
          </div>
        </section>

        <div className="space-y-5">
          <section className="wasl-card-flat p-6 space-y-4">
            <h3 className="font-display text-[25px] leading-tight">Password Management</h3>
            <div className="relative">
              <input
                type={showPw ? 'text' : 'password'}
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                placeholder="Enter a new strong password…"
                className="wasl-input pr-10"
              />
              <button type="button" onClick={() => setShowPw((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted)' }} aria-label="Toggle visibility">
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <ProgressBar value={pwScore} tone={pwScore >= 75 ? 'success' : pwScore >= 50 ? 'signal' : 'danger'} />
            <div className="grid grid-cols-2 gap-2 text-[12px]">
              {pwRules.map((r) => (
                <div key={r.label} className="flex items-center gap-1.5" style={{ color: r.ok ? 'var(--success)' : 'var(--muted)' }}>
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> {r.label}
                </div>
              ))}
            </div>
            <button
              type="button"
              disabled={pwScore < 100}
              onClick={() => {
                setNewPw('');
                showToast('Password updated securely.', 'success');
              }}
              className="wasl-btn-primary"
            >
              Update Password
            </button>
          </section>

          <section className="wasl-card-flat p-6 border" style={{ borderColor: 'var(--danger-soft)' }}>
            <div className="flex items-center gap-2 font-semibold text-[14.5px]" style={{ color: 'var(--danger)' }}>
              <ShieldAlert className="w-4 h-4" /> Danger Zone
            </div>
            <p className="text-[13px] mt-1.5 mb-4" style={{ color: 'var(--muted)' }}>
              Deleting your account permanently removes your assessment history and portfolio links.
            </p>
            <button type="button" onClick={() => setDeleteOpen(true)} className="wasl-btn-danger">
              Delete Account
            </button>
          </section>
        </div>
      </div>

      <ConfirmModal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => showToast('Account deletion cancelled in preview mode.', 'danger')}
        title="Delete WASL account?"
        message="This action is permanent and removes all saved courses, submissions, and peer points."
        confirmLabel="Permanently Delete"
        requireText="DELETE"
      />
    </div>
  );
}
