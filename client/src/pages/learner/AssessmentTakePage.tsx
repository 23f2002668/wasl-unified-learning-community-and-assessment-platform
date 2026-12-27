import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Flag, XCircle } from 'lucide-react';
import { ScoreRing } from '../../components/ui/Charts.tsx';
import { ConfirmModal, Modal } from '../../components/ui/Modal.tsx';
import { BrandMark, ProgressBar, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api';

interface OptionRow { id: number; optionText: string; position: number; }
interface QuestionRow {
  id: number;
  prompt: string;
  questionType: 'MCQ' | 'CODING' | 'SHORT_TEXT' | string;
  points: number;
  position: number;
  codeLanguage?: string | null;
  starterCode?: string | null;
  options: OptionRow[];
}
interface AssessmentDetail {
  id: number; title: string; description?: string; type?: string; difficulty?: string;
  categoryName?: string; timeLimitMinutes?: number | null; attemptLimit?: number;
}
interface BreakdownRow {
  questionId: number;
  selectedOptionId?: number | null;
  correctOptionId?: number;
  isCorrect: boolean;
  prompt?: string;
  selectedOptionText?: string | null;
  correctOptionText?: string;
}

function readToken(): string | null {
  try { return localStorage.getItem('wasl.token') || localStorage.getItem('wasl-token') || localStorage.getItem('token') || null; }
  catch { return null; }
}
async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = readToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json', ...(init.headers as Record<string, string> | undefined) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, { ...init, headers, credentials: 'include' });
  if (!res.ok) {
    let msg = `${path} → ${res.status}`;
    try { const d = await res.json(); if (d?.error) msg = d.error; } catch { /* ignore */ }
    throw new Error(msg);
  }
  return (await res.json()) as T;
}

type AnswerVal = number | string; // number = selectedOptionId, string = coding/text answer

