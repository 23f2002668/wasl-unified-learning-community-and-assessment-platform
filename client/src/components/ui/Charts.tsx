export function LineChartSvg({
  labels,
  values,
  color = 'var(--brand)',
  suffix = '',
  height = 200,
}: {
  labels: string[];
  values: number[];
  color?: string;
  suffix?: string;
  height?: number;
}) {
  const w = 620;
  const h = height;
  const padL = 36;
  const padR = 16;
  const padT = 18;
  const padB = 30;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = max - min || 1;
  const lo = Math.max(0, min - span * 0.18);
  const hi = max + span * 0.15;
  const range = hi - lo || 1;

  const pts = values.map((v, i) => {
    const x = padL + (i / Math.max(values.length - 1, 1)) * (w - padL - padR);
    const y = padT + (1 - (v - lo) / range) * (h - padT - padB);
    return { x, y, v, label: labels[i] };
  });

  const lineD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaD = `${lineD} L${pts[pts.length - 1].x.toFixed(1)},${(h - padB).toFixed(1)} L${pts[0].x.toFixed(1)},${(h - padB).toFixed(1)} Z`;

  const gradId = `line-grad-${color.replace(/[^a-zA-Z0-9]/g, '')}`;
  const ticks = [0, 0.5, 1];

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto overflow-visible">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22" />
          <stop offset="100%" stopColor={color} stopOpacity="0.0" />
        </linearGradient>
      </defs>
      {ticks.map((t, i) => {
        const y = padT + (1 - t) * (h - padT - padB);
        const val = Math.round(lo + t * range);
        return (
          <g key={i}>
            <line x1={padL} x2={w - padR} y1={y} y2={y} stroke="var(--line)" strokeDasharray="3 4" />
            <text
              x={padL - 8}
              y={y + 4}
              textAnchor="end"
              fontSize="10.5"
              fill="var(--faint)"
              className="tabular-nums"
            >
              {val}
              {suffix}
            </text>
          </g>
        );
      })}
      <path d={areaD} fill={`url(#${gradId})`} />
      <path d={lineD} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {pts.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r="4" fill="var(--surface)" stroke={color} strokeWidth="2.2" />
          <text x={p.x} y={h - 8} textAnchor="middle" fontSize="10.5" fill="var(--muted)">
            {p.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function BarChartWeekly({
  items,
  unit = 'h',
  highlightMax = true,
}: {
  items: { label: string; value: number }[];
  unit?: string;
  highlightMax?: boolean;
}) {
  const max = Math.max(...items.map((d) => d.value), 1);
  return (
    <div className="flex items-end gap-2.5 h-44 pt-4">
      {items.map((d, i) => {
        const pct = Math.max(8, Math.round((d.value / max) * 100));
        const isPeak = highlightMax && d.value === max;
        return (
          <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
            <span
              className="text-[11px] font-semibold tabular-nums transition-opacity"
              style={{ color: isPeak ? 'var(--brand)' : 'var(--muted)' }}
            >
              {d.value}
              {unit}
            </span>
            <div className="w-full max-w-[34px] flex-1 flex items-end rounded-lg overflow-hidden" style={{ background: 'var(--bar-track)' }}>
              <div
                className="w-full rounded-t-lg transition-all duration-500"
                style={{
                  height: `${pct}%`,
                  background: isPeak ? 'var(--grad-bar)' : 'var(--brand-soft)',
                  border: isPeak ? 'none' : '1px solid var(--line-strong)',
                }}
              />
            </div>
            <span className="text-[11px] font-medium" style={{ color: 'var(--muted)' }}>
              {d.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function HorizontalBars({
  items,
  maxValue,
  suffix = '%',
  tone = 'brand',
}: {
  items: { label: string; value: number; sub?: string }[];
  maxValue?: number;
  suffix?: string;
  tone?: 'brand' | 'signal' | 'success';
}) {
  const max = maxValue ?? Math.max(...items.map((i) => i.value), 1);
  const bg =
    tone === 'signal'
      ? 'var(--grad-signal)'
      : tone === 'success'
      ? 'var(--success)'
      : 'var(--grad-bar)';
  return (
    <div className="flex flex-col gap-3.5">
      {items.map((item, i) => {
        const pct = Math.max(2, Math.min(100, (item.value / max) * 100));
        return (
          <div key={i}>
            <div className="flex items-baseline justify-between gap-2 mb-1.5 text-[13px]">
              <span className="font-medium truncate" style={{ color: 'var(--ink-2)' }}>
                {item.label}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                {item.sub && (
                  <span className="text-[11.5px]" style={{ color: 'var(--faint)' }}>
                    {item.sub}
                  </span>
                )}
                <span className="font-semibold tabular-nums" style={{ color: 'var(--ink)' }}>
                  {item.value}
                  {suffix}
                </span>
              </div>
            </div>
            <div className="h-2 w-full rounded-full overflow-hidden" style={{ background: 'var(--bar-track)' }}>
              <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: bg }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function ScoreRing({
  value,
  size = 96,
  stroke = 8,
  color = 'var(--brand)',
  label,
}: {
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  label?: string;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.max(0, Math.min(100, value)) / 100) * c;
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--bar-track)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.6s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-[24px] leading-none tabular-nums" style={{ color: 'var(--ink)' }}>
          {value}%
        </span>
        {label && (
          <span className="text-[9.5px] font-bold uppercase tracking-wider mt-0.5" style={{ color: 'var(--faint)' }}>
            {label}
          </span>
        )}
      </div>
    </div>
  );
}

export function RadarChartSvg({
  axes,
  current,
  target,
}: {
  axes: string[];
  current: number[];
  target: number[];
}) {
  const size = 280;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 96;
  const n = axes.length;

  const point = (idx: number, val: number) => {
    const angle = (Math.PI * 2 * idx) / n - Math.PI / 2;
    const r = (val / 100) * maxR;
    return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r];
  };

  const toPath = (vals: number[]) =>
    vals.map((v, i) => {
      const [x, y] = point(i, v);
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ') + ' Z';

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-[300px] h-auto mx-auto overflow-visible">
      {[25, 50, 75, 100].map((lvl) => (
        <path
          key={lvl}
          d={toPath(axes.map(() => lvl))}
          fill="none"
          stroke="var(--line)"
          strokeWidth="1"
        />
      ))}
      {axes.map((label, i) => {
        const [x, y] = point(i, 100);
        const [lx, ly] = point(i, 122);
        return (
          <g key={label}>
            <line x1={cx} y1={cy} x2={x} y2={y} stroke="var(--line)" strokeWidth="1" />
            <text
              x={lx}
              y={ly + 4}
              textAnchor="middle"
              fontSize="10.5"
              fontWeight="500"
              fill="var(--muted)"
            >
              {label}
            </text>
          </g>
        );
      })}
      <path d={toPath(target)} fill="var(--signal-soft)" stroke="var(--signal)" strokeWidth="1.8" strokeDasharray="4 3" />
      <path d={toPath(current)} fill="var(--brand-soft)" stroke="var(--brand)" strokeWidth="2.2" />
      {current.map((v, i) => {
        const [x, y] = point(i, v);
        return <circle key={i} cx={x} cy={y} r="3.5" fill="var(--brand)" />;
      })}
    </svg>
  );
}
