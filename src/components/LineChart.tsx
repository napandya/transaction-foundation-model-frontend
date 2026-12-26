import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { Point } from '../data/schema';

const nice = (max: number, n: number) => {
  const raw = max / n,
    p = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 2.5, 5, 10].map((k) => k * p).find((k) => k >= raw) ?? raw;
};
const ticks = (max: number, n: number) => {
  const step = nice(max, n),
    out: number[] = [];
  for (let v = 0; v <= max + step * 1e-6; v += step) out.push(Number(v.toFixed(6)));
  return out;
};

interface Props {
  points: Point[];
  label: string;
  xLabel: string;
  height?: number;
  yMax?: number;
  xMax?: number;
  yTicks?: number[];
  format?: (v: number) => string;
  formatX?: (v: number) => string;
  onPoint?: (p: Point | null) => void;
  light?: boolean;
}

export default function LineChart({
  points,
  label,
  xLabel,
  height = 280,
  yMax,
  xMax,
  yTicks,
  format = (v) => String(v),
  formatX = (v: number) => v.toLocaleString('en-US'),
  onPoint,
  light = false,
}: Props) {
  const box = useRef<HTMLDivElement>(null),
    id = useId();
  const [w, setW] = useState(720),
    [at, setAt] = useState<number | null>(null);
  useEffect(() => {
    if (!box.current) return;
    const ro = new ResizeObserver(([e]) => {
      if (e) setW(Math.max(260, e.contentRect.width));
    });
    ro.observe(box.current);
    return () => ro.disconnect();
  }, []);
  const first = points[0],
    end = points.at(-1);
  if (!first || !end) return null;
  const mx = (xMax ?? end[0]) || 1,
    ys = yTicks ?? ticks(yMax ?? Math.max(...points.map((p) => p[1])) * 1.05, 5),
    my = Math.max(yMax ?? 0, ys.at(-1) ?? 0, ...points.map((p) => p[1]));
  const L = 52,
    R = 20,
    T = 12,
    B = 44,
    X = (v: number) => L + (v / mx) * (w - L - R),
    Y = (v: number) => height - B - (v / my) * (height - T - B);
  const d = `M${points.map((p) => `${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join('L')}`;
  const cur = at == null ? null : points[at],
    line = light ? '#dbe3f5' : 'var(--line)';
  const pick = (i: number | null) => {
    setAt(i);
    onPoint?.(i == null ? null : (points[i] ?? null));
  };
  const move = (e: PointerEvent<SVGRectElement>) => {
    const r = e.currentTarget.getBoundingClientRect(),
      v = ((e.clientX - r.left) / r.width) * mx;
    let b = 0;
    points.forEach((p, i) => {
      if (Math.abs(p[0] - v) < Math.abs((points[b] ?? p)[0] - v)) b = i;
    });
    if (b !== at) pick(b);
  };
  const key = (e: KeyboardEvent) => {
    const k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (k) {
      e.preventDefault();
      pick(Math.max(0, Math.min(points.length - 1, (at ?? points.length - 1) + k)));
    }
  };
  return (
    <div className="chart" ref={box}>
      <svg
        height={height}
        viewBox={`0 0 ${w} ${height}`}
        role={onPoint ? 'group' : 'img'}
        aria-label={label}
        tabIndex={onPoint ? 0 : undefined}
        onKeyDown={onPoint ? key : undefined}
      >
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4d86ff" stopOpacity={light ? 0.25 : 0.5} />
            <stop offset="1" stopColor="#4d86ff" stopOpacity="0" />
          </linearGradient>
        </defs>
        {ys.map((v) => (
          <g key={v}>
            <line x1={L} x2={w - R} y1={Y(v)} y2={Y(v)} stroke={line} />
            <text x={L - 10} y={Y(v) + 4} textAnchor="end">
              {format(v)}
            </text>
          </g>
        ))}
        {ticks(mx, w < 480 ? 3 : 6).map((v) => (
          <text key={v} x={X(v)} y={height - B + 20} textAnchor="middle">
            {formatX(v)}
          </text>
        ))}
        <text x={(L + w - R) / 2} y={height - 4} textAnchor="middle">
          {xLabel}
        </text>
        <path d={`${d}L${X(end[0])} ${Y(0)}L${X(first[0])} ${Y(0)}Z`} fill={`url(#${id})`} />
        {!light && (
          <path
            d={d}
            fill="none"
            stroke="#4d86ff"
            strokeOpacity="0.35"
            strokeWidth="7"
            strokeLinejoin="round"
          />
        )}
        <path
          d={d}
          fill="none"
          stroke={light ? '#2457d6' : '#7fdcff'}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {cur && (
          <g>
            <line
              x1={X(cur[0])}
              x2={X(cur[0])}
              y1={T}
              y2={height - B}
              stroke="#fff"
              strokeOpacity="0.6"
            />
            <circle
              cx={X(cur[0])}
              cy={Y(cur[1])}
              r="6"
              fill="#fff"
              stroke="#4d86ff"
              strokeWidth="4"
            />
          </g>
        )}
        {onPoint && (
          <rect
            x={L}
            y={T}
            width={w - L - R}
            height={height - T - B}
            fill="transparent"
            onPointerMove={move}
            onPointerLeave={() => pick(null)}
          />
        )}
      </svg>
    </div>
  );
}