export function AssessmentTakePage() {
  const [params] = useSearchParams();
  const { showToast } = useToast();
  const id = params.get('id');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [assessment, setAssessment] = useState<AssessmentDetail | null>(null);
  const [questions, setQuestions] = useState<QuestionRow[]>([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, AnswerVal>>({});
  const [flagged, setFlagged] = useState<Record<number, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [timeUpOpen, setTimeUpOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<{ score: number; maxScore: number; breakdown: BreakdownRow[] } | null>(null);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong' | 'correct'>('all');
  const [attemptId, setAttemptId] = useState<number | null>(null);

  // Load assessment + questions
  useEffect(() => {
    if (!id) { setError('No assessment id.'); setLoading(false); return; }
    let cancelled = false;
    (async () => {
      try {
        const [detailRes, mineRes] = await Promise.all([
          apiFetch<any>(`/assessments/${id}`),
          apiFetch<any>('/attempts/me').catch(() => ({ items: [] })),
        ]);
        if (cancelled) return;

        const a: AssessmentDetail = detailRes.assessment ?? detailRes;
        const rawQs = detailRes.questions ?? detailRes.items ?? (a as any)?.questions ?? [];
        const qs: QuestionRow[] = Array.isArray(rawQs)
            ? rawQs
                .map((q: any) => ({
                  id: q.id,
                  prompt: q.prompt,
                  questionType: q.questionType ?? 'MCQ',
                  points: q.points ?? 10,
                  position: q.position ?? 0,
                  codeLanguage: q.codeLanguage ?? null,
                  starterCode: q.starterCode ?? null,
                  options: Array.isArray(q.options)
                      ? q.options
                          .map((o: any) => ({ id: o.id, optionText: o.optionText, position: o.position ?? 0 }))
                          .sort((x: any, y: any) => x.position - y.position)
                      : [],
                }))
                .sort((x: any, y: any) => x.position - y.position)
            : [];

        setAssessment(a);
        setQuestions(qs);
        setSecondsLeft(Math.max((a.timeLimitMinutes ?? 15), 1) * 60);

        // find-or-start IN_PROGRESS attempt
        const mineList: any[] = Array.isArray(mineRes)
            ? mineRes
            : Array.isArray(mineRes?.items) ? mineRes.items : [];
        const existing = mineList.find(
            (x) => Number(x.assessmentId) === Number(id) && x.status === 'IN_PROGRESS'
        );

        if (existing) {
          setAttemptId(Number(existing.id));
        } else {
          const startRes = await apiFetch<any>(`/assessments/${id}/attempts`, { method: 'POST' });
          if (cancelled) return;
          const aid = startRes?.attempt?.id ?? startRes?.id ?? startRes?.attemptId ?? null;
          if (!aid) throw new Error('Could not start attempt.');
          setAttemptId(Number(aid));
        }
      } catch (e) {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : 'Failed to load assessment.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [id]);

  // Timer
  useEffect(() => {
    if (loading || submitted || questions.length === 0) return;
    const t = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          window.clearInterval(t);
          setTimeUpOpen(true);
          void doSubmit(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, submitted, questions.length]);

  // Keyboard
  useEffect(() => {
    if (loading || submitted || questions.length === 0) return;
    const q = questions[index];
    if (!q) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setIndex((i) => Math.min(questions.length - 1, i + 1));
      if (e.key === 'ArrowLeft') setIndex((i) => Math.max(0, i - 1));
      if (q.questionType === 'MCQ' && ['1', '2', '3', '4'].includes(e.key)) {
        const optIdx = Number(e.key) - 1;
        if (optIdx < q.options.length) {
          setAnswers((p) => ({ ...p, [q.id]: q.options[optIdx].id }));
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [loading, submitted, questions, index]);

  const doSubmit = async (isAuto = false) => {
    if (submitting || !assessment || attemptId === null) return;
    setSubmitting(true);
    try {
      const payload = {
        answers: questions.map((q) => {
          const v = answers[q.id];
          if (q.questionType === 'MCQ' && typeof v === 'number') {
            return { questionId: q.id, selectedOptionId: v };
          }
          if (typeof v === 'string') {
            return { questionId: q.id, answerText: v };
          }
          return { questionId: q.id, selectedOptionId: null, answerText: null };
        }),
      };

      const res = await apiFetch<any>(`/attempts/${attemptId}/submit`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      const attempt = res.attempt ?? res;
      const breakdown: BreakdownRow[] = res.breakdown ?? res.answers ?? [];

      setResult({
        score: attempt?.score ?? 0,
        maxScore: attempt?.maxScore ?? questions.reduce((s, q) => s + (q.points ?? 0), 0),
        breakdown,
      });
      setSubmitted(true);
      if (!isAuto) showToast('Assessment submitted.', 'success');
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Submit failed.', 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  const fmtTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  if (loading) return <div className="wasl-card-flat p-8 text-center text-[13px]" style={{ color: 'var(--muted)' }}>Loading assessment…</div>;

  if (error || !assessment || questions.length === 0) {
    return (
        <div className="min-h-screen flex flex-col" style={{ background: 'var(--paper)' }}>
          <main className="flex-1 grid place-items-center p-8">
            <div className="wasl-card-flat p-8 text-center space-y-3 max-w-md">
              <div className="font-display text-[24px]">Unable to start</div>
              <p style={{ color: 'var(--muted)' }}>{error || 'This assessment has no questions or could not be found.'}</p>
              <Link to="/assessments" className="wasl-btn-primary inline-flex">Back to Assessments</Link>
            </div>
          </main>
        </div>
    );
  }

  const q = questions[index];
  const answeredCount = Object.keys(answers).length;
  const pct = Math.round((answeredCount / questions.length) * 100);
  const timerUrgent = secondsLeft < 120 && !submitted;
  const correctCount = result?.breakdown.filter((b) => b.isCorrect).length ?? 0;
  const scorePct = result && result.maxScore > 0 ? Math.round((result.score / result.maxScore) * 100) : 0;

  return (
      <div className="min-h-screen flex flex-col" style={{ background: 'var(--paper)' }}>
        <header className="sticky top-0 z-30 border-b backdrop-blur-md px-4 sm:px-8 py-3 flex items-center justify-between gap-4" style={{ background: 'var(--glass)', borderColor: 'var(--line)' }}>
          <div className="flex items-center gap-3 min-w-0">
            <Link to="/assessments" className="grid h-9 w-9 place-items-center rounded-lg border shrink-0" style={{ background: 'var(--surface)', borderColor: 'var(--line-strong)', color: 'var(--ink-2)' }} title="Exit to assessments">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <BrandMark className="w-7 h-7 hidden sm:block shrink-0" />
            <div className="min-w-0">
              <div className="font-semibold text-[14px] truncate" style={{ color: 'var(--ink)' }}>{assessment.title}</div>
              <div className="text-[11.5px] truncate" style={{ color: 'var(--muted)' }}>
                {submitted ? 'Results' : `Question ${index + 1} of ${questions.length}`}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {!submitted && (
                <>
                  <div className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[13.5px] font-bold tabular-nums ${timerUrgent ? 'animate-pulse-soft' : ''}`}
                       style={{ background: timerUrgent ? 'var(--danger-soft)' : 'var(--surface)', borderColor: timerUrgent ? 'var(--danger)' : 'var(--line-strong)', color: timerUrgent ? 'var(--danger)' : 'var(--ink)' }}>
                    <Clock className="w-4 h-4" /> {fmtTime(secondsLeft)}
                  </div>
                  <button
                      type="button"
                      onClick={() => setConfirmSubmit(true)}
                      disabled={submitting || attemptId === null}
                      className="wasl-btn-primary py-1.5 px-4 text-[13px]"
                  >
                    {submitting ? 'Submitting…' : 'Submit'}
                  </button>
                </>
            )}
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1060px] mx-auto px-4 sm:px-6 py-8">
          {!submitted ? (
              <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_270px] gap-6">
                <section className="wasl-card p-6 sm:p-8 flex flex-col gap-6">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <StatusBadge tone="brand">{q.questionType}</StatusBadge>
                      <button type="button" onClick={() => setFlagged((p) => ({ ...p, [q.id]: !p[q.id] }))}
                              className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold rounded-lg px-2.5 py-1 border"
                              style={{ background: flagged[q.id] ? 'var(--signal-soft)' : 'transparent', borderColor: flagged[q.id] ? 'var(--signal)' : 'var(--line-strong)', color: flagged[q.id] ? 'var(--signal)' : 'var(--muted)' }}>
                        <Flag className="w-3.5 h-3.5" fill={flagged[q.id] ? 'currentColor' : 'none'} />
                        {flagged[q.id] ? 'Flagged' : 'Flag'}
                      </button>
                    </div>
                    <h2 className="font-display text-[26px] sm:text-[30px] leading-[1.18] font-normal" style={{ color: 'var(--ink)' }}>
                      {q.prompt}
                    </h2>
                  </div>

                  {q.questionType === 'MCQ' ? (
                      <div className="space-y-3">
                        {q.options.map((opt, optIdx) => {
                          const chosen = answers[q.id] === opt.id;
                          return (
                              <button key={opt.id} type="button" onClick={() => setAnswers((p) => ({ ...p, [q.id]: opt.id }))}
                                      className="w-full text-left rounded-xl border p-4 flex items-center gap-3.5 transition-all"
                                      style={{ background: chosen ? 'var(--brand-soft)' : 'var(--surface-2)', borderColor: chosen ? 'var(--brand)' : 'var(--line)', color: 'var(--ink)' }}>
                        <span className="w-7 h-7 rounded-lg grid place-items-center text-[12px] font-bold shrink-0"
                              style={{ background: chosen ? 'var(--brand)' : 'var(--surface)', color: chosen ? 'var(--toast-fg)' : 'var(--muted)', border: chosen ? 'none' : '1px solid var(--line-strong)' }}>
                          {optIdx + 1}
                        </span>
                                <span className="text-[14px] font-medium">{opt.optionText}</span>
                              </button>
                          );
                        })}
                      </div>
                  ) : (
                      <div className="space-y-2">
                        <label className="block text-[12px] font-semibold" style={{ color: 'var(--ink-2)' }}>
                          Your answer{q.codeLanguage ? ` (${q.codeLanguage})` : ''}
                        </label>
                        <textarea
                            rows={10}
                            value={(answers[q.id] as string) ?? q.starterCode ?? ''}
                            onChange={(e) => setAnswers((p) => ({ ...p, [q.id]: e.target.value }))}
                            placeholder="Type your answer here…"
                            className="wasl-input resize-y font-mono text-[13px]"
                        />
                      </div>
                  )}

                  <div className="pt-4 border-t flex items-center justify-between" style={{ borderColor: 'var(--line)' }}>
                    <button type="button" disabled={index === 0} onClick={() => setIndex((i) => Math.max(0, i - 1))} className="wasl-btn-ghost disabled:opacity-40">
                      <ArrowLeft className="w-4 h-4" /> Previous
                    </button>
                    <span className="text-[12px] hidden sm:block" style={{ color: 'var(--faint)' }}>
                  Shortcuts: 1–4 select · ←/→ navigate
                </span>
                    {index < questions.length - 1 ? (
                        <button type="button" onClick={() => setIndex((i) => Math.min(questions.length - 1, i + 1))} className="wasl-btn-primary">
                          Next <ArrowRight className="w-4 h-4" />
                        </button>
                    ) : (
                        <button type="button" onClick={() => setConfirmSubmit(true)} disabled={submitting} className="wasl-btn-primary">
                          Finish &amp; Submit
                        </button>
                    )}
                  </div>
                </section>

                <aside className="wasl-card-flat p-5 self-start space-y-4">
                  <div>
                    <div className="flex justify-between text-[12px] font-semibold mb-1.5 tabular-nums">
                      <span style={{ color: 'var(--muted)' }}>Answered</span>
                      <span>{answeredCount}/{questions.length}</span>
                    </div>
                    <ProgressBar value={pct} />
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {questions.map((item, idx) => {
                      const isCurrent = idx === index;
                      const isAns = answers[item.id] !== undefined && answers[item.id] !== '';
                      const isFlag = Boolean(flagged[item.id]);
                      return (
                          <button key={item.id} type="button" onClick={() => setIndex(idx)}
                                  className="h-10 rounded-lg border text-[13px] font-bold relative tabular-nums transition-all"
                                  style={{ background: isCurrent ? 'var(--brand)' : isAns ? 'var(--brand-soft)' : 'var(--surface-2)', borderColor: isFlag ? 'var(--signal)' : isCurrent ? 'var(--brand)' : 'var(--line-strong)', color: isCurrent ? 'var(--toast-fg)' : isAns ? 'var(--brand-deep)' : 'var(--muted)' }}>
                            {idx + 1}
                            {isFlag && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full" style={{ background: 'var(--signal)' }} />}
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
          ) : result ? (
              <div className="space-y-6 animate-rise">
                <section className="wasl-card p-7 flex flex-col sm:flex-row items-center gap-6 justify-between">
                  <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
                    <ScoreRing value={scorePct} size={116} stroke={10} color={scorePct >= 70 ? 'var(--success)' : 'var(--signal)'} label="Score" />
                    <div>
                      <StatusBadge tone={scorePct >= 70 ? 'success' : 'signal'}>
                        {scorePct >= 70 ? 'Passed' : 'Keep Practicing'}
                      </StatusBadge>
                      <h1 className="font-display text-[36px] leading-tight mt-2">
                        {correctCount} of {questions.length} correct
                      </h1>
                      <p className="text-[14px]" style={{ color: 'var(--muted)' }}>
                        Score: {result.score}/{result.maxScore} ({scorePct}%)
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <Link to="/assessments" className="wasl-btn-primary">Back to Assessments</Link>
                  </div>
                </section>

                <div className="flex gap-2">
                  {(['all', 'wrong', 'correct'] as const).map((f) => (
                      <button key={f} type="button" onClick={() => setReviewFilter(f)}
                              className="rounded-lg px-3.5 py-1.5 text-[13px] font-semibold border capitalize"
                              style={{ background: reviewFilter === f ? 'var(--brand-soft)' : 'var(--surface)', borderColor: reviewFilter === f ? 'var(--brand)' : 'var(--line)', color: reviewFilter === f ? 'var(--brand-deep)' : 'var(--muted)' }}>
                        {f}
                      </button>
                  ))}
                </div>

                <div className="space-y-3">
                  {result.breakdown.filter((b) => {
                    if (reviewFilter === 'correct') return b.isCorrect;
                    if (reviewFilter === 'wrong') return !b.isCorrect;
                    return true;
                  }).map((b, i) => (
                      <div key={b.questionId} className="wasl-card-flat p-5 space-y-2.5">
                        <div className="flex items-start gap-2.5">
                          {b.isCorrect
                              ? <CheckCircle2 className="w-5 h-5 mt-0.5 shrink-0" style={{ color: 'var(--success)' }} />
                              : <XCircle className="w-5 h-5 mt-0.5 shrink-0" style={{ color: 'var(--danger)' }} />}
                          <div>
                            <div className="font-semibold text-[14.5px]" style={{ color: 'var(--ink)' }}>
                              Q{i + 1}. {b.prompt ?? `Question #${b.questionId}`}
                            </div>
                            <div className="mt-1.5 text-[13px]" style={{ color: 'var(--muted)' }}>
                              {b.selectedOptionId !== null && b.selectedOptionId !== undefined ? (
                                  <>Your answer: <strong style={{ color: b.isCorrect ? 'var(--success)' : 'var(--danger)' }}>
                                    {b.selectedOptionText ?? `Option #${b.selectedOptionId}`}
                                  </strong></>
                              ) : (
                                  <em>Unanswered</em>
                              )}
                              {!b.isCorrect && b.correctOptionText && (
                                  <> · Correct: <strong style={{ color: 'var(--success)' }}>{b.correctOptionText}</strong></>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                  ))}
                </div>
              </div>
          ) : null}
        </main>

        <ConfirmModal
            open={confirmSubmit}
            onClose={() => setConfirmSubmit(false)}
            onConfirm={() => { setConfirmSubmit(false); void doSubmit(); }}
            title="Submit assessment?"
            message={`You have answered ${answeredCount} of ${questions.length} questions. Unanswered questions count as incorrect.`}
            confirmLabel={submitting ? 'Submitting…' : 'Submit Answers'}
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