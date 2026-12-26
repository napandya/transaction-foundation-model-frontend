import type { Point, RunInput } from './schema';

// INVENTED DATA. No number, name or path here describes a real system.
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const round = (v: number, d = 3) => Number(v.toFixed(d));
const wobble = (i: number) => Math.sin(i * 1.7) * 0.6 + Math.sin(i * 0.61) * 0.4;
const along = (steps: number, f: (t: number, i: number) => number, n = 101): Point[] =>
  range(n).map((i) => [Math.round((i / (n - 1)) * steps), round(f(i / (n - 1), i))]);
const hash = (seed: number) =>
  range(96)
    .map((i) => ((seed * 31 + i * i * 7 + i * 13) % 16).toString(16))
    .join('');

const learningRate = (steps: number) =>
  along(steps, (t) =>
    t < 0.05 ? t / 0.05 : 0.1 + 0.45 * (1 + Math.cos(Math.PI * ((t - 0.05) / 0.95))),
  );

const finished: RunInput = {
  id: 'demo-0003',
  stage: 'uploaded',
  source: 'demo',
  datasetId: 'demo-dataset-b',
  tokens: 600_000_000,
  files: 120,
  dataGb: 2.4,
  readyAt: '2026-01-14T08:00:00Z',
  startedAt: '2026-01-14T10:15:00Z',
  trainedAt: '2026-01-14T14:05:00Z',
  uploadedAt: '2026-01-14T14:20:00Z',
  modelSize: 'demo-small',
  step: 2000,
  totalSteps: 2000,
  lastLoggedStep: 2000,
  trainLoss: 1.62,
  throughput: 43_000,
  checkpointCount: 3,
  checkpoints: [
    {
      name: 'last.pt',
      step: null,
      sizeMb: 48,
      savedAt: '2026-01-14T14:05:00Z',
      inS3: true,
      s3Key: 'demo/demo-0003/last.pt',
      sha384: hash(3),
    },
    {
      name: 'step_2000.pt',
      step: 2000,
      sizeMb: 48,
      savedAt: '2026-01-14T14:05:00Z',
      inS3: true,
      s3Key: 'demo/demo-0003/step_2000.pt',
      sha384: hash(3),
    },
    {
      name: 'step_1000.pt',
      step: 1000,
      sizeMb: 48,
      savedAt: '2026-01-14T11:30:00Z',
      inS3: true,
      s3Key: 'demo/demo-0003/step_1000.pt',
      sha384: hash(5),
    },
  ],
  uploads: {
    totalMb: 145,
    objects: 4,
    files: [
      { key: 'demo/demo-0003/run.yaml', size: '1 KB', sha384: hash(7) },
      { key: 'demo/demo-0003/last.pt', size: '48 MB', sha384: hash(3) },
    ],
  },
  storage: {
    bucket: 'demo-bucket',
    prefix: 'demo/',
    connected: true,
    nasPath: '/demo',
    nasUsedGb: 7.5,
    nasTotalGb: 50,
  },
  compute: {
    gpus: 4,
    samples: 230,
    driver: 'demo',
    hbmCapacityGb: 80,
    hbmUsedGb: 22,
    utilisationAvg: 81,
    utilisationLatest: 74,
    powerAvgW: 480,
    powerLimitPerGpuW: 500,
    latest: {
      utilisation: [82, 79, 77, 58],
      hbm: [24, 22, 21, 21],
      temperature: [51, 49, 48, 44],
      power: [132, 124, 121, 103],
    },
    perGpu: {
      0: { utilisationAvg: 86, hbmAvgGb: 23.5, maxTempC: 56, powerAvgW: 131 },
      1: { utilisationAvg: 83, hbmAvgGb: 22, maxTempC: 54, powerAvgW: 122 },
      2: { utilisationAvg: 82, hbmAvgGb: 21.4, maxTempC: 53, powerAvgW: 121 },
      3: { utilisationAvg: 73, hbmAvgGb: 21, maxTempC: 49, powerAvgW: 106 },
    },
  },
  series: {
    loss: along(2000, (t, i) =>
      i === 100 ? 1.62 : 1.6 + 6 * Math.exp(-t * 14) + 0.05 * wobble(i),
    ),
    learningRate: learningRate(2000),
    gradNorm: along(2000, (t, i) => 0.6 + 2.4 * Math.exp(-t * 9) + 0.15 * wobble(i)),
    throughput: along(2000, (t, i) => (t < 0.5 ? 64_000 : 41_000) + 2500 * wobble(i)),
    hbmUsedGb: along(100, (_, i) => 21.5 + 0.3 * wobble(i)),
    utilisation: along(100, (_, i) => 81 + 7 * wobble(i)),
  },
  evals: {
    leakage: { value: 'Pass', baseline: 'None', target: 'Pass', passed: true },
    heldOutMaskedLoss: {
      value: '1.71',
      baseline: '1.62 in training',
      target: 'Under 1.80',
      passed: true,
    },
    maskedRecovery: { value: '41% top-1', baseline: '28% top-1', target: 'Over 35%', passed: true },
    embeddingHealth: {
      value: 'Rank 61 of 256',
      baseline: 'None',
      target: 'Over 80',
      passed: false,
    },
  },
  alerts: [
    {
      title: 'GPU 3 is below the others',
      body: 'About 10 points under the average utilisation.',
      to: 'compute',
    },
  ],
};

export const demoRuns: RunInput[] = [
  {
    id: 'demo-0004',
    stage: 'running',
    source: 'demo',
    datasetId: 'demo-dataset-b',
    tokens: 600_000_000,
    files: 120,
    dataGb: 2.4,
    readyAt: '2026-01-15T09:00:00Z',
    startedAt: '2026-01-15T09:20:00Z',
    step: 700,
    totalSteps: 2000,
    checkpointCount: 1,
    series: { loss: along(700, (t, i) => 2 + 5.6 * Math.exp(-t * 5) + 0.06 * wobble(i), 36) },
  },
  finished,
  { id: 'demo-0002', stage: 'ready', source: 'demo', tokens: 0, readyAt: '2026-01-13T16:00:00Z' },
];
