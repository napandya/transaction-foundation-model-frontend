import { Link } from 'react-router';
import { useRuns } from '../../app/runs-context';
import Nav from '../../components/Nav';
import { Head, Panel, Stage } from '../../components/ui';
import type { Run } from '../../data/schema';
import { EVALS } from '../../lib/evals';
import { gb, num, when } from '../../lib/format';
import { derive } from '../../lib/insights';

function At({ iso, none = 'Not yet' }: { iso: string | null; none?: string }) {
  const t = when(iso);
  if (!t) return none;
  return (
    <>
      {t.day}
      <br />
      <span className="muted small">{t.time}</span>
    </>
  );
}

export default function RunsPage() {
  const { runs, reload, busy } = useRuns();
  const n = (f: (r: Run) => unknown) => runs.filter(f).length;
  const done = n((r) => r.trainedAt),
    on = n((r) => r.startedAt && !r.trainedAt),
    idle = n((r) => !r.startedAt);
  const say = [done && `${done} finished`, on && `${on} training`, idle && `${idle} never started`]
    .filter(Boolean)
    .join(', ');
  return (
    <>
      <title>Runs | Transaction foundation model</title>
      <Nav />
      <main id="main" className="width page">
        <Head
          title={`Runs: ${say}`}
          sub="Every training run, newest first. Open a run for its summary."
        >
          <button className="btn" type="button" onClick={reload} disabled={busy}>
            {busy ? 'Refreshing' : 'Refresh'}
          </button>
        </Head>
        <Panel>
          <div className="scroll">
            <table style={{ minWidth: 1060 }}>
              <thead>
                <tr>
                  {[
                    'Run',
                    'Stage',
                    'Data',
                    'Ready',
                    'Started',
                    'Trained',
                    'Uploaded',
                    'Checkpoints',
                  ].map((h) => (
                    <th key={h} scope="col">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {runs.map((r) => {
                  const no = r.startedAt ? 'Not yet' : 'Never';
                  return (
                    <tr key={r.id}>
                      <th scope="row">
                        <Link to={`/runs/${r.id}`}>{r.id}</Link>
                        <br />
                        <span className="muted small">Source {r.source}</span>
                      </th>
                      <td>
                        <Stage stage={r.stage} />
                      </td>
                      <td>
                        {num(r.tokens)} tokens
                        <br />
                        <span className="muted small">
                          {r.files ? `${num(r.files)} files, ${gb(r.dataGb)}` : 'No files listed'}
                          <br />
                          Dataset {r.datasetId ?? 'not recorded'}
                        </span>
                      </td>
                      <td>
                        <At iso={r.readyAt} />
                      </td>
                      <td>
                        <At iso={r.startedAt} none="Never" />
                      </td>
                      <td>
                        <At iso={r.trainedAt} none={no} />
                      </td>
                      <td>
                        <At iso={r.uploadedAt} none={no} />
                      </td>
                      <td>
                        {r.checkpointCount} saved
                        <br />
                        <span className="muted small">
                          {derive(r).evalsDone} of {EVALS.length} evals
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="muted">All times UTC.</p>
        </Panel>
      </main>
    </>
  );
}
