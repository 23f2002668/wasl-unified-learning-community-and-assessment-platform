import { useMemo, useState } from 'react';
import { CheckCircle2, Circle, FolderKanban, Search, Upload } from 'lucide-react';
import { Drawer } from '../../components/ui/Drawer';
import { Modal } from '../../components/ui/Modal';
import { FilterTabs, PageHeader, ProgressBar, StatCard, StatusBadge } from '../../components/ui/Shared';
import { useToast } from '../../context/ToastContext';
import { INITIAL_PROJECTS, type ProjectItem } from '../../data/learnerData';

export function ProjectsPage() {
  const { showToast } = useToast();
  const [projects, setProjects] = useState<ProjectItem[]>(INITIAL_PROJECTS);
  const [cat, setCat] = useState<'All' | ProjectItem['category']>('All');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<ProjectItem | null>(null);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [repoUrl, setRepoUrl] = useState('');
  const [notes, setNotes] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (cat !== 'All' && p.category !== cat) return false;
      if (q && !`${p.title} ${p.brief} ${p.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [projects, cat, query]);

  const toggleCheck = (projectId: string, idx: number) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== projectId) return p;
        const nextList = p.checklist.map((c, i) => (i === idx ? { ...c, done: !c.done } : c));
        const updated = { ...p, checklist: nextList };
        if (selected?.id === projectId) setSelected(updated);
        return updated;
      })
    );
  };

  const submitProject = () => {
    if (!selected || !repoUrl.trim()) {
      showToast('Please paste your repository or preview URL.', 'danger');
      return;
    }
    setProjects((prev) => prev.map((p) => (p.id === selected.id ? { ...p, status: 'Submitted', due: 'Submitted just now' } : p)));
    setSelected((s) => (s ? { ...s, status: 'Submitted', due: 'Submitted just now' } : null));
    setSubmitOpen(false);
    setRepoUrl('');
    setNotes('');
    showToast('Project submitted for review!', 'success');
  };

  const toneForStatus = (s: ProjectItem['status']) =>
    s === 'Reviewed' ? 'success' : s === 'Submitted' ? 'brand' : s === 'In Progress' ? 'signal' : 'neutral';

  return (
    <div className="space-y-6 animate-rise">
      <PageHeader
        eyebrow="Portfolio Builds"
        title="Hands-on"
        accent="Projects"
        subtitle="Ship real-world builds, tick off milestone checklists, and collect peer-reviewed portfolio evidence."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Projects" value={projects.length} sub="portfolio track" />
        <StatCard label="In Progress" value={projects.filter((p) => p.status === 'In Progress').length} deltaTone="signal" sub="active builds" />
        <StatCard label="Submitted" value={projects.filter((p) => p.status === 'Submitted').length} deltaTone="brand" sub="awaiting rubric" />
        <StatCard label="Reviewed" value={projects.filter((p) => p.status === 'Reviewed').length} deltaTone="success" sub="avg 4.7/5" />
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <FilterTabs
          active={cat}
          onChange={setCat}
          tabs={[
            { value: 'All', label: 'All', count: projects.length },
            { value: 'Frontend', label: 'Frontend' },
            { value: 'Data', label: 'Data' },
            { value: 'Design', label: 'Design' },
            { value: 'Backend', label: 'Backend' },
          ]}
        />
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--faint)' }} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search projects…" className="wasl-input pl-9 w-60" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map((p) => {
          const done = p.checklist.filter((c) => c.done).length;
          const pct = Math.round((done / Math.max(p.checklist.length, 1)) * 100);
          return (
            <article key={p.id} className="wasl-card-flat overflow-hidden flex flex-col hover:border-[var(--brand)] transition-colors">
              <div className="h-24 p-4 flex items-end justify-between text-white" style={{ background: p.gradient }}>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide">
                  <FolderKanban className="w-3.5 h-3.5" /> {p.category}
                </span>
                <span className="rounded bg-black/25 px-2 py-0.5 text-[11px] font-semibold">{p.difficulty}</span>
              </div>
              <div className="p-5 flex-1 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge tone={toneForStatus(p.status)}>{p.status}</StatusBadge>
                  <span className="text-[11.5px]" style={{ color: 'var(--faint)' }}>{p.due}</span>
                </div>
                <h3 className="font-semibold text-[15.5px] leading-snug">{p.title}</h3>
                <p className="text-[13px] line-clamp-2 flex-1" style={{ color: 'var(--muted)' }}>{p.brief}</p>
                <div className="pt-1">
                  <div className="flex justify-between text-[11.5px] font-semibold mb-1.5 tabular-nums">
                    <span style={{ color: 'var(--muted)' }}>Checklist</span>
                    <span>{done}/{p.checklist.length} ({pct}%)</span>
                  </div>
                  <ProgressBar value={pct} tone={p.status === 'Reviewed' ? 'success' : 'brand'} />
                </div>
                <button type="button" onClick={() => setSelected(p)} className="wasl-btn-ghost w-full py-1.5 text-[13px] mt-1">
                  Open Brief &amp; Checklist
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.title || ''}
        subtitle={selected ? `${selected.category} · ${selected.difficulty} · ${selected.due}` : undefined}
        footer={
          selected && (
            <>
              <button type="button" className="wasl-btn-ghost" onClick={() => setSelected(null)}>Close</button>
              <button type="button" className="wasl-btn-primary" onClick={() => setSubmitOpen(true)}>
                <Upload className="w-4 h-4" /> Submit Project
              </button>
            </>
          )
        }
      >
        {selected && (
          <div className="space-y-5">
            <p className="text-[14px] leading-relaxed" style={{ color: 'var(--ink-2)' }}>{selected.brief}</p>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider mb-2.5" style={{ color: 'var(--faint)' }}>Milestones (click to toggle)</div>
              <div className="space-y-2">
                {selected.checklist.map((item, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => toggleCheck(selected.id, i)}
                    className="w-full rounded-xl border p-3 flex items-center gap-2.5 text-left text-[13.5px] hover:border-[var(--brand)]"
                    style={{ background: 'var(--surface-2)', borderColor: 'var(--line)' }}
                  >
                    {item.done ? <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--success)' }} /> : <Circle className="w-4 h-4 shrink-0" style={{ color: 'var(--faint)' }} />}
                    <span className={item.done ? 'line-through opacity-70' : ''}>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--faint)' }}>Required Deliverables</div>
              <ul className="list-disc pl-5 text-[13.5px] space-y-1" style={{ color: 'var(--ink-2)' }}>
                {selected.deliverables.map((d) => <li key={d}>{d}</li>)}
              </ul>
            </div>
          </div>
        )}
      </Drawer>

      <Modal
        open={submitOpen}
        onClose={() => setSubmitOpen(false)}
        title="Submit Project"
        subtitle={selected?.title}
        footer={
          <>
            <button type="button" className="wasl-btn-ghost" onClick={() => setSubmitOpen(false)}>Cancel</button>
            <button type="button" className="wasl-btn-primary" onClick={submitProject}>Confirm Submission</button>
          </>
        }
      >
        <div className="space-y-3.5">
          <div>
            <label className="block text-[12px] font-semibold mb-1">Repository or Live Preview URL</label>
            <input value={repoUrl} onChange={(e) => setRepoUrl(e.target.value)} className="wasl-input" placeholder="https://github.com/..." />
          </div>
          <div>
            <label className="block text-[12px] font-semibold mb-1">Reviewer Notes</label>
            <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className="wasl-input resize-none" placeholder="Highlight what feedback would help most…" />
          </div>
        </div>
      </Modal>
    </div>
  );
}
