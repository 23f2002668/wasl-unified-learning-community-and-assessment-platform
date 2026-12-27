import { useState } from 'react';
import { Calendar, Coins, Plus, Star, X } from 'lucide-react';
import { Drawer } from '../../components/ui/Drawer.tsx';
import { Modal } from '../../components/ui/Modal.tsx';
import { FilterTabs, PageHeader, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { PEER_TEACHERS, type PeerTeacher } from '../../data/learnerData.ts';

interface SessionItem {
  id: string;
  teacher: string;
  topic: string;
  slot: string;
  duration: number;
  cost: number;
  status: 'Confirmed' | 'Completed';
}

export function PeerToPeerLearningPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState<'find' | 'teach' | 'sessions'>('find');
  const [balance, setBalance] = useState(640);
  const [topicFilter, setTopicFilter] = useState('All');
  const [active, setActive] = useState<PeerTeacher | null>(null);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [day, setDay] = useState('Thu, Dec 31');
  const [slot, setSlot] = useState('18:00');
  const [duration, setDuration] = useState<30 | 60 | 90>(60);
  const [sessions, setSessions] = useState<SessionItem[]>([
    { id: 'se1', teacher: 'Layla Hassan', topic: 'React State Composition', slot: 'Mon, 28 Dec · 18:00', duration: 60, cost: 60, status: 'Confirmed' },
    { id: 'se2', teacher: 'Sara Qureshi', topic: 'Pandas Cleaning Pipeline', slot: 'Fri, 18 Dec · 15:00', duration: 60, cost: 55, status: 'Completed' },
  ]);

  // Teach builder state
  const [teachHeadline, setTeachHeadline] = useState('Frontend & Design Tokens Mentor');
  const [teachRate, setTeachRate] = useState(50);
  const [teachTopics, setTeachTopics] = useState(['React', 'CSS Grid', 'Tailwind']);
  const [chipInput, setChipInput] = useState('');

  const filtered = topicFilter === 'All' ? PEER_TEACHERS : PEER_TEACHERS.filter((t) => t.topics.includes(topicFilter));
  const estCost = active ? Math.round((active.ratePerHour * duration) / 60) : 0;

  const confirmBooking = () => {
    if (!active) return;
    if (estCost > balance) {
      showToast('Insufficient points balance for this duration.', 'danger');
      return;
    }
    setBalance((b) => b - estCost);
    setSessions((s) => [{ id: `se-${Date.now()}`, teacher: active.name, topic: active.topics[0], slot: `${day} · ${slot}`, duration, cost: estCost, status: 'Confirmed' }, ...s]);
    setBookingOpen(false);
    setActive(null);
    setTab('sessions');
    showToast(`Session booked with ${active.name}!`, 'success');
  };

  return (
    <div className="space-y-6 animate-rise">
      <PageHeader
        eyebrow="Points-Based Mentoring"
        title="Peer-to-Peer"
        accent="Learning"
        subtitle="Spend earned points to book 1:1 mentoring, or teach topics you know well to build your balance."
      />

      <div className="wasl-card p-5 flex flex-wrap items-center justify-between gap-4" style={{ background: 'linear-gradient(120deg, var(--surface) 55%, var(--brand-soft) 100%)' }}>
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl grid place-items-center" style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}>
            <Coins className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--faint)' }}>Available Balance</div>
            <div className="font-display text-[32px] leading-none tabular-nums">{balance} pts</div>
          </div>
        </div>
        <FilterTabs
          active={tab}
          onChange={setTab}
          tabs={[
            { value: 'find', label: 'Find a teacher' },
            { value: 'teach', label: 'Start teaching' },
            { value: 'sessions', label: 'My sessions', count: sessions.length },
          ]}
        />
      </div>

      {tab === 'find' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {['All', 'React', 'TypeScript', 'SQL', 'Python', 'Graphs'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTopicFilter(t)}
                className="rounded-lg border px-3 py-1.5 text-[12.5px] font-semibold"
                style={{
                  background: topicFilter === t ? 'var(--brand-soft)' : 'var(--surface)',
                  borderColor: topicFilter === t ? 'var(--brand)' : 'var(--line)',
                  color: topicFilter === t ? 'var(--brand-deep)' : 'var(--muted)',
                }}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((t) => (
              <article key={t.id} className="wasl-card-flat p-5 flex flex-col gap-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="w-12 h-12 rounded-xl grid place-items-center text-white font-bold text-[15px]" style={{ background: t.gradient }}>{t.initials}</span>
                    <div>
                      <div className="font-semibold text-[15.5px]">{t.name}</div>
                      <div className="text-[12.5px]" style={{ color: 'var(--muted)' }}>{t.headline}</div>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[13px] font-bold" style={{ color: 'var(--signal)' }}>
                    <Star className="w-3.5 h-3.5" fill="currentColor" /> {t.rating}
                  </span>
                </div>
                <p className="text-[13.5px]" style={{ color: 'var(--ink-2)' }}>{t.bio}</p>
                <div className="flex flex-wrap gap-1.5">{t.topics.map((tp) => <StatusBadge key={tp} tone="brand">{tp}</StatusBadge>)}</div>
                <div className="mt-auto pt-3 border-t flex items-center justify-between" style={{ borderColor: 'var(--line)' }}>
                  <div className="text-[12.5px]" style={{ color: 'var(--muted)' }}>
                    <strong style={{ color: 'var(--ink)' }}>{t.ratePerHour} pts/hr</strong> · Next: {t.availability}
                  </div>
                  <button type="button" onClick={() => setActive(t)} className="wasl-btn-primary py-1.5 px-3.5 text-[12.8px]">Book</button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {tab === 'teach' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="wasl-card-flat p-6 space-y-4">
            <h2 className="font-display text-[26px] leading-tight">Your Mentor Profile</h2>
            <div>
              <label className="block text-[12px] font-semibold mb-1">Headline</label>
              <input value={teachHeadline} onChange={(e) => setTeachHeadline(e.target.value)} className="wasl-input" />
            </div>
            <div>
              <div className="flex justify-between text-[12px] font-semibold mb-1">
                <span>Hourly Rate</span>
                <span style={{ color: 'var(--brand)' }}>{teachRate} pts / hr</span>
              </div>
              <input type="range" min={30} max={90} value={teachRate} onChange={(e) => setTeachRate(Number(e.target.value))} className="w-full accent-[var(--brand)]" />
            </div>
            <div>
              <label className="block text-[12px] font-semibold mb-1">Topics you can teach</label>
              <div className="flex gap-2 mb-2">
                <input
                  value={chipInput}
                  onChange={(e) => setChipInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && chipInput.trim()) {
                      setTeachTopics((p) => [...p, chipInput.trim()]);
                      setChipInput('');
                    }
                  }}
                  placeholder="Add topic (press Enter)…"
                  className="wasl-input py-1.5"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (chipInput.trim()) {
                      setTeachTopics((p) => [...p, chipInput.trim()]);
                      setChipInput('');
                    }
                  }}
                  className="wasl-btn-ghost py-1.5 px-3"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {teachTopics.map((tp) => (
                  <span key={tp} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-semibold" style={{ background: 'var(--brand-soft)', color: 'var(--brand-deep)' }}>
                    {tp}
                    <button type="button" onClick={() => setTeachTopics((p) => p.filter((x) => x !== tp))} aria-label={`Remove ${tp}`}>
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
            <button type="button" onClick={() => showToast('Mentor profile published!', 'success')} className="wasl-btn-primary">
              Save Mentor Profile
            </button>
          </div>
          <div className="wasl-card-flat p-6 space-y-4 self-start">
            <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--faint)' }}>Live Card Preview</div>
            <div className="rounded-xl border p-5 space-y-3" style={{ background: 'var(--surface-2)', borderColor: 'var(--line)' }}>
              <div className="flex items-center gap-3">
                <span className="w-12 h-12 rounded-xl grid place-items-center text-white font-bold" style={{ background: 'linear-gradient(135deg,#1D3E8F,#6C8BF5)' }}>AY</span>
                <div>
                  <div className="font-semibold text-[15px]">Amina Yusuf</div>
                  <div className="text-[12.5px]" style={{ color: 'var(--muted)' }}>{teachHeadline}</div>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">{teachTopics.map((tp) => <StatusBadge key={tp} tone="brand">{tp}</StatusBadge>)}</div>
              <div className="text-[13px] font-semibold" style={{ color: 'var(--brand)' }}>{teachRate} pts / hr</div>
            </div>
          </div>
        </div>
      )}

      {tab === 'sessions' && (
        <div className="space-y-3">
          {sessions.map((s) => (
            <div key={s.id} className="wasl-card-flat p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl grid place-items-center" style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}>
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-semibold text-[14.5px]">{s.topic} with {s.teacher}</div>
                  <div className="text-[12.5px]" style={{ color: 'var(--muted)' }}>{s.slot} · {s.duration} min · {s.cost} pts</div>
                </div>
              </div>
              <StatusBadge tone={s.status === 'Confirmed' ? 'brand' : 'success'}>{s.status}</StatusBadge>
            </div>
          ))}
        </div>
      )}

      <Drawer
        open={Boolean(active) && !bookingOpen}
        onClose={() => setActive(null)}
        title={active?.name || ''}
        subtitle={active?.headline}
        footer={
          <>
            <button type="button" className="wasl-btn-ghost" onClick={() => setActive(null)}>Close</button>
            <button type="button" className="wasl-btn-primary" onClick={() => setBookingOpen(true)}>Choose Slot</button>
          </>
        }
      >
        {active && (
          <div className="space-y-4">
            <p className="text-[14px]" style={{ color: 'var(--ink-2)' }}>{active.bio}</p>
            <div className="flex flex-wrap gap-1.5">{active.topics.map((tp) => <StatusBadge key={tp} tone="brand">{tp}</StatusBadge>)}</div>
            <div className="rounded-xl border p-4 grid grid-cols-3 gap-3 text-center" style={{ background: 'var(--surface-2)', borderColor: 'var(--line)' }}>
              <div><div className="font-bold">{active.rating}</div><div className="text-[11px]" style={{ color: 'var(--muted)' }}>Rating</div></div>
              <div><div className="font-bold">{active.sessions}</div><div className="text-[11px]" style={{ color: 'var(--muted)' }}>Sessions</div></div>
              <div><div className="font-bold">{active.ratePerHour}</div><div className="text-[11px]" style={{ color: 'var(--muted)' }}>Pts/hr</div></div>
            </div>
          </div>
        )}
      </Drawer>

      <Modal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        title={`Book ${active?.name || ''}`}
        footer={
          <>
            <button type="button" className="wasl-btn-ghost" onClick={() => setBookingOpen(false)}>Cancel</button>
            <button type="button" className="wasl-btn-primary" disabled={estCost > balance} onClick={confirmBooking}>
              Confirm ({estCost} pts)
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-semibold mb-1">Day</label>
              <select value={day} onChange={(e) => setDay(e.target.value)} className="wasl-input">
                <option>Thu, Dec 31</option><option>Fri, Jan 1</option><option>Mon, Jan 4</option>
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-semibold mb-1">Time</label>
              <select value={slot} onChange={(e) => setSlot(e.target.value)} className="wasl-input">
                <option>15:00</option><option>18:00</option><option>20:00</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-[12px] font-semibold mb-1.5">Duration</label>
            <div className="grid grid-cols-3 gap-2">
              {([30, 60, 90] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDuration(d)}
                  className="rounded-lg border py-2 text-[13px] font-semibold"
                  style={{
                    background: duration === d ? 'var(--brand-soft)' : 'var(--surface-2)',
                    borderColor: duration === d ? 'var(--brand)' : 'var(--line)',
                    color: duration === d ? 'var(--brand-deep)' : 'var(--muted)',
                  }}
                >
                  {d} min
                </button>
              ))}
            </div>
          </div>
          <div className="rounded-xl p-3.5 text-[13px] flex justify-between" style={{ background: 'var(--surface-2)' }}>
            <span>Estimated Cost</span>
            <strong style={{ color: estCost > balance ? 'var(--danger)' : 'var(--brand)' }}>{estCost} pts</strong>
          </div>
        </div>
      </Modal>
    </div>
  );
}
