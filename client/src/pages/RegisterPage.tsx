import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Eye,
  EyeOff,
  Moon,
  Sun,
  UserPlus,
} from 'lucide-react';
import { BrandMark, ProgressBar } from '../components/ui/Shared.tsx';
import { useAuth, type UserRole } from '../context/AuthContext.tsx';
import { useTheme } from '../context/ThemeContext.tsx';
import { useToast } from '../context/ToastContext.tsx';

const ROLE_OPTIONS: {
  id: UserRole;
  label: string;
  orgLabel: string;
  orgPlaceholder: string;
  tagline: string;
  icon: typeof BookOpen;
  accent: string;
  highlights: string[];
}[] = [
  {
    id: 'learner',
    label: 'Learner',
    orgLabel: 'Learning Pathway / Campus',
    orgPlaceholder: 'e.g. Frontend pathway · School 21',
    tagline: 'Build verified engineering, data, and design skills with peers.',
    icon: BookOpen,
    accent: 'linear-gradient(135deg, #1D3E8F 0%, #5B7CFA 100%)',
    highlights: ['Personalized course recommendations', 'Timed assessments & portfolio builds', 'Career map matched to real jobs'],
  },
  {
    id: 'hr',
    label: 'HR Recruiter',
    orgLabel: 'Company / Organization',
    orgPlaceholder: 'e.g. TechCorp Labs',
    tagline: 'Hire faster from an opt-in pool of verified learners.',
    icon: Briefcase,
    accent: 'linear-gradient(135deg, #C6782B 0%, #E6A962 100%)',
    highlights: ['Publish open roles directly to learners', 'Kanban pipeline & interview tracker', 'Direct candidate outreach templates'],
  },
];

