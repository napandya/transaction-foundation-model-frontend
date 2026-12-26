import { z } from 'zod';

// The contract with the backend. Responses are checked against it, so a changed field fails with a
// clear message instead of showing a wrong number. A missing value reads as null: "not reported".
const num = z.number().nullable().default(null);
const text = z.string().nullable().default(null);
const point = z.tuple([z.number(), z.number()]);
const series = z.array(point).nullable().default(null);
const perGpu = z.array(z.number()).nullable().default(null);

const evalResult = z.object({
  value: text,
  baseline: text,
  target: text,
  passed: z.boolean().nullable().default(null),
});

const alert = z.object({
  title: z.string(),
  body: z.string(),
  to: z.enum(['training', 'compute', 'checkpoints', 'data', 'evals']).nullable().default(null),
});

const checkpoint = z.object({
  name: z.string(),
  step: num,
  sizeMb: num,
  savedAt: text,
  inS3: z.boolean().default(false),
  s3Key: text,
  sha384: text,
});

export const runSchema = z.object({
  id: z.string().min(1),
  stage: z.enum(['ready', 'running', 'trained', 'uploaded', 'failed']),
  source: z.string(),
  datasetId: text,
  tokens: num,
  files: num,
  dataGb: num,
  readyAt: text,
  startedAt: text,
  trainedAt: text,
  uploadedAt: text,
  modelSize: text,
  step: num,
  totalSteps: num,
  lastLoggedStep: num,
  trainLoss: num,
  throughput: num,
  checkpointCount: z.number().default(0),
  checkpoints: z.array(checkpoint).default([]),
  uploads: z
    .object({
      totalMb: z.number(),
      objects: z.number(),
      files: z
        .array(z.object({ key: z.string(), size: z.string(), sha384: z.string() }))
        .default([]),
    })
    .nullable()
    .default(null),
  storage: z
    .object({
      bucket: z.string(),
      prefix: z.string(),
      connected: z.boolean(),
      nasPath: z.string(),
      nasUsedGb: z.number(),
      nasTotalGb: z.number(),
    })
    .nullable()
    .default(null),
  compute: z
    .object({
      gpus: z.number(),
      samples: z.number(),
      driver: z.string(),
      hbmCapacityGb: z.number(),
      hbmUsedGb: z.number(),
      utilisationAvg: z.number(),
      utilisationLatest: z.number(),
      powerAvgW: z.number(),
      powerLimitPerGpuW: z.number(),
      latest: z.object({ utilisation: perGpu, hbm: perGpu, temperature: perGpu, power: perGpu }),
      perGpu: z
        .record(
          z.string(),
          z.object({ utilisationAvg: num, hbmAvgGb: num, maxTempC: num, powerAvgW: num }),
        )
        .default({}),
    })
    .nullable()
    .default(null),
  series: z
    .object({
      loss: series,
      learningRate: series,
      gradNorm: series,
      throughput: series,
      hbmUsedGb: series,
      utilisation: series,
    })
    .prefault({}),
  evals: z.record(z.string(), evalResult).default({}),
  alerts: z.array(alert).default([]),
});

export const runsSchema = z.array(runSchema);
export type Run = z.output<typeof runSchema>;
export type RunInput = z.input<typeof runSchema>;
export type Point = z.output<typeof point>;
export type EvalResult = z.output<typeof evalResult>;
export type Alert = z.output<typeof alert>;
