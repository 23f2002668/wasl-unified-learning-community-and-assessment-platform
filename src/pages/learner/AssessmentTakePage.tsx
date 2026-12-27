import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Flag, RotateCcw, XCircle } from 'lucide-react';
import { ScoreRing } from '../../components/ui/Charts';
import { ConfirmModal, Modal } from '../../components/ui/Modal';
import { BrandMark, ProgressBar, StatusBadge } from '../../components/ui/Shared';
import { ASSESSMENTS, EXAM_QUESTIONS } from '../../data/learnerData';

export function AssessmentTakePage() {
  const [params] = useSearchParams();
  const id = params.get('id') || 'a1';
  const meta = ASSESSMENTS.find((a) => a.id === id) || ASSESSMENTS[0];
  const totalSeconds = Math.max(meta.durationMin, 1) * 60;

  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [timeUpOpen, setTimeUpOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong' | 'correct'>('all');

  useEffect(() => {
    if (submitted) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setTimeUpOpen(true);
          setSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [submitted]);

  const q = EXAM_QUESTIONS[index];
  const answeredCount = Object.keys(answers).length;
  const pct = Math.round((answeredCount / EXAM_QUESTIONS.length) * 100);

  useEffect(() => {
    if (submitted) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setIndex((i) => Math.min(EXAM_QUESTIONS.length - 1, i + 1));
      if (e.key === 'ArrowLeft') setIndex((i) => Math.max(0, i - 1));
      if (['1', '2', '3', '4'].includes(e.key)) {
        const optIdx = Number(e.key) - 1;
        if (optIdx < q.options.length) {
          setAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [submitted, q]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  const correctCount = useMemo(
    () => EXAM_QUESTIONS.filter((item) => answers[item.id] === item.correctIndex).length,
    [answers]
  );
  const scorePct = Math.round((correctCount / EXAM_QUESTIONS.length) * 100);
  const timerUrgent = secondsLeft < 120;

  const resetExam = () => {
    setAnswers({});
    setFlagged({});
    setIndex(0);
    setSecondsLeft(totalSeconds);
    setSubmitted(false);
    setReviewFilter('all');
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--paper)' }}>
      {/* Sticky Exam Header (distraction-free, no sidebar) */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md px-4 sm:px-8 py-3 flex items-center justify-between gap-4"
        style={{ background: 'var(--glass)', borderColor: 'var(--line)' }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <Link to="/assessments" className="grid h-9 w-9 place-items-center rounded-lg border shrink-0" style={{ background: 'var(--surface)', borderColor: 'var(--line-strong)', color: 'var(--ink-2)' }} title="Exit to assessments">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <BrandMark className="w-7 h-7 hidden sm:block shrink-0" />
          <div className="min-w-0">
            <div className="font-semibold text-[14px] truncate" style={{ color: 'var(--ink)' }}>{meta.title}</div>
            <div className="text-[11.5px] truncate" style={{ color: 'var(--muted)' }}>{meta.course} · Question {index + 1} of {EXAM_QUESTIONS.length}</div>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[13.5px] font-bold tabular-nums ${timerUrgent && !submitted ? 'animate-pulse-soft' : ''}`}
            style={{
              background: timerUrgent ? 'var(--danger-soft)' : 'var(--surface)',
              borderColor: timerUrgent ? 'var(--danger)' : 'var(--line-strong)',
              color: timerUrgent ? 'var(--danger)' : 'var(--ink)',
            }}
          >
            <Clock className="w-4 h-4" /> {formatTime(secondsLeft)}
          </div>
          {!submitted && (
            <button type="button" onClick={() => setConfirmSubmit(true)} className="wasl-btn-primary py-1.5 px-4 text-[13px]">
              Submit
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1060px] mx-auto px-4 sm:px-6 py-8">
        {!submitted ? (
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_270px] gap-6">
            {/* Active Question Card */}
            <section className="wasl-card p-6 sm:p-8 flex flex-col gap-6">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <StatusBadge tone="brand">{q.topic}</StatusBadge>
                  <button
                    type="button"
                    onClick={() => setFlagged((p) => ({ ...p, [q.id]: !p[q.id] }))}
                    className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold rounded-lg px-2.5 py-1 border"
                    style={{
                      background: flagged[q.id] ? 'var(--signal-soft)' : 'transparent',
                      borderColor: flagged[q.id] ? 'var(--signal)' : 'var(--line-strong)',
                      color: flagged[q.id] ? 'var(--signal)' : 'var(--muted)',
                    }}
                  >
                    <Flag className="w-3.5 h-3.5" fill={flagged[q.id] ? 'currentColor' : 'none'} />
                    {flagged[q.id] ? 'Flagged' : 'Flag'}
                  </button>
                </div>
                <h2 className="font-display text-[28px] sm:text-[32px] leading-[1.18] font-normal" style={{ color: 'var(--ink)' }}>
                  {q.prompt}
                </h2>
              </div>

              <div className="space-y-3">
                {q.options.map((opt, optIdx) => {
                  const chosen = answers[q.id] === optIdx;
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => setAnswers((p) => ({ ...p, [q.id]: optIdx }))}
                      className="w-full text-left rounded-xl border p-4 flex items-center gap-3.5 transition-all"
                      style={{
                        background: chosen ? 'var(--brand-soft)' : 'var(--surface-2)',
                        borderColor: chosen ? 'var(--brand)' : 'var(--line)',
                        color: 'var(--ink)',
                      }}
                    >
                      <span
                        className="w-7 h-7 rounded-lg grid place-items-center text-[12px] font-bold shrink-0"
                        style={{
                          background: chosen ? 'var(--brand)' : 'var(--surface)',
                          color: chosen ? 'var(--toast-fg)' : 'var(--muted)',
                          border: chosen ? 'none' : '1px solid var(--line-strong)',
                        }}
                      >
                        {optIdx + 1}
                      </span>
                      <span className="text-[14px] font-medium">{opt}</span>
                    </button>
                  );
                })}
              </div>

              <div className="pt-4 border-t flex items-center justify-between" style={{ borderColor: 'var(--line)' }}>
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => setIndex((i) => Math.max(0, i - 1))}
                  className="wasl-btn-ghost disabled:opacity-40"
                >
                  <ArrowLeft className="w-4 h-4" /> Previous
                </button>
                <span className="text-[12px] hidden sm:block" style={{ color: 'var(--faint)' }}>
                  Shortcuts: 1–4 select · ←/→ navigate
                </span>
                {index < EXAM_QUESTIONS.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setIndex((i) => Math.min(EXAM_QUESTIONS.length - 1, i + 1))}
                    className="wasl-btn-primary"
                  >
                    Next <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button type="button" onClick={() => setConfirmSubmit(true)} className="wasl-btn-primary">
                    Finish &amp; Submit
                  </button>
                )}
              </div>
            </section>

            {/* Palette Sidebar */}
            <aside className="wasl-card-flat p-5 self-start space-y-4">
              <div>
                <div className="flex justify-between text-[12px] font-semibold mb-1.5 tabular-nums">
                  <span style={{ color: 'var(--muted)' }}>Answered</span>
                  <span>{answeredCount}/{EXAM_QUESTIONS.length}</span>
                </div>
                <ProgressBar value={pct} />
              </div>
              <div className="grid grid-cols-4 gap-2">
                {EXAM_QUESTIONS.map((item, idx) => {
                  const isCurrent = idx === index;
                  const isAns = typeof answers[item.id] === 'number';
                  const isFlag = Boolean(flagged[item.id]);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setIndex(idx)}
                      className="h-10 rounded-lg border text-[13px] font-bold relative tabular-nums transition-all"
                      style={{
                        background: isCurrent ? 'var(--brand)' : isAns ? 'var(--brand-soft)' : 'var(--surface-2)',
                        borderColor: isFlag ? 'var(--signal)' : isCurrent ? 'var(--brand)' : 'var(--line-strong)',
                        color: isCurrent ? 'var(--toast-fg)' : isAns ? 'var(--brand-deep)' : 'var(--muted)',
                      }}
                    >
                      {idx + 1}
                      {isFlag && (
                        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full" style={{ background: 'var(--signal)' }} />
                      )}
                    </button>
                  );
                })}
              </div>
              <div className="text-[11.5px] space-y-1.5 pt-2 border-t" style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}>
                <div className="flex items-center gap-2"><span className="w-3 h-3 rounded" style={{ background: 'var(--brand-soft)' }} /> Answered</div>
                <div className="flex items-center gap-2"><span className="w-3 h-3 rounded" style={{ background: 'var(--signal)' }} /> Flagged</div>
                <div className="flex items-center gap-2"><span className="w-3 h-3 rounded border" style={{ background: 'var(--surface-2)', borderColor: 'var(--line-strong)' }} /> Unanswered</div>
              </div>
            </aside>
          </div>
        ) : (
          /* Results View */
          <div className="space-y-6 animate-rise">
            <section className="wasl-card p-7 flex flex-col sm:flex-row items-center gap-6 justify-between">
              <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
                <ScoreRing value={scorePct} size={116} stroke={10} color={scorePct >= 70 ? 'var(--success)' : 'var(--signal)'} label="Score" />
                <div>
                  <StatusBadge tone={scorePct >= 70 ? 'success' : 'signal'}>
                    {scorePct >= 70 ? 'Passed' : 'Keep Practicing'}
                  </StatusBadge>
                  <h1 className="font-display text-[36px] leading-tight mt-2">
                    {correctCount} of {EXAM_QUESTIONS.length} correct
                  </h1>
                  <p className="text-[14px]" style={{ color: 'var(--muted)' }}>
                    Review every answer and explanation below to lock in the concepts.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button type="button" onClick={resetExam} className="wasl-btn-ghost">
                  <RotateCcw className="w-4 h-4" /> Retake
                </button>
                <Link to="/assessments" className="wasl-btn-primary">Back to Assessments</Link>
              </div>
            </section>

            <div className="flex gap-2">
              {(['all', 'wrong', 'correct'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setReviewFilter(f)}
                  className="rounded-lg px-3.5 py-1.5 text-[13px] font-semibold border capitalize"
                  style={{
                    background: reviewFilter === f ? 'var(--brand-soft)' : 'var(--surface)',
                    borderColor: reviewFilter === f ? 'var(--brand)' : 'var(--line)',
                    color: reviewFilter === f ? 'var(--brand-deep)' : 'var(--muted)',
                  }}
                >
                  {f}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {EXAM_QUESTIONS.filter((item) => {
                const ok = answers[item.id] === item.correctIndex;
                if (reviewFilter === 'correct') return ok;
                if (reviewFilter === 'wrong') return !ok;
                return true;
              }).map((item, i) => {
                const ok = answers[item.id] === item.correctIndex;
                return (
                  <div key={item.id} className="wasl-card-flat p-5 space-y-2.5">
                    <div className="flex items-start gap-2.5">
                      {ok ? <CheckCircle2 className="w-5 h-5 mt-0.5 shrink-0" style={{ color: 'var(--success)' }} /> : <XCircle className="w-5 h-5 mt-0.5 shrink-0" style={{ color: 'var(--danger)' }} />}
                      <div>
                        <div className="font-semibold text-[14.5px]" style={{ color: 'var(--ink)' }}>Q{i + 1}. {item.prompt}</div>
                        <div className="mt-1.5 text-[13px]" style={{ color: 'var(--muted)' }}>
                          Your answer: <strong style={{ color: ok ? 'var(--success)' : 'var(--danger)' }}>{typeof answers[item.id] === 'number' ? item.options[answers[item.id]] : 'Unanswered'}</strong>
                          {!ok && <> · Correct: <strong style={{ color: 'var(--success)' }}>{item.options[item.correctIndex]}</strong></>}
                        </div>
                        <p className="mt-2 rounded-lg p-3 text-[13px]" style={{ background: 'var(--surface-2)', color: 'var(--ink-2)' }}>
                          {item.explanation}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      <ConfirmModal
        open={confirmSubmit}
        onClose={() => setConfirmSubmit(false)}
        onConfirm={() => setSubmitted(true)}
        title="Submit assessment?"
        message={`You have answered ${answeredCount} of ${EXAM_QUESTIONS.length} questions. Unanswered questions count as incorrect.`}
        confirmLabel="Submit Answers"
        variant="brand"
      />

      <Modal
        open={timeUpOpen}
        onClose={() => setTimeUpOpen(false)}
        title="Time is up"
        footer={<button type="button" className="wasl-btn-primary" onClick={() => setTimeUpOpen(false)}>View Results</button>}
      >
        <p className="text-[14px]" style={{ color: 'var(--ink-2)' }}>
          Your timer reached 00:00 and your recorded answers were submitted automatically.
        </p>
      </Modal>
    </div>
  );
}
