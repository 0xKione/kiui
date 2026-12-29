// Turns `size-limit --json` into the comment CI leaves on a pull request: node tooling/size/size-report.ts size.json
// It prints nothing when no budget failed, so a failure elsewhere in verify leaves no comment.
// Node loads this file directly with type stripping: keep to erasable TS syntax and no local imports
import { readFileSync } from 'node:fs';

type Check = { name: string; passed?: boolean; size?: number; sizeLimit?: number };
/** size-limit prints an error instead of a list when .size-limit.ts throws */
export type SizeLimitOutput = Check[] | { error: string };

const kB = (bytes: number) => `${(bytes / 1000).toFixed(2)} kB`;

export const sizeReport = (output: SizeLimitOutput): string => {
  if (!Array.isArray(output)) {
    // Any other error, such as a dist/ that never built, isn't about budgets
    return /No size budget for .*/.exec(output.error)?.[0] ?? '';
  }
  const rows = output.flatMap(({ name, passed, size, sizeLimit }) =>
    passed === false && size !== undefined && sizeLimit !== undefined
      ? [`| ${name} | ${kB(size)} | ${kB(sizeLimit)} | +${kB(size - sizeLimit)} |`]
      : [],
  );
  if (rows.length === 0) {
    return '';
  }
  return [
    '**Over the size budget**',
    '',
    '| Entry | Size | Budget | Over by |',
    '|---|---|---|---|',
    ...rows,
    '',
    'If the extra size is worth it, raise the budget in `.size-limit.ts` in this PR and say why in the description.',
  ].join('\n');
};

if (import.meta.main) {
  const report = sizeReport(JSON.parse(readFileSync(process.argv[2]!, 'utf8')) as SizeLimitOutput);
  if (report) {
    console.log(report);
  }
}
