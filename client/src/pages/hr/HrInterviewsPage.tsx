import { useState } from 'react';
import { Calendar, Clock, Video } from 'lucide-react';
import { FilterTabs, PageHeader, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { INITIAL_INTERVIEWS, type InterviewItem } from '../../data/hrData.ts';

export function HrInterviewsPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState<'all' | InterviewItem['status']>('all');
  const visible = tab === 'all' ? INITIAL_INTERVIEWS : INITIAL_INTERVIEWS.filter((i) => i.status === tab);

  return (
    <div className="space-y-6 animate-rise">
      <PageHeader
        eyebrow="Schedule & Calibration"
        title="Interview"
        accent="Sessions"
        subtitle="Track today’s portfolio reviews, technical screens, and completed hiring feedback."
      />

      <FilterTabs
        active={tab}
        onChange={setTab}
        tabs={[
          { value: 'all', label: 'All', count: INITIAL_INTERVIEWS.length },
          { value: 'today', label: 'Today' },
          { value: 'scheduled', label: 'Scheduled' },
          { value: 'completed', label: 'Completed' },
        ]}
      />

      <div className="space-y-3">
        {visible.map((s) => (
          <div key={s.id} className="wasl-card-flat p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div
                className="w-14 h-14 rounded-xl flex flex-col items-center justify-center shrink-0"
                style={{
                  background: s.status === 'today' ? 'var(--signal-soft)' : s.status === 'completed' ? 'var(--success-soft)' : 'var(--brand-soft)',
                  color: s.status === 'today' ? 'var(--signal)' : s.status === 'completed' ? 'var(--success)' : 'var(--brand-deep)',
                }}
              >
                <span className="text-[19px] font-bold leading-none tabular-nums">{s.day}</span>
                <span className="text-[10px] font-bold tracking-wider mt-0.5">{s.month}</span>
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-[15px]">{s.candidate}</span>
                  <StatusBadge tone="brand">{s.type}</StatusBadge>
                </div>
                <div className="text-[13px] mt-0.5" style={{ color: 'var(--muted)' }}>
                  {s.role} · Interviewer: {s.interviewer}
                </div>
                <div className="flex flex-wrap items-center gap-3 text-[12px] mt-1" style={{ color: 'var(--faint)' }}>
                  <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {s.time} ({s.duration})</span>
                  <span className="inline-flex items-center gap-1"><Video className="w-3.5 h-3.5" /> {s.meetingRoom}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {s.status !== 'completed' ? (
                <>
                  <button type="button" onClick={() => showToast(`Reschedule request sent for ${s.candidate}.`)} className="wasl-btn-ghost py-1.5 px-3 text-[12.5px]">
                    <Calendar className="w-3.5 h-3.5" /> Reschedule
                  </button>
                  <button type="button" onClick={() => showToast(`Opening interview room for ${s.candidate}.`, 'success')} className="wasl-btn-primary py-1.5 px-3.5 text-[12.5px]">
                    Join
                  </button>
                </>
              ) : (
                <button type="button" onClick={() => showToast(`Feedback scorecard opened for ${s.candidate}.`)} className="wasl-btn-ghost py-1.5 px-3.5 text-[12.5px]">
                  View Feedback
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
