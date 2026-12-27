import { useState } from 'react';
import { Award, CheckCircle2, Flame, Heart, Plus, Trophy, XCircle, Zap } from 'lucide-react';
import { Modal } from '../../components/ui/Modal.tsx';
import { PageHeader, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { INITIAL_QUIZ_FEED, type QuizFeedItem } from '../../data/learnerData.ts';

export function QuizPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<QuizFeedItem[]>(INITIAL_QUIZ_FEED);
  const [cat, setCat] = useState<string>('All');
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [likes, setLikes] = useState<Record<string, boolean>>({});
  const [points, setPoints] = useState(640);
  const [streak, setStreak] = useState(4);
  const [modalOpen, setModalOpen] = useState(false);

  const [newQ, setNewQ] = useState('');
  const [newCat, setNewCat] = useState<QuizFeedItem['category']>('React');
  const [opts, setOpts] = useState(['', '', '', '']);
  const [correctIdx, setCorrectIdx] = useState(0);
  const [exp, setExp] = useState('');

  const visible = cat === 'All' ? items : items.filter((q) => q.category === cat);

  const choose = (item: QuizFeedItem, optIdx: number) => {
    if (typeof selected[item.id] === 'number') return;
    setSelected((p) => ({ ...p, [item.id]: optIdx }));
    if (optIdx === item.correctIndex) {
      const bonus = streak >= 3 ? 15 : 10;
      setPoints((pt) => pt + bonus);
      setStreak((s) => s + 1);
      showToast(`Correct! +${bonus} points earned.`, 'success');
    } else {
      setStreak(0);
      showToast('Not quite — check the explanation below.');
    }
  };

  const postQuestion = () => {
    if (!newQ.trim() || opts.some((o) => !o.trim())) {
      showToast('Please fill the question and all 4 options.', 'danger');
      return;
    }
    const created: QuizFeedItem = {
      id: `qf-${Date.now()}`,
      author: 'Amina Yusuf',
      initials: 'AY',
      role: 'Frontend Pathway',
      time: 'Just now',
      category: newCat,
      question: newQ.trim(),
      options: opts.map((o) => o.trim()),
      correctIndex: correctIdx,
      explanation: exp.trim() || 'Shared by community author.',
      likes: 1,
      solves: 1,
      difficulty: 'Medium',
    };
    setItems([created, ...items]);
    setModalOpen(false);
    setNewQ('');
    setOpts(['', '', '', '']);
    setExp('');
    showToast('Quiz question posted to Arena! +20 pts', 'success');
    setPoints((pt) => pt + 20);
  };

  return (
    <div className="space-y-6 animate-rise">
      <PageHeader
        eyebrow="Interactive MCQ Feed"
        title="Quiz"
        accent="Arena"
        subtitle="Sharpen intuition with peer-authored micro-questions, instant explanations, and streak bonuses."
        actions={
          <button type="button" onClick={() => setModalOpen(true)} className="wasl-btn-primary">
            <Plus className="w-4 h-4" /> Post Question
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)_270px] gap-5">
        {/* Left rail */}
        <aside className="space-y-4">
          <div className="wasl-card-flat p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--faint)' }}>Your Points</span>
              <Zap className="w-4 h-4" style={{ color: 'var(--brand)' }} />
            </div>
            <div className="font-display text-[38px] leading-none tabular-nums" style={{ color: 'var(--brand)' }}>{points}</div>
            <div className="flex items-center gap-1.5 text-[12.5px] font-semibold" style={{ color: 'var(--signal)' }}>
              <Flame className="w-4 h-4" /> {streak}-answer streak
            </div>
          </div>
          <div className="wasl-card-flat p-4 space-y-1.5">
            <div className="text-[11px] font-bold uppercase tracking-wider px-2 pb-1" style={{ color: 'var(--faint)' }}>Categories</div>
            {['All', 'SQL', 'React', 'CSS', 'Algorithms', 'TypeScript'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className="w-full text-left rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition-colors"
                style={{
                  background: cat === c ? 'var(--brand-soft)' : 'transparent',
                  color: cat === c ? 'var(--brand-deep)' : 'var(--ink-2)',
                  fontWeight: cat === c ? 600 : 500,
                }}
              >
                {c}
              </button>
            ))}
          </div>
        </aside>

        {/* Center Feed */}
        <div className="space-y-4 min-w-0">
          {visible.map((item) => {
            const picked = selected[item.id];
            const answered = typeof picked === 'number';
            return (
              <article key={item.id} className="wasl-card-flat p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-full grid place-items-center text-[12px] font-bold" style={{ background: 'var(--brand-soft)', color: 'var(--brand-deep)' }}>
                      {item.initials}
                    </span>
                    <div>
                      <div className="text-[13.5px] font-semibold" style={{ color: 'var(--ink)' }}>{item.author}</div>
                      <div className="text-[11.5px]" style={{ color: 'var(--muted)' }}>{item.role} · {item.time}</div>
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    <StatusBadge tone="brand">{item.category}</StatusBadge>
                    <StatusBadge tone={item.difficulty === 'Hard' ? 'danger' : item.difficulty === 'Medium' ? 'signal' : 'success'}>
                      {item.difficulty}
                    </StatusBadge>
                  </div>
                </div>
                <h3 className="font-semibold text-[15.5px] leading-snug" style={{ color: 'var(--ink)' }}>{item.question}</h3>
                <div className="space-y-2">
                  {item.options.map((opt, idx) => {
                    const isCorrect = idx === item.correctIndex;
                    const isPicked = picked === idx;
                    let bg = 'var(--surface-2)';
                    let border = 'var(--line)';
                    if (answered) {
                      if (isCorrect) { bg = 'var(--success-soft)'; border = 'var(--success)'; }
                      else if (isPicked) { bg = 'var(--danger-soft)'; border = 'var(--danger)'; }
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => choose(item, idx)}
                        className="w-full text-left rounded-xl border px-3.5 py-2.5 text-[13.5px] flex items-center justify-between gap-2 transition-colors"
                        style={{ background: bg, borderColor: border, color: 'var(--ink-2)' }}
                      >
                        <span>{opt}</span>
                        {answered && isCorrect && <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--success)' }} />}
                        {answered && isPicked && !isCorrect && <XCircle className="w-4 h-4 shrink-0" style={{ color: 'var(--danger)' }} />}
                      </button>
                    );
                  })}
                </div>
                {answered && (
                  <div className="rounded-xl p-3.5 text-[13px] border" style={{ background: 'var(--surface-2)', borderColor: 'var(--line)', color: 'var(--ink-2)' }}>
                    <strong>Explanation:</strong> {item.explanation}
                  </div>
                )}
                <div className="flex items-center justify-between pt-2 border-t text-[12.5px]" style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}>
                  <span>{item.solves + (answered ? 1 : 0)} learners answered</span>
                  <button
                    type="button"
                    onClick={() => setLikes((p) => ({ ...p, [item.id]: !p[item.id] }))}
                    className="inline-flex items-center gap-1.5"
                    style={{ color: likes[item.id] ? 'var(--danger)' : undefined }}
                  >
                    <Heart className="w-4 h-4" fill={likes[item.id] ? 'currentColor' : 'none'} /> {item.likes + (likes[item.id] ? 1 : 0)}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Right Leaderboard */}
        <aside className="space-y-4">
          <div className="wasl-card-flat p-5">
            <div className="flex items-center gap-2 font-semibold text-[14px] mb-3">
              <Trophy className="w-4 h-4" style={{ color: 'var(--signal)' }} /> Weekly Leaderboard
            </div>
            <div className="space-y-3">
              {[
                { name: 'Layla Hassan', pts: 1240 },
                { name: 'Karim Nadir', pts: 1110 },
                { name: 'Amina Yusuf', pts: points },
                { name: 'Sara Qureshi', pts: 580 },
              ].sort((a, b) => b.pts - a.pts).map((u, i) => (
                <div key={u.name} className="flex items-center justify-between text-[13px]">
                  <div className="flex items-center gap-2">
                    <span className="w-5 text-[11.5px] font-bold tabular-nums" style={{ color: i === 0 ? 'var(--signal)' : 'var(--faint)' }}>#{i + 1}</span>
                    <span className={u.name === 'Amina Yusuf' ? 'font-bold' : 'font-medium'}>{u.name}</span>
                  </div>
                  <span className="font-semibold tabular-nums" style={{ color: 'var(--brand)' }}>{u.pts}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="wasl-card-flat p-5 text-[12.5px] space-y-2" style={{ color: 'var(--muted)' }}>
            <div className="flex items-center gap-1.5 font-semibold text-[13.5px]" style={{ color: 'var(--ink)' }}>
              <Award className="w-4 h-4" style={{ color: 'var(--brand)' }} /> Scoring Rules
            </div>
            <div>+10 pts for every correct answer</div>
            <div>+15 pts when on a 3+ streak</div>
            <div>+20 pts for authoring a question</div>
          </div>
        </aside>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Post a Quiz Question"
        maxWidth="max-w-lg"
        footer={
          <>
            <button type="button" className="wasl-btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="button" className="wasl-btn-primary" onClick={postQuestion}>Publish (+20 pts)</button>
          </>
        }
      >
        <div className="space-y-3.5">
          <div>
            <label className="block text-[12px] font-semibold mb-1">Category</label>
            <select value={newCat} onChange={(e) => setNewCat(e.target.value as QuizFeedItem['category'])} className="wasl-input">
              <option>React</option><option>SQL</option><option>CSS</option><option>Algorithms</option><option>TypeScript</option>
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-semibold mb-1">Question prompt</label>
            <textarea rows={2} value={newQ} onChange={(e) => setNewQ(e.target.value)} className="wasl-input resize-none" placeholder="Ask a crisp conceptual question…" />
          </div>
          <div className="space-y-2">
            <label className="block text-[12px] font-semibold">Answer options (select correct)</label>
            {opts.map((val, i) => (
              <div key={i} className="flex items-center gap-2">
                <input type="radio" name="correct-opt" checked={correctIdx === i} onChange={() => setCorrectIdx(i)} className="accent-[var(--success)]" />
                <input
                  value={val}
                  onChange={(e) => setOpts((p) => p.map((x, idx) => (idx === i ? e.target.value : x)))}
                  placeholder={`Option ${i + 1}`}
                  className="wasl-input py-1.5"
                />
              </div>
            ))}
          </div>
          <div>
            <label className="block text-[12px] font-semibold mb-1">Explanation</label>
            <input value={exp} onChange={(e) => setExp(e.target.value)} className="wasl-input" placeholder="Why is this option correct?" />
          </div>
        </div>
      </Modal>
    </div>
  );
}
