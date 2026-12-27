import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Briefcase,
  Calendar,
  Compass,
  FileBarChart2,
  FileCheck2,
  Flag,
  FolderKanban,
  Gauge,
  GraduationCap,
  Handshake,
  Home,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Map,
  Menu,
  MessageSquare,
  Moon,
  PlayCircle,
  ScrollText,
  Search,
  Settings,
  ShieldAlert,
  Sparkles,
  Sun,
  User,
  UserCheck,
  Users,
  Video,
  X,
  Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useTheme } from '../context/ThemeContext.tsx';
import { SiteFooter } from './SiteFooter.tsx';
import { BrandMark } from './ui/Shared.tsx';

export type Portal = 'learner' | 'hr' | 'admin';

interface NavItem {
  label: string;
  to: string;
  icon: ReactNode;
  dot?: boolean;
  count?: string;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const LEARNER_NAV: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      { label: 'Dashboard', to: '/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    ],
  },
  {
    label: 'Learning',
    items: [
      { label: 'My Learning', to: '/learning', icon: <BookOpen className="w-4 h-4" /> },
      { label: 'Continue Learning', to: '/continue-learning', icon: <PlayCircle className="w-4 h-4" /> },
      { label: 'Recommendations', to: '/recommendations', icon: <Sparkles className="w-4 h-4" /> },
      { label: 'Explore', to: '/explore', icon: <Compass className="w-4 h-4" /> },
    ],
  },
  {
    label: 'Practice & Craft',
    items: [
      { label: 'Assessments', to: '/assessments', icon: <FileCheck2 className="w-4 h-4" />, count: '3' },
      { label: 'Quiz Arena', to: '/quiz', icon: <Zap className="w-4 h-4" /> },
      { label: 'Projects', to: '/projects', icon: <FolderKanban className="w-4 h-4" /> },
      { label: 'Peer Review', to: '/peer-review', icon: <Award className="w-4 h-4" /> },
      { label: 'Peer Learning', to: '/peer-to-peer-learning', icon: <Handshake className="w-4 h-4" /> },
    ],
  },
  {
    label: 'Shorts & Career',
    items: [
      { label: 'Shorts Feed', to: '/shorts', icon: <Video className="w-4 h-4" /> },
      { label: 'My Shorts', to: '/my-shorts', icon: <LayoutGrid className="w-4 h-4" /> },
      { label: 'Career Map', to: '/career-map', icon: <Map className="w-4 h-4" /> },
      { label: 'Jobs Board', to: '/career', icon: <Briefcase className="w-4 h-4" /> },
    ],
  },
  {
    label: 'Account',
    items: [
      { label: 'Profile', to: '/profile', icon: <User className="w-4 h-4" /> },
      { label: 'Settings', to: '/settings', icon: <Settings className="w-4 h-4" /> },
    ],
  },
];

const HR_NAV: NavGroup[] = [
  {
    label: 'Recruiting',
    items: [
      { label: 'HR Dashboard', to: '/hr', icon: <LayoutDashboard className="w-4 h-4" /> },
      { label: 'Job Postings', to: '/hr/jobs', icon: <Briefcase className="w-4 h-4" />, count: '6' },
      { label: 'Candidates', to: '/hr/candidates', icon: <Users className="w-4 h-4" />, count: '12' },
      { label: 'Pipeline', to: '/hr/pipeline', icon: <FolderKanban className="w-4 h-4" /> },
    ],
  },
  {
    label: 'Talent & Schedule',
    items: [
      { label: 'Interviews', to: '/hr/interviews', icon: <Calendar className="w-4 h-4" />, dot: true },
      { label: 'Talent Pool', to: '/hr/talent-pool', icon: <UserCheck className="w-4 h-4" /> },
      { label: 'Contact Candidate', to: '/hr/candidate-profile', icon: <MessageSquare className="w-4 h-4" /> },
    ],
  },
  {
    label: 'Insights',
    items: [
      { label: 'Hiring Analytics', to: '/hr/analytics', icon: <BarChart3 className="w-4 h-4" /> },
      { label: 'Reports', to: '/hr/reports', icon: <FileBarChart2 className="w-4 h-4" /> },
    ],
  },
];

