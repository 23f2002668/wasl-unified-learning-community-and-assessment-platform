import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Compass, Sparkles, Target, TrendingUp } from 'lucide-react';
import { FilterTabs, PageHeader, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { RECOMMENDATIONS } from '../../data/coursesData.ts';

export function RecommendationsPage() {
  const { showToast } = useToast();
  const [reason, setReason] = useState<'all' | 'interests' | 'skills' | 'performance' | 'career'>('all');
  const [saved, setSaved] = useState<Record<string, boolean>>({});

  const visible = reason === 'all' ? RECOMMENDATIONS : RECOMMENDATIONS.filter((r) => r.reasonType === reason);

  return (
    <div className="space-y-6 animate-rise">
      <PageHeader
        eyebrow="Adaptive Suggestions"
        title="Recommended"
        accent="For You"
        subtitle="Personalized modules chosen from your quiz performance, bookmarked topics, and target Frontend Developer pathway."
      />

      {/* Context signals */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Interests', val: 'Design Tokens & CSS Grid', icon: <Sparkles className="w-4 h-4" /> },
          { label: 'Skills', val: 'React, TS, Tailwind', icon: <Compass className="w-4 h-4" /> },
          { label: 'Assessment', val: 'Boost SQL Join Speed', icon: <TrendingUp className="w-4 h-4" /> },
          { label: 'Career Goal', val: 'Frontend Engineer', icon: <Target className="w-4 h-4" /> },
        ].map((sig) => (
          <div key={sig.label} className="wasl-card-flat p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl grid place-items-center shrink-0" style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}>
              {sig.icon}
            </div>
            <div className="min-w-0">
              <div className="text-[10.5px] font-bold uppercase tracking-wider" style={{ color: 'var(--faint)' }}>{sig.label}</div>
              <div className="text-[13px] font-semibold truncate" style={{ color: 'var(--ink)' }}>{sig.val}</div>
            </div>
          </div>
        ))}
      </div>

      <FilterTabs
        active={reason}
        onChange={setReason}
        tabs={[
          { value: 'all', label: 'All', count: RECOMMENDATIONS.length },
          { value: 'interests', label: 'Based on interests' },
          { value: 'skills', label: 'Based on skills' },
          { value: 'performance', label: 'Based on performance' },
          { value: 'career', label: 'Based on career' },
        ]}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {visible.map((rec) => {
          const isSaved = Boolean(saved[rec.id]);
          return (
            <div key={rec.id} className="wasl-card-flat overflow-hidden flex flex-col hover:border-[var(--brand)] transition-colors">
              <div className="h-24 p-4 flex items-end justify-between text-white" style={{ background: rec.gradient }}>
                <span className="text-[11px] font-semibold uppercase tracking-wider opacity-90">{rec.category}</span>
                <span className="rounded-md bg-black/25 backdrop-blur px-2 py-0.5 text-[11px] font-bold">{rec.match}% match</span>
              </div>
              <div className="p-5 flex-1 flex flex-col gap-3">
                <StatusBadge tone="brand" className="self-start">{rec.reasonLabel}</StatusBadge>
                <h3 className="font-semibold text-[15.5px] leading-snug" style={{ color: 'var(--ink)' }}>{rec.title}</h3>
                <p className="text-[13px] flex-1" style={{ color: 'var(--muted)' }}>
                  <strong style={{ color: 'var(--ink-2)' }}>Why this?</strong> {rec.why}
                </p>
                <div className="text-[12px]" style={{ color: 'var(--faint)' }}>
                  {rec.duration} · {rec.level}
                </div>
                <div className="flex items-center gap-2 pt-2 border-t" style={{ borderColor: 'var(--line)' }}>
                  <Link to="/continue-learning" className="wasl-btn-primary flex-1 py-1.5 text-[13px]">Start Module</Link>
                  <button
                    type="button"
                    onClick={() => {
                      setSaved((p) => ({ ...p, [rec.id]: !p[rec.id] }));
                      showToast(isSaved ? 'Removed from saved.' : 'Saved for later.');
                    }}
                    className="wasl-btn-ghost py-1.5 px-2.5"
                    aria-label="Save recommendation"
                  >
                    <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
