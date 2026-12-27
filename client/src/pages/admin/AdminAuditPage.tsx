import { useMemo, useState } from 'react';
import { ScrollText, Search } from 'lucide-react';
import { FilterTabs, PageHeader, StatusBadge } from '../../components/ui/Shared.tsx';
import { AUDIT_EVENTS, type AuditEvent } from '../../data/adminData.ts';

export function AdminAuditPage() {
  const [tab, setTab] = useState<'all' | AuditEvent['category']>('all');
  const [query, setQuery] = useState('');
  const [actor, setActor] = useState('All');

  const actors = useMemo(() => ['All', ...Array.from(new Set(AUDIT_EVENTS.map((e) => e.actor)))], []);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return AUDIT_EVENTS.filter((e) => {
      if (tab !== 'all' && e.category !== tab) return false;
      if (actor !== 'All' && e.actor !== actor) return false;
      if (q && !`${e.action} ${e.target} ${e.actor}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [tab, query, actor]);

  return (
    <div className="space-y-6 animate-rise">
      <PageHeader
        eyebrow="Security & Accountability"
        title="Audit"
        accent="Log"
        subtitle="Chronological record of role changes, moderation actions, publications, and system settings updates."
      />

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <FilterTabs
          active={tab}
          onChange={setTab}
          tabs={[
            { value: 'all', label: 'All', count: AUDIT_EVENTS.length },
            { value: 'users', label: 'Users' },
            { value: 'content', label: 'Content' },
            { value: 'moderation', label: 'Moderation' },
            { value: 'settings', label: 'Settings' },
          ]}
        />
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--faint)' }} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search actions…" className="wasl-input pl-9 w-56" />
          </div>
          <select value={actor} onChange={(e) => setActor(e.target.value)} className="wasl-input w-auto">
            {actors.map((a) => <option key={a} value={a}>{a === 'All' ? 'All admins' : a}</option>)}
          </select>
        </div>
      </div>

      <div className="wasl-card-flat divide-y" style={{ borderColor: 'var(--line)' }}>
        {visible.map((ev) => (
          <div key={ev.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[var(--surface-2)]">
            <div className="flex items-start gap-3.5">
              <span className="w-9 h-9 rounded-xl grid place-items-center text-[11.5px] font-bold shrink-0" style={{ background: 'var(--brand-soft)', color: 'var(--brand-deep)' }}>
                {ev.initials}
              </span>
              <div>
                <div className="text-[14px]">
                  <strong style={{ color: 'var(--ink)' }}>{ev.actor}</strong>{' '}
                  <span style={{ color: 'var(--ink-2)' }}>{ev.action}</span>{' '}
                  <strong style={{ color: 'var(--brand)' }}>{ev.target}</strong>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-[12px]" style={{ color: 'var(--faint)' }}>
                  <StatusBadge tone={ev.category === 'moderation' ? 'danger' : ev.category === 'settings' ? 'signal' : 'brand'}>
                    {ev.category}
                  </StatusBadge>
                  <span>IP {ev.ip}</span>
                </div>
              </div>
            </div>
            <div className="inline-flex items-center gap-1.5 text-[12.5px] shrink-0" style={{ color: 'var(--muted)' }}>
              <ScrollText className="w-3.5 h-3.5" /> {ev.time}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
