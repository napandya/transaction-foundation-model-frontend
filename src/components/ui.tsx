import type { ReactNode } from 'react';
import { Link } from 'react-router';
import type { Run } from '../data/schema';

export const Head = ({
  title,
  sub,
  children,
}: {
  title: string;
  sub: string;
  children?: ReactNode;
}) => (
  <div className="head">
    <div>
      <h1>{title}</h1>
      <p>{sub}</p>
    </div>
    {children}
  </div>
);
export const Panel = ({ wide, children }: { wide?: boolean; children: ReactNode }) => (
  <section className={wide ? 'panel wide' : 'panel'}>{children}</section>
);
export const Stat = ({
  label,
  value,
  note,
  size = 26,
}: {
  label: string;
  value: ReactNode;
  note?: string | false | null;
  size?: number;
}) => (
  <div className="stat">
    <span>{label}</span>
    <b style={{ fontSize: size }}>{value}</b>
    {note && <span>{note}</span>}
  </div>
);
export const Empty = ({ children }: { children: ReactNode }) => (
  <div className="empty">
    <p>{children}</p>
  </div>
);
export const Card = ({
  to,
  q,
  a,
  d,
  tone = '',
}: {
  to: string;
  q: string;
  a: string;
  d: string;
  tone?: '' | 'hot' | 'sky';
}) => (
  <Link className={`card ${tone}`} to={to}>
    <span className="q">{q}</span>
    <span className="big">{a}</span>
    <span className="d">{d}</span>
  </Link>
);
export const Choice = <K extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Record<K, string>;
  value: K;
  onChange: (k: K) => void;
}) => (
  <div className="btns" role="group" aria-label={label}>
    {(Object.entries(options) as [K, string][]).map(([k, name]) => (
      <button
        key={k}
        type="button"
        className="btn"
        aria-pressed={value === k}
        onClick={() => onChange(k)}
      >
        {name}
      </button>
    ))}
  </div>
);
export const Bar = ({ pct, color }: { pct: number; color?: string }) => (
  <div className="bar">
    <i style={{ width: `${Math.max(0, Math.min(100, pct))}%`, background: color }} />
  </div>
);
export const Warn = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 2 23 21H1Z" fill="#ff7a66" />
    <path d="M12 9v6M12 17.2v1.4" stroke="#050a1c" strokeWidth="2.2" />
  </svg>
);
const STAGE: Record<Run['stage'], [tone: string, name: string]> = {
  running: ['run', 'Running'],
  trained: ['ok', 'Trained'],
  uploaded: ['ok', 'Uploaded'],
  ready: ['', 'Ready'],
  failed: ['hot', 'Failed'],
};
export const Stage = ({ stage }: { stage: Run['stage'] }) => {
  const [tone, name] = STAGE[stage];
  return <span className={`chip ${tone}`}>{name}</span>;
};
