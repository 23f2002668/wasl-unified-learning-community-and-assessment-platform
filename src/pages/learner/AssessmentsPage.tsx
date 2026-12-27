import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, FileCheck2, Play, Search } from 'lucide-react';
import { ScoreRing } from '../../components/ui/Charts';
import { Drawer } from '../../components/ui/Drawer';
import { ConfirmModal } from '../../components/ui/Modal';
import { FilterTabs, PageHeader, StatCard, StatusBadge } from '../../components/ui/Shared';
import { ASSESSMENTS, type AssessmentItem } from '../../data/learnerData';

export function AssessmentsPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<'all' | AssessmentItem['cat']>('all');
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [selected, setSelected] = useState<AssessmentItem | null>(null);
  const [startTarget, setStartTarget] = useState<AssessmentItem | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ASSESSMENTS.filter((a) => {
      if (tab !== 'all' && a.cat !== tab) return false;
      if (typeFilter !== 'All' && a.type !== typeFilter) return false;
      if (q && !`${a.title} ${a.course} ${a.type}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [tab, query, typeFilter]);

  const badgeTone = (cat: AssessmentItem['cat']) =>
    cat === 'available' ? 'brand' : cat === 'completed' ? 'success' : cat === 'missed' ? 'danger' : 'signal';

  return (
    <div className="space-y-6 animate-rise">
      <PageHeader
        eyebrow="Graded Practice"
        title="Assessments"
        accent="& Exams"
        subtitle="Track open quizzes, upcoming midterms, and completed score breakdowns."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Available Now" value={ASSESSMENTS.filter((a) => a.cat === 'available').length} deltaTone="brand" sub="ready to take" />
        <StatCard label="Upcoming" value={ASSESSMENTS.filter((a) => a.cat === 'upcoming').length} deltaTone="signal" sub="opening soon" />
        <StatCard label="Completed" value={ASSESSMENTS.filter((a) => a.cat === 'completed').length} deltaTone="success" sub="avg 89%" />
        <StatCard label="Missed" value={ASSESSMENTS.filter((a) => a.cat === 'missed').length} deltaTone="danger" sub="retake on request" />
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <FilterTabs
          active={tab}
          onChange={setTab}
          tabs={[
            { value: 'all', label: 'All', count: ASSESSMENTS.length },
            { value: 'available', label: 'Available' },
            { value: 'upcoming', label: 'Upcoming' },
            { value: 'completed', label: 'Completed' },
            { value: 'missed', label: 'Missed' },
          ]}
        />
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--faint)' }} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search assessments…" className="wasl-input pl-9 w-56" />
          </div>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="wasl-input w-auto">
            <option value="All">All types</option>
            <option value="MCQ Quiz">MCQ Quiz</option>
            <option value="Coding">Coding</option>
            <option value="Mixed">Mixed</option>
            <option value="Practical">Practical</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((item) => (
          <article key={item.id} className="wasl-card-flat p-5 flex flex-col gap-3 hover:border-[var(--brand)] transition-colors">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <StatusBadge tone={badgeTone(item.cat)}>{item.cat.toUpperCase()}</StatusBadge>
                  <StatusBadge tone="neutral">{item.type}</StatusBadge>
                </div>
                <h3 className="text-[16px] font-semibold" style={{ color: 'var(--ink)' }}>{item.title}</h3>
                <p className="text-[12.8px]" style={{ color: 'var(--muted)' }}>{item.course} · {item.difficulty}</p>
              </div>
              {typeof item.score === 'number' && (
                <div className="text-right shrink-0">
                  <div className="font-display text-[28px] leading-none tabular-nums" style={{ color: 'var(--success)' }}>{item.score}%</div>
                  <div className="text-[10.5px] font-bold uppercase tracking-wider" style={{ color: 'var(--faint)' }}>Score</div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-[12.5px]" style={{ color: 'var(--muted)' }}>
              <span className="inline-flex items-center gap-1"><FileCheck2 className="w-3.5 h-3.5" /> {item.questions} questions</span>
              <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {item.durationMin} min</span>
              <span>{item.due}</span>
            </div>

            <div className="mt-auto pt-3 border-t flex items-center justify-between gap-2" style={{ borderColor: 'var(--line)' }}>
              <button type="button" onClick={() => setSelected(item)} className="wasl-btn-ghost py-1.5 px-3 text-[12.8px]">
                Details
              </button>
              {item.cat === 'available' && (
                <button type="button" onClick={() => setStartTarget(item)} className="wasl-btn-primary py-1.5 px-3.5 text-[12.8px]">
                  <Play className="w-3.5 h-3.5" /> Start Exam
                </button>
              )}
              {item.cat === 'completed' && (
                <button type="button" onClick={() => setSelected(item)} className="wasl-btn-ghost py-1.5 px-3 text-[12.8px]">
                  View Results
                </button>
              )}
              {item.cat === 'upcoming' && <span className="text-[12px] font-medium" style={{ color: 'var(--signal)' }}>Scheduled</span>}
              {item.cat === 'missed' && <span className="text-[12px] font-medium" style={{ color: 'var(--danger)' }}>Window closed</span>}
            </div>
          </article>
        ))}
      </div>

      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.title || ''}
        subtitle={selected ? `${selected.course} · ${selected.type} · ${selected.durationMin} min` : undefined}
        footer={
          selected && (
            <>
              <button type="button" className="wasl-btn-ghost" onClick={() => setSelected(null)}>Close</button>
              {selected.cat === 'available' && (
                <button
                  type="button"
                  className="wasl-btn-primary"
                  onClick={() => {
                    const t = selected;
                    setSelected(null);
                    setStartTarget(t);
                  }}
                >
                  Start Now
                </button>
              )}
            </>
          )
        }
      >
        {selected && (
          <div className="space-y-5">
            {typeof selected.score === 'number' && (
              <div className="rounded-xl border p-5 flex items-center gap-5" style={{ background: 'var(--surface-2)', borderColor: 'var(--line)' }}>
                <ScoreRing value={selected.score} color="var(--success)" label="Scored" />
                <div>
                  <div className="font-semibold text-[15px]">Great work!</div>
                  <p className="text-[13px] mt-0.5" style={{ color: 'var(--muted)' }}>
                    Attempt {selected.attemptsUsed} of {selected.maxAttempts} completed cleanly.
                  </p>
                </div>
              </div>
            )}
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--faint)' }}>Instructions</div>
              <ul className="space-y-2 text-[13.5px] list-disc pl-5" style={{ color: 'var(--ink-2)' }}>
                {selected.instructions.map((ins, i) => <li key={i}>{ins}</li>)}
              </ul>
            </div>
            <div className="rounded-xl border p-4 grid grid-cols-3 gap-3 text-center" style={{ background: 'var(--surface-2)', borderColor: 'var(--line)' }}>
              <div><div className="font-bold text-[15px]">{selected.questions}</div><div className="text-[11px]" style={{ color: 'var(--muted)' }}>Questions</div></div>
              <div><div className="font-bold text-[15px]">{selected.durationMin}m</div><div className="text-[11px]" style={{ color: 'var(--muted)' }}>Time Limit</div></div>
              <div><div className="font-bold text-[15px]">{selected.attemptsUsed}/{selected.maxAttempts}</div><div className="text-[11px]" style={{ color: 'var(--muted)' }}>Attempts</div></div>
            </div>
          </div>
        )}
      </Drawer>

      <ConfirmModal
        open={Boolean(startTarget)}
        onClose={() => setStartTarget(null)}
        onConfirm={() => {
          if (startTarget) navigate(`/assessment-take?id=${startTarget.id}`);
        }}
        title={`Start “${startTarget?.title ?? ''}”?`}
        message={`This opens distraction-free exam mode with a live ${startTarget?.durationMin ?? 15}-minute timer and ${startTarget?.questions ?? 8} questions. You can flag items and navigate with arrow keys.`}
        confirmLabel="Begin Assessment"
        variant="brand"
      />
    </div>
  );
}
