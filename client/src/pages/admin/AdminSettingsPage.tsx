import { useState } from 'react';
import { Database, RefreshCw, ShieldAlert } from 'lucide-react';
import { ConfirmModal } from '../../components/ui/Modal.tsx';
import { PageHeader, ToggleSwitch } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';

export function AdminSettingsPage() {
  const { showToast } = useToast();
  const [siteName, setSiteName] = useState('WASL Learning Platform');
  const [supportEmail, setSupportEmail] = useState('support@wasl.app');
  const [sessionHours, setSessionHours] = useState('12');
  const [shortsEnabled, setShortsEnabled] = useState(true);
  const [peerMarket, setPeerMarket] = useState(true);
  const [employerOptIn, setEmployerOptIn] = useState(true);
  const [require2FA, setRequire2FA] = useState(true);
  const [confirmAction, setConfirmAction] = useState<null | { title: string; message: string; label: string }>(null);

  return (
    <div className="space-y-6 animate-rise">
      <PageHeader
        eyebrow="Platform Configuration"
        title="Admin"
        accent="Settings"
        subtitle="Control global feature flags, session security, backups, and maintenance actions."
        actions={
          <button type="button" onClick={() => showToast('Platform settings saved!', 'success')} className="wasl-btn-primary">
            Save Configuration
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-[210px_minmax(0,1fr)] gap-6 items-start">
        <nav className="wasl-card-flat p-3 space-y-1 lg:sticky lg:top-20">
          {['General', 'Features', 'Security', 'Maintenance', 'Danger Zone'].map((label) => (
            <a
              key={label}
              href={`#admin-${label.toLowerCase().replace(/\s+/g, '-')}`}
              className="block rounded-lg px-3 py-2 text-[13px] font-medium hover:bg-[var(--surface-2)]"
              style={{ color: label === 'Danger Zone' ? 'var(--danger)' : 'var(--ink-2)' }}
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="space-y-5">
          <section id="admin-general" className="wasl-card-flat p-6 space-y-4">
            <h2 className="font-display text-[26px] leading-tight">General</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><label className="block text-[12px] font-semibold mb-1">Platform Name</label><input value={siteName} onChange={(e) => setSiteName(e.target.value)} className="wasl-input" /></div>
              <div><label className="block text-[12px] font-semibold mb-1">Support Email</label><input value={supportEmail} onChange={(e) => setSupportEmail(e.target.value)} className="wasl-input" /></div>
            </div>
          </section>

          <section id="admin-features" className="wasl-card-flat p-6 space-y-4">
            <h2 className="font-display text-[26px] leading-tight">Feature Flags</h2>
            <div className="flex items-center justify-between"><div><div className="font-semibold text-[14px]">Shorts Micro-Learning Feed</div><div className="text-[12.5px]" style={{ color: 'var(--muted)' }}>Allow learners to watch and publish vertical shorts.</div></div><ToggleSwitch checked={shortsEnabled} onChange={setShortsEnabled} label="Shorts feed" /></div>
            <div className="flex items-center justify-between"><div><div className="font-semibold text-[14px]">Peer-to-Peer Marketplace</div><div className="text-[12.5px]" style={{ color: 'var(--muted)' }}>Enable points-based 1:1 mentor bookings.</div></div><ToggleSwitch checked={peerMarket} onChange={setPeerMarket} label="Peer marketplace" /></div>
            <div className="flex items-center justify-between"><div><div className="font-semibold text-[14px]">Employer Talent Discovery</div><div className="text-[12.5px]" style={{ color: 'var(--muted)' }}>Opt-in visibility inside the HR Portal Talent Pool.</div></div><ToggleSwitch checked={employerOptIn} onChange={setEmployerOptIn} label="Employer discovery" /></div>
          </section>

          <section id="admin-security" className="wasl-card-flat p-6 space-y-4">
            <h2 className="font-display text-[26px] leading-tight">Security</h2>
            <div className="flex items-center justify-between"><div><div className="font-semibold text-[14px]">Require 2FA for Admin &amp; HR</div><div className="text-[12.5px]" style={{ color: 'var(--muted)' }}>Enforce TOTP sign-in for privileged roles.</div></div><ToggleSwitch checked={require2FA} onChange={setRequire2FA} label="Require 2FA" /></div>
            <div className="max-w-xs"><label className="block text-[12px] font-semibold mb-1">Session Timeout (hours)</label><input type="number" value={sessionHours} onChange={(e) => setSessionHours(e.target.value)} className="wasl-input" /></div>
          </section>

          <section id="admin-maintenance" className="wasl-card-flat p-6 space-y-4">
            <h2 className="font-display text-[26px] leading-tight">Maintenance</h2>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={() => showToast('Application cache cleared.', 'success')} className="wasl-btn-ghost"><RefreshCw className="w-4 h-4" /> Clear Cache</button>
              <button type="button" onClick={() => showToast('Manual snapshot queued successfully.', 'success')} className="wasl-btn-primary"><Database className="w-4 h-4" /> Back Up Now</button>
            </div>
          </section>

          <section id="admin-danger-zone" className="wasl-card-flat p-6 space-y-3 border" style={{ borderColor: 'var(--danger-soft)' }}>
            <div className="flex items-center gap-2 font-semibold text-[15px]" style={{ color: 'var(--danger)' }}>
              <ShieldAlert className="w-4 h-4" /> Danger Zone
            </div>
            <p className="text-[13px]" style={{ color: 'var(--muted)' }}>High-impact actions require explicit confirmation inside this dialog.</p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => setConfirmAction({ title: 'Revoke all active sessions?', message: 'Every logged-in learner, HR recruiter, and admin will be asked to sign back in.', label: 'Revoke Sessions' })}
                className="wasl-btn-danger"
              >
                Revoke All Sessions
              </button>
              <button
                type="button"
                onClick={() => setConfirmAction({ title: 'Enable maintenance mode?', message: 'Learners will see a scheduled maintenance notice while updates run.', label: 'Enable Mode' })}
                className="wasl-btn-ghost hover:border-[var(--danger)] hover:text-[var(--danger)]"
              >
                Toggle Maintenance Mode
              </button>
            </div>
          </section>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={() => showToast(`${confirmAction?.title} applied.`, 'danger')}
        title={confirmAction?.title || ''}
        message={confirmAction?.message || ''}
        confirmLabel={confirmAction?.label || 'Confirm'}
      />
    </div>
  );
}
