import { Link } from 'react-router-dom';
import { BrandMark } from './ui/Shared.tsx';

export function SiteFooter({ compact = false }: { compact?: boolean }) {
  const year = new Date().getFullYear();

  if (compact) {
    return (
      <footer
        className="border-t px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[12px]"
        style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}
      >
        <div>
          © {year} <strong style={{ color: 'var(--ink)' }}>WASL</strong>. All rights reserved.
        </div>
        <div>
          Developed by{' '}
          <strong className="tracking-[0.08em]" style={{ color: 'var(--brand)' }}>
            SHAHZADA MOON
          </strong>
        </div>
      </footer>
    );
  }

  return (
    <footer
      className="border-t"
      style={{ background: 'var(--surface)', borderColor: 'var(--line)' }}
    >
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b" style={{ borderColor: 'var(--line)' }}>
          <div className="md:col-span-2 space-y-3">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <BrandMark className="w-[30px] h-[30px]" />
              <div className="flex flex-col leading-none">
                <b className="text-[15px] font-bold tracking-[0.22em]" style={{ color: 'var(--ink)' }}>
                  WASL
                </b>
                <small
                  className="mt-1 text-[9.5px] font-semibold uppercase tracking-[0.14em]"
                  style={{ color: 'var(--muted)' }}
                >
                  Connecting Knowledge. Creating Futures.
                </small>
              </div>
            </Link>
            <p className="text-[13.5px] max-w-md leading-relaxed" style={{ color: 'var(--muted)' }}>
              A unified learning, community, assessment, and talent platform bringing students, HR teams, and platform administrators together in one calm workspace.
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="text-[10.5px] font-bold uppercase tracking-[0.15em]" style={{ color: 'var(--faint)' }}>
              Platform
            </div>
            <ul className="space-y-2 text-[13.5px]" style={{ color: 'var(--ink-2)' }}>
              <li><Link to="/dashboard" className="hover:text-[var(--brand)]">Learner Portal</Link></li>
              <li><Link to="/hr" className="hover:text-[var(--brand)]">HR Recruiter Suite</Link></li>
              <li><Link to="/admin" className="hover:text-[var(--brand)]">Admin Console</Link></li>
              <li><Link to="/explore" className="hover:text-[var(--brand)]">Explore Catalogue</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <div className="text-[10.5px] font-bold uppercase tracking-[0.15em]" style={{ color: 'var(--faint)' }}>
              Account
            </div>
            <ul className="space-y-2 text-[13.5px]" style={{ color: 'var(--ink-2)' }}>
              <li><Link to="/" className="hover:text-[var(--brand)]">Home</Link></li>
              <li><Link to="/login" className="hover:text-[var(--brand)]">Sign In</Link></li>
              <li><Link to="/register" className="hover:text-[var(--brand)]">Create Account</Link></li>
              <li><Link to="/assessments" className="hover:text-[var(--brand)]">Assessments</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12.5px]" style={{ color: 'var(--muted)' }}>
          <div>
            © {year} <strong style={{ color: 'var(--ink)' }}>WASL</strong> — Unified Learning, Community &amp; Assessment Platform. All rights reserved.
          </div>
          <div className="flex items-center gap-1.5">
            <span>Designed &amp; developed by</span>
            <strong className="tracking-[0.08em]" style={{ color: 'var(--brand)' }}>
              SHAHZADA MOON
            </strong>
          </div>
        </div>
      </div>
    </footer>
  );
}
