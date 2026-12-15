// Size budgets: `pnpm check:size`, after `pnpm build`.
// Raising one belongs in the same PR as the change that needs it, with the reason in the description.
// Node loads this file with type stripping, so keep to erasable TypeScript syntax
import { readdirSync, readFileSync } from 'node:fs';
import type { SizeLimitConfig } from 'size-limit';

/** Each entry's own code: the measured size plus 20%, rounded up to 0.25 kB */
const BUDGETS: Record<string, string> = {
  base: '3.25 kB',
  box: '0.5 kB',
  button: '1 kB',
  'button-group': '0.5 kB',
  card: '1.25 kB',
  checkbox: '0.5 kB',
  'clickable-text': '1.25 kB',
  compositions: '3 kB',
  form: '0.5 kB',
  'form-checkbox': '1.75 kB',
  'form-field': '1.5 kB',
  'form-input': '2 kB',
  'form-select': '1.75 kB',
  'form-text-area': '2 kB',
  forms: '2.5 kB',
  icon: '1 kB',
  input: '0.75 kB',
  label: '0.75 kB',
  link: '1 kB',
  select: '0.75 kB',
  stack: '0.5 kB',
  tag: '0.5 kB',
  text: '0.75 kB',
  'text-area': '1 kB',
  tracking: '0.5 kB',
};

const dist = new URL('./dist/', import.meta.url);
const files = readdirSync(dist, { withFileTypes: true });
const entries = files.filter((file) => file.isDirectory()).map((file) => file.name);

const missing = entries.filter((entry) => !(entry in BUDGETS));
if (missing.length > 0) throw new Error(`No size budget for ${missing.join(', ')}: add one to BUDGETS in .size-limit.ts`);

// cn() has its own budget below, so entries leave its chunk out. tsdown names that chunk
const sharedChunk = /\/cn-[^/]+\.js$/;
if (!files.some((file) => sharedChunk.test(`/${file.name}`))) {
  throw new Error('No cn-<hash>.js in dist/: tsdown renamed the shared chunk, so update sharedChunk in .size-limit.ts');
}

const { dependencies } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as {
  dependencies: Record<string, string>;
};

/** size-limit's own `external`, which holds peer dependencies and `ignore`, plus the shared chunk */
const withoutSharedChunk = (config: { external?: RegExp }) => ({ ...config, external: [config.external, sharedChunk] });

export default [
  ...entries.map((entry) => ({
    name: `@kiui/react/${entry}`,
    path: `dist/${entry}/index.js`,
    limit: BUDGETS[entry],
    ignore: Object.keys(dependencies),
    modifyRolldownConfig: withoutSharedChunk,
  })),
  { name: 'cn(), shared by every component', path: 'src/core/cn.ts', limit: '5.25 kB' },
  { name: 'An app that uses only Button', path: 'dist/button/index.js', limit: '6.25 kB' },
] satisfies SizeLimitConfig;
