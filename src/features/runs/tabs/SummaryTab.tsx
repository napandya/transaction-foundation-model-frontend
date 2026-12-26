import { Link } from 'react-router';
import { Card, Panel, Stage, Stat, Warn } from '../../../components/ui';
import { EVALS } from '../../../lib/evals';
import { duration, gb, num, stamp } from '../../../lib/format';
import { alertsFor, derive } from '../../../lib/insights';
import type { TabProps } from './types';

export default function SummaryTab({ run, runs }: TabProps) {
  const d = derive(run),
    c = run.compute,
    base = `/runs/${run.id}`,
    live = runs.filter((r) => r.startedAt && !r.trainedAt),
    alerts = alertsFor(run);
  const learned =
    d.lossStart == null || d.lossEnd == null
      ? 'Not reported'
      : d.lossEnd < d.lossStart
        ? 'Yes'
        : 'No';
  const parts: [string, number | null, string][] = [
    [
      'Waited to start',
      d.waitMin,
      'repeating-linear-gradient(135deg,#1b2857 0 8px,#16214a 8px 16px)',
    ],
    ['Trained', d.trainMin, 'var(--sky)'],
    ['Uploaded', d.uploadMin, 'var(--blue)'],
  ];
  const milestones: [string, string | null][] = [
    ['Data ready', run.readyAt],
    ['Training started', run.startedAt],
    ['Training ended', run.trainedAt],
    ['In S3', run.uploadedAt],
  ];
  return (
    <>
      <div className="cards">
        <Card
          to={`${base}/training`}
          q="Did it learn?"
          a={learned}
          d={
            d.lossStart == null
              ? 'No training metrics for this run.'
              : `Loss, its prediction error, went from about ${num(d.lossStart, 1)} to ${num(d.lossEnd, 3)}.`
          }
        />
        <Card
          to={`/evals/${run.id}`}
          q="Is it any good?"
          a={d.evalsDone ? `${d.evalsDone} of ${EVALS.length} tests in` : 'Not known yet'}
          d={
            d.evalsDone
              ? 'Open the scorecard to read each result.'
              : 'No eval has run on any checkpoint.'
          }
          tone={d.evalsDone ? '' : 'hot'}
        />
        <Card
          to={`${base}/compute`}
          q="Did the hardware work hard?"
          a={
            d.powerPct == null
              ? 'Not reported'
              : d.powerPct < 35
                ? 'No'
                : d.powerPct < 70
                  ? 'Partly'
                  : 'Yes'
          }
          d={
            d.powerPct == null
              ? 'No GPU telemetry for this run.'
              : `The GPUs drew ${num(c?.powerAvgW)} W of a ${num(d.powerLimitW)} W limit.`
          }
        />
        <Card
          to={`${base}/checkpoints`}
          q="Is the result saved?"
          a={run.checkpointCount ? 'Yes' : 'No'}
          d={`${run.checkpointCount} checkpoint${run.checkpointCount === 1 ? '' : 's'} on the NAS${run.checkpoints.length && run.checkpoints.every((k) => k.inS3) ? ', all copied to S3' : ''}.`}
        />
        <Card
          to={`${base}/data`}
          q="Was the data in place?"
          a={run.tokens ? 'Yes' : 'No'}
          d={`${num(run.tokens)} tokens${run.files ? ` in ${num(run.files)} files` : ''}.`}
        />
        <Card
          to="/runs"
          q="Is anything running now?"
          a={live.length ? `${live.length} run${live.length > 1 ? 's' : ''}` : 'No'}
          d={
            live[0]
              ? `Run ${live[0].id}, with ${live[0].checkpointCount} checkpoints so far.`
              : 'No run is in progress.'
          }
        />
      </div>
      {d.totalMin != null && (
        <Panel>
          <div className="split">
            <h2>Where the {duration(d.totalMin)} went</h2>
            <span className="muted">All times UTC</span>
          </div>
          <div style={{ display: 'flex', gap: 4, height: 56 }}>
            {parts.map(([n, m, bg], i) => (
              <div
                key={n}
                title={`${n}, ${duration(m)}`}
                style={{
                  flex: `${m ?? 0} 1 0`,
                  background: bg,
                  borderRadius: i === 0 ? '14px 4px 4px 14px' : i === 2 ? '4px 14px 14px 4px' : 4,
                  overflow: 'hidden',
                }}
              />
            ))}
          </div>
          <div className="stats">
            {parts.map(([n, m, bg]) => (
              <div key={n} style={{ display: 'flex', gap: 12 }}>
                <i
                  style={{
                    flex: 'none',
                    width: 14,
                    height: 14,
                    borderRadius: 7,
                    background: bg,
                    marginTop: 4,
                  }}
                />
                <Stat label={n} value={duration(m)} size={22} />
              </div>
            ))}
            {milestones.map(([l, t]) => (
              <Stat key={l} label={l} value={stamp(t)} size={18} />
            ))}
          </div>
        </Panel>
      )}
      <div className="row">
        <Panel>
          <h2>Needs attention</h2>
          {alerts.length ? (
            <ul className="alerts">
              {alerts.map((a) => (
                <li key={a.title}>
                  <Warn />
                  <div>
                    <strong>{a.title}</strong>
                    <br />
                    <span className="muted">{a.body} </span>
                    {a.to && (
                      <Link to={a.to === 'evals' ? `/evals/${run.id}` : `${base}/${a.to}`}>
                        Open {a.to}
                      </Link>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">Nothing needs attention.</p>
          )}
        </Panel>
        <Panel wide>
          <h2>Run details</h2>
          <div className="stats">
            <Stat label="Status" value={<Stage stage={run.stage} />} />
            <Stat
              label="Step"
              value={
                run.step == null ? 'Not reported' : `${num(run.step)} of ${num(run.totalSteps)}`
              }
              note={run.lastLoggedStep != null && `last logged step ${num(run.lastLoggedStep)}`}
            />
            <Stat label="Train loss" value={num(run.trainLoss, run.trainLoss == null ? 0 : 3)} />
            <Stat label="Throughput" value={num(run.throughput)} note="tokens per second, latest" />
            <Stat
              label="GPU utilisation"
              value={c ? `${num(c.utilisationAvg)}%` : 'Not reported'}
              note={c && `over the run, ${num(c.utilisationLatest)}% in the latest sample`}
            />
            <Stat label="GPUs reporting" value={num(c?.gpus)} />
            <Stat
              label="HBM in use"
              value={gb(c?.hbmUsedGb)}
              note={c && `average per GPU, of ${gb(c.hbmCapacityGb)}`}
            />
            <Stat
              label="Last checkpoint"
              value={
                run.checkpoints.some((k) => k.name === 'last.pt')
                  ? 'last.pt'
                  : (run.checkpoints[0]?.name ?? 'Not reported')
              }
            />
            <Stat label="Model size" value={run.modelSize ?? 'Not reported'} />
            <Stat
              label="Tokens in data"
              value={num(run.tokens)}
              note={run.files != null && `${num(run.files)} files, ${gb(run.dataGb)}`}
            />
            <Stat
              label="Source"
              value={run.source}
              note={run.storage && `bucket ${run.storage.bucket}`}
            />
            <Stat
              label="Uploaded by this run"
              value={run.uploads ? `${num(run.uploads.totalMb, 1)} MB` : 'Not reported'}
              note={run.uploads && `${num(run.uploads.objects)} objects`}
            />
          </div>
        </Panel>
      </div>
    </>
  );
}
