import { useState } from 'react';
import LineChart from '../../../components/LineChart';
import { Bar, Empty, Panel, Stat } from '../../../components/ui';
import type { Point } from '../../../data/schema';
import { duration, num } from '../../../lib/format';
import { derive } from '../../../lib/insights';
import type { TabProps } from './types';

function Extra({ name, points }: { name: string; points: Point[] | null }) {
  return (
    <Panel>
      <h2>{name}</h2>
      {points ? (
        <LineChart points={points} label={`${name} by step`} xLabel="Step" height={240} />
      ) : (
        <Empty>{name} is not in this data yet.</Empty>
      )}
    </Panel>
  );
}

export default function TrainingTab({ run }: TabProps) {
  const [at, setAt] = useState<Point | null>(null);
  const d = derive(run),
    loss = run.series.loss,
    end = loss?.at(-1);
  if (!loss || !end)
    return (
      <Panel>
        <Empty>
          This run has no training metrics yet. They appear once the trainer writes metrics.jsonl.
        </Empty>
      </Panel>
    );
  const p = at ?? [end[0], d.lossEnd ?? end[1]],
    fast = Math.max(...d.speed.map((s) => s.rate)),
    slow = Math.min(...d.speed.map((s) => s.rate));
  const slow2x = d.slowdown != null && d.slowdown >= 2;
  return (
    <>
      <Panel>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px 56px' }}>
          <Stat label="Loss" value={num(p[1], 2)} size={72} />
          <Stat label="Step" value={num(p[0])} size={72} />
        </div>
        <LineChart
          points={loss}
          label={`Training loss by step, from ${num(d.lossStart, 1)} to ${num(d.lossEnd, 2)}`}
          xLabel="Step"
          height={380}
          onPoint={setAt}
        />
        <p className="muted">
          Move across the chart to read any step. No validation loss is shown for this run, so
          overfitting cannot be ruled out.
        </p>
      </Panel>
      <div className="row">
        <Panel>
          <h2>
            {slow2x
              ? `The slowest stretch ran at ${num(100 / (d.slowdown ?? 1))}% of the fastest speed`
              : 'Speed between checkpoints'}
          </h2>
          <p className="muted">
            Steps per minute, from the checkpoint save times. The first stretch includes start-up.
          </p>
          {d.speed.map((s) => (
            <div key={s.to}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                <span>
                  Steps {num(s.from)} to {num(s.to)}
                  <span className="muted">, {duration(s.minutes)}</span>
                </span>
                <strong>{num(s.rate, 1)}</strong>
              </div>
              <Bar
                pct={(s.rate / fast) * 100}
                color={slow2x && s.rate === slow ? 'var(--hot)' : undefined}
              />
            </div>
          ))}
          {!d.speed.length && <Empty>No checkpoint times yet.</Empty>}
        </Panel>
        <Panel>
          <h2>Learning rate</h2>
          <p className="muted">Share of its peak value.</p>
          {run.series.learningRate ? (
            <LineChart
              points={run.series.learningRate}
              label="Learning rate by step, as a share of peak"
              xLabel="Step"
              height={240}
              yMax={1}
              yTicks={[0, 0.5, 1]}
              format={(v) => `${v * 100}%`}
            />
          ) : (
            <Empty>Not in this data yet.</Empty>
          )}
        </Panel>
      </div>
      <div className="row">
        <Extra name="Gradient norm" points={run.series.gradNorm} />
        <Extra name="Throughput" points={run.series.throughput} />
      </div>
    </>
  );
}
