// Turns run records into the plain statements the screens and exports show.
// Nothing here is typed in by hand for one run, so a new run cannot inherit an old headline.
import type { Alert, Run } from '../data/schema';
import { EVALS } from './evals';
import { duration, num, toMs } from './format';

const gap = (a: string | null, b: string | null) => {
  const v = (toMs(b) - toMs(a)) / 60000;
  return Number.isNaN(v) ? null : v;
};
const avg = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length;

export function derive(run: Run) {
  const loss = run.series.loss;
  const c = run.compute;
  const lossStart = loss?.[0]?.[1] ?? null;
  const lossEnd = run.trainLoss ?? loss?.at(-1)?.[1] ?? null;
  const powerLimitW = c?.powerLimitPerGpuW && c?.gpus ? c.powerLimitPerGpuW * c.gpus : null;
  const powerPct = c && powerLimitW ? (c.powerAvgW / powerLimitW) * 100 : null;
  const hbmPct = c?.hbmCapacityGb ? (c.hbmUsedGb / c.hbmCapacityGb) * 100 : null;

  // Has the loss gone flat? Compare the last quarter of the run with the quarter before it.
  let flat: boolean | null = null;
  if (loss && loss.length >= 20) {
    const q = Math.floor(loss.length / 4);
    const last = avg(loss.slice(-q).map((p) => p[1]));
    const before = avg(loss.slice(-2 * q, -q).map((p) => p[1]));
    flat = (before - last) / before < 0.05;
  }

  // Speed between saved checkpoints, in steps per minute.
  const marks = run.checkpoints
    .flatMap((k) => (k.step != null && k.savedAt ? [{ step: k.step, savedAt: k.savedAt }] : []))
    .sort((a, b) => a.step - b.step);
  const speed: { from: number; to: number; minutes: number; rate: number }[] = [];
  let prev: { step: number; savedAt: string | null } = { step: 0, savedAt: run.startedAt };
  for (const k of marks) {
    const min = gap(prev.savedAt, k.savedAt);
    if (min != null && min > 0)
      speed.push({
        from: prev.step + 1,
        to: k.step,
        minutes: min,
        rate: (k.step - prev.step) / min,
      });
    prev = k;
  }
  const rates = speed.map((s) => s.rate);
  const slowdown = rates.length > 1 ? Math.max(...rates) / Math.min(...rates) : null;

  const evalsDone = EVALS.filter((e) => run.evals[e.id]?.value != null).length;
  return {
    lossStart,
    lossEnd,
    flat,
    powerLimitW,
    powerPct,
    hbmPct,
    speed,
    slowdown,
    evalsDone,
    waitMin: gap(run.readyAt, run.startedAt),
    trainMin: gap(run.startedAt, run.trainedAt),
    uploadMin: gap(run.trainedAt, run.uploadedAt),
    totalMin: gap(run.readyAt, run.uploadedAt),
    finished: Boolean(run.trainedAt),
    idlePower: c != null && c.utilisationAvg >= 60 && powerPct != null && powerPct < 35,
  };
}

export function headlines(run: Run) {
  const d = derive(run);
  const evalLine =
    d.evalsDone === 0
      ? 'No evaluation has run yet.'
      : d.evalsDone < EVALS.length
        ? `${d.evalsDone} of ${EVALS.length} evals have run.`
        : 'All evals have run.';
  const state = d.finished
    ? 'Training finished.'
    : run.startedAt
      ? 'Training is running.'
      : 'This run never started.';
  const n = run.checkpointCount;
  return {
    summary: `${state} ${run.startedAt ? evalLine : ''}`.trim(),
    training:
      d.flat == null
        ? 'No training metrics yet'
        : d.flat
          ? 'The model learned fast, then levelled off'
          : 'The loss is still falling',
    compute:
      d.powerPct == null
        ? 'No GPU telemetry yet'
        : d.idlePower
          ? 'The GPUs report busy, but barely draw power'
          : `The GPUs drew ${num(d.powerPct)}% of their power limit`,
    checkpoints:
      n === 0
        ? 'No checkpoint saved yet'
        : `${n} checkpoint${n > 1 ? 's' : ''} saved, ${d.evalsDone ? `${d.evalsDone} of ${EVALS.length} evals run` : 'none evaluated'}`,
    data: !run.tokens
      ? 'This run has no data'
      : run.uploadedAt
        ? 'Data is in place and the results are in S3'
        : 'Data is in place',
    evals:
      d.evalsDone === 0
        ? 'Is the model any good? We cannot say yet.'
        : d.evalsDone < EVALS.length
          ? 'Is the model any good? Some answers are in.'
          : 'Every eval has a result',
  };
}

export function alertsFor(run: Run): Alert[] {
  const d = derive(run);
  const out: Alert[] = [];
  if (!run.startedAt && !run.tokens)
    out.push({
      title: 'This run holds no data',
      body: 'Archive it, or rerun the prepare step.',
      to: 'data',
    });
  if (d.finished && d.evalsDone === 0)
    out.push({
      title: 'No eval results',
      body: 'Training loss alone cannot show that the model is useful.',
      to: 'evals',
    });
  if (d.idlePower)
    out.push({
      title: `GPUs draw ${num(d.powerPct)}% of their power limit`,
      body: `${num(run.compute?.powerAvgW)} W of ${num(d.powerLimitW)} W on average.`,
      to: 'compute',
    });
  if (d.slowdown != null && d.slowdown >= 2)
    out.push({
      title: 'Speed changed a lot during the run',
      body: `The slowest stretch ran at ${num(Math.min(...d.speed.map((s) => s.rate)), 1)} steps a minute, the fastest at ${num(Math.max(...d.speed.map((s) => s.rate)), 1)}.`,
      to: 'training',
    });
  out.push(...run.alerts);
  if (d.waitMin != null && d.waitMin > 60)
    out.push({
      title: `Waited ${duration(d.waitMin)} to start`,
      body: 'The data was ready before training began.',
      to: null,
    });
  if (run.tokens && !run.datasetId)
    out.push({
      title: 'No dataset ID recorded',
      body: 'Nobody can show later exactly which data trained this model.',
      to: 'data',
    });
  return out;
}

export const latestCompleted = (runs: Run[]): Run | undefined =>
  runs.find((r) => r.trainedAt) ?? runs[0];
