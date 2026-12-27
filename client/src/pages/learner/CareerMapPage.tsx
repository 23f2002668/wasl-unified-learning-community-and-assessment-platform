import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Circle, Sparkles, Target } from 'lucide-react';
import { HorizontalBars, RadarChartSvg } from '../../components/ui/Charts.tsx';
import { PageHeader, ProgressBar, StatCard, StatusBadge } from '../../components/ui/Shared.tsx';

export function CareerMapPage() {
  const milestones = [
    { title: 'Web Foundations & Semantic HTML', status: 'done', note: 'Completed · 92% avg' },
    { title: 'Responsive CSS & Design Tokens', status: 'done', note: 'Completed · 89% avg' },
    { title: 'Modern React & TypeScript Patterns', status: 'active', note: 'In progress · 84% complete' },
    { title: 'SQL & Backend Integration Basics', status: 'active', note: 'In progress · 72% complete' },
    { title: 'Portfolio Capstones & Mock Interviews', status: 'next', note: 'Target · Jan 2027' },
  ];

  return (
    <div className="space-y-6 animate-rise">
      <PageHeader
        eyebrow="Target Role · Frontend Developer"
        title="Career"
        accent="Map"
        subtitle="See how your verified skills stack up against hiring expectations and which milestones unlock the highest match."
        actions={
          <Link to="/career" className="wasl-btn-primary">
            Browse Matched Jobs <ArrowRight className="w-4 h-4" />
          </Link>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <StatCard label="Role Readiness" value="84%" delta="+6%" sub="this month" />
        <StatCard label="Matched Roles" value="18" deltaTone="brand" sub="above 75% fit" />
        <StatCard label="Skills Verified" value="9" deltaTone="success" sub="via assessments" />
        <StatCard label="Skills to Close" value="3" deltaTone="signal" sub="high impact" />
        <StatCard label="Est. Time to Ready" value="5 wks" sub="at current pace" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="wasl-card-flat p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-[26px] leading-tight">Skill Radar</h2>
              <p className="text-[12.5px]" style={{ color: 'var(--muted)' }}>
                Current mastery vs Frontend Developer benchmark
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11.5px]">
              <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full" style={{ background: 'var(--brand)' }} /> You</span>
              <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full" style={{ background: 'var(--signal)' }} /> Target</span>
            </div>
          </div>
          <RadarChartSvg
            axes={['React', 'TypeScript', 'CSS/UI', 'SQL', 'Testing', 'A11y']}
            current={[88, 76, 92, 72, 62, 78]}
            target={[90, 88, 86, 75, 82, 85]}
          />
        </section>

        <section className="wasl-card-flat p-6 space-y-4">
          <h2 className="font-display text-[26px] leading-tight">Skill Breakdown</h2>
          <HorizontalBars
            items={[
              { label: 'CSS Grid & Design Tokens', value: 92 },
              { label: 'React Component Craft', value: 88 },
              { label: 'Web Accessibility (WCAG)', value: 78 },
              { label: 'TypeScript Generics', value: 76 },
              { label: 'SQL & Relational Joins', value: 72 },
              { label: 'Automated UI Testing', value: 62 },
            ]}
          />
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <section className="wasl-card-flat p-6 lg:col-span-2 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-[26px] leading-tight">Pathway Timeline</h2>
            <span className="text-[13px] font-semibold" style={{ color: 'var(--brand)' }}>64% overall</span>
          </div>
          <ProgressBar value={64} />
          <div className="space-y-4 pt-2">
            {milestones.map((m, i) => (
              <div key={i} className="flex items-start gap-3.5">
                {m.status === 'done' ? (
                  <CheckCircle2 className="w-5 h-5 mt-0.5 shrink-0" style={{ color: 'var(--success)' }} />
                ) : m.status === 'active' ? (
                  <Target className="w-5 h-5 mt-0.5 shrink-0" style={{ color: 'var(--brand)' }} />
                ) : (
                  <Circle className="w-5 h-5 mt-0.5 shrink-0" style={{ color: 'var(--faint)' }} />
                )}
                <div>
                  <div className="font-semibold text-[14.5px]">{m.title}</div>
                  <div className="text-[12.5px]" style={{ color: 'var(--muted)' }}>{m.note}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="wasl-card-flat p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4" style={{ color: 'var(--signal)' }} />
            <h2 className="font-display text-[25px] leading-tight">Skills to Close</h2>
          </div>
          <div className="space-y-3">
            {[
              { skill: 'Testing React Forms', gain: '+8% match', link: '/explore' },
              { skill: 'TypeScript Generics', gain: '+6% match', link: '/recommendations' },
              { skill: 'WCAG Keyboard Audits', gain: '+5% match', link: '/explore' },
            ].map((gap) => (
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
        </section>
      </div>
    </div>
  );
}
