import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Mail, MessageSquare, Send } from 'lucide-react';
import { PageHeader, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { hrFetch, initialsOf, STAGE_TO_UI, type ApiStage } from '../../lib/hrApi.ts';

interface ApiCandidate {
  id: number; jobId: number; name: string; email: string; roleTitle: string;
  stage: ApiStage; matchScore: number; testScore: number; skills: string[];
  location: string | null; availability: string | null; gradient: string; notes: string | null;
}

const TEMPLATES = [
  { id: 'check', label: 'Check in', subject: 'Checking in on your WASL profile', body: 'Hi {name},\n\nWe noticed your strong progress in {skills}. Are you currently open to exploring new opportunities this quarter?\n\nBest,\nHana Rahman · TechCorp' },
  { id: 'role', label: 'Share a role', subject: 'Role match at TechCorp', body: 'Hi {name},\n\nWe have an open {role} role that closely matches your verified projects and assessments. Would you like me to share the role brief?\n\nBest,\nHana Rahman' },
  { id: 'invite', label: 'Invite to interview', subject: 'Interview invitation — TechCorp', body: 'Hi {name},\n\nOur engineering team loved your portfolio submission! Would you be available for a 45-minute conversation later this week?\n\nWarmly,\nHana Rahman' },
  { id: 'follow', label: 'Follow up', subject: 'Following up on our chat', body: 'Hi {name},\n\nThanks again for speaking with our team. I’ll share next steps and feedback by Friday afternoon.\n\nBest,\nHana Rahman' },
];

export function HrCandidateProfilePage() {
  const [params] = useSearchParams();
  const { showToast } = useToast();
  const candidateId = params.get('id');

  const [candidate, setCandidate] = useState<ApiCandidate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [channel, setChannel] = useState<'email' | 'in-app'>('email');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');

  useEffect(() => {
    if (!candidateId) { setError('Missing candidate id'); setLoading(false); return; }
    (async () => {
      try {
        const res = await hrFetch<{ candidate: ApiCandidate }>(`/hr/candidates/${candidateId}`);
        setCandidate(res.candidate);
        setSubject(`Interview invitation — ${res.candidate.roleTitle}`);
        setBody(`Hi ${res.candidate.name.split(' ')[0]},\n\nOur hiring team reviewed your verified WASL projects and assessment scores (${res.candidate.testScore}). We’d love to schedule a quick intro chat about our open ${res.candidate.roleTitle} role.\n\nBest,\nHana Rahman · TechCorp`);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load');
      } finally { setLoading(false); }
    })();
  }, [candidateId]);

  function applyTemplate(tpl: typeof TEMPLATES[number]) {
    if (!candidate) return;
    setSubject(tpl.subject);
    setBody(
        tpl.body
            .replace('{name}', candidate.name.split(' ')[0])
            .replace('{role}', candidate.roleTitle)
            .replace('{skills}', candidate.skills.slice(0, 2).join(' & '))
    );
    showToast(`Applied “${tpl.label}” template.`);
  }

  if (loading) return <div className="text-center py-12" style={{ color: 'var(--muted)' }}>Loading…</div>;
  if (error || !candidate) {
    return (
        <div className="wasl-card-flat p-6 space-y-3">
          <h2 className="font-display text-[24px]">Could not load candidate</h2>
          <p style={{ color: 'var(--muted)' }}>{error ?? 'Not found'}</p>
          <Link to="/hr/talent-pool" className="wasl-btn-ghost">Back to Talent Pool</Link>
        </div>
    );
  }

  const uiStage = STAGE_TO_UI[candidate.stage];

  return (
      <div className="space-y-6 animate-rise">
        <div className="flex items-center gap-2 text-[13px]" style={{ color: 'var(--muted)' }}>
          <Link to="/hr/talent-pool" className="inline-flex items-center gap-1 hover:text-[var(--brand)] font-medium">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Talent Pool
          </Link>
        </div>

        <PageHeader
            eyebrow="Candidate Outreach"
            title="Contact"
            accent={candidate.name.split(' ')[0]}
            subtitle="Review verified skills and send a tailored email or in-app message directly."
        />

        <div className="grid grid-cols-1 lg:grid-cols-[320px_minmax(0,1fr)] gap-5 items-start">
          <aside className="wasl-card-flat p-6 space-y-4">
            <div className="flex items-center gap-3.5">
            <span className="w-14 h-14 rounded-2xl grid place-items-center text-white text-[18px] font-bold shrink-0" style={{ background: candidate.gradient }}>
              {initialsOf(candidate.name)}
            </span>
              <div>
                <div className="font-semibold text-[16px]">{candidate.name}</div>
                <div className="text-[12.5px]" style={{ color: 'var(--muted)' }}>{candidate.roleTitle}</div>
                {candidate.location && <div className="text-[12px]" style={{ color: 'var(--faint)' }}>{candidate.location}</div>}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-center">
              <div className="rounded-xl p-3" style={{ background: 'var(--surface-2)' }}>
                <div className="font-display text-[26px] leading-none" style={{ color: 'var(--success)' }}>{candidate.matchScore}%</div>
                <div className="text-[10.5px] font-bold uppercase tracking-wider mt-1" style={{ color: 'var(--faint)' }}>Match</div>
              </div>
              <div className="rounded-xl p-3" style={{ background: 'var(--surface-2)' }}>
                <div className="font-display text-[22px] leading-none">{uiStage}</div>
                <div className="text-[10.5px] font-bold uppercase tracking-wider mt-1" style={{ color: 'var(--faint)' }}>Stage</div>
              </div>
            </div>
            {candidate.skills.length > 0 && (
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--faint)' }}>Verified Skills</div>
                  <div className="flex flex-wrap gap-1.5">
                    {candidate.skills.map((s) => <StatusBadge key={s} tone="brand">{s}</StatusBadge>)}
                  </div>
                </div>
            )}
            {candidate.notes && (
                <div className="rounded-xl border p-3.5 text-[13px]" style={{ background: 'var(--surface-2)', borderColor: 'var(--line)', color: 'var(--ink-2)' }}>
                  <strong className="block text-[11px] uppercase tracking-wider mb-1" style={{ color: 'var(--faint)' }}>Recruiter Note</strong>
                  {candidate.notes}
                </div>
            )}
          </aside>

          <section className="wasl-card-flat p-6 space-y-5">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--faint)' }}>Quick Templates</div>
              <div className="flex flex-wrap gap-2">
                {TEMPLATES.map((t) => (
                    <button key={t.id} type="button" onClick={() => applyTemplate(t)} className="wasl-btn-ghost py-1.5 px-3 text-[12.5px]">
                      {t.label}
                    </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-semibold mb-1">From</label>
                <input value="hana@techcorp.io" readOnly className="wasl-input opacity-75" />
              </div>
              <div>
                <label className="block text-[12px] font-semibold mb-1">To</label>
                <input value={candidate.email} readOnly className="wasl-input opacity-75" />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-[12.5px] font-semibold">Delivery Channel</span>
              <div className="inline-flex rounded-xl border p-1" style={{ background: 'var(--surface-2)', borderColor: 'var(--line)' }}>
                <button type="button" onClick={() => setChannel('email')}
                        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-[12.5px] font-semibold"
                        style={{ background: channel === 'email' ? 'var(--surface)' : 'transparent', color: channel === 'email' ? 'var(--brand)' : 'var(--muted)' }}>
                  <Mail className="w-3.5 h-3.5" /> Email
                </button>
                <button type="button" onClick={() => setChannel('in-app')}
                        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-[12.5px] font-semibold"
                        style={{ background: channel === 'in-app' ? 'var(--surface)' : 'transparent', color: channel === 'in-app' ? 'var(--brand)' : 'var(--muted)' }}>
                  <MessageSquare className="w-3.5 h-3.5" /> In-app DM
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-semibold mb-1">Subject</label>
              <input value={subject} onChange={(e) => setSubject(e.target.value)} className="wasl-input" />
            </div>

            <div>
              <div className="flex justify-between text-[12px] font-semibold mb-1">
                <span>Message</span>
                <span style={{ color: body.length > 950 ? 'var(--danger)' : 'var(--faint)' }}>{body.length} / 1000</span>
              </div>
              <textarea rows={7} maxLength={1000} value={body} onChange={(e) => setBody(e.target.value)} className="wasl-input resize-y" />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t" style={{ borderColor: 'var(--line)' }}>
              <button type="button" onClick={() => showToast('Draft saved locally.')} className="wasl-btn-ghost">Save Draft</button>
              <button type="button" onClick={() => showToast(`Message sent to ${candidate.name} via ${channel}!`, 'success')} className="wasl-btn-primary">
                <Send className="w-4 h-4" /> Send Message
              </button>
            </div>
          </section>
        </div>
      </div>
  );
}