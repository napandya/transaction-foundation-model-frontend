import { useNavigate } from 'react-router';
import { useRuns } from '../app/runs-context';
import type { Run } from '../data/schema';

export default function RunPicker({ run, to }: { run: Run; to: (id: string) => string }) {
  const { runs, reload, busy } = useRuns();
  const navigate = useNavigate();
  return (
    <div className="pick">
      <div className="field">
        <label htmlFor="run">Run</label>
        <select id="run" value={run.id} onChange={(e) => void navigate(to(e.target.value))}>
          {runs.map((r) => (
            <option key={r.id}>{r.id}</option>
          ))}
        </select>
      </div>
      <button className="btn" type="button" onClick={reload} disabled={busy}>
        {busy ? 'Refreshing' : 'Refresh'}
      </button>
    </div>
  );
}
