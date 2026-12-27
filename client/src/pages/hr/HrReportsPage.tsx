import { Calendar, Download, FileText } from 'lucide-react';
import { PageHeader, StatusBadge } from '../../components/ui/Shared.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { HR_REPORTS } from '../../data/hrData.ts';

export function HrReportsPage() {
  const { showToast } = useToast();

  return (
    <div className="space-y-6 animate-rise">
      <PageHeader
        eyebrow="Exports & Digests"
        title="HR"
        accent="Reports"
        subtitle="Download executive-ready PDF summaries and raw CSV exports for recruiting reviews."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {HR_REPORTS.map((r) => (
          <article key={r.id} className="wasl-card-flat p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl grid place-items-center" style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}>
                <FileText className="w-5 h-5" />
              </div>
              <StatusBadge tone={r.format === 'PDF' ? 'brand' : 'success'}>{r.format}</StatusBadge>
            </div>
            <h3 className="font-semibold text-[15.5px]">{r.title}</h3>
            <p className="text-[13px] flex-1" style={{ color: 'var(--muted)' }}>{r.desc}</p>
            <div className="text-[12px]" style={{ color: 'var(--faint)' }}>{r.updated} · {r.size}</div>
            <div className="pt-3 border-t flex gap-2" style={{ borderColor: 'var(--line)' }}>
              <button type="button" onClick={() => showToast(`Previewing ${r.title}.`)} className="wasl-btn-ghost flex-1 py-1.5 text-[12.5px]">Preview</button>
              <button type="button" onClick={() => showToast(`Downloaded ${r.title} (${r.format}).`, 'success')} className="wasl-btn-primary flex-1 py-1.5 text-[12.5px]">
                <Download className="w-3.5 h-3.5" /> Download
              </button>
            </div>
          </article>
        ))}
      </div>

      <section className="wasl-card-flat p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl grid place-items-center" style={{ background: 'var(--signal-soft)', color: 'var(--signal)' }}>
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <div className="font-semibold text-[15px]">Scheduled Weekly Pipeline Digest</div>
            <div className="text-[13px]" style={{ color: 'var(--muted)' }}>Sent every Monday at 09:00 to hana@techcorp.io</div>
          </div>
        </div>
        <button type="button" onClick={() => showToast('Schedule preferences updated.')} className="wasl-btn-ghost">
          Manage Schedule
        </button>
      </section>
    </div>
  );
}
