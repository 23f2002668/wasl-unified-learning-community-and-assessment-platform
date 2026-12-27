import { useState } from 'react';
import { Link } from 'react-router-dom';
import { GripVertical } from 'lucide-react';
import { PageHeader, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { INITIAL_CANDIDATES, type CandidateItem, type PipelineStage } from '../../data/hrData.ts';

const STAGES: PipelineStage[] = ['New', 'Screening', 'Interview', 'Offer', 'Hired'];

export function HrPipelinePage() {
  const { showToast } = useToast();
  const [candidates, setCandidates] = useState<CandidateItem[]>(
    INITIAL_CANDIDATES.filter((c) => c.stage !== 'Rejected')
  );
  const [dragId, setDragId] = useState<string | null>(null);
  const [hoverStage, setHoverStage] = useState<PipelineStage | null>(null);

  const moveCandidate = (id: string, nextStage: PipelineStage) => {
    setCandidates((prev) =>
      prev.map((c) => (c.id === id ? { ...c, stage: nextStage } : c))
    );
    const target = candidates.find((c) => c.id === id);
    if (target && target.stage !== nextStage) {
      showToast(`Moved ${target.name} → ${nextStage}`, 'success');
    }
  };

  return (
    <div className="space-y-6 animate-rise">
      <PageHeader
        eyebrow="Interactive Kanban"
        title="Hiring"
        accent="Pipeline"
        subtitle="Drag candidates between stages to keep hiring status synchronized in real time."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4 items-start">
        {STAGES.map((stage) => {
          const list = candidates.filter((c) => c.stage === stage);
          const isOver = hoverStage === stage;
          return (
            <section
              key={stage}
              onDragOver={(e) => {
                e.preventDefault();
                setHoverStage(stage);
              }}
              onDragLeave={() => setHoverStage(null)}
              onDrop={(e) => {
                e.preventDefault();
                const id = e.dataTransfer.getData('text/plain') || dragId;
                if (id) moveCandidate(id, stage);
                setDragId(null);
                setHoverStage(null);
              }}
              className="rounded-2xl border p-3.5 min-h-[380px] transition-colors"
              style={{
                background: isOver ? 'var(--brand-soft)' : 'var(--surface-2)',
                borderColor: isOver ? 'var(--brand)' : 'var(--line)',
              }}
            >
              <div className="flex items-center justify-between px-1 mb-3">
                <span className="font-semibold text-[13.5px]">{stage}</span>
                <span className="rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums" style={{ background: 'var(--surface)', color: 'var(--muted)' }}>
                  {list.length}
                </span>
              </div>
              <div className="space-y-2.5">
                {list.map((c) => (
                  <div
                    key={c.id}
                    draggable
                    onDragStart={(e) => {
                      setDragId(c.id);
                      e.dataTransfer.setData('text/plain', c.id);
                    }}
                    className="wasl-card-flat p-3.5 cursor-grab active:cursor-grabbing hover:border-[var(--brand)] space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-7 h-7 rounded-full grid place-items-center text-white text-[10.5px] font-bold shrink-0" style={{ background: c.gradient }}>{c.initials}</span>
                        <div className="min-w-0">
                          <Link to={`/hr/candidate-profile?id=${c.id}`} className="font-semibold text-[13px] truncate block hover:text-[var(--brand)]">{c.name}</Link>
                          <div className="text-[11px] truncate" style={{ color: 'var(--muted)' }}>{c.role}</div>
                        </div>
                      </div>
                      <GripVertical className="w-3.5 h-3.5 shrink-0 opacity-40" />
                    </div>
                    <div className="flex items-center justify-between text-[11.5px]">
                      <StatusBadge tone="success">{c.match}% match</StatusBadge>
                      <span style={{ color: 'var(--faint)' }}>{c.availability}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