export function RegisterPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const { register } = useAuth();

  const initialRole = (['learner', 'hr'].includes(params.get('role') || '')
      ? params.get('role')
      : 'learner') as UserRole;

  const [role, setRole] = useState<UserRole>(initialRole);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [agree, setAgree] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const r = params.get('role');
    if (r === 'learner' || r === 'hr') {
      setRole(r);
    }
  }, [params]);

  const roleMeta = ROLE_OPTIONS.find((r) => r.id === role)!;

  const pwRules = [
    { label: '6+ characters', ok: password.length >= 6 },
    { label: 'Uppercase', ok: /[A-Z]/.test(password) },
    { label: 'Number', ok: /\d/.test(password) },
    { label: 'Symbol', ok: /[^A-Za-z0-9]/.test(password) },
  ];
  const pwScore = pwRules.filter((r) => r.ok).length * 25;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!agree) {
      setError('Please accept the platform terms to continue.');
      return;
    }
    if (password !== confirmPw) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    const res = await register({ name, email, password, role, organization });
    setBusy(false);
    if (!res.ok) {
      setError(res.error || 'Could not create account.');
      return;
    }
    showToast(`Account created! Welcome to WASL, ${name.trim().split(' ')[0]}.`, 'success');
    navigate(res.redirectTo || '/dashboard');
  };

  return (
      <div className="min-h-screen flex flex-col" style={{ background: 'var(--paper)', color: 'var(--ink)' }}>
        {/* Top strip */}
        <header className="w-full max-w-[1240px] mx-auto px-5 sm:px-8 py-4 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2 text-[13.5px] font-medium hover:text-[var(--brand)]" style={{ color: 'var(--muted)' }}>
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>
          <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="grid h-9 w-9 place-items-center rounded-lg border"
              style={{ background: 'var(--surface)', borderColor: 'var(--line-strong)', color: 'var(--ink-2)' }}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </header>

        <main className="flex-1 flex items-center justify-center px-5 sm:px-8 py-6">
          <div
              className="w-full max-w-[1060px] grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr] overflow-hidden rounded-3xl border shadow-xl animate-rise"
              style={{ background: 'var(--surface)', borderColor: 'var(--line)', boxShadow: 'var(--shadow-card)' }}
          >
            {/* Editorial Left Panel */}
            <div className="p-8 sm:p-10 text-white flex flex-col justify-between gap-8" style={{ background: roleMeta.accent }}>
              <Link to="/" className="inline-flex items-center gap-2.5 text-white">
                <div className="bg-white/15 backdrop-blur rounded-xl p-1.5">
                  <BrandMark className="w-7 h-7 !text-white" />
                </div>
                <div className="flex flex-col leading-none">
                  <b className="text-[15px] font-bold tracking-[0.22em]">WASL</b>
                  <small className="mt-1 text-[9.5px] uppercase tracking-[0.14em] opacity-85">
                    Create Account
                  </small>
                </div>
              </Link>

              <div className="space-y-4">
              <span className="inline-flex rounded-md bg-white/20 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.14em]">
                {roleMeta.label} Onboarding
              </span>
                <h1 className="font-display text-[38px] sm:text-[44px] leading-[1.05] font-normal">
                  Join WASL as a <em className="italic opacity-95">{roleMeta.label}</em>.
                </h1>
                <p className="text-[14.5px] opacity-90 leading-relaxed">{roleMeta.tagline}</p>
                <ul className="space-y-2.5 pt-2 text-[13.5px]">
                  {roleMeta.highlights.map((h) => (
                      <li key={h} className="flex items-center gap-2.5">
                        <CheckCircle2 className="w-4 h-4 shrink-0 opacity-95" />
                        <span>{h}</span>
                      </li>
                  ))}
                </ul>
              </div>

              <div className="text-[12px] opacity-80">
                © {new Date().getFullYear()} WASL · Developed by <strong className="tracking-[0.06em]">SHAHZADA MOON</strong>
              </div>
            </div>

            {/* Form Right Panel */}
            <div className="p-7 sm:p-10 space-y-5">
              <div>
                <h2 className="font-display text-[32px] leading-tight">Create your account</h2>
                <p className="text-[13.5px] mt-1" style={{ color: 'var(--muted)' }}>
                  Pick your workspace role and finish setup in seconds.
                </p>
              </div>

              {/* Role Selector */}
              <div className="grid grid-cols-2 gap-2">
                {ROLE_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = role === opt.id;
                  return (
                      <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setRole(opt.id);
                            setError('');
                          }}
                          className="rounded-xl border py-2.5 px-2 flex flex-col items-center gap-1.5 text-[12.2px] font-semibold transition-all"
                          style={{
                            background: active ? 'var(--brand-soft)' : 'var(--surface-2)',
                            borderColor: active ? 'var(--brand)' : 'var(--line)',
                            color: active ? 'var(--brand-deep)' : 'var(--muted)',
                          }}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{opt.id === 'hr' ? 'HR' : opt.label}</span>
                      </button>
                  );
                })}
              </div>

              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[12px] font-semibold mb-1" style={{ color: 'var(--ink-2)' }}>
                      Full name
                    </label>
                    <input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Shahzada Moon"
                        className="wasl-input"
                        autoComplete="name"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold mb-1" style={{ color: 'var(--ink-2)' }}>
                      Email address
                    </label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@wasl.app"
                        className="wasl-input"
                        autoComplete="email"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-semibold mb-1" style={{ color: 'var(--ink-2)' }}>
                    {roleMeta.orgLabel}
                  </label>
                  <input
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder={roleMeta.orgPlaceholder}
                      className="wasl-input"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[12px] font-semibold mb-1" style={{ color: 'var(--ink-2)' }}>
                      Password
                    </label>
                    <div className="relative">
                      <input
                          type={showPw ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Create password"
                          className="wasl-input pr-9"
                          autoComplete="new-password"
                      />
                      <button
                          type="button"
                          onClick={() => setShowPw((s) => !s)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2"
                          style={{ color: 'var(--muted)' }}
                          aria-label="Toggle password visibility"
                      >
                        {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold mb-1" style={{ color: 'var(--ink-2)' }}>
                      Confirm password
                    </label>
                    <input
                        type={showPw ? 'text' : 'password'}
                        value={confirmPw}
                        onChange={(e) => setConfirmPw(e.target.value)}
                        placeholder="Repeat password"
                        className="wasl-input"
                        autoComplete="new-password"
                    />
                  </div>
                </div>

                {password.length > 0 && (
                    <div className="space-y-1.5">
                      <ProgressBar
                          value={pwScore}
                          height={5}
                          tone={pwScore >= 75 ? 'success' : pwScore >= 50 ? 'signal' : 'danger'}
                      />
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11.5px]">
                        {pwRules.map((r) => (
                            <span
                                key={r.label}
                                className="inline-flex items-center gap-1"
                                style={{ color: r.ok ? 'var(--success)' : 'var(--faint)' }}
                            >
                        <CheckCircle2 className="w-3 h-3" /> {r.label}
                      </span>
                        ))}
                      </div>
                    </div>
                )}

                <label className="flex items-start gap-2 text-[12.5px] cursor-pointer pt-1" style={{ color: 'var(--muted)' }}>
                  <input
                      type="checkbox"
                      checked={agree}
                      onChange={(e) => setAgree(e.target.checked)}
                      className="mt-0.5 accent-[var(--brand)]"
                  />
                  <span>
                  I agree to the WASL platform guidelines and understand my account is saved locally in this browser.
                </span>
                </label>

                {error && (
                    <div
                        role="alert"
                        className="rounded-xl border px-3.5 py-2.5 text-[12.8px] font-medium"
                        style={{ background: 'var(--danger-soft)', borderColor: 'transparent', color: 'var(--danger)' }}
                    >
                      {error}
                    </div>
                )}

                <button type="submit" disabled={busy} className="wasl-btn-primary w-full py-2.5 text-[14px]">
                  <UserPlus className="w-4 h-4" /> {busy ? 'Creating account…' : `Register as ${roleMeta.label}`}
                </button>
              </form>

              <div className="text-center text-[13px]" style={{ color: 'var(--muted)' }}>
                Already have an account?{' '}
                <Link to={`/login?role=${role}`} className="font-semibold hover:underline" style={{ color: 'var(--brand)' }}>
                  Sign in
                </Link>
              </div>
            </div>
          </div>
        </main>
      </div>
  );
}