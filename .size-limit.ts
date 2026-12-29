// Size budgets: `pnpm check:size`, after `pnpm build`.
// Raising one belongs in the same PR as the change that needs it, with the reason in the description.
// Node loads this file with type stripping, so keep to erasable TypeScript syntax
import { existsSync, globSync, readFileSync } from 'node:fs';
import path from 'node:path';
import type { SizeLimitConfig } from 'size-limit';

/** Each entry's own code: the measured size plus 20%, rounded up to 0.25 kB */
const BUDGETS: Record<string, string> = {
  article: '0.25 kB',
  base: '6.25 kB',
  box: '0.5 kB',
  button: '1 kB',
  'button-group': '0.5 kB',
  card: '3 kB', // Link and Icon, for the title's link-out
  checkbox: '1.5 kB',
  'clickable-text': '1.25 kB',
  'copy-button': '2 kB',
  code: '0.5 kB',
  'code-block': '1.75 kB',
  compositions: '9.75 kB',
  container: '0.5 kB',
  core: '0.25 kB', // cn() has its own budget below
  'data-table': '1 kB',
  'description-list': '0.5 kB',
  dialog: '1 kB',
  disclosure: '0.5 kB',
  drawer: '3.5 kB',
  form: '0.5 kB',
  'form-checkbox': '1.75 kB',
  'form-field': '1.5 kB',
  'form-input': '2 kB',
  'form-select': '1.75 kB',
  'form-text-area': '2 kB',
  forms: '2.5 kB',
  gallery: '1 kB',
  grid: '0.5 kB',
  icon: '1 kB',
  image: '0.5 kB',
  input: '0.75 kB',
  label: '0.75 kB',
  link: '1 kB',
  list: '0.5 kB',
  menu: '3.75 kB',
  'modal-dialog': '3.25 kB',
  meter: '1.25 kB',
  nav: '0.25 kB',
  'nav-list': '1.75 kB',
  'nav-tabs': '1.75 kB',
  section: '0.25 kB',
  select: '0.75 kB',
  stack: '0.5 kB',
  status: '0.25 kB',
  table: '0.75 kB',
  tag: '0.5 kB',
  text: '0.75 kB',
  'test-utils/setup': '0.75 kB',
  'text-area': '1 kB',
  tracking: '0.5 kB',
  'visually-hidden': '0.25 kB',
};

const entries = globSync(['dist/*/index.js', 'dist/test-utils/*/index.js'], { cwd: import.meta.dirname })
  .map((file) => path.relative('dist', path.dirname(file)).split(path.sep).join('/'))
  .sort();
if (entries.length === 0) {
  throw new Error('dist/ is empty: run pnpm build first');
}

const missing = entries.filter((entry) => !(entry in BUDGETS));
if (missing.length > 0) {
  throw new Error(`No size budget for ${missing.join(', ')}: add one to BUDGETS in .size-limit.ts`);
}

// cn() has its own budget below, so entries leave it out
const sharedFile = /\/core\/cn\.js$/;
if (!existsSync(new URL('./dist/core/cn.js', import.meta.url))) {
  throw new Error('No dist/core/cn.js: the build moved cn(), so update sharedFile in .size-limit.ts');
}

const { dependencies } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as {
  dependencies: Record<string, string>;
};

/** size-limit's own `external`, which holds peer dependencies and `ignore`, plus cn() */
const withoutCn = (config: { external?: RegExp }) => ({ ...config, external: [config.external, sharedFile] });

export default [
  ...entries.map((entry) => ({
    name: `@kiui/react/${entry}`,
    path: `dist/${entry}/index.js`,
    limit: BUDGETS[entry],
    ignore: Object.keys(dependencies),
    modifyRolldownConfig: withoutCn,
  })),
  { name: 'cn(), shared by every component', path: 'src/core/cn.ts', limit: '5.25 kB' },
  { name: 'An app that uses only Button', path: 'dist/button/index.js', limit: '6.25 kB' },
] satisfies SizeLimitConfig;
