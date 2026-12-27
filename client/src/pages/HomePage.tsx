import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  FileCheck2,
  FolderKanban,
  Handshake,
  LayoutDashboard,
  Moon,
  Play,
  ShieldCheck,
  Sparkles,
  Sun,
  Users,
  Video,
  Zap,
} from 'lucide-react';
import { SiteFooter } from '../components/SiteFooter.tsx';
import { BrandMark, ProgressBar, StatusBadge } from '../components/ui/Shared.tsx';
import { getHomeRouteForRole, useAuth, type UserRole } from '../context/AuthContext.tsx';
import { useTheme } from '../context/ThemeContext.tsx';

const WORKSPACES: {
  role: UserRole;
  badge: string;
  title: string;
  accent: string;
  summary: string;
  points: string[];
  route: string;
  gradient: string;
  icon: typeof BookOpen;
}[] = [
  {
    role: 'learner',
    badge: 'Learner Portal · 18 Pages',
    title: 'Master skills with',
    accent: 'structure',
    summary: 'Follow curated chapters, take timed assessments, join the Quiz Arena, review peers, watch micro-learning shorts, and map your path to real jobs.',
    points: [
      'Enrolled courses & saved chapter progress',
      'Distraction-free exam runner & live timer',
      'Peer review rubrics & 1:1 point mentoring',
      'Skill radar, career map & matched roles',
    ],
    route: '/dashboard',
    gradient: 'linear-gradient(135deg, #1D3E8F 0%, #5B7CFA 100%)',
    icon: BookOpen,
  },
  {
    role: 'hr',
    badge: 'HR Recruiter Suite · 9 Pages',
    title: 'Discover talent',
    accent: 'verified',
    summary: 'Post open roles, move opt-in learners across a drag-and-drop hiring pipeline, schedule interviews, and review real project evidence before calling.',
    points: [
      '5-column drag-and-drop hiring pipeline',
      'Opt-in talent pool with assessment scores',
      'Built-in interview scheduler & outreach',
      'Hiring funnel analytics & PDF/CSV reports',
    ],
    route: '/hr',
    gradient: 'linear-gradient(135deg, #C6782B 0%, #E6A962 100%)',
    icon: Briefcase,
  },
  {
    role: 'admin',
    badge: 'Admin Console · 12 Pages',
    title: 'Govern the platform',
    accent: 'cleanly',
    summary: 'Monitor growth, curate every course, project, short, assessment, and job listing, triage moderation reports, and inspect full audit trails.',
    points: [
      'Unified CRUD tables for every catalogue',
      'Role-based user & access management',
      'Moderation queue & resolution workflow',
      'Analytics dashboard & security audit log',
    ],
    route: '/admin',
    gradient: 'linear-gradient(135deg, #B3261E 0%, #E27D60 100%)',
    icon: ShieldCheck,
  },
];

const PILLARS = [
  { icon: BookOpen, title: 'Guided Learning', desc: 'Chapters organized across video, PDFs, slides, podcasts, and hands-on labs with automatic browser progress tracking.' },
  { icon: FileCheck2, title: 'Timed Assessments', desc: 'Focused exam runner with countdown timer, keyboard shortcuts, question flagging, and detailed answer explanations.' },
  { icon: Zap, title: 'Quiz Arena', desc: 'Community-authored MCQ feed with instant feedback, streak bonuses, and a live weekly cohort leaderboard.' },
  { icon: FolderKanban, title: 'Projects & Portfolios', desc: 'Real-world briefs with milestone checklists, submission drawers, and verified work visible to hiring partners.' },
  { icon: Handshake, title: 'Peer Mentoring', desc: 'Earn points by reviewing peer projects and redeem them for 1:1 mentoring sessions across your cohort.' },
  { icon: Video, title: 'Micro-Learning Shorts', desc: 'Vertical 60-second video lessons with embedded playback, queues, and a creator studio to publish your own tips.' },
];

