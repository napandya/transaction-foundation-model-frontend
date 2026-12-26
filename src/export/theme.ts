import type { Slide } from './slides';

export interface DocInfo {
  classification: string;
  title: string;
}
export type Maker = (slides: Slide[], info: DocInfo) => Promise<Blob>;

export const BG = '050A1C',
  BLUE = '2457D6',
  GREY = '46517A',
  LINE = 'D5DCEF';
export const size = (n: number) => (n > 6 ? 16 : n > 4 ? 20 : 24);
