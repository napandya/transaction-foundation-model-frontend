import Flow from '../../components/Flow';
import Nav from '../../components/Nav';
import { teams } from '../../content';

const TINT = ['#1b2f6e', '#21409a', '#16214a', '#2a4fb8'];
export default function TeamPage() {
  return (
    <>
      <title>Team | Transaction foundation model</title>
      <div className="hero">
        <Flow cy={0.7} rise={0.42} />
        <Nav />
        <section className="in width" aria-label="Introduction">
          <h1 style={{ maxWidth: '8em' }}>The people behind the model</h1>
          <p>
            {teams.length} teams build, feed, test and run the model. Find who owns what, and who to
            ask.
          </p>
          <div className="btns">
            {teams.map((t, i) => (
              <button
                key={t.name}
                className="btn"
                type="button"
                onClick={() => document.getElementById(`team-${i}`)?.scrollIntoView()}
              >
                {t.name}
              </button>
            ))}
          </div>
        </section>
      </div>
      <main id="main" className="width" style={{ paddingBottom: 72 }}>
        {teams.map((t, i) => (
          <section key={t.name} id={`team-${i}`} style={{ paddingTop: 48 }}>
            <div
              className="split"
              style={{
                borderTop: '1px solid var(--line)',
                padding: '24px 0 28px',
                alignItems: 'baseline',
              }}
            >
              <h2 className="xl">{t.name}</h2>
              <p className="muted" style={{ fontSize: 17 }}>
                {t.owns}
              </p>
            </div>
            <ul className="people">
              {t.people.map((p, k) => (
                <li key={k}>
                  {p.photo ? (
                    <img className="photo" src={p.photo} alt={p.name} />
                  ) : (
                    <div className="photo" style={{ background: TINT[k % 4] }}>
                      Photo
                    </div>
                  )}
                  <h3>{p.name}</h3>
                  <div className="small" style={{ color: 'var(--sky)' }}>
                    {p.title}
                  </div>
                  <p className="muted" style={{ marginTop: 8, fontSize: 15 }}>
                    {p.bio}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </main>
    </>
  );
}
