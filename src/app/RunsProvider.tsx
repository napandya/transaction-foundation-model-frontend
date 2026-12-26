import { useCallback, useEffect, useMemo, useState } from 'react';
import { Outlet } from 'react-router';
import Nav from '../components/Nav';
import { isDemo, loadRuns } from '../data/source';
import type { Run } from '../data/schema';
import { errorText } from '../export/files';
import { RunsContext } from './runs-context';

/** Loads the runs for every page under it, and shows loading, error and empty states once. */
export default function RunsProvider() {
  const [runs, setRuns] = useState<Run[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(true);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let stale = false; // a slow, older answer must not replace a newer one
    loadRuns()
      .then((next) => {
        if (stale) return;
        setRuns(next);
        setError(null);
      })
      .catch((e: unknown) => {
        if (!stale) setError(errorText(e));
      })
      .finally(() => {
        if (!stale) setBusy(false);
      });
    return () => {
      stale = true;
    };
  }, [attempt]);

  const reload = useCallback(() => {
    setBusy(true);
    setAttempt((n) => n + 1);
  }, []);
  const value = useMemo(() => (runs ? { runs, busy, reload } : null), [runs, busy, reload]);

  if (!value?.runs.length) {
    return (
      <>
        <Nav />
        <main id="main" className="width page" aria-busy={busy}>
          <div className="head">
            <div>
              <h1>{busy ? 'Loading runs' : error ? 'The runs did not load' : 'No runs yet'}</h1>
              {!busy && (
                <p className="pre">{error ?? 'Runs appear here once the pipeline creates one.'}</p>
              )}
            </div>
          </div>
          {!busy && (
            <div>
              <button className="btn white" type="button" onClick={reload}>
                Try again
              </button>
            </div>
          )}
        </main>
      </>
    );
  }
  return (
    <RunsContext value={value}>
      {isDemo && (
        <aside className="note" aria-label="About this data">
          <div className="width">Demo data. Every run and number here is invented.</div>
        </aside>
      )}
      {error && (
        <div className="note" role="alert">
          <div className="width">Could not refresh, so these are the last runs loaded. {error}</div>
        </div>
      )}
      <Outlet />
    </RunsContext>
  );
}
