import { z } from 'zod';
import { runsSchema, type Run, type RunInput } from './schema';

const base = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '');

// Private sample data for local work. Git ignores *.local.ts files.
const local = import.meta.glob<{ runs: RunInput[] }>('./sample-runs.local.ts');

/** Shown above every page whose numbers are not live. */
export const dataNotice = base
  ? null
  : Object.keys(local).length
    ? 'Private sample data, not live. Do not publish this build.'
    : 'Demo data. Every run and number here is invented.';

async function sampleRuns(): Promise<unknown> {
  const load = Object.values(local)[0];
  return load ? (await load()).runs : (await import('./demo-runs')).demoRuns;
}

async function fetchRuns(url: string): Promise<unknown> {
  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
    credentials: 'same-origin',
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`The run service answered ${res.status}.`);
  return res.json();
}

/** Every run, newest first. */
export async function loadRuns(): Promise<Run[]> {
  const parsed = runsSchema.safeParse(await (base ? fetchRuns(`${base}/runs`) : sampleRuns()));
  if (!parsed.success) {
    throw new Error(`The run data is not in the expected format. ${z.prettifyError(parsed.error)}`);
  }
  return parsed.data;
}