const ADMIN_NAV: NavGroup[] = [
  {
    label: 'Control Center',
    items: [
      { label: 'Admin Dashboard', to: '/admin', icon: <Gauge className="w-4 h-4" /> },
      { label: 'Users', to: '/admin/users', icon: <Users className="w-4 h-4" />, count: '10' },
      { label: 'Content Library', to: '/admin/content', icon: <LayoutGrid className="w-4 h-4" /> },
      { label: 'Moderation', to: '/admin/moderation', icon: <Flag className="w-4 h-4" />, count: '3' },
    ],
  },
  {
    label: 'Catalogues',
    items: [
      { label: 'Courses', to: '/admin/courses', icon: <BookOpen className="w-4 h-4" /> },
      { label: 'Shorts & Videos', to: '/admin/shorts', icon: <Video className="w-4 h-4" /> },
      { label: 'Projects', to: '/admin/projects', icon: <FolderKanban className="w-4 h-4" /> },
      { label: 'Assessments', to: '/admin/assessments', icon: <FileCheck2 className="w-4 h-4" /> },
      { label: 'Jobs', to: '/admin/jobs', icon: <Briefcase className="w-4 h-4" /> },
    ],
  },
  {
    label: 'System',
    items: [
      { label: 'Analytics', to: '/admin/analytics', icon: <Activity className="w-4 h-4" /> },
      { label: 'Audit Log', to: '/admin/audit', icon: <ScrollText className="w-4 h-4" /> },
      { label: 'Settings', to: '/admin/settings', icon: <Settings className="w-4 h-4" /> },
    ],
  },
];

const PORTAL_META: Record<
  Portal,
  { name: string; subtitle: string; initials: string; email: string; role: string; searchHint: string; nav: NavGroup[] }
> = {
  learner: {
    name: 'Amina Yusuf',
    subtitle: 'Learning Platform',
    initials: 'AY',
    email: 'amina@wasl.app',
    role: 'Frontend pathway',
    searchHint: 'Search courses, assessments, shorts, jobs…',
    nav: LEARNER_NAV,
  },
  hr: {
    name: 'Hana Rahman',
    subtitle: 'HR Recruiter Suite',
    initials: 'HR',
    email: 'hana@techcorp.io',
    role: 'HR Manager · TechCorp',
    searchHint: 'Search candidates, jobs, interviews…',
    nav: HR_NAV,
  },
  admin: {
    name: 'Omar Farouk',
    subtitle: 'Admin Console',
    initials: 'AD',
    email: 'admin@wasl.app',
    role: 'Super admin',
    searchHint: 'Search users, content, audit events…',
    nav: ADMIN_NAV,
  },
};

const NOTIFICATIONS: Record<Portal, { title: string; time: string; unread?: boolean }[]> = {
  learner: [
    { title: 'SQL Fundamentals Quiz opens in 2 hours', time: '14m ago', unread: true },
    { title: 'Yusuf replied to your community thread', time: '1h ago', unread: true },
    { title: 'Peer review score received: 4.7 / 5', time: '3h ago' },
    { title: 'New frontend role matched at 94%', time: 'Yesterday' },
  ],
  hr: [
    { title: '3 new applicants for Senior Frontend Engineer', time: '10m ago', unread: true },
    { title: 'Interview with Layla Hassan starts at 14:00', time: '45m ago', unread: true },
    { title: 'Offer feedback submitted by Karim', time: '2h ago' },
    { title: 'Weekly pipeline report ready to export', time: 'Yesterday' },
  ],
  admin: [
    { title: '2 flagged community posts await moderation', time: '8m ago', unread: true },
    { title: 'Nightly backup completed cleanly', time: '4h ago' },
    { title: 'New course draft submitted for review', time: 'Yesterday' },
  ],
};

