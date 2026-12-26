import { Link } from 'react-router';
import Flow from '../../components/Flow';
import Nav from '../../components/Nav';
import { brief } from '../../content';
import type { Pair } from '../../content/types';

const List = ({ items }: { items: Pair[] }) => (
  <ul className="list">
    {items.map(([t, b]) => (
      <li key={t}>
        <strong>{t}</strong>
        <br />
        <span className="muted">{b}</span>
      </li>
    ))}
  </ul>
);
export default function BriefPage() {
  return (
    <>
      <title>Executive brief | Transaction foundation model</title>
      <div className="hero" style={{ background: 'var(--bg)' }}>
        <Flow cy={0.66} rise={0.4} />
        <Nav />
        <section className="in width" aria-label="Introduction">
          <p className="soft" style={{ fontSize: 17 }}>
            Executive brief, {brief.date}. Draft for {brief.author} to confirm.
          </p>
          <h1>{brief.title}</h1>
        </section>
      </div>
      <main id="main" className="paper">
        <div className="in">
          <p className="lead">{brief.lead}</p>
          <div className="row" style={{ gap: '48px 72px' }}>
            <section>
              <h2 className="xl" style={{ marginBottom: 20 }}>
                What we know
              </h2>
              <List items={brief.known} />
            </section>
            <section>
              <h2 className="xl" style={{ marginBottom: 20 }}>
                What we do not know yet
              </h2>
              <List items={brief.unknown} />
            </section>
          </div>
          <section className="ask">
            <h2 className="xl">Decisions we need</h2>
            <ol>
              {brief.decisions.map(([t, b], i) => (
                <li key={t}>
                  <h3>
                    {i + 1}. {t}
                  </h3>
                  <p>{b}</p>
                  <strong>[Owner, date]</strong>
                </li>
              ))}
            </ol>
          </section>
          <section>
            <h2 className="xl" style={{ marginBottom: 24 }}>
              What happens next
            </h2>
            <div className="scroll">
              <table style={{ minWidth: 620 }}>
                <thead>
                  <tr>
                    {['Milestone', 'What it proves', 'Owner', 'Date'].map((h) => (
                      <th key={h} scope="col">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {brief.next.map(([a, b]) => (
                    <tr key={a}>
                      <th scope="row">{a}</th>
                      <td>{b}</td>
                      <td>[Owner]</td>
                      <td>[Date]</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="muted" style={{ marginTop: 24 }}>
              {brief.runId ? (
                <>
                  Every number here comes from run {brief.runId}.{' '}
                  <Link to={`/runs/${brief.runId}`}>Open the run</Link>
                </>
              ) : null}
            </p>
          </section>
        </div>
      </main>
    </>
  );
}
