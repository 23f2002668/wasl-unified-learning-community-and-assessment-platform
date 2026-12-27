import { useState } from 'react';
import { Award, Plus, Star } from 'lucide-react';
import { Drawer } from '../../components/ui/Drawer.tsx';
import { Modal } from '../../components/ui/Modal.tsx';
import { FilterTabs, PageHeader, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { INITIAL_PEER_REVIEWS, type PeerReviewItem } from '../../data/learnerData.ts';

export function PeerReviewPage() {
  const { showToast } = useToast();
  const [reviews, setReviews] = useState<PeerReviewItem[]>(INITIAL_PEER_REVIEWS);
  const [tab, setTab] = useState<'available' | 'mine' | 'done'>('available');
  const [points, setPoints] = useState(640);
  const [active, setActive] = useState<PeerReviewItem | null>(null);
  const [scores, setScores] = useState<number[]>([4, 4, 4, 4]);
  const [feedback, setFeedback] = useState('');
  const [submitOpen, setSubmitOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSummary, setNewSummary] = useState('');

  const visible = reviews.filter((r) => r.tab === tab);
  const avgScore = (scores.reduce((s, n) => s + n, 0) / scores.length).toFixed(1);

  const openRubric = (item: PeerReviewItem) => {
    setActive(item);
    setScores(item.criteria.map(() => 4));
    setFeedback('');
  };

  const finishReview = () => {
    if (!active) return;
    if (!feedback.trim()) {
      showToast('Please write constructive feedback before submitting.', 'danger');
      return;
    }
    const finalScore = Number(avgScore);
    setReviews((prev) => prev.map((r) => (r.id === active.id ? { ...r, tab: 'done', score: finalScore } : r)));
    setPoints((p) => p + active.points);
    showToast(`Review submitted! +${active.points} peer points earned.`, 'success');
    setActive(null);
  };

  const submitMine = () => {
    if (!newTitle.trim()) return;
    const item: PeerReviewItem = {
      id: `pr-${Date.now()}`,
      projectTitle: newTitle.trim(),
      author: 'Amina Yusuf',
      initials: 'AY',
      category: 'Frontend',
      points: 50,
      tab: 'mine',
      submitted: 'Just now',
      summary: newSummary.trim() || 'Ready for structured rubric critique.',
      criteria: ['Code clarity', 'Accessibility', 'Visual polish', 'Edge cases'],
    };
    setReviews([item, ...reviews]);
    setTab('mine');
    setSubmitOpen(false);
    setNewTitle('');
    setNewSummary('');
    showToast('Submitted your project for peer review!', 'success');
  };

  return (
    <div className="space-y-6 animate-rise">
      <PageHeader
        eyebrow="Structured Feedback"
        title="Peer"
        accent="Review"
        subtitle="Give thoughtful rubric critiques to earn points and unlock faster feedback on your own projects."
        actions={
          <button type="button" onClick={() => setSubmitOpen(true)} className="wasl-btn-primary">
            <Plus className="w-4 h-4" /> Submit for Review
          </button>
        }
      />

      <div
        className="wasl-card p-5 flex flex-wrap items-center justify-between gap-4"
        style={{ background: 'linear-gradient(120deg, var(--surface) 55%, var(--signal-soft) 100%)' }}
      >
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl grid place-items-center" style={{ background: 'var(--signal-soft)', color: 'var(--signal)' }}>
            <Award className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--faint)' }}>Reviewer Balance</div>
            <div className="font-display text-[32px] leading-none tabular-nums" style={{ color: 'var(--ink)' }}>{points} pts</div>
          </div>
        </div>
        <span className="text-[13px]" style={{ color: 'var(--muted)' }}>Complete a review to earn 40–55 pts usable in Peer Learning.</span>
      </div>

      <FilterTabs
        active={tab}
        onChange={setTab}
        tabs={[
          { value: 'available', label: 'Available to review', count: reviews.filter((r) => r.tab === 'available').length },
          { value: 'mine', label: 'My submissions', count: reviews.filter((r) => r.tab === 'mine').length },
          { value: 'done', label: 'My reviews', count: reviews.filter((r) => r.tab === 'done').length },
        ]}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {visible.map((r) => (
          <article key={r.id} className="wasl-card-flat p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <StatusBadge tone="brand">{r.category}</StatusBadge>
              <span className="text-[12px] font-bold" style={{ color: 'var(--signal)' }}>+{r.points} pts</span>
            </div>
            <h3 className="font-semibold text-[15.5px]">{r.projectTitle}</h3>
            <p className="text-[13px] flex-1" style={{ color: 'var(--muted)' }}>{r.summary}</p>
            <div className="flex items-center justify-between pt-3 border-t text-[12.5px]" style={{ borderColor: 'var(--line)' }}>
              <span style={{ color: 'var(--muted)' }}>{r.author} · {r.submitted}</span>
              {r.tab === 'available' ? (
                <button type="button" onClick={() => openRubric(r)} className="wasl-btn-primary py-1.5 px-3 text-[12.5px]">Review</button>
              ) : (
                <span className="inline-flex items-center gap-1 font-bold" style={{ color: 'var(--success)' }}>
                  <Star className="w-3.5 h-3.5" fill="currentColor" /> {r.score ?? 'Pending'}
                </span>
              )}
            </div>
          </article>
        ))}
      </div>

      <Drawer
        open={Boolean(active)}
        onClose={() => setActive(null)}
        title={active?.projectTitle || ''}
        subtitle={active ? `Submitted by ${active.author} · Earn +${active.points} pts` : undefined}
        footer={
          <>
            <button type="button" className="wasl-btn-ghost" onClick={() => setActive(null)}>Cancel</button>
            <button type="button" className="wasl-btn-primary" onClick={finishReview}>Submit Review ({avgScore}/5)</button>
          </>
        }
      >
        {active && (
          <div className="space-y-5">
            <p className="text-[13.5px]" style={{ color: 'var(--muted)' }}>{active.summary}</p>
            <div className="space-y-4">
              {active.criteria.map((c, idx) => (
                <div key={c}>
                  <div className="flex justify-between text-[13px] font-semibold mb-1.5">
                    <span>{c}</span>
                    <span style={{ color: 'var(--brand)' }}>{scores[idx]} / 5</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    step={0.5}
                    value={scores[idx]}
                    onChange={(e) => setScores((p) => p.map((v, i) => (i === idx ? Number(e.target.value) : v)))}
                    className="w-full accent-[var(--brand)]"
                  />
                </div>
              ))}
            </div>
            <div>
              <label className="block text-[12px] font-semibold mb-1.5">Written Feedback (required)</label>
              <textarea rows={4} value={feedback} onChange={(e) => setFeedback(e.target.value)} className="wasl-input resize-none" placeholder="Share specific strengths and one actionable improvement…" />
            </div>
          </div>
        )}
      </Drawer>

      <Modal
        open={submitOpen}
        onClose={() => setSubmitOpen(false)}
        title="Submit Project for Peer Review"
        footer={
          <>
            <button type="button" className="wasl-btn-ghost" onClick={() => setSubmitOpen(false)}>Cancel</button>
            <button type="button" className="wasl-btn-primary" onClick={submitMine}>Publish Submission</button>
          </>
        }
      >
        <div className="space-y-3.5">
          <div>
            <label className="block text-[12px] font-semibold mb-1">Project Title</label>
            <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className="wasl-input" placeholder="e.g. Responsive Grid Landing Page" />
          </div>
          <div>
            <label className="block text-[12px] font-semibold mb-1">What should reviewers focus on?</label>
            <textarea rows={3} value={newSummary} onChange={(e) => setNewSummary(e.target.value)} className="wasl-input resize-none" placeholder="Accessibility, code organization, responsiveness…" />
          </div>
        </div>
      </Modal>
    </div>
  );
}
