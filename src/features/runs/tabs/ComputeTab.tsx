import { useState } from 'react';
import LineChart from '../../../components/LineChart';
import { Empty, Panel, Stat } from '../../../components/ui';
import { gb, num } from '../../../lib/format';
import { derive } from '../../../lib/insights';
import type { TabProps } from './types';

type Measure = 'utilisation' | 'hbm' | 'temperature' | 'power';
const MEASURES: [Measure, string, string][] = [
  ['utilisation', 'Utilisation', '%'],
  ['hbm', 'HBM', ' GB'],
  ['temperature', 'Temp', ' °C'],
  ['power', 'Power', ' W'],
];
export default function ComputeTab({ run }: TabProps) {
  const [m, setM] = useState<Measure>('utilisation');
  const [g, setG] = useState(0);
  const c = run.compute,
    d = derive(run);
  if (!c)
    return (
      <Panel>
        <Empty>This run has no GPU telemetry yet.</Empty>
      </Panel>
    );
  const [, , unit] = MEASURES.find(([k]) => k === m) ?? ['utilisation', 'Utilisation', '%'];
  const max = {
      utilisation: 100,
      hbm: c.hbmCapacityGb,
      temperature: 100,
      power: c.powerLimitPerGpuW,
    }[m],
    vals = c.latest[m] ?? [],
    per = c.perGpu[String(g)];
  const N = 480,
    wattsPerDot = (d.powerLimitW ?? 0) / N,
    lit = Math.round(((d.powerPct ?? 0) / 100) * N),
    R = 10;
  return (
    <>
      <Panel>
        <div className="split">
          <Stat
            label={`Average power, all ${c.gpus} GPUs`}
            value={`${num(c.powerAvgW)} W`}
            note={`of a ${num(d.powerLimitW)} W limit`}
            size={72}
          />
          <p className="muted" style={{ maxWidth: '44ch' }}>
            Each dot is {num(wattsPerDot, wattsPerDot % 1 ? 1 : 0)} W. Lit dots are power the GPUs
            drew. Dark dots are power they could have used.
          </p>
        </div>
        <svg
          viewBox={`0 0 ${(N / R) * 13} ${R * 13}`}
          role="img"
          aria-label={`${num(d.powerPct)} percent of the power limit used`}
        >
          {Array.from({ length: N }, (_, i) => (
            <circle
              key={i}
              cx={Math.floor(i / R) * 13 + 6.5}
              cy={(i % R) * 13 + 6.5}
              r="4.2"
              fill={i < lit ? (d.idlePower ? 'var(--hot)' : 'var(--sky)') : '#1b2857'}
            />
          ))}
        </svg>
      </Panel>
      <div className="row">
        <Panel>
          <Stat
            label="Utilisation"
            value={`${num(c.utilisationAvg)}%`}
            note="share of time any work was running, over the run"
            size={48}
          />
        </Panel>
        <Panel>
          <Stat
            label="Memory in use"
            value={gb(c.hbmUsedGb)}
            note={`of ${gb(c.hbmCapacityGb)} per GPU, latest sample`}
            size={48}
          />
        </Panel>
        {d.idlePower && (
          <Panel>
            <h2>What this suggests</h2>
            <p className="muted">
              High utilisation with low power usually means GPUs waiting for data, or a small model
              and batch. Check data loading time first.
            </p>
          </Panel>
        )}
      </div>
      <div className="row">
        <Panel wide>
          <div className="split" style={{ alignItems: 'center' }}>
            <h2>Each GPU, latest sample</h2>
            <div className="btns" role="group" aria-label="Measure">
              {MEASURES.map(([k, n]) => (
                <button
                  key={k}
                  className="btn"
                  type="button"
                  aria-pressed={m === k}
                  disabled={!c.latest[k]}
                  title={c.latest[k] ? undefined : 'Not in this data yet'}
                  onClick={() => setM(k)}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
          <div className="gpus">
            {vals.map((v, i) => (
              <button key={i} type="button" aria-pressed={g === i} onClick={() => setG(i)}>
                <span className="t">
                  <i style={{ height: `${(v / max) * 100}%` }} />
                </span>
                <strong>
                  {v}
                  {unit}
                </strong>
                <br />
                <span className="muted">GPU {i}</span>
              </button>
            ))}
          </div>
          <p className="muted">
            Average utilisation of this sample: {num(c.utilisationLatest)}%. Average over the whole
            run: {num(c.utilisationAvg)}%.
          </p>
        </Panel>
        <Panel>
          <h2>GPU {g}</h2>
          {per ? (
            <dl className="facts right">
              <dt>Utilisation, average</dt>
              <dd>{num(per.utilisationAvg, 1)}%</dd>
              <dt>HBM used, average</dt>
              <dd>{gb(per.hbmAvgGb)}</dd>
              <dt>Highest temperature</dt>
              <dd>{per.maxTempC} °C</dd>
              <dt>Power, average</dt>
              <dd>
                {per.powerAvgW} W of {c.powerLimitPerGpuW} W
              </dd>
            </dl>
          ) : (
            <Empty>Run averages for GPU {g} are not in this data yet.</Empty>
          )}
        </Panel>
      </div>
      <div className="row">
        <Panel wide>
          <h2>Memory used, against what each GPU has</h2>
          {run.series.hbmUsedGb ? (
            <LineChart
              points={run.series.hbmUsedGb}
              label={`Memory used per GPU, out of ${c.hbmCapacityGb} GB`}
              xLabel="Progress through the run"
              height={240}
              xMax={100}
              yMax={c.hbmCapacityGb}
              yTicks={[0, 0.25, 0.5, 0.75, 1].map((k) => k * c.hbmCapacityGb)}
              formatX={(v) => `${v}%`}
            />
          ) : (
            <Empty>Not in this data yet.</Empty>
          )}
          <p className="muted">
            GB per GPU, average. The top line is the full {gb(c.hbmCapacityGb)}.
          </p>
        </Panel>
        <Panel>
          <h2>Hardware</h2>
          <div
            className="stats"
            style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))' }}
          >
            <Stat label="GPUs" value={c.gpus} />
            <Stat label="HBM per GPU" value={gb(c.hbmCapacityGb)} />
            <Stat label="Samples" value={num(c.samples)} />
            <Stat label="Driver" value={c.driver} />
          </div>
        </Panel>
      </div>
      <Panel>
        <h2>Utilisation over time, all GPUs</h2>
        {run.series.utilisation ? (
          <LineChart
            points={run.series.utilisation}
            label="Average GPU utilisation over the run"
            xLabel="Progress through the run"
            height={240}
            yMax={100}
            xMax={100}
            format={(v) => `${v}%`}
            formatX={(v) => `${v}%`}
          />
        ) : (
          <Empty>This series is not in this data yet.</Empty>
        )}
      </Panel>
    </>
  );
}
