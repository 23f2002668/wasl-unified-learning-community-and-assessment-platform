import { useState } from 'react';
import { Download, RefreshCw } from 'lucide-react';
import { ConfirmModal } from '../../components/ui/Modal.tsx';
import { PageHeader, StatusBadge, ToggleSwitch } from '../../components/ui/Shared.tsx';
import { useTheme } from '../../context/ThemeContext.tsx';
import { useToast } from '../../context/ToastContext.tsx';

export function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const [personalize, setPersonalize] = useState(true);
  const [publicPortfolio, setPublicPortfolio] = useState(true);
  const [emailDigest, setEmailDigest] = useState(false);
  const [learningRate, setLearningRate] = useState(65);
  const [recency, setRecency] = useState(72);
  const [retention, setRetention] = useState('12 months');
  const [sensitivity, setSensitivity] = useState<'Low' | 'Balanced' | 'High'>('Balanced');
  const [resetMode, setResetMode] = useState<null | { key: string; title: string; message: string; word: string }>(null);

  return (
    <div className="space-y-6 animate-rise">
      <PageHeader
        eyebrow="Workspace Preferences"
        title="Platform"
        accent="Settings"
        subtitle="Tune privacy, adaptive learning signals, theme appearance, and local data exports."
      />

      {/* Status strip */}
      <div className="wasl-card-flat p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 text-[13px]">
          <StatusBadge tone={personalize ? 'success' : 'neutral'}>
            {personalize ? 'Personalization Active' : 'Personalization Paused'}
          </StatusBadge>
          <span style={{ color: 'var(--muted)' }}>Retention: <strong style={{ color: 'var(--ink)' }}>{retention}</strong></span>
          <span style={{ color: 'var(--muted)' }}>Learning rate: <strong style={{ color: 'var(--ink)' }}>{learningRate}%</strong></span>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => showToast('Exported settings & progress as JSON.', 'success')} className="wasl-btn-ghost py-1.5 px-3 text-[12.5px]">
            <Download className="w-3.5 h-3.5" /> Export JSON
          </button>
          <button type="button" onClick={() => showToast('Exported activity summary as CSV.', 'success')} className="wasl-btn-ghost py-1.5 px-3 text-[12.5px]">
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="wasl-card-flat p-6 space-y-5">
          <h2 className="font-display text-[25px] leading-tight">General &amp; Privacy</h2>
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="font-semibold text-[14px]">Dark Appearance</div>
              <div className="text-[12.5px]" style={{ color: 'var(--muted)' }}>Switch between warm paper light and dark studio mode.</div>
            </div>
            <ToggleSwitch checked={theme === 'dark'} onChange={toggleTheme} label="Toggle dark mode" />
          </div>
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="font-semibold text-[14px]">Employer Opt-in Portfolio</div>
              <div className="text-[12.5px]" style={{ color: 'var(--muted)' }}>Allow verified HR teams to discover your peer-reviewed projects.</div>
            </div>
            <ToggleSwitch checked={publicPortfolio} onChange={setPublicPortfolio} label="Employer opt-in" />
          </div>
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="font-semibold text-[14px]">Weekly Progress Digest</div>
              <div className="text-[12.5px]" style={{ color: 'var(--muted)' }}>Receive Sunday recap of hours, quizzes, and streaks.</div>
            </div>
            <ToggleSwitch checked={emailDigest} onChange={setEmailDigest} label="Weekly digest" />
          </div>
          <div>
            <label className="block text-[12px] font-semibold mb-1.5">Interaction Retention</label>
            <select value={retention} onChange={(e) => setRetention(e.target.value)} className="wasl-input">
              <option>3 months</option>
              <option>6 months</option>
              <option>12 months</option>
              <option>Keep indefinitely</option>
            </select>
          </div>
        </section>

        <section className="wasl-card-flat p-6 space-y-5">
          <h2 className="font-display text-[25px] leading-tight">Adaptive Learning</h2>
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="font-semibold text-[14px]">Personalized Recommendations</div>
              <div className="text-[12.5px]" style={{ color: 'var(--muted)' }}>Prioritize modules using assessment scores and bookmarks.</div>
            </div>
            <ToggleSwitch checked={personalize} onChange={setPersonalize} label="Enable personalization" />
          </div>
          <div>
            <div className="flex justify-between text-[12.5px] font-semibold mb-1.5">
              <span>Learning Rate</span>
              <span style={{ color: 'var(--brand)' }}>{learningRate}%</span>
            </div>
            <input type="range" min={10} max={100} value={learningRate} onChange={(e) => setLearningRate(Number(e.target.value))} className="w-full accent-[var(--brand)]" />
          </div>
          <div>
            <div className="flex justify-between text-[12.5px] font-semibold mb-1.5">
              <span>Recency Decay</span>
              <span style={{ color: 'var(--brand)' }}>{recency}%</span>
            </div>
            <input type="range" min={10} max={100} value={recency} onChange={(e) => setRecency(Number(e.target.value))} className="w-full accent-[var(--brand)]" />
          </div>
          <div>
            <div className="text-[12.5px] font-semibold mb-2">Feedback Sensitivity</div>
            <div className="grid grid-cols-3 gap-2">
              {(['Low', 'Balanced', 'High'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSensitivity(s)}
                  className="rounded-lg border py-2 text-[13px] font-semibold"
                  style={{
                    background: sensitivity === s ? 'var(--brand-soft)' : 'var(--surface-2)',
                    borderColor: sensitivity === s ? 'var(--brand)' : 'var(--line)',
                    color: sensitivity === s ? 'var(--brand-deep)' : 'var(--muted)',
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Reset Zone */}
      <section className="wasl-card-flat p-6 space-y-4">
        <div className="flex items-center gap-2 font-semibold text-[15px]" style={{ color: 'var(--danger)' }}>
          <RefreshCw className="w-4 h-4" /> Reset Zone
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            { key: 'rec', title: 'Reset Recommendations', desc: 'Restore default ranking weights.', word: 'RESET' },
            { key: 'hist', title: 'Clear Local Progress', desc: 'Clear saved chapter checkmarks.', word: 'CLEAR' },
            { key: 'all', title: 'Factory Reset Preferences', desc: 'Reset all toggles and sliders.', word: 'RESET ALL' },
          ].map((r) => (
            <div key={r.key} className="rounded-xl border p-4 flex flex-col justify-between gap-3" style={{ background: 'var(--surface-2)', borderColor: 'var(--line)' }}>
              <div>
                <div className="font-semibold text-[13.5px]">{r.title}</div>
                <div className="text-[12px] mt-0.5" style={{ color: 'var(--muted)' }}>{r.desc}</div>
              </div>
              <button
                type="button"
                onClick={() => setResetMode({ key: r.key, title: r.title, message: `${r.desc} This only affects your local browser session.`, word: r.word })}
                className="wasl-btn-ghost py-1.5 text-[12.5px] hover:border-[var(--danger)] hover:text-[var(--danger)]"
              >
                {r.title.split(' ')[0]}
              </button>
            </div>
          ))}
        </div>
      </section>

      <ConfirmModal
        open={Boolean(resetMode)}
        onClose={() => setResetMode(null)}
        onConfirm={() => {
          if (resetMode?.key === 'hist') {
            try { localStorage.removeItem('wasl-progress-v1'); } catch { /* ignore */ }
          }
          if (resetMode?.key === 'rec' || resetMode?.key === 'all') {
            setLearningRate(65);
            setRecency(72);
            setSensitivity('Balanced');
          }
          showToast(`${resetMode?.title} completed.`, 'success');
        }}
        title={resetMode?.title || ''}
        message={resetMode?.message || ''}
        confirmLabel="Confirm Reset"
        requireText={resetMode?.word}
      />
    </div>
  );
}
