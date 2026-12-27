import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Eye,
  EyeOff,
  LogIn,
  Moon,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { BrandMark, StatusBadge } from '../components/ui/Shared.tsx';
import { getDemoCredentials, useAuth, type UserRole } from '../context/AuthContext.tsx';
import { useTheme } from '../context/ThemeContext.tsx';
import { useToast } from '../context/ToastContext.tsx';

const ROLE_OPTIONS: {
  id: UserRole;
  label: string;
  tagline: string;
  icon: typeof BookOpen;
  accent: string;
  highlights: string[];
}[] = [
  {
    id: 'learner',
    label: 'Learner',
    tagline: 'Access courses, timed assessments, projects, shorts & career paths.',
    icon: BookOpen,
    accent: 'linear-gradient(135deg, #1D3E8F 0%, #5B7CFA 100%)',
    highlights: ['Continue chapters with saved progress', 'Take quizzes & earn peer points', 'Showcase projects to HR teams'],
  },
  {
    id: 'hr',
    label: 'HR Recruiter',
    tagline: 'Post jobs, manage the hiring pipeline & contact verified talent.',
    icon: Briefcase,
    accent: 'linear-gradient(135deg, #C6782B 0%, #E6A962 100%)',
    highlights: ['Drag-and-drop candidate pipeline', 'Filter opt-in learners by skill', 'Schedule interviews & export reports'],
  },
  {
    id: 'admin',
    label: 'Admin',
    tagline: 'Govern users, catalogues, moderation queues & system audit logs.',
    icon: ShieldCheck,
    accent: 'linear-gradient(135deg, #B3261E 0%, #E27D60 100%)',
    highlights: ['Full CRUD for platform catalogues', 'Resolve community moderation flags', 'Track growth analytics & audit trail'],
  },
];

export function LoginPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const { login, demoSignIn } = useAuth();

  const initialRole = (['learner', 'hr', 'admin'].includes(params.get('role') || '')
    ? params.get('role')
    : 'learner') as UserRole;

  const [role, setRole] = useState<UserRole>(initialRole);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const r = params.get('role');
    if (r === 'learner' || r === 'hr' || r === 'admin') {
      setRole(r);
    }
  }, [params]);

  const roleMeta = ROLE_OPTIONS.find((r) => r.id === role)!;
  const demo = getDemoCredentials(role);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    const res = await login(email, password, role);
    setBusy(false);
    if (!res.ok) {
      setError(res.error || 'Could not sign in.');
      return;
    }
    showToast(`Welcome back! Signed in to ${roleMeta.label} portal.`, 'success');
    navigate(res.redirectTo || '/dashboard');
  };

  const handleQuickDemo = () => {
    const dest = demoSignIn(role);
    showToast(`Signed in as demo ${roleMeta.label}.`, 'success');
    navigate(dest);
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
        <div className="w-full max-w-[1040px] grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr] overflow-hidden rounded-3xl border shadow-xl animate-rise" style={{ background: 'var(--surface)', borderColor: 'var(--line)', boxShadow: 'var(--shadow-card)' }}>
          {/* Editorial Left Panel */}
          <div className="p-8 sm:p-10 text-white flex flex-col justify-between gap-8" style={{ background: roleMeta.accent }}>
            <Link to="/" className="inline-flex items-center gap-2.5 text-white">
              <div className="bg-white/15 backdrop-blur rounded-xl p-1.5">
                <BrandMark className="w-7 h-7 !text-white" />
              </div>
              <div className="flex flex-col leading-none">
                <b className="text-[15px] font-bold tracking-[0.22em]">WASL</b>
                <small className="mt-1 text-[9.5px] uppercase tracking-[0.14em] opacity-85">
                  Unified Platform
                </small>
              </div>
            </Link>

            <div className="space-y-4">
              <span className="inline-flex rounded-md bg-white/20 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.14em]">
                {roleMeta.label} Workspace
              </span>
              <h1 className="font-display text-[40px] sm:text-[46px] leading-[1.04] font-normal">
                Sign in to continue your <em className="italic opacity-95">journey</em>.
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
          <div className="p-7 sm:p-10 flex flex-col justify-center space-y-6">
            <div>
              <h2 className="font-display text-[32px] leading-tight">Welcome back</h2>
              <p className="text-[13.5px] mt-1" style={{ color: 'var(--muted)' }}>
                Select your role and enter your account credentials.
              </p>
            </div>

            {/* Role Selector */}
            <div className="grid grid-cols-3 gap-2">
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

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[12px] font-semibold mb-1.5" style={{ color: 'var(--ink-2)' }}>
                  Email address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={demo.email}
                  className="wasl-input"
                  autoComplete="email"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[12px] font-semibold" style={{ color: 'var(--ink-2)' }}>
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setEmail(demo.email);
                      setPassword(demo.password);
                      showToast('Demo credentials filled!');
                    }}
                    className="text-[11.5px] font-semibold hover:underline"
                    style={{ color: 'var(--brand)' }}
                  >
                    Fill demo credentials
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="wasl-input pr-10"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                    style={{ color: 'var(--muted)' }}
                    aria-label="Toggle password visibility"
                  >
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-2 text-[12.8px] cursor-pointer" style={{ color: 'var(--muted)' }}>
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="accent-[var(--brand)]"
                />
                <span>Keep me signed in on this browser</span>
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
                <LogIn className="w-4 h-4" /> {busy ? 'Signing in…' : `Sign In as ${roleMeta.label}`}
              </button>
            </form>

            {/* Quick Demo Box */}
            <div
              className="rounded-xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
              style={{ background: 'var(--surface-2)', borderColor: 'var(--line)' }}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <StatusBadge tone="brand">Demo</StatusBadge>
                  <span className="text-[12px] font-semibold truncate">{demo.email}</span>
                </div>
                <div className="text-[11px] mt-0.5" style={{ color: 'var(--faint)' }}>
                  Explore {roleMeta.label} dashboard instantly
                </div>
              </div>
              <button type="button" onClick={handleQuickDemo} className="wasl-btn-ghost py-1.5 px-3 text-[12.5px] shrink-0">
                Quick Sign-In
              </button>
            </div>

            <div className="text-center text-[13px]" style={{ color: 'var(--muted)' }}>
              New to WASL?{' '}
              <Link to={`/register?role=${role}`} className="font-semibold hover:underline" style={{ color: 'var(--brand)' }}>
                Create a {roleMeta.label} account
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
