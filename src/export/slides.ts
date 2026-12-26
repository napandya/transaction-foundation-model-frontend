// One list of slides feeds the on-screen preview and all three file formats.
import type { Point, Run } from '../data/schema';
import { EVAL_GROUPS, EVALS, type EvalSpec } from '../lib/evals';
import { duration, num } from '../lib/format';
import { alertsFor, derive, headlines } from '../lib/insights';

export const SOURCES = { run: 'Latest run', evals: 'Evals', both: 'Both' };
export const AUDIENCES = { leadership: 'Leadership', technical: 'Technical team' };
export const FORMATS = { pptx: 'PowerPoint', pdf: 'PDF', html: 'HTML' };

export type Source = keyof typeof SOURCES;
export type Audience = keyof typeof AUDIENCES;
export type Format = keyof typeof FORMATS;

export interface Slide {
  title: string;
  points?: string[];
  stats?: [value: string, label: string][];
  table?: { head: string[]; rows: string[][] };
  chart?: { points: Point[]; x: string; y: string };
  note?: string[];
}

interface Options {
  source?: Source;
  audience?: Audience;
  now?: Date;
}

export function buildSlides(
  run: Run,
  { source = 'both', audience = 'leadership', now = new Date() }: Options = {},
): Slide[] {
  const d = derive(run),
    h = headlines(run),
    c = run.compute;
  const out: Slide[] = [];
  const lossChart = run.series.loss
    ? { points: run.series.loss, x: 'Step', y: 'Training loss' }
    : null;

  const hardware: Slide['stats'] = !c
    ? undefined
    : [
        [`${num(c.utilisationAvg)}%`, 'of the time, the GPUs had work running'],
        [
          `${num(d.powerPct)}%`,
          `of the power limit used, ${num(c.powerAvgW)} W of ${num(d.powerLimitW)} W`,
        ],
        [
          `${num(d.hbmPct)}%`,
          `of memory used, ${num(c.hbmUsedGb)} GB of ${num(c.hbmCapacityGb)} GB per GPU`,
        ],
      ];

  if (source !== 'evals') {
    out.push({
      title: h.summary,
      points: [
        `Run ${run.id}`,
        run.tokens ? `${num(run.tokens)} tokens in ${num(run.files)} files` : 'No data in this run',
        d.trainMin != null
          ? `Training took ${duration(d.trainMin)}`
          : run.startedAt
            ? 'Training is still running'
            : 'Training has not started',
      ],
    });
    if (audience === 'leadership') {
      const known: string[] = [];
      if (d.lossStart != null)
        known.push(
          `The model is learning: its prediction error fell from about ${num(d.lossStart, 1)} to ${num(d.lossEnd, 2)}`,
        );
      if (run.checkpointCount) known.push(`${run.checkpointCount} checkpoints saved`);
      if (known.length)
        out.push({ title: 'What we know', points: known, ...(lossChart && { chart: lossChart }) });
      if (hardware) out.push({ title: h.compute, stats: hardware });
      const unknown = EVAL_GROUPS.filter(([, t]) =>
        t.some((e) => run.evals[e.id]?.value == null),
      ).map(([g]) => g);
      if (unknown.length) out.push({ title: 'What we do not know yet', points: unknown });
    } else {
      if (lossChart)
        out.push({
          title: h.training,
          points: [
            `Loss from about ${num(d.lossStart, 1)} to ${num(d.lossEnd, 3)}`,
            'No validation loss is shown for this run',
          ],
          chart: lossChart,
        });
      if (d.speed.length)
        out.push({
          title:
            d.slowdown != null && d.slowdown >= 2
              ? 'Speed changed a lot during the run'
              : 'Speed held steady',
          stats: d.speed
            .slice(0, 4)
            .map((s): [string, string] => [
              num(s.rate, 1),
              `steps a minute from step ${num(s.from)} to ${num(s.to)}, over ${duration(s.minutes)}`,
            ]),
        });
      if (hardware) out.push({ title: h.compute, stats: hardware });
      const a = alertsFor(run);
      if (a.length) out.push({ title: 'Needs attention', points: a.map((x) => x.title) });
    }
  }
  if (source !== 'run') {
    const res = (e: EvalSpec) => run.evals[e.id];
    out.push({
      title: `Evals: ${d.evalsDone} of ${EVALS.length} tests run`,
      points: EVAL_GROUPS.map(
        ([g, t]) => `${g} ${t.filter((e) => res(e)?.value != null).length} of ${t.length} run`,
      ),
    });
    for (const [g, tests] of EVAL_GROUPS)
      out.push({
        title: g,
        table: {
          head: ['Test', 'Result', 'Today', 'Must reach'],
          rows: tests.map((e) => [
            e.name,
            res(e)?.value ?? 'Not run',
            res(e)?.baseline ?? '[Baseline]',
            res(e)?.target ?? '[Target]',
          ]),
        },
        note: tests.map((e) => `${e.name}: ${e.how}`),
      });
  }
  const ck = run.checkpoints.find((k) => k.name === 'last.pt') ?? run.checkpoints[0];
  out.push({
    title: 'Source',
    points: [
      `Run ${run.id}`,
      `Dataset ${run.datasetId ?? 'not recorded'}`,
      ck ? `Checkpoint ${ck.name}` : 'No checkpoint listed',
      `SHA-384 ${ck?.sha384 ?? 'not available'}`,
      `Created ${now.toISOString().slice(0, 16).replace('T', ' ')} UTC`,
    ],
  });
  return out;
}
export const fileName = (run: Run, source: Source, ext: Format) =>
  `tfm-${run.id.replace(/[^\w.-]/g, '_')}-${source === 'both' ? 'run-and-evals' : source}.${ext}`;
