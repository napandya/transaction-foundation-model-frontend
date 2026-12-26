import { Fragment, useState } from 'react';
import { Link } from 'react-router';
import { useRuns } from '../../app/runs-context';
import Flow from '../../components/Flow';
import LineChart from '../../components/LineChart';
import Nav from '../../components/Nav';
import { Bar, Card, Choice, Empty, Panel, Stat } from '../../components/ui';
import { examples, program } from '../../content';
import { EVALS } from '../../lib/evals';
import { duration, num } from '../../lib/format';
import { derive, latestCompleted } from '../../lib/insights';
import { keysAsOptions } from '../../lib/options';

export default function HomePage() {
  const { runs } = useRuns();
  const run = latestCompleted(runs);
  const [who, setWho] = useState(Object.keys(examples)[0] ?? '');
  if (!run) return null;
  const d = derive(run);
  const ex = examples[who];
  const evalAnswer =
    d.evalsDone === 0 ? 'Not known yet' : `${d.evalsDone} of ${EVALS.length} tests in`;
  return (
    <>
      <title>Home | Transaction foundation model</title>
      <div className="hero home">
        <Flow />
        <Nav />
        <section className="in width" aria-label="Introduction">
          {run.tokens != null && run.tokens > 0 && (
            <div>
              <span className="soft">Tokens read in the last completed run</span>{' '}
              <strong>{num(run.tokens)}</strong>
            </div>
          )}
          <h1>A model that reads transactions like language</h1>
          <p>{program.tagline}</p>
          <div className="btns">
            <Link className="btn white" to={`/runs/${run.id}`}>
              See the latest run
            </Link>
            <Link className="btn" to="/brief">
              Read the executive brief
            </Link>
          </div>
        </section>
      </div>
      <main id="main" className="width" style={{ paddingBottom: 88 }}>
        <section className="row" style={{ gap: '40px 80px' }}>
          <h2 className="xl wide">{program.statement}</h2>
          <dl className="facts">
            {program.facts.map(([a, b]) => (
              <Fragment key={a}>
                <dt>{a}</dt>
                <dd>{b}</dd>
              </Fragment>
            ))}
          </dl>
        </section>
        <section className="section">
          <div className="split">
            <div style={{ flex: '1 1 460px' }}>
              <h2 className="xl">What is a transaction foundation model?</h2>
              <p className="muted" style={{ fontSize: 18, maxWidth: '60ch', marginTop: 14 }}>
                It learns by filling in blanks. We hide parts of a customer&apos;s history, and it
                works them out from what came before and after. Pick a customer to see the idea.
              </p>
            </div>
            <Choice
              label="Example customer"
              options={keysAsOptions(examples)}
              value={who}
              onChange={setWho}
            />
          </div>
          <div className="panel" style={{ borderRadius: 24 }}>
            <div className="row" style={{ gap: '24px 32px' }}>
              <div className="tx wide">
                {ex?.tx.map(([t, m, a, c]) => (
                  <div key={t}>
                    <span>{t}</span>
                    <span className={`m ${m ? '' : 'hid'}`}>{m ?? 'Hidden'}</span>
                    <span className="a">{a}</span>
                    <span>{c}</span>
                  </div>
                ))}
              </div>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 16,
                  justifyContent: 'center',
                }}
                aria-live="polite"
              >
                <h2>What is hidden?</h2>
                {ex?.guesses.map(([n, v]) => (
                  <div key={n}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>{n}</span>
                      <strong>{v}%</strong>
                    </div>
                    <Bar pct={v * 2} color="var(--sky)" />
                  </div>
                ))}
              </div>
            </div>
          </div>
          <p className="muted small">Illustrative examples, not customer data or model output.</p>
        </section>
        <section className="section">
          <h2 className="xl">Where the model stands today</h2>
          <div className="row">
            <Panel wide>
              <div className="split">
                <Stat
                  label="Training loss, last completed run"
                  value={num(d.lossEnd, 2)}
                  note={d.lossStart != null && `from about ${num(d.lossStart, 1)}`}
                  size={72}
                />
                <Link to={`/runs/${run.id}/training`}>
                  <strong>See training metrics</strong>
                </Link>
              </div>
              {run.series.loss ? (
                <LineChart
                  points={run.series.loss}
                  label="Training loss by step"
                  xLabel="Step"
                  height={260}
                />
              ) : (
                <Empty>This run has no training metrics yet.</Empty>
              )}
            </Panel>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <Link
                className={`card ${d.evalsDone === 0 ? 'hot' : ''}`}
                style={{ flex: 1 }}
                to="/evals"
              >
                <span className="q">Eval results</span>
                <span className="big" style={{ fontSize: 64, marginTop: 'auto' }}>
                  {d.evalsDone === 0 ? 'None yet' : `${d.evalsDone} of ${EVALS.length}`}
                </span>
                <span>
                  {d.evalsDone === 0
                    ? 'Until the evals run, nobody can say if the model beats the approach used today.'
                    : 'Open the scorecard to read each result.'}
                </span>
              </Link>
              <div className="panel">
                <Stat
                  label={`Time to train${run.compute ? `, on ${run.compute.gpus} GPUs` : ''}`}
                  value={duration(d.trainMin)}
                  size={42}
                />
              </div>
            </div>
          </div>
        </section>
        <section className="section">
          <h2 className="xl">What do you want to know?</h2>
          <div className="cards">
            <Card
              to={`/runs/${run.id}`}
              q="How did the latest run go?"
              a={d.finished ? 'It finished' : 'Not finished'}
              d="A one-page summary, with every detail a click away."
            />
            <Card
              to="/evals"
              q="Is the model any good?"
              a={evalAnswer}
              d="The tests, how to read them, and the results."
              tone={d.evalsDone === 0 ? 'hot' : ''}
            />
            <Card
              to="/learn"
              q="What does all this mean?"
              a="Start here"
              d="Plain words, short videos and courses."
            />
            <Card
              to="/brief"
              q="What should leadership know?"
              a="One page"
              d="What is proven, what is not, and the decisions needed."
            />
            <Card
              to="/team"
              q="Who do I ask?"
              a="Five teams"
              d="Engineering, business, data science, data engineering and program management."
            />
            <Card
              to="/present"
              q="I need to present this"
              a="Make a deck"
              d="Turn a run or its evals into PowerPoint, PDF or HTML."
              tone="sky"
            />
          </div>
        </section>
      </main>
    </>
  );
}
