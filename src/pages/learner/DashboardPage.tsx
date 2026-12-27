import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Flame,
  Lightbulb,
  Play,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { BarChartWeekly, HorizontalBars, LineChartSvg } from '../../components/ui/Charts';
import { ProgressBar, StatCard, StatusBadge } from '../../components/ui/Shared';
import { ENROLLED_COURSES, RECOMMENDATIONS } from '../../data/coursesData';

export function DashboardPage() {
  const upcoming = [
    { day: '26', month: 'DEC', title: 'SQL Joins & CTE Mastery Check', meta: 'Assessment · 15 min · Due today', to: '/assessments', tone: 'signal' as const },
    { day: '28', month: 'DEC', title: 'Peer session with Layla Hassan', meta: 'React architecture · 18:00', to: '/peer-to-peer-learning', tone: 'brand' as const },
    { day: '30', month: 'DEC', title: 'WASL Dashboard Redesign submission', meta: 'Project · 3/5 checklist done', to: '/projects', tone: 'success' as const },
  ];

  const insights = [
    { title: 'Strongest momentum in Frontend', body: 'Your average score climbed +8% across React and CSS Grid assessments over the last 3 weeks.', tone: 'brand' as const },
    { title: 'Quick win before Friday', body: 'Finishing 2 SQL Chapter 6 resources raises your Data Readiness score to 78%.', tone: 'signal' as const },
    { title: 'Employer visibility rising', body: '2 partner HR teams viewed your peer-reviewed Dashboard Redesign this week.', tone: 'success' as const },
  ];

  const activity = [
    { title: 'Completed “Visualizing INNER, LEFT & FULL OUTER joins”', sub: 'SQL Fundamentals · 24m ago', icon: <CheckCircle2 className="w-4 h-4" />, color: 'var(--success)' },
    { title: 'Scored 92% on Semantic HTML & ARIA Foundations', sub: 'Assessments · 3d ago', icon: <Award className="w-4 h-4" />, color: 'var(--brand)' },
    { title: 'Submitted peer review for Layla Hassan', sub: 'Peer Review · +45 pts · 4d ago', icon: <Sparkles className="w-4 h-4" />, color: 'var(--signal)' },
    { title: 'Published short “Understanding React Keys in 50s”', sub: 'Creator Studio · 4.8k views', icon: <Play className="w-4 h-4" />, color: 'var(--brand)' },
  ];

  return (
    <div className="space-y-6 animate-rise">
      {/* Welcome Hero */}
      <section
        className="wasl-card p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative overflow-hidden"
        style={{ background: 'linear-gradient(125deg, var(--surface) 55%, var(--brand-soft) 100%)' }}
      >
        <div className="min-w-0 max-w-2xl">
          <div className="text-[11px] font-bold uppercase tracking-[0.15em] mb-2" style={{ color: 'var(--brand)' }}>
            Frontend Pathway · Week 6
          </div>
          <h1 className="font-display text-[36px] sm:text-[44px] leading-[1.04] font-normal" style={{ color: 'var(--ink)' }}>
            Welcome back, <em className="serif-em">Amina</em>.
          </h1>
          <p className="mt-2 text-[14.5px]" style={{ color: 'var(--muted)' }}>
            You’re on a 12-day learning streak. Pick up right at SQL Joins &amp; CTEs or tackle one quick assessment before tonight’s peer session.
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <Link to="/continue-learning?course=sql-fund" className="wasl-btn-primary">
              <Play className="w-4 h-4" /> Continue Learning
            </Link>
            <Link to="/assessments" className="wasl-btn-ghost">
              View Assessments <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-2 gap-3 shrink-0 lg:w-[270px]">
          <div className="rounded-xl p-3.5 border" style={{ background: 'var(--surface)', borderColor: 'var(--line)' }}>
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--signal)' }}>
              <Flame className="w-3.5 h-3.5" /> Streak
            </div>
            <div className="font-display text-[30px] leading-tight mt-1 tabular-nums">12 days</div>
          </div>
          <div className="rounded-xl p-3.5 border" style={{ background: 'var(--surface)', borderColor: 'var(--line)' }}>
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--brand)' }}>
              <Target className="w-3.5 h-3.5" /> Goal
            </div>
            <div className="font-display text-[30px] leading-tight mt-1 tabular-nums">82%</div>
          </div>
        </div>
      </section>

      {/* 5 KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <StatCard label="Active Courses" value="6" delta="+1" sub="this month" spark={[3, 4, 4, 5, 5, 6]} />
        <StatCard label="Hours Learned" value="38.5h" delta="+6.2h" sub="vs last wk" spark={[18, 22, 26, 29, 32, 38]} />
        <StatCard label="Avg Assessment" value="89%" delta="+4%" sub="last 5 quizzes" spark={[79, 82, 84, 86, 85, 89]} sparkColor="var(--success)" />
        <StatCard label="Peer Points" value="640" delta="+95" sub="available" spark={[380, 420, 470, 510, 560, 640]} sparkColor="var(--signal)" />
        <StatCard label="Career Match" value="91%" delta="+5%" sub="Frontend role" spark={[76, 80, 82, 85, 88, 91]} />
      </div>

      {/* Continue Learning + Upcoming */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <section className="wasl-card-flat p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-[26px] leading-tight">Continue Learning</h2>
              <p className="text-[12.8px]" style={{ color: 'var(--muted)' }}>
                Pick up where you left off across your enrolled courses.
              </p>
            </div>
            <Link to="/learning" className="text-[13px] font-semibold inline-flex items-center gap-1" style={{ color: 'var(--brand)' }}>
              All courses <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ENROLLED_COURSES.slice(0, 4).map((course) => (
              <Link
                key={course.slug}
                to={`/continue-learning?course=${course.slug}`}
                className="group rounded-xl border p-4 flex flex-col gap-3 hover:border-[var(--brand)] transition-colors"
                style={{ background: 'var(--surface-2)', borderColor: 'var(--line)' }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="w-10 h-10 rounded-xl grid place-items-center text-white shrink-0" style={{ background: course.gradient }}>
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <StatusBadge tone="brand">{course.category}</StatusBadge>
                </div>
                <div>
                  <div className="font-semibold text-[14px] leading-snug group-hover:text-[var(--brand)] transition-colors" style={{ color: 'var(--ink)' }}>
                    {course.title}
                  </div>
                  <div className="text-[12px] mt-1" style={{ color: 'var(--muted)' }}>
                    {course.lastLesson}
                  </div>
                </div>
                <div className="mt-auto pt-1">
                  <div className="flex justify-between text-[11.5px] font-semibold mb-1.5 tabular-nums">
                    <span style={{ color: 'var(--muted)' }}>{course.lessonsDone}/{course.lessonsTotal} lessons</span>
                    <span style={{ color: 'var(--ink)' }}>{course.progress}%</span>
                  </div>
                  <ProgressBar value={course.progress} />
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="wasl-card-flat p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-[26px] leading-tight">Upcoming</h2>
            <Calendar className="w-4 h-4" style={{ color: 'var(--muted)' }} />
          </div>
          <div className="space-y-3 flex-1">
            {upcoming.map((item, i) => (
              <Link
                key={i}
                to={item.to}
                className="flex items-center gap-3.5 rounded-xl border p-3 hover:border-[var(--brand)] transition-colors"
                style={{ background: 'var(--surface-2)', borderColor: 'var(--line)' }}
              >
                <div
                  className="w-12 h-12 rounded-xl flex flex-col items-center justify-center shrink-0 border"
                  style={{
                    background: item.tone === 'signal' ? 'var(--signal-soft)' : item.tone === 'success' ? 'var(--success-soft)' : 'var(--brand-soft)',
                    borderColor: 'transparent',
                    color: item.tone === 'signal' ? 'var(--signal)' : item.tone === 'success' ? 'var(--success)' : 'var(--brand-deep)',
                  }}
                >
                  <span className="text-[16px] font-bold leading-none tabular-nums">{item.day}</span>
                  <span className="text-[9.5px] font-bold tracking-wider mt-0.5">{item.month}</span>
                </div>
                <div className="min-w-0">
                  <div className="text-[13.5px] font-semibold truncate" style={{ color: 'var(--ink)' }}>
                    {item.title}
                  </div>
                  <div className="text-[12px] truncate" style={{ color: 'var(--muted)' }}>
                    {item.meta}
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <Link to="/career-map" className="wasl-btn-ghost w-full mt-4">
            Open Career Map
          </Link>
        </section>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <section className="wasl-card-flat p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="font-display text-[26px] leading-tight">Assessment Performance</h2>
              <p className="text-[12.5px]" style={{ color: 'var(--muted)' }}>
                Score trajectory across your last 8 graded checks
              </p>
            </div>
            <StatusBadge tone="success">
              <TrendingUp className="w-3.5 h-3.5" /> +11 pts
            </StatusBadge>
          </div>
          <LineChartSvg
            labels={['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8']}
            values={[74, 78, 76, 82, 85, 84, 88, 92]}
            suffix="%"
          />
        </section>

        <section className="wasl-card-flat p-5">
          <h2 className="font-display text-[26px] leading-tight">Weekly Activity</h2>
          <p className="text-[12.5px] mb-2" style={{ color: 'var(--muted)' }}>
            Hours logged across lessons &amp; labs
          </p>
          <BarChartWeekly
            items={[
              { label: 'Mon', value: 2.4 },
              { label: 'Tue', value: 3.1 },
              { label: 'Wed', value: 1.8 },
              { label: 'Thu', value: 4.2 },
              { label: 'Fri', value: 2.9 },
              { label: 'Sat', value: 3.5 },
              { label: 'Sun', value: 2.0 },
            ]}
          />
        </section>
      </div>

      {/* Subject-wise & Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <section className="wasl-card-flat p-5">
          <h2 className="font-display text-[25px] leading-tight mb-4">Subject Mastery</h2>
          <HorizontalBars
            items={[
              { label: 'Responsive Web & CSS', value: 92 },
              { label: 'React & TypeScript', value: 84 },
              { label: 'SQL & Relational Design', value: 72 },
              { label: 'Python & Pandas', value: 64 },
              { label: 'Algorithms & Graphs', value: 51 },
            ]}
          />
        </section>

        <section className="wasl-card-flat p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-[25px] leading-tight">Smart Insights</h2>
            <Lightbulb className="w-4 h-4" style={{ color: 'var(--signal)' }} />
          </div>
          <div className="space-y-3">
            {insights.map((ins, i) => (
              <div
                key={i}
                className="rounded-xl p-3.5 border"
                style={{ background: 'var(--surface-2)', borderColor: 'var(--line)' }}
              >
                <div className="flex items-center gap-2 mb-1">
                  <StatusBadge tone={ins.tone}>{ins.tone === 'brand' ? 'Strength' : ins.tone === 'signal' ? 'Focus' : 'Career'}</StatusBadge>
                  <span className="text-[13px] font-semibold" style={{ color: 'var(--ink)' }}>
                    {ins.title}
                  </span>
                </div>
                <p className="text-[12.5px] leading-relaxed" style={{ color: 'var(--muted)' }}>
                  {ins.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="wasl-card-flat p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-[25px] leading-tight">Recent Activity</h2>
            <Clock className="w-4 h-4" style={{ color: 'var(--muted)' }} />
          </div>
          <div className="space-y-3.5">
            {activity.map((item, i) => (
              <div key={i} className="flex items-start gap-3">
                <div
                  className="w-8 h-8 rounded-lg grid place-items-center shrink-0 mt-0.5"
                  style={{ background: 'var(--surface-2)', color: item.color }}
                >
                  {item.icon}
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] font-medium leading-snug" style={{ color: 'var(--ink-2)' }}>
                    {item.title}
                  </div>
                  <div className="text-[11.5px] mt-0.5" style={{ color: 'var(--faint)' }}>
                    {item.sub}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Recommended For You */}
      <section className="wasl-card-flat p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-display text-[26px] leading-tight">Recommended For You</h2>
            <p className="text-[12.8px]" style={{ color: 'var(--muted)' }}>
              Curated modules tied to your current assessments and target role
            </p>
          </div>
          <Link to="/recommendations" className="text-[13px] font-semibold inline-flex items-center gap-1" style={{ color: 'var(--brand)' }}>
            See all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {RECOMMENDATIONS.slice(0, 3).map((rec) => (
            <div key={rec.id} className="rounded-xl border overflow-hidden flex flex-col" style={{ background: 'var(--surface)', borderColor: 'var(--line)' }}>
              <div className="h-24 p-4 flex items-end justify-between text-white" style={{ background: rec.gradient }}>
                <span className="text-[11px] font-semibold uppercase tracking-wider opacity-90">{rec.category}</span>
                <span className="rounded-md bg-black/25 backdrop-blur px-2 py-0.5 text-[11px] font-bold">{rec.match}% match</span>
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <div className="font-semibold text-[14.5px]" style={{ color: 'var(--ink)' }}>{rec.title}</div>
                <p className="text-[12.5px] mt-1.5 flex-1" style={{ color: 'var(--muted)' }}>{rec.why}</p>
                <div className="mt-3 flex items-center justify-between text-[12px]" style={{ color: 'var(--faint)' }}>
                  <span>{rec.duration} · {rec.level}</span>
                  <Link to="/explore" className="font-semibold" style={{ color: 'var(--brand)' }}>Explore →</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
