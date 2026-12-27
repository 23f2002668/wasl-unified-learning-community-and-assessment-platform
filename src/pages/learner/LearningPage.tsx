import { Link } from 'react-router-dom';
import { BookOpen, Clock, Play } from 'lucide-react';
import { PageHeader, ProgressBar, StatCard, StatusBadge } from '../../components/ui/Shared';
import { ENROLLED_COURSES } from '../../data/coursesData';

export function LearningPage() {
  const avgProgress = Math.round(ENROLLED_COURSES.reduce((s, c) => s + c.progress, 0) / ENROLLED_COURSES.length);
  const totalLessons = ENROLLED_COURSES.reduce((s, c) => s + c.lessonsDone, 0);

  return (
    <div className="space-y-6 animate-rise">
      <PageHeader
        eyebrow="Enrolled Programmes"
        title="My"
        accent="Learning"
        subtitle="Track every active course, pick up your latest chapter, and keep momentum steady."
        actions={
          <Link to="/explore" className="wasl-btn-ghost">
            Browse Catalogue
          </Link>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Active Courses" value={ENROLLED_COURSES.length} sub="across 4 tracks" />
        <StatCard label="Average Completion" value={`${avgProgress}%`} delta="+7%" sub="this month" />
        <StatCard label="Lessons Completed" value={totalLessons} deltaTone="brand" sub="saved automatically" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {ENROLLED_COURSES.map((course) => (
          <div key={course.slug} className="wasl-card-flat overflow-hidden flex flex-col hover:border-[var(--brand)] transition-colors">
            <div className="h-28 p-5 flex flex-col justify-between text-white" style={{ background: course.gradient }}>
              <div className="flex items-center justify-between">
                <span className="rounded-md bg-black/25 backdrop-blur px-2 py-0.5 text-[11px] font-semibold">
                  {course.category}
                </span>
                <span className="text-[11.5px] font-medium opacity-90">{course.level}</span>
              </div>
              <div className="flex items-center gap-2 text-[12px] opacity-90">
                <BookOpen className="w-3.5 h-3.5" /> {course.instructor}
              </div>
            </div>
            <div className="p-5 flex-1 flex flex-col gap-3">
              <div>
                <h3 className="text-[16px] font-semibold leading-snug" style={{ color: 'var(--ink)' }}>
                  {course.title}
                </h3>
                <p className="text-[12.5px] mt-1" style={{ color: 'var(--muted)' }}>
                  Last accessed: {course.lastLesson}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {course.tags.map((t) => (
                  <StatusBadge key={t} tone="neutral">{t}</StatusBadge>
                ))}
              </div>
              <div className="mt-auto pt-2 space-y-3">
                <div>
                  <div className="flex justify-between text-[12px] font-semibold mb-1.5 tabular-nums">
                    <span style={{ color: 'var(--muted)' }}>{course.lessonsDone}/{course.lessonsTotal} lessons</span>
                    <span style={{ color: 'var(--ink)' }}>{course.progress}%</span>
                  </div>
                  <ProgressBar value={course.progress} />
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="inline-flex items-center gap-1 text-[12px]" style={{ color: 'var(--faint)' }}>
                    <Clock className="w-3.5 h-3.5" /> {course.eta}
                  </span>
                  <Link to={`/continue-learning?course=${course.slug}`} className="wasl-btn-primary py-1.5 px-3.5 text-[12.8px]">
                    <Play className="w-3.5 h-3.5" /> Continue
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