export function Shell({ portal, children }: { portal: Portal; children: ReactNode }) {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const baseMeta = PORTAL_META[portal];
  const meta =
    user && user.role === portal
      ? {
          ...baseMeta,
          name: user.name,
          initials: user.initials,
          email: user.email,
          role: user.organization || baseMeta.role,
        }
      : baseMeta;
  const notifications = NOTIFICATIONS[portal];

  useEffect(() => {
    setSidebarOpen(false);
    setNotifOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === 'Escape') {
        setNotifOpen(false);
        setProfileOpen(false);
        setSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!globalQuery.trim()) return;
    if (portal === 'learner') {
      navigate(`/explore?q=${encodeURIComponent(globalQuery.trim())}`);
    } else if (portal === 'hr') {
      navigate(`/hr/candidates?q=${encodeURIComponent(globalQuery.trim())}`);
    } else {
      navigate(`/admin/content?q=${encodeURIComponent(globalQuery.trim())}`);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)]" style={{ background: 'var(--paper)' }}>
      {/* Mobile scrim */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[260px] flex flex-col border-r px-3.5 pt-5 pb-4 transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ background: 'var(--surface)', borderColor: 'var(--line)' }}
      >
        {/* Brand */}
        <div className="flex items-center justify-between px-2 pb-4">
          <Link
            to={portal === 'hr' ? '/hr' : portal === 'admin' ? '/admin' : '/dashboard'}
            className="flex items-center gap-2.5"
          >
            <BrandMark className="w-[30px] h-[30px] shrink-0" />
            <div className="flex flex-col leading-[1.15]">
              <b className="text-[14.5px] font-bold tracking-[0.2em]" style={{ color: 'var(--ink)' }}>
                WASL
              </b>
              <small
                className="mt-0.5 text-[9.2px] font-semibold uppercase tracking-[0.13em]"
                style={{ color: 'var(--muted)' }}
              >
                {meta.subtitle}
              </small>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="grid h-8 w-8 place-items-center rounded-lg lg:hidden"
            style={{ color: 'var(--muted)' }}
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Admin console pill badge */}
        {portal === 'admin' && (
          <div
            className="mx-1 mb-4 flex items-center gap-2 rounded-lg px-2.5 py-2 text-[10.8px] font-bold uppercase tracking-[0.06em]"
            style={{ background: 'var(--danger-soft)', color: 'var(--danger)' }}
          >
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            <span>Admin Console</span>
          </div>
        )}

        {/* Portal switcher tabs inside sidebar for instant role navigation */}
        <div
          className="mx-1 mb-4 grid grid-cols-3 gap-1 rounded-xl p-1 border"
          style={{ background: 'var(--surface-2)', borderColor: 'var(--line)' }}
        >
          {(
            [
              { id: 'learner', label: 'Learner', to: '/dashboard' },
              { id: 'hr', label: 'HR', to: '/hr' },
              { id: 'admin', label: 'Admin', to: '/admin' },
            ] as const
          ).map((p) => {
            const active = portal === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => navigate(p.to)}
                className="rounded-lg py-1.5 text-[11.5px] font-semibold transition-all"
                style={{
                  background: active ? 'var(--surface)' : 'transparent',
                  color: active ? 'var(--brand-deep)' : 'var(--muted)',
                  boxShadow: active ? 'var(--shadow-sm)' : 'none',
                }}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        {/* Navigation */}
        <nav className="wasl-scroll flex-1 overflow-y-auto px-1 space-y-5">
          {meta.nav.map((group) => (
            <div key={group.label}>
              <span
                className="block px-2.5 mb-1.5 text-[9.8px] font-bold uppercase tracking-[0.15em]"
                style={{ color: 'var(--faint)' }}
              >
                {group.label}
              </span>
              <div className="space-y-0.5">
                {group.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/hr' || item.to === '/admin' || item.to === '/dashboard'}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.4px] transition-colors ${
                        isActive ? 'font-semibold' : 'font-medium hover:bg-[var(--surface-2)]'
                      }`
                    }
                    style={({ isActive }) => ({
                      background: isActive ? 'var(--brand-soft)' : undefined,
                      color: isActive ? 'var(--brand-deep)' : 'var(--ink-2)',
                    })}
                  >
                    {({ isActive }) => (
                      <>
                        <span style={{ color: isActive ? 'var(--brand)' : undefined, opacity: isActive ? 1 : 0.72 }}>
                          {item.icon}
                        </span>
                        <span className="truncate">{item.label}</span>
                        {item.dot && (
                          <span
                            className="ml-auto h-1.5 w-1.5 rounded-full shrink-0"
                            style={{ background: 'var(--signal)' }}
                          />
                        )}
                        {item.count && (
                          <span
                            className="ml-auto rounded-full px-1.5 py-0.5 text-[10.4px] font-bold tabular-nums"
                            style={{
                              background: isActive ? 'var(--surface)' : 'var(--surface-2)',
                              color: isActive ? 'var(--brand)' : 'var(--muted)',
                            }}
                          >
                            {item.count}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div
          className="mt-3 flex items-center gap-2.5 border-t px-2.5 pt-3.5"
          style={{ borderColor: 'var(--line)' }}
        >
          <span
            className="grid h-7 w-7 shrink-0 place-items-center rounded-lg"
            style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}
          >
            <GraduationCap className="h-3.5 w-3.5" />
          </span>
          <div className="min-w-0 leading-tight">
            <div className="text-[11.5px] font-semibold truncate" style={{ color: 'var(--ink)' }}>
              {meta.name}
            </div>
            <div className="text-[10.5px] truncate" style={{ color: 'var(--muted)' }}>
              {meta.role}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="min-w-0 flex flex-col">
        {/* Sticky Glass Topbar */}
        <header
          className="sticky top-0 z-30 flex items-center gap-3 border-b px-4 sm:px-6 py-3 backdrop-blur-md"
          style={{ background: 'var(--glass)', borderColor: 'var(--line)' }}
        >
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border lg:hidden"
            style={{ background: 'var(--surface)', borderColor: 'var(--line-strong)', color: 'var(--ink-2)' }}
          >
            <Menu className="h-4 w-4" />
          </button>

          <form onSubmit={handleGlobalSearch} className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4"
              style={{ color: 'var(--faint)' }}
            />
            <input
              ref={searchRef}
              type="text"
              value={globalQuery}
              onChange={(e) => setGlobalQuery(e.target.value)}
              placeholder={meta.searchHint}
              className="h-9 w-full rounded-lg border pl-9 pr-14 text-[13.2px] transition-all focus:outline-none"
              style={{
                background: 'var(--surface)',
                borderColor: 'var(--line-strong)',
                color: 'var(--ink)',
              }}
            />
            <kbd
              className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 hidden sm:inline-flex items-center rounded border px-1.5 py-0.5 text-[10px] font-semibold"
              style={{ background: 'var(--surface-2)', borderColor: 'var(--line)', color: 'var(--muted)' }}
            >
              ⌘K
            </kbd>
          </form>

          <div ref={menuRef} className="ml-auto flex items-center gap-2 relative">
            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="grid h-9 w-9 place-items-center rounded-lg border transition-colors hover:border-[var(--brand)] hover:text-[var(--brand)]"
              style={{ background: 'var(--surface)', borderColor: 'var(--line-strong)', color: 'var(--ink-2)' }}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
                className="relative grid h-9 w-9 place-items-center rounded-lg border transition-colors hover:border-[var(--brand)] hover:text-[var(--brand)]"
                style={{ background: 'var(--surface)', borderColor: 'var(--line-strong)', color: 'var(--ink-2)' }}
              >
                <Bell className="h-4 w-4" />
                <span
                  className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full"
                  style={{ background: 'var(--signal)' }}
                />
              </button>
              {notifOpen && (
                <div
                  className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border shadow-xl animate-rise z-50"
                  style={{ background: 'var(--surface)', borderColor: 'var(--line)', boxShadow: 'var(--shadow-pop)' }}
                >
                  <div
                    className="flex items-center justify-between border-b px-4 py-3"
                    style={{ borderColor: 'var(--line)' }}
                  >
                    <span className="text-[13px] font-semibold" style={{ color: 'var(--ink)' }}>
                      Notifications
                    </span>
                    <span className="text-[11px] font-semibold" style={{ color: 'var(--brand)' }}>
                      {notifications.filter((n) => n.unread).length} new
                    </span>
                  </div>
                  <div className="divide-y" style={{ borderColor: 'var(--line)' }}>
                    {notifications.map((n, i) => (
                      <div key={i} className="flex items-start gap-2.5 px-4 py-3 hover:bg-[var(--surface-2)]">
                        <span
                          className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                          style={{ background: n.unread ? 'var(--signal)' : 'var(--line-strong)' }}
                        />
                        <div className="min-w-0">
                          <div className="text-[12.8px] font-medium leading-snug" style={{ color: 'var(--ink-2)' }}>
                            {n.title}
                          </div>
                          <div className="mt-0.5 text-[11px]" style={{ color: 'var(--faint)' }}>
                            {n.time}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((o) => !o);
                  setNotifOpen(false);
                }}
                className="flex h-9 items-center gap-2 rounded-full border pl-1 pr-3 transition-colors hover:border-[var(--brand)]"
                style={{ background: 'var(--surface)', borderColor: 'var(--line-strong)' }}
              >
                <span
                  className="grid h-7 w-7 place-items-center rounded-full text-[11px] font-bold text-white"
                  style={{
                    background:
                      portal === 'admin'
                        ? 'linear-gradient(135deg, #B3261E, #E27D60)'
                        : portal === 'hr'
                        ? 'linear-gradient(135deg, #C6782B, #E9B478)'
                        : 'linear-gradient(135deg, #1D3E8F, #6C8BF5)',
                  }}
                >
                  {meta.initials}
                </span>
                <span className="hidden sm:block text-[12.8px] font-semibold" style={{ color: 'var(--ink)' }}>
                  {meta.name.split(' ')[0]}
                </span>
              </button>
              {profileOpen && (
                <div
                  className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border shadow-xl animate-rise z-50"
                  style={{ background: 'var(--surface)', borderColor: 'var(--line)', boxShadow: 'var(--shadow-pop)' }}
                >
                  <div className="border-b px-4 py-3" style={{ borderColor: 'var(--line)' }}>
                    <div className="text-[13.5px] font-semibold" style={{ color: 'var(--ink)' }}>
                      {meta.name}
                    </div>
                    <div className="text-[12px]" style={{ color: 'var(--muted)' }}>
                      {meta.email}
                    </div>
                  </div>
                  <div className="p-1.5">
                    <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--faint)' }}>
                      Switch Workspace
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('/dashboard')}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] font-medium hover:bg-[var(--surface-2)]"
                      style={{ color: portal === 'learner' ? 'var(--brand)' : 'var(--ink-2)' }}
                    >
                      <LayoutDashboard className="h-3.5 w-3.5" /> Learner Portal
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/hr')}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] font-medium hover:bg-[var(--surface-2)]"
                      style={{ color: portal === 'hr' ? 'var(--brand)' : 'var(--ink-2)' }}
                    >
                      <Briefcase className="h-3.5 w-3.5" /> HR Portal
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/admin')}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] font-medium hover:bg-[var(--surface-2)]"
                      style={{ color: portal === 'admin' ? 'var(--brand)' : 'var(--ink-2)' }}
                    >
                      <ShieldAlert className="h-3.5 w-3.5" /> Admin Console
                    </button>
                  </div>
                  <div className="border-t p-1.5" style={{ borderColor: 'var(--line)' }}>
                    <button
                      type="button"
                      onClick={() => navigate('/')}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] font-medium hover:bg-[var(--surface-2)]"
                      style={{ color: 'var(--ink-2)' }}
                    >
                      <Home className="h-3.5 w-3.5" /> Home Page
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(portal === 'admin' ? '/admin/settings' : '/profile')}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] font-medium hover:bg-[var(--surface-2)]"
                      style={{ color: 'var(--ink-2)' }}
                    >
                      <User className="h-3.5 w-3.5" /> Profile &amp; Settings
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        navigate('/login');
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] font-medium hover:bg-[var(--danger-soft)]"
                      style={{ color: 'var(--danger)' }}
                    >
                      <LogOut className="h-3.5 w-3.5" /> {user ? 'Sign Out' : 'Go to Login'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 w-full max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-7">
          {children}
        </main>
        <SiteFooter compact />
      </div>
    </div>
  );
}
