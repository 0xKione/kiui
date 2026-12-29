// Checks that the build kept 'use client': `pnpm check:client`, after `pnpm build`.
// Without it a Next.js app can't use those components on a server page, and nothing else here would notice.
// Node loads this file directly with type stripping: keep to erasable TS syntax and no local imports
import { existsSync, globSync, readFileSync } from 'node:fs';

const isClient = (file: string) => /^['"]use client['"]/.test(readFileSync(file, 'utf8'));

const inSource = globSync('src/**/*.{ts,tsx}')
  .filter((file) => !/__(tests|stories)__/.test(file) && isClient(file))
  .map((file) => file.replace(/^src/, 'dist').replace(/\.tsx?$/, '.js'));
const lost = inSource.filter((file) => !existsSync(file) || !isClient(file));
const extra = globSync('dist/**/*.js').filter((file) => isClient(file) && !inSource.includes(file));

for (const file of lost) {
  console.error(`${file} is missing 'use client', which its source has: check unbundle in tsdown.config.ts`);
}
for (const file of extra) {
  console.error(`${file} has 'use client', which its source doesn't`);
}
if (inSource.length === 0) {
  console.error("No file in src/ has 'use client'");
}
if (lost.length > 0 || extra.length > 0 || inSource.length === 0) {
  process.exit(1);
}
console.log(`'use client' kept in ${inSource.length} files`);
