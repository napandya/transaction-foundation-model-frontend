import { useState } from 'react';
import { Link } from 'react-router';
import { useRuns, useSelectedRun } from '../../app/runs-context';
import Nav from '../../components/Nav';
import NotFound from '../../components/NotFound';
import RunPicker from '../../components/RunPicker';
import { Head, Panel } from '../../components/ui';
import { program } from '../../content';
import type { EvalResult, Run } from '../../data/schema';
import { errorText, makers, save } from '../../export/files';
import { buildSlides, fileName } from '../../export/slides';
import { EVAL_GROUPS, EVALS, type EvalSpec } from '../../lib/evals';
import { derive, headlines } from '../../lib/insights';

// A result looks like evals.addedValue = { value: '0.21', baseline: '0.18', target: '0.20', passed: true }
const chipFor = (r: EvalResult | undefined): [string, string] =>
  r?.value == null
    ? ['hot', 'Not run']
    : r.passed == null
      ? ['run', 'Has a result']
      : r.passed
        ? ['ok', 'Passed']
        : ['hot', 'Failed'];

export default function EvalsPage() {
  const { runs } = useRuns();
  const run = useSelectedRun();
  const [status, setStatus] = useState('');
  if (!run) return <NotFound />;
  const d = derive(run);
  const download = async (format: 'pdf' | 'html') => {
    setStatus('Making the file');
    try {
      const blob = await makers[format](buildSlides(run, { source: 'evals' }), {
        classification: program.classification,
        title: `Evals for run ${run.id}`,
      });
      save(blob, fileName(run, 'evals', format));
      setStatus('Downloaded');
    } catch (e) {
      setStatus(`Could not make the file: ${errorText(e)}`);
    }
  };
  const cell = (r: Run, e: EvalSpec) =>
    r.evals[e.id]?.value ??
    (r.checkpointCount ? (r.trainedAt ? 'Not run' : 'Still training') : 'No checkpoint');
  return (
    <>
      <title>Evals | Transaction foundation model</title>
      <Nav />
      <main id="main" className="width page">
        <Head
          title={headlines(run).evals}
          sub={`${EVALS.length} proposed tests, in the order to run them. ${d.evalsDone} have run on run ${run.id}.`}
        >
          <RunPicker run={run} to={(id) => `/evals/${id}`} />
        </Head>
        <section
          className={`card ${d.evalsDone < EVALS.length ? 'hot' : 'sky'}`}
          style={{ minHeight: 0 }}
        >
          <span className="big" style={{ fontSize: 'clamp(40px, 5vw, 64px)' }}>
            {d.evalsDone} of {EVALS.length} tests run
          </span>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${EVALS.length}, 1fr)`,
              gap: 6,
              marginTop: 8,
            }}
          >
            {EVALS.map((e, i) => (
              <i
                key={e.id}
                style={{
                  height: 10,
                  borderRadius: 5,
                  background: i < d.evalsDone ? 'var(--bg)' : '#a83e30',
                }}
              />
            ))}
          </div>
        </section>
        {EVAL_GROUPS.map(([group, tests], gi) => (
          <section
            key={group}
            style={{ paddingTop: 40, display: 'flex', flexDirection: 'column', gap: 20 }}
          >
            <h2 className="xl">
              {gi + 1}. {group}
            </h2>
            <div className="cards">
              {tests.map((e) => {
                const r = run.evals[e.id],
                  [tone, word] = chipFor(r);
                return (
                  <section key={e.id} className="panel">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 12,
                        alignItems: 'flex-start',
                      }}
                    >
                      <span className="muted">{e.name}</span>
                      <span className={`chip ${tone}`}>{word}</span>
                    </div>
                    <h3
                      style={{
                        fontSize: 24,
                        fontWeight: 500,
                        lineHeight: 1.15,
                        letterSpacing: '-0.02em',
                      }}
                    >
                      {e.question}
                    </h3>
                    <p>
                      <span className="muted small">Measure</span>
                      <br />
                      {e.measure}
                    </p>
                    <p className="muted">{e.how}</p>
                    <dl
                      style={{
                        marginTop: 'auto',
                        display: 'grid',
                        gridTemplateColumns: 'repeat(3, 1fr)',
                        gap: 12,
                        borderTop: '1px solid var(--line)',
                        paddingTop: 16,
                      }}
                    >
                      {[
                        ['Result', r?.value ?? 'None'],
                        ['Today', r?.baseline ?? '[Baseline]'],
                        ['Must reach', r?.target ?? '[Target]'],
                      ].map(([a, b]) => (
                        <div key={a}>
                          <dt className="muted small">{a}</dt>
                          <dd>
                            <strong>{b}</strong>
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </section>
                );
              })}
            </div>
          </section>
        ))}
        <div className="row" style={{ paddingTop: 40 }}>
          <Panel wide>
            <h2>Compare runs</h2>
            <div className="scroll">
              <table style={{ minWidth: 640 }}>
                <thead>
                  <tr>
                    <th scope="col">Test</th>
                    {runs.map((r) => (
                      <th key={r.id} scope="col">
                        {r.id}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {EVALS.map((e) => (
                    <tr key={e.id}>
                      <th scope="row">{e.name}</th>
                      {runs.map((r) => (
                        <td key={r.id}>{cell(r, e)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
          <Panel>
            <h2>Take the results with you</h2>
            <p className="muted">
              Each file carries the run ID, date, checkpoint and its SHA-384, so a reader can trace
              every number.
            </p>
            <div className="btns">
              <button className="btn" type="button" onClick={() => void download('pdf')}>
                Download PDF
              </button>
              <button className="btn" type="button" onClick={() => void download('html')}>
                Download HTML
              </button>
              <Link className="btn white" to={`/present/${run.id}`}>
                Make a deck
              </Link>
            </div>
            <p role="status">{status}</p>
          </Panel>
        </div>
      </main>
    </>
  );
}
