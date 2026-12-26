import { createContext, useContext } from 'react';
import { useParams } from 'react-router';
import type { Run } from '../data/schema';
import { latestCompleted } from '../lib/insights';

export interface RunsState {
  runs: Run[];
  busy: boolean;
  reload: () => void;
}
export const RunsContext = createContext<RunsState | null>(null);

export function useRuns(): RunsState {
  const state = useContext(RunsContext);
  if (!state) throw new Error('useRuns needs a RunsProvider above it.');
  return state;
}

/** The run named in the address, or the latest completed one when the address names none. */
export function useSelectedRun(): Run | undefined {
  const { runs } = useRuns();
  const { id } = useParams();
  return id ? runs.find((r) => r.id === id) : latestCompleted(runs);
}
