type Maybe<T> = T | null | undefined;
const NONE = 'Not reported';

export const num = (v: Maybe<number>, d = 0) =>
  v == null
    ? NONE
    : v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
export const gb = (v: Maybe<number>) => (v == null ? NONE : `${num(v, v % 1 ? 1 : 0)} GB`);

// Accepts minute precision too, such as 2026-01-31T09:05Z.
export const toMs = (iso: Maybe<string>) =>
  iso ? Date.parse(iso.replace(/T(\d\d:\d\d)Z$/, 'T$1:00Z')) : NaN;

export function when(iso: Maybe<string>) {
  const t = toMs(iso);
  if (!iso || Number.isNaN(t)) return null;
  const day = new Date(t).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
  return { day, time: new Date(t).toISOString().slice(11, /T\d\d:\d\dZ$/.test(iso) ? 16 : 19) };
}
export const stamp = (iso: Maybe<string>) => {
  const t = when(iso);
  return t ? `${t.day}, ${t.time}` : NONE;
};

export const duration = (min: Maybe<number>) => {
  if (min == null) return NONE;
  const m = Math.round(min);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`;
};
