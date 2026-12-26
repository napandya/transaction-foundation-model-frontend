import type { ComponentType } from 'react';
import { Link, useParams } from 'react-router';
import { useRuns, useSelectedRun } from '../../app/runs-context';
import Nav from '../../components/Nav';
import NotFound from '../../components/NotFound';
import RunPicker from '../../components/RunPicker';
import { Head } from '../../components/ui';
import type { Run } from '../../data/schema';
import { num } from '../../lib/format';
import { headlines } from '../../lib/insights';
import CheckpointsTab from './tabs/CheckpointsTab';
import ComputeTab from './tabs/ComputeTab';
import DataTab from './tabs/DataTab';
import SummaryTab from './tabs/SummaryTab';
import TrainingTab from './tabs/TrainingTab';
import type { TabProps } from './tabs/types';

const TABS = {
  summary: {
    name: 'Summary',
    View: SummaryTab,
    sub: (r: Run) => `Run ${r.id}. Each answer below opens the detail behind it.`,
  },
  training: {
    name: 'Training',
    View: TrainingTab,
    sub: () => "Optimisation behaviour and speed, read from the trainer's metrics.",
  },
  compute: {
    name: 'Compute',
    View: ComputeTab,
    sub: (r: Run) =>
      r.compute
        ? `Health of each GPU, from telemetry sampled ${num(r.compute.samples)} times while it trained.`
        : 'Health of each GPU while it trains.',
  },
  checkpoints: {
    name: 'Checkpoints',
    View: CheckpointsTab,
    sub: () => 'Every checkpoint with its S3 copy, as saved by the trainer.',
  },
  data: {
    name: 'Data',
    View: DataTab,
    sub: () => 'The tokenized data, its copies on the NAS, and what this run uploaded back.',
  },
} satisfies Record<
  string,
  { name: string; View: ComponentType<TabProps>; sub: (r: Run) => string }
>;
type TabId = keyof typeof TABS;
const isTab = (v: string): v is TabId => v in TABS;

export default function RunPage() {
  const { tab = 'summary' } = useParams();
  const { runs } = useRuns();
  const run = useSelectedRun();
  if (!run || !isTab(tab)) return <NotFound />;
  const { View, sub, name } = TABS[tab];
  return (
    <>
      <title>{`${name}, run ${run.id} | Transaction foundation model`}</title>
      <Nav />
      <main id="main" className="width page">
        <Head title={headlines(run)[tab]} sub={sub(run)}>
          <RunPicker run={run} to={(id) => `/runs/${id}/${tab}`} />
        </Head>
        <div className="tabs">
          <nav aria-label="This run">
            {Object.entries(TABS).map(([id, t]) => (
              <Link
                key={id}
                to={`/runs/${run.id}/${id}`}
                aria-current={id === tab ? 'page' : undefined}
              >
                {t.name}
              </Link>
            ))}
          </nav>
          <Link to={`/evals/${run.id}`}>See evals for this run</Link>
        </div>
        <View key={run.id} run={run} runs={runs} />
      </main>
    </>
  );
}
