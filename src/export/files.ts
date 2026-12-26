import type { Format } from './slides';
import type { Maker } from './theme';

// The export code and its libraries load only when someone creates a file.
export const makers: Record<Format, Maker> = {
  pptx: async (...a) => (await import('./pptx')).makePptx(...a),
  pdf: async (...a) => (await import('./pdf')).makePdf(...a),
  html: async (...a) => (await import('./html')).makeHtml(...a),
};

export const errorText = (e: unknown) => (e instanceof Error ? e.message : 'something went wrong');

export function save(blob: Blob, name: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}
