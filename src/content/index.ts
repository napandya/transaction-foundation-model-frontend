import { defaults } from './defaults';
import type { Content } from './types';

// Put private wording in src/content/program.local.ts. Git ignores *.local.ts files, so it stays off
// GitHub, but it does end up in any bundle built on a machine that has the file.
const local = Object.values(
  import.meta.glob<{ content: Partial<Content> }>('./program.local.ts', { eager: true }),
)[0]?.content;

export const { program, teams, brief }: Content = { ...defaults, ...local };
export { examples, resources } from './learning';