export function HomePage() {
  const { theme, toggleTheme } = useTheme();
  const { user, demoSignIn } = useAuth();
  const navigate = useNavigate();

  const openDemoPortal = (role: UserRole) => {
    const dest = demoSignIn(role);
    navigate(dest);
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--paper)', color: 'var(--ink)' }}>
      {/* Sticky Top Navbar */}
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-md"
        style={{ background: 'var(--glass)', borderColor: 'var(--line)' }}
      >
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 h-[68px] flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <BrandMark className="w-[30px] h-[30px]" />
            <div className="flex flex-col leading-none">
              <b className="text-[15px] font-bold tracking-[0.22em]">WASL</b>
              <small className="mt-1 text-[9px] font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--muted)' }}>
                Learning Platform
              </small>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-[13.5px] font-medium" style={{ color: 'var(--ink-2)' }}>
            <a href="#workspaces" className="hover:text-[var(--brand)] transition-colors">Workspaces</a>
            <a href="#features" className="hover:text-[var(--brand)] transition-colors">Features</a>
            <a href="#workflow" className="hover:text-[var(--brand)] transition-colors">How it works</a>
            <a href="#developer" className="hover:text-[var(--brand)] transition-colors">About</a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="grid h-9 w-9 place-items-center rounded-lg border transition-colors hover:border-[var(--brand)] hover:text-[var(--brand)]"
              style={{ background: 'var(--surface)', borderColor: 'var(--line-strong)', color: 'var(--ink-2)' }}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {user ? (
              <Link to={getHomeRouteForRole(user.role)} className="wasl-btn-primary py-2 px-4 text-[13px]">
                <LayoutDashboard className="w-3.5 h-3.5" /> Open {user.role.toUpperCase()}
              </Link>
            ) : (
              <>
                <Link to="/login" className="wasl-btn-ghost py-2 px-3.5 text-[13px] hidden sm:inline-flex">
                  Sign In
                </Link>
                <Link to="/register" className="wasl-btn-primary py-2 px-4 text-[13px]">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b" style={{ borderColor: 'var(--line)' }}>
          <div
            className="pointer-events-none absolute inset-0 opacity-60"
            style={{
              background:
                'radial-gradient(640px 320px at 85% 15%, var(--brand-wash), transparent 70%), radial-gradient(500px 260px at 10% 85%, var(--signal-soft), transparent 70%)',
            }}
          />
          <div className="relative max-w-[1240px] mx-auto px-5 sm:px-8 py-14 sm:py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] gap-10 lg:gap-12 items-center">
            <div className="space-y-6 animate-rise">
              <div className="inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em]" style={{ background: 'var(--surface)', borderColor: 'var(--line-strong)', color: 'var(--brand)' }}>
                <Sparkles className="w-3.5 h-3.5" /> Unified Learning · Community · Assessment
              </div>

              <h1 className="font-display text-[48px] sm:text-[62px] lg:text-[68px] leading-[1.02] tracking-tight font-normal">
                Where learning meets <em className="serif-em">community</em>, craft &amp; <em className="serif-em">career</em>.
              </h1>

              <p className="text-[15.5px] sm:text-[16.5px] max-w-xl leading-relaxed" style={{ color: 'var(--muted)' }}>
                WASL replaces fragmented study chats, notes, quizzes, and hiring sheets with one cohesive platform—featuring dedicated workspaces for <strong style={{ color: 'var(--ink)' }}>Learners</strong>, <strong style={{ color: 'var(--ink)' }}>HR Recruiters</strong>, and <strong style={{ color: 'var(--ink)' }}>Administrators</strong>.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link to="/register" className="wasl-btn-primary py-3 px-6 text-[14px]">
                  Create Free Account <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/login" className="wasl-btn-ghost py-3 px-6 text-[14px]">
                  Sign In to Portal
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-5 border-t max-w-lg" style={{ borderColor: 'var(--line)' }}>
                <div>
                  <div className="font-display text-[32px] leading-none tabular-nums">42</div>
                  <div className="text-[12px] mt-1" style={{ color: 'var(--muted)' }}>Interactive pages</div>
                </div>
                <div>
                  <div className="font-display text-[32px] leading-none tabular-nums">3</div>
                  <div className="text-[12px] mt-1" style={{ color: 'var(--muted)' }}>Role workspaces</div>
                </div>
                <div>
                  <div className="font-display text-[32px] leading-none tabular-nums">24/7</div>
                  <div className="text-[12px] mt-1" style={{ color: 'var(--muted)' }}>Light &amp; dark studio</div>
                </div>
              </div>
            </div>

            {/* Editorial Preview Card */}
            <div className="wasl-card p-6 space-y-5 animate-rise">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <BrandMark className="w-6 h-6" />
                  <span className="text-[12px] font-bold uppercase tracking-[0.14em]" style={{ color: 'var(--muted)' }}>
                    Live Workspace Preview
                  </span>
                </div>
                <StatusBadge tone="success">3 Roles Connected</StatusBadge>
              </div>

              {/* Learner snapshot */}
              <div className="rounded-xl border p-4 space-y-2.5" style={{ background: 'var(--surface-2)', borderColor: 'var(--line)' }}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-semibold text-[13.5px]">
                    <BookOpen className="w-4 h-4" style={{ color: 'var(--brand)' }} /> Learner Pathway
                  </div>
                  <span className="text-[12px] font-bold tabular-nums" style={{ color: 'var(--brand)' }}>82% goal</span>
                </div>
                <div className="text-[12.5px]" style={{ color: 'var(--muted)' }}>
                  SQL Fundamentals · Ch 6 Joins &amp; CTEs · 12-day streak
                </div>
                <ProgressBar value={82} height={6} />
              </div>

              {/* HR snapshot */}
              <div className="rounded-xl border p-4 flex items-center justify-between gap-3" style={{ background: 'var(--surface-2)', borderColor: 'var(--line)' }}>
                <div>
                  <div className="flex items-center gap-2 font-semibold text-[13.5px]">
                    <Briefcase className="w-4 h-4" style={{ color: 'var(--signal)' }} /> HR Pipeline
                  </div>
                  <div className="text-[12.5px] mt-0.5" style={{ color: 'var(--muted)' }}>
                    231 applicants · 45 shortlisted · 14 interviews
                  </div>
                </div>
                <StatusBadge tone="signal">Kanban</StatusBadge>
              </div>

              {/* Admin snapshot */}
              <div className="rounded-xl border p-4 flex items-center justify-between gap-3" style={{ background: 'var(--surface-2)', borderColor: 'var(--line)' }}>
                <div>
                  <div className="flex items-center gap-2 font-semibold text-[13.5px]">
                    <ShieldCheck className="w-4 h-4" style={{ color: 'var(--danger)' }} /> Admin Governance
                  </div>
                  <div className="text-[12.5px] mt-0.5" style={{ color: 'var(--muted)' }}>
                    4,812 users · 3 moderation items · 99.9% healthy
                  </div>
                </div>
                <StatusBadge tone="brand">Audit</StatusBadge>
              </div>

              <div className="pt-1 grid grid-cols-3 gap-2">
                {(['learner', 'hr', 'admin'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => openDemoPortal(r)}
                    className="wasl-btn-ghost py-2 text-[12px] font-semibold capitalize"
                  >
                    <Play className="w-3 h-3" /> {r}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Three Role-Based Workspaces */}
        <section id="workspaces" className="max-w-[1240px] mx-auto px-5 sm:px-8 py-16 sm:py-20">
          <div className="max-w-2xl mb-10">
            <div className="text-[10.5px] font-bold uppercase tracking-[0.15em] mb-2" style={{ color: 'var(--brand)' }}>
              Role-Based Access
            </div>
            <h2 className="font-display text-[36px] sm:text-[44px] leading-[1.06] font-normal">
              Three purpose-built <em className="serif-em">workspaces</em>.
            </h2>
            <p className="mt-2.5 text-[15px]" style={{ color: 'var(--muted)' }}>
              Register with your role to unlock the exact dashboard, navigation, and workflow designed for your responsibilities.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {WORKSPACES.map((ws) => {
              const Icon = ws.icon;
              return (
                <article key={ws.role} className="wasl-card-flat overflow-hidden flex flex-col hover:border-[var(--brand)] transition-colors">
                  <div className="p-5 text-white flex items-center justify-between" style={{ background: ws.gradient }}>
                    <span className="text-[11px] font-bold uppercase tracking-[0.12em] opacity-95">{ws.badge}</span>
                    <Icon className="w-5 h-5 opacity-95" />
                  </div>
                  <div className="p-6 flex-1 flex flex-col gap-4">
                    <div>
                      <h3 className="font-display text-[30px] leading-tight font-normal">
                        {ws.title} <em className="serif-em">{ws.accent}</em>
                      </h3>
                      <p className="mt-2 text-[13.5px] leading-relaxed" style={{ color: 'var(--muted)' }}>
                        {ws.summary}
                      </p>
                    </div>
                    <ul className="space-y-2 text-[13px] flex-1" style={{ color: 'var(--ink-2)' }}>
                      {ws.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" style={{ color: 'var(--success)' }} />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="pt-3 border-t flex items-center gap-2.5" style={{ borderColor: 'var(--line)' }}>
                      <Link to={`/register?role=${ws.role}`} className="wasl-btn-primary flex-1 py-2 text-[13px]">
                        Join as {ws.role === 'hr' ? 'HR' : ws.role[0].toUpperCase() + ws.role.slice(1)}
                      </Link>
                      <button
                        type="button"
                        onClick={() => openDemoPortal(ws.role)}
                        className="wasl-btn-ghost py-2 px-3.5 text-[13px]"
                      >
                        Demo
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Features Pillars */}
        <section id="features" className="border-y" style={{ background: 'var(--surface)', borderColor: 'var(--line)' }}>
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-16 sm:py-20">
            <div className="max-w-2xl mb-10">
              <div className="text-[10.5px] font-bold uppercase tracking-[0.15em] mb-2" style={{ color: 'var(--brand)' }}>
                Platform Capabilities
              </div>
              <h2 className="font-display text-[36px] sm:text-[44px] leading-[1.06] font-normal">
                Everything connected in <em className="serif-em">one calm flow</em>.
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {PILLARS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border p-6 space-y-3"
                    style={{ background: 'var(--surface-2)', borderColor: 'var(--line)' }}
                  >
                    <div
                      className="w-11 h-11 rounded-xl grid place-items-center"
                      style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-[16px] font-semibold" style={{ color: 'var(--ink)' }}>
                      {item.title}
                    </h3>
                    <p className="text-[13.5px] leading-relaxed" style={{ color: 'var(--muted)' }}>
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Workflow */}
        <section id="workflow" className="max-w-[1240px] mx-auto px-5 sm:px-8 py-16 sm:py-20">
          <div className="max-w-2xl mb-10">
            <div className="text-[10.5px] font-bold uppercase tracking-[0.15em] mb-2" style={{ color: 'var(--signal)' }}>
              How It Works
            </div>
            <h2 className="font-display text-[36px] sm:text-[44px] leading-[1.06] font-normal">
              From first lesson to <em className="serif-em">verified hire</em>.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              { step: '01', icon: Users, title: 'Choose your role', desc: 'Sign up as a Learner, HR Recruiter, or Administrator to enter a tailored workspace immediately.' },
              { step: '02', icon: Award, title: 'Practice & prove skills', desc: 'Complete modules, pass timed assessments, ship portfolio projects, and trade feedback with peers.' },
              { step: '03', icon: Sparkles, title: 'Connect with opportunity', desc: 'Opt-in learners surface directly in the HR Talent Pool alongside verified project and quiz evidence.' },
            ].map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.step} className="wasl-card-flat p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-[36px] leading-none" style={{ color: 'var(--brand)' }}>{s.step}</span>
                    <Icon className="w-5 h-5" style={{ color: 'var(--muted)' }} />
                  </div>
                  <h3 className="text-[16px] font-semibold">{s.title}</h3>
                  <p className="text-[13.5px] leading-relaxed" style={{ color: 'var(--muted)' }}>{s.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Developer Attribution Callout */}
        <section id="developer" className="max-w-[1240px] mx-auto px-5 sm:px-8 pb-16 sm:pb-20">
          <div
            className="wasl-card p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
            style={{ background: 'linear-gradient(125deg, var(--surface) 50%, var(--brand-soft) 100%)' }}
          >
            <div className="space-y-2.5 max-w-2xl">
              <div className="text-[10.5px] font-bold uppercase tracking-[0.16em]" style={{ color: 'var(--brand)' }}>
                Built &amp; Curated By
              </div>
              <h2 className="font-display text-[34px] sm:text-[42px] leading-[1.06] font-normal">
                <em className="serif-em">SHAHZADA MOON</em> — School 21, Samarkand
              </h2>
              <p className="text-[14.5px] leading-relaxed" style={{ color: 'var(--muted)' }}>
                WASL is designed to unify student learning, structured assessments, peer collaboration, recruiter discovery, and platform administration inside one clean editorial interface.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link to="/register" className="wasl-btn-primary py-3 px-6">Get Started</Link>
              <Link to="/login" className="wasl-btn-ghost py-3 px-6">Sign In</Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
