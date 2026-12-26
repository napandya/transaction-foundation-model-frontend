import { describe, expect, it } from 'vitest';
import { demoRuns } from '../data/demo-runs';
import { runsSchema, type Run } from '../data/schema';
import { EVALS } from './evals';
import { duration, when } from './format';
import { alertsFor, derive, headlines, latestCompleted } from './insights';

const runs = runsSchema.parse(demoRuns);
const [live, done, empty] = runs as [Run, Run, Run];

describe('derive', () => {
  it('works out times, power, memory and speed', () => {
    const d = derive(done);
    expect(duration(d.waitMin)).toBe('2 h 15 min');
    expect(duration(d.trainMin)).toBe('3 h 50 min');
    expect(d.powerPct).toBe(24);
    expect(d.hbmPct).toBeCloseTo(27.5);
    expect(d.speed.map((s) => s.rate.toFixed(1))).toEqual(['13.3', '6.5']);
    expect(d.flat).toBe(true);
    expect(d.evalsDone).toBe(4);
  });
  it('gives nulls, not guesses, for a run with no data', () => {
    expect(derive(empty)).toMatchObject({
      lossEnd: null,
      powerPct: null,
      trainMin: null,
      flat: null,
    });
  });
});

describe('headlines', () => {
  it('follow the data', () => {
    expect(headlines(done).summary).toBe('Training finished. 4 of 14 evals have run.');
    expect(headlines(live).summary).toBe('Training is running. No evaluation has run yet.');
    expect(headlines(empty).summary).toBe('This run never started.');
    expect(headlines(done).compute).toMatch(/barely draw power/);
    const busy = { ...done, compute: done.compute && { ...done.compute, powerAvgW: 1600 } };
    expect(headlines(busy).compute).toBe('The GPUs drew 80% of their power limit');
  });
});

it('warns when a finished run has no evals', () => {
  const titles = (r: Run) => alertsFor(r).map((a) => a.title);
  expect(titles({ ...done, evals: {} })).toContain('No eval results');
  expect(titles(done)).not.toContain('No eval results');
});
it('opens on the latest completed run', () => expect(latestCompleted(runs)?.id).toBe(done.id));
it('has one id per eval', () => expect(new Set(EVALS.map((e) => e.id)).size).toBe(EVALS.length));
it('reads times with and without seconds', () => {
  expect(when('2026-01-31T09:05Z')).toEqual({ day: '31 Jan', time: '09:05' });
  expect(when('2026-01-31T09:05:07Z')).toEqual({ day: '31 Jan', time: '09:05:07' });
  expect(when('soon')).toBeNull();
});
