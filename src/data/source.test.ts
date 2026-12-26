import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const answer = (body: unknown, status = 200) =>
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve(new Response(JSON.stringify(body), { status }))),
  );

describe('loadRuns from the API', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv('VITE_API_BASE_URL', '/api/v1/');
  });
  afterEach(() => vi.unstubAllEnvs());

  it('fills in what a run does not report', async () => {
    answer([{ id: 'a', stage: 'ready', source: 's3' }]);
    const { loadRuns, dataNotice } = await import('./source');
    expect(dataNotice).toBeNull();
    expect((await loadRuns())[0]).toMatchObject({
      id: 'a',
      tokens: null,
      checkpoints: [],
      series: { loss: null },
    });
    expect(fetch).toHaveBeenCalledWith('/api/v1/runs', expect.anything());
  });
  it('says which field is wrong', async () => {
    answer([{ id: 'a', stage: 'ready', source: 's3', tokens: 'many' }]);
    const { loadRuns } = await import('./source');
    await expect(loadRuns()).rejects.toThrow(/tokens/);
  });
  it('reports a failed request', async () => {
    answer({}, 503);
    const { loadRuns } = await import('./source');
    await expect(loadRuns()).rejects.toThrow('The run service answered 503.');
  });
});
