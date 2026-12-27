import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  FileText,
  Headphones,
  ListChecks,
  PlayCircle,
  Presentation,
} from 'lucide-react';
import { Modal } from '../../components/ui/Modal';
import { FilterTabs, ProgressBar, StatusBadge } from '../../components/ui/Shared';
import { useToast } from '../../context/ToastContext';
import { ENROLLED_COURSES, type ResourceItem } from '../../data/coursesData';

const STORAGE_KEY = 'wasl-progress-v1';

export function ContinueLearningPage() {
  const [params, setParams] = useSearchParams();
  const { showToast } = useToast();
  const courseSlug = params.get('course') || ENROLLED_COURSES[0].slug;
  const course = ENROLLED_COURSES.find((c) => c.slug === courseSlug) || ENROLLED_COURSES[0];

  const [chapterIndex, setChapterIndex] = useState(course.chapters.length > 1 ? 1 : 0);
  const [typeFilter, setTypeFilter] = useState<'all' | ResourceItem['type']>('all');
  const [preview, setPreview] = useState<ResourceItem | null>(null);
  const [doneMap, setDoneMap] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    const seed: Record<string, boolean> = {};
    ENROLLED_COURSES.forEach((c) =>
      c.chapters.forEach((ch) =>
        ch.resources.forEach((r) => {
          if (r.completed) seed[r.id] = true;
        })
      )
    );
    return seed;
  });

  useEffect(() => {
    setChapterIndex(course.chapters.length > 1 ? 1 : 0);
    setTypeFilter('all');
  }, [course.slug, course.chapters.length]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(doneMap));
    } catch {
      // ignore
    }
  }, [doneMap]);

  const chapter = course.chapters[chapterIndex] || course.chapters[0];
  const filteredResources = useMemo(
    () => (typeFilter === 'all' ? chapter.resources : chapter.resources.filter((r) => r.type === typeFilter)),
    [chapter.resources, typeFilter]
  );

  const completedCount = chapter.resources.filter((r) => doneMap[r.id]).length;
  const pct = Math.round((completedCount / Math.max(chapter.resources.length, 1)) * 100);

  const toggleDone = (id: string) => {
    setDoneMap((prev) => {
      const next = !prev[id];
      showToast(next ? 'Marked resource complete.' : 'Marked incomplete.', next ? 'success' : 'default');
      return { ...prev, [id]: next };
    });
  };

  const iconForType = (type: ResourceItem['type']) => {
    if (type === 'video') return <PlayCircle className="w-5 h-5" />;
    if (type === 'pdf') return <FileText className="w-5 h-5" />;
    if (type === 'podcast') return <Headphones className="w-5 h-5" />;
    if (type === 'slides') return <Presentation className="w-5 h-5" />;
    return <ListChecks className="w-5 h-5" />;
  };

  return (
    <div className="space-y-6 animate-rise">
      {/* Breadcrumb & Course Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[13px]" style={{ color: 'var(--muted)' }}>
          <Link to="/learning" className="hover:text-[var(--brand)] font-medium">My Learning</Link>
          <span>/</span>
          <span style={{ color: 'var(--ink)' }} className="font-semibold">{course.title}</span>
        </div>
        <select
          value={course.slug}
          onChange={(e) => setParams({ course: e.target.value })}
          className="wasl-input w-auto py-1.5 text-[13px]"
        >
          {ENROLLED_COURSES.map((c) => (
            <option key={c.slug} value={c.slug}>{c.title}</option>
          ))}
        </select>
      </div>

      {/* Chapter Hero */}
      <section className="wasl-card p-6 sm:p-7" style={{ background: 'linear-gradient(125deg, var(--surface) 60%, var(--brand-soft) 100%)' }}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <StatusBadge tone="brand">Chapter {chapter.number} · {chapter.duration}</StatusBadge>
            <h1 className="font-display text-[36px] sm:text-[42px] leading-[1.05] mt-2 font-normal" style={{ color: 'var(--ink)' }}>
              {chapter.title}
            </h1>
            <p className="mt-2 text-[14.5px]" style={{ color: 'var(--muted)' }}>{chapter.summary}</p>
          </div>
          <div className="wasl-card-flat p-4 min-w-[230px] shrink-0">
            <div className="flex items-center justify-between text-[12px] font-semibold mb-2">
              <span style={{ color: 'var(--muted)' }}>Chapter progress</span>
              <span className="tabular-nums" style={{ color: 'var(--brand)' }}>{pct}%</span>
            </div>
            <ProgressBar value={pct} height={8} />
            <div className="mt-2.5 text-[12px]" style={{ color: 'var(--muted)' }}>
              {completedCount} of {chapter.resources.length} resources completed
            </div>
          </div>
        </div>
      </section>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterTabs
          active={typeFilter}
          onChange={setTypeFilter}
          tabs={[
            { value: 'all', label: 'All', count: chapter.resources.length },
            { value: 'video', label: 'Video' },
            { value: 'pdf', label: 'PDF' },
            { value: 'podcast', label: 'Podcast' },
            { value: 'slides', label: 'Slides' },
            { value: 'practice', label: 'Practice' },
          ]}
        />
        <span className="text-[12.5px]" style={{ color: 'var(--faint)' }}>
          Progress saves automatically in your browser
        </span>
      </div>

      {/* Resource List */}
      <div className="space-y-3">
        {filteredResources.map((res) => {
          const isDone = Boolean(doneMap[res.id]);
          return (
            <div
              key={res.id}
              className="wasl-card-flat p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[var(--brand)] transition-colors"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <button
                  type="button"
                  onClick={() => toggleDone(res.id)}
                  aria-label={isDone ? 'Mark incomplete' : 'Mark complete'}
                  className="mt-0.5 shrink-0 transition-transform active:scale-90"
                  style={{ color: isDone ? 'var(--success)' : 'var(--faint)' }}
                >
                  {isDone ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                </button>
                <div
                  className="w-10 h-10 rounded-xl grid place-items-center shrink-0"
                  style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}
                >
                  {iconForType(res.type)}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`font-semibold text-[14.5px] ${isDone ? 'line-through opacity-75' : ''}`}
                      style={{ color: 'var(--ink)' }}
                    >
                      {res.title}
                    </span>
                    <StatusBadge tone="neutral">{res.type.toUpperCase()}</StatusBadge>
                  </div>
                  <p className="text-[13px] mt-1" style={{ color: 'var(--muted)' }}>{res.description}</p>
                  <div className="text-[11.8px] mt-1.5" style={{ color: 'var(--faint)' }}>
                    {res.duration} · {res.meta}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0 sm:pl-4">
                <button type="button" onClick={() => setPreview(res)} className="wasl-btn-ghost py-1.5 px-3.5 text-[13px]">
                  Open
                </button>
                <button
                  type="button"
                  onClick={() => toggleDone(res.id)}
                  className={isDone ? 'wasl-btn-ghost py-1.5 px-3 text-[12.5px]' : 'wasl-btn-primary py-1.5 px-3 text-[12.5px]'}
                >
                  {isDone ? 'Undo' : 'Complete'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Prev / Next Chapter Nav */}
      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          disabled={chapterIndex <= 0}
          onClick={() => setChapterIndex((i) => Math.max(0, i - 1))}
          className="wasl-btn-ghost disabled:opacity-40"
        >
          <ArrowLeft className="w-4 h-4" /> Previous Chapter
        </button>
        <span className="text-[12.5px] font-medium" style={{ color: 'var(--muted)' }}>
          Chapter {chapterIndex + 1} of {course.chapters.length}
        </span>
        <button
          type="button"
          disabled={chapterIndex >= course.chapters.length - 1}
          onClick={() => setChapterIndex((i) => Math.min(course.chapters.length - 1, i + 1))}
          className="wasl-btn-primary disabled:opacity-40"
        >
          Next Chapter <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Resource Preview Modal */}
      <Modal
        open={Boolean(preview)}
        onClose={() => setPreview(null)}
        title={preview?.title || ''}
        subtitle={preview ? `${preview.type.toUpperCase()} · ${preview.duration} · ${preview.meta}` : undefined}
        maxWidth="max-w-xl"
        footer={
          preview && (
            <>
              <button type="button" className="wasl-btn-ghost" onClick={() => setPreview(null)}>Close</button>
              <button
                type="button"
                className="wasl-btn-primary"
                onClick={() => {
                  toggleDone(preview.id);
                  setPreview(null);
                }}
              >
                {doneMap[preview.id] ? 'Mark Incomplete' : 'Mark Complete'}
              </button>
            </>
          )
        }
      >
        {preview && (
          <div className="space-y-4">
            <div
              className="rounded-xl h-44 flex flex-col items-center justify-center gap-2 text-white p-6 text-center"
              style={{ background: course.gradient }}
            >
              {iconForType(preview.type)}
              <div className="font-semibold text-[15px]">{preview.type === 'video' ? 'Interactive Video Player Preview' : preview.type === 'podcast' ? 'Audio Note Waveform Preview' : preview.type === 'pdf' ? 'Document Reader Preview' : preview.type === 'slides' ? 'Annotated Slide Deck' : 'Guided Lab Checklist'}</div>
              <div className="text-[12px] opacity-85">{preview.duration}</div>
            </div>
            <p className="text-[14px] leading-relaxed" style={{ color: 'var(--ink-2)' }}>{preview.description}</p>
            {preview.bullets && (
              <div className="rounded-xl p-4 border space-y-2" style={{ background: 'var(--surface-2)', borderColor: 'var(--line)' }}>
                <div className="text-[12px] font-bold uppercase tracking-wider" style={{ color: 'var(--brand)' }}>Lab Checklist</div>
                {preview.bullets.map((b, i) => (
                  <div key={i} className="flex items-start gap-2 text-[13px]" style={{ color: 'var(--ink-2)' }}>
                    <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" style={{ color: 'var(--success)' }} />
                    <span>{b}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
