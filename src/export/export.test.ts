import { describe, expect, it } from 'vitest';
import { demoRuns } from '../data/demo-runs';
import { runsSchema } from '../data/schema';
import { makers } from './files';
import { AUDIENCES, buildSlides, SOURCES, type Audience, type Source } from './slides';

const runs = runsSchema.parse(demoRuns);
const info = { classification: '[Classification]', title: 'Test' };
const read = (b: Blob) =>
  new Promise<string>((done) => {
    const r = new FileReader();
    r.onload = () => done(r.result as string);
    r.readAsText(b);
  });

describe('buildSlides', () => {
  const cases = runs.flatMap((run) =>
    (Object.keys(SOURCES) as Source[]).flatMap((source) =>
      (Object.keys(AUDIENCES) as Audience[]).map((audience) => ({
        run,
        id: run.id,
        source,
        audience,
      })),
    ),
  );
  it.each(cases)(
    '$id, $source, $audience has no gaps and ends with its source',
    ({ run, source, audience }) => {
      const slides = buildSlides(run, { source, audience });
      expect(slides.length).toBeGreaterThan(1);
      expect(slides.at(-1)?.title).toBe('Source');
      expect(JSON.stringify(slides)).not.toMatch(/undefined|NaN|null/);
    },
  );
});

describe('files', () => {
  it('escapes text in the HTML deck', async () => {
    const html = await read(
      await makers.html([{ title: '<img src=x onerror=alert(1)>', points: ['a & b'] }], info),
    );
    expect(html).toContain('&lt;img src=x');
    expect(html).toContain('a &amp; b');
    expect(html).not.toContain('<img');
  });
  it('makes a PDF', async () => {
    const run = runs[1];
    if (!run) throw new Error('no demo run');
    expect(await read(await makers.pdf(buildSlides(run), info))).toMatch(/^%PDF-/);
  });
});
