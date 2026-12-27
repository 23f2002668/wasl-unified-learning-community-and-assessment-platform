import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  width = 'max-w-lg',
  footer,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  width?: string;
  footer?: ReactNode;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex justify-end">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-modal="true"
        className={`relative z-10 flex h-full w-full ${width} flex-col border-l shadow-2xl animate-rise`}
        style={{ background: 'var(--surface)', borderColor: 'var(--line)' }}
      >
        <div
          className="flex items-start justify-between gap-4 border-b px-6 py-4"
          style={{ borderColor: 'var(--line)' }}
        >
          <div className="min-w-0">
            <h2 className="font-display text-[26px] leading-tight" style={{ color: 'var(--ink)' }}>
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-[13px]" style={{ color: 'var(--muted)' }}>
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border transition-colors hover:border-[var(--brand)] hover:text-[var(--brand)]"
            style={{ borderColor: 'var(--line-strong)', color: 'var(--muted)' }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="wasl-scroll flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && (
          <div
            className="flex items-center justify-end gap-2.5 border-t px-6 py-4"
            style={{ borderColor: 'var(--line)', background: 'var(--surface-2)' }}
          >
            {footer}
          </div>
        )}
      </aside>
    </div>
  );
}
