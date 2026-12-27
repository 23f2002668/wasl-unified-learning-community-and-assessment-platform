import { useEffect, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  maxWidth = 'max-w-md',
  footer,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidth?: string;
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
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        className={`relative z-10 w-full ${maxWidth} overflow-hidden rounded-2xl border shadow-2xl animate-rise`}
        style={{ background: 'var(--surface)', borderColor: 'var(--line)', boxShadow: 'var(--shadow-pop)' }}
      >
        <div
          className="flex items-start justify-between gap-4 border-b px-5 py-4"
          style={{ borderColor: 'var(--line)' }}
        >
          <div>
            <h2 className="font-display text-[25px] leading-tight" style={{ color: 'var(--ink)' }}>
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
            aria-label="Close dialog"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border transition-colors hover:border-[var(--brand)] hover:text-[var(--brand)]"
            style={{ borderColor: 'var(--line-strong)', color: 'var(--muted)' }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="wasl-scroll max-h-[75vh] overflow-y-auto px-5 py-4">{children}</div>
        {footer && (
          <div
            className="flex items-center justify-end gap-2.5 border-t px-5 py-3.5"
            style={{ borderColor: 'var(--line)', background: 'var(--surface-2)' }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  requireText,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'brand';
  requireText?: string;
}) {
  const [typed, setTyped] = useState('');

  useEffect(() => {
    if (!open) setTyped('');
  }, [open]);

  const canConfirm = !requireText || typed.trim() === requireText;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          <button type="button" className="wasl-btn-ghost" onClick={onClose}>
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={!canConfirm}
            className={variant === 'danger' ? 'wasl-btn-danger' : 'wasl-btn-primary'}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <p className="text-[13.5px] leading-relaxed" style={{ color: 'var(--ink-2)' }}>
        {message}
      </p>
      {requireText && (
        <div className="mt-4">
          <label className="block text-[12px] font-medium mb-1.5" style={{ color: 'var(--muted)' }}>
            Type <strong style={{ color: 'var(--danger)' }}>{requireText}</strong> to confirm
          </label>
          <input
            type="text"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder={requireText}
            className="wasl-input"
            autoFocus
          />
        </div>
      )}
    </Modal>
  );
}
