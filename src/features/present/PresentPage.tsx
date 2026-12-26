import { useMemo, useState, type ReactNode } from 'react';
import { useSelectedRun } from '../../app/runs-context';
import LineChart from '../../components/LineChart';
import Nav from '../../components/Nav';
import NotFound from '../../components/NotFound';
import RunPicker from '../../components/RunPicker';
import { Choice, Head } from '../../components/ui';
import { program } from '../../content';
import type { Run } from '../../data/schema';
import { errorText, makers, save } from '../../export/files';
import {
  AUDIENCES,
  buildSlides,
  fileName,
  FORMATS,
  SOURCES,
  type Audience,
  type Format,
  type Slide,
  type Source,
} from '../../export/slides';

const Question = ({ q, children }: { q: string; children: ReactNode }) => (
  <div>
    <h2 style={{ fontSize: 18, marginBottom: 10 }}>{q}</h2>
    {children}
  </div>
);

function SlidePreview({ s, first }: { s: Slide; first: boolean }) {
  return (
    <div className={`slide ${first ? 'first' : ''}`}>
      <div>
        <h2>{s.title}</h2>
        <div className="cols">
          {s.points && (
            <ul>
              {s.points.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          )}
          {s.chart && (
            <LineChart
              points={s.chart.points}
              label={`${s.chart.y} by ${s.chart.x}`}
              xLabel={s.chart.x}
              height={260}
              light
            />
          )}
          {s.stats && (
            <div className="nums">
              {s.stats.map(([v, l]) => (
                <div key={l}>
                  <b>{v}</b>
                  <span>{l}</span>
                </div>
              ))}
            </div>
          )}
          {s.table && (
            <table>
              <thead>
                <tr>
                  {s.table.head.map((t) => (
                    <th key={t}>{t}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {s.table.rows.map((r) => (
                  <tr key={r[0]}>
                    {r.map((t, i) => (
                      <td key={i}>{t}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        {s.note && (
          <div className="key">
            {s.note.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function PresentPage() {
  const run = useSelectedRun();
  return run ? <Builder key={run.id} run={run} /> : <NotFound />;
}

function Builder({ run }: { run: Run }) {
  const [source, setSource] = useState<Source>('both');
  const [audience, setAudience] = useState<Audience>('leadership');
  const [format, setFormat] = useState<Format>('pptx');
  const [n, setN] = useState(0),
    [status, setStatus] = useState(''),
    [busy, setBusy] = useState(false);
  const slides = useMemo(() => buildSlides(run, { source, audience }), [run, source, audience]);
  const at = Math.min(n, slides.length - 1),
    current = slides[at];
  const pick =
    <T,>(set: (v: T) => void) =>
    (v: T) => {
      set(v);
      setN(0);
      setStatus('');
    };
  const create = async () => {
    setBusy(true);
    setStatus('Making the file');
    try {
      const blob = await makers[format](buildSlides(run, { source, audience }), {
        classification: program.classification,
        title: `${SOURCES[source]}, run ${run.id}`,
      });
      save(blob, fileName(run, source, format));
      setStatus(`Downloaded ${fileName(run, source, format)}`);
    } catch (e) {
      setStatus(`Could not make the file: ${errorText(e)}`);
    }
    setBusy(false);
  };
  return (
    <>
      <title>Present or export | Transaction foundation model</title>
      <Nav />
      <main id="main" className="width page">
        <Head
          title="Turn results into something you can present"
          sub="Choose what to include and who it is for. The deck is written from the run and eval records, so the numbers match the app."
        >
          <RunPicker run={run} to={(id) => `/present/${id}`} />
        </Head>
        <div className="row" style={{ alignItems: 'flex-start' }}>
          <section className="panel" style={{ gap: 28 }}>
            <Question q="What goes in it?">
              <Choice
                label="What goes in it?"
                options={SOURCES}
                value={source}
                onChange={pick(setSource)}
              />
            </Question>
            <Question q="Who is it for?">
              <Choice
                label="Who is it for?"
                options={AUDIENCES}
                value={audience}
                onChange={pick(setAudience)}
              />
            </Question>
            <Question q="Which format?">
              <Choice
                label="Which format?"
                options={FORMATS}
                value={format}
                onChange={pick(setFormat)}
              />
            </Question>
            <button className="btn sky" type="button" onClick={() => void create()} disabled={busy}>
              Create {FORMATS[format]}
            </button>
            <p role="status" className="wrap-any">
              {status || (
                <span className="muted">
                  Every file ends with a source page: run ID, checkpoint, SHA-384 and date.
                </span>
              )}
            </p>
          </section>
          <section
            className="wide"
            style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
            aria-label="Preview"
          >
            {current && <SlidePreview s={current} first={at === 0} />}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <span>
                Slide {at + 1} of {slides.length}
              </span>
              <div className="btns">
                <button
                  className="btn"
                  type="button"
                  disabled={at === 0}
                  onClick={() => setN(at - 1)}
                >
                  Previous
                </button>
                <button
                  className="btn"
                  type="button"
                  disabled={at === slides.length - 1}
                  onClick={() => setN(at + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          </section>
        </div>
        <div className="thumbs">
          {slides.map((s, i) => (
            <button
              key={`${i}-${s.title}`}
              type="button"
              aria-current={i === at ? 'true' : undefined}
              onClick={() => setN(i)}
            >
              {s.title}
            </button>
          ))}
        </div>
      </main>
    </>
  );
}
