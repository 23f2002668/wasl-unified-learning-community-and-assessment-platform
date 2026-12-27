import type { ReactNode } from 'react';

export function BrandMark({ className = 'w-[30px] h-[30px]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} style={{ color: 'var(--brand)' }}>
      <ellipse
        cx="20"
        cy="20"
        rx="17"
        ry="8.5"
        transform="rotate(-30 20 20)"
        stroke="currentColor"
        strokeWidth="1.5"
        opacity=".42"
      />
      <ellipse
        cx="20"
        cy="20"
        rx="17"
        ry="8.5"
        transform="rotate(30 20 20)"
        stroke="currentColor"
        strokeWidth="1.5"
        opacity=".42"
      />
      <circle cx="20" cy="20" r="5.4" fill="currentColor" />
    </svg>
  );
}

export function ProgressBar({
  value,
  tone = 'brand',
  height = 7,
  className = '',
}: {
  value: number;
  tone?: 'brand' | 'signal' | 'success' | 'danger';
  height?: number;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const bg =
    tone === 'signal'
      ? 'var(--grad-signal)'
      : tone === 'success'
      ? 'var(--success)'
      : tone === 'danger'
      ? 'var(--grad-danger)'
      : 'var(--grad-bar)';

  return (
    <div
      className={`w-full overflow-hidden rounded-full ${className}`}
      style={{ height, background: 'var(--bar-track)' }}
    >
      <div
        className="h-full rounded-full transition-all duration-500 ease-out"
        style={{ width: `${clamped}%`, background: bg }}
      />
    </div>
  );
}

export function StatusBadge({
  children,
  tone = 'neutral',
  className = '',
}: {
  children: ReactNode;
  tone?: 'brand' | 'signal' | 'success' | 'danger' | 'neutral';
  className?: string;
}) {
  const styles: Record<string, { bg: string; fg: string }> = {
    brand: { bg: 'var(--brand-soft)', fg: 'var(--brand-deep)' },
    signal: { bg: 'var(--signal-soft)', fg: 'var(--signal)' },
    success: { bg: 'var(--success-soft)', fg: 'var(--success)' },
    danger: { bg: 'var(--danger-soft)', fg: 'var(--danger)' },
    neutral: { bg: 'var(--surface-2)', fg: 'var(--muted)' },
  };
  const s = styles[tone] || styles.neutral;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-semibold tracking-wide whitespace-nowrap ${className}`}
      style={{ background: s.bg, color: s.fg }}
    >
      {children}
    </span>
  );
}

export function StatCard({
  label,
  value,
  delta,
  deltaTone = 'success',
  sub,
  spark,
  sparkColor = 'var(--brand)',
  icon,
}: {
  label: string;
  value: string | number;
  delta?: string;
  deltaTone?: 'success' | 'signal' | 'danger' | 'brand';
  sub?: string;
  spark?: number[];
  sparkColor?: string;
  icon?: ReactNode;
}) {
  const renderSpark = (pts: number[]) => {
    const w = 96;
    const h = 30;
    const min = Math.min(...pts);
    const max = Math.max(...pts);
    const range = max - min || 1;
    const coords = pts.map((p, i) => {
      const x = (i / Math.max(pts.length - 1, 1)) * w;
      const y = h - 3 - ((p - min) / range) * (h - 6);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    const d = `M${coords.join(' L')}`;
    const last = coords[coords.length - 1].split(',');
    return (
      <svg viewBox={`0 0 ${w} ${h}`} className="w-24 h-7 shrink-0 overflow-visible">
        <path d={d} fill="none" stroke={sparkColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={last[0]} cy={last[1]} r="2.8" fill={sparkColor} />
      </svg>
    );
  };

  return (
    <div className="wasl-card-flat p-4 sm:p-5 flex flex-col justify-between gap-3 hover:border-[var(--line-strong)]">
      <div className="flex items-start justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-[0.11em]" style={{ color: 'var(--faint)' }}>
          {label}
        </span>
        {icon && (
          <div
            className="w-8 h-8 rounded-lg grid place-items-center shrink-0"
            style={{ background: 'var(--surface-2)', color: 'var(--brand)' }}
          >
            {icon}
          </div>
        )}
      </div>
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="font-display text-[32px] leading-none tracking-tight tabular-nums" style={{ color: 'var(--ink)' }}>
            {value}
          </div>
          {(delta || sub) && (
            <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[12px]">
              {delta && (
                <span
                  className="font-semibold"
                  style={{
                    color:
                      deltaTone === 'danger'
                        ? 'var(--danger)'
                        : deltaTone === 'signal'
                        ? 'var(--signal)'
                        : deltaTone === 'brand'
                        ? 'var(--brand)'
                        : 'var(--success)',
                  }}
                >
                  {delta}
                </span>
              )}
              {sub && <span style={{ color: 'var(--muted)' }}>{sub}</span>}
            </div>
          )}
        </div>
        {spark && spark.length > 1 && renderSpark(spark)}
      </div>
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  accent,
  subtitle,
  actions,
}: {
  eyebrow?: string;
  title: string;
  accent?: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
      <div className="min-w-0">
        {eyebrow && (
          <div
            className="text-[10.5px] font-bold uppercase tracking-[0.15em] mb-1.5"
            style={{ color: 'var(--brand)' }}
          >
            {eyebrow}
          </div>
        )}
        <h1 className="font-display text-[34px] sm:text-[40px] leading-[1.06] tracking-tight font-normal" style={{ color: 'var(--ink)' }}>
          {title} {accent && <em className="serif-em">{accent}</em>}
        </h1>
        {subtitle && (
          <p className="mt-1.5 text-[14px] max-w-2xl" style={{ color: 'var(--muted)' }}>
            {subtitle}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
    </div>
  );
}

export function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 focus:outline-none focus-visible:ring-2"
      style={{
        background: checked ? 'var(--brand)' : 'var(--line-strong)',
      }}
    >
      <span
        className="inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow transition-transform duration-200"
        style={{
          transform: checked ? 'translateX(22px)' : 'translateX(3px)',
        }}
      />
    </button>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="wasl-card-flat py-14 px-6 text-center flex flex-col items-center justify-center gap-3">
      <div
        className="w-12 h-12 rounded-2xl grid place-items-center mb-1"
        style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}
      >
        {icon}
      </div>
      <h3 className="text-[16px] font-semibold" style={{ color: 'var(--ink)' }}>
        {title}
      </h3>
      <p className="text-[13.5px] max-w-md" style={{ color: 'var(--muted)' }}>
        {description}
      </p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function FilterTabs<T extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: { value: T; label: string; count?: number }[];
  active: T;
  onChange: (value: T) => void;
}) {
  return (
    <div
      className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl border"
      style={{ background: 'var(--surface)', borderColor: 'var(--line)' }}
    >
      {tabs.map((tab) => {
        const isActive = tab.value === active;
        return (
          <button
            key={tab.value}
            type="button"
            onClick={() => onChange(tab.value)}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12.8px] font-medium transition-all"
            style={{
              background: isActive ? 'var(--brand-soft)' : 'transparent',
              color: isActive ? 'var(--brand-deep)' : 'var(--muted)',
              fontWeight: isActive ? 600 : 500,
            }}
          >
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span
                className="rounded-md px-1.5 py-0.5 text-[10.5px] font-bold tabular-nums"
                style={{
                  background: isActive ? 'var(--surface)' : 'var(--surface-2)',
                  color: isActive ? 'var(--brand)' : 'var(--faint)',
                }}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
