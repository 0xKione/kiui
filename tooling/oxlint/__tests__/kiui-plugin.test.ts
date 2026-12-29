import { RuleTester } from 'oxlint/plugins-dev';
import { describe, expect, it } from 'vitest';
import { isBarrel, rawClassProblem, rules, utilityOf } from '../kiui-plugin';

// RuleTester names each case after its code; prefix them so every test reads as a requirement.
// The assertions run inside RuleTester, which oxlint's vitest rules can't see
RuleTester.describe = describe;
// oxlint-disable-next-line vitest/expect-expect
RuleTester.it = (name, fn) => it(`should lint as expected: ${name}`, fn);

const ROOT = '/repo';
const tester = new RuleTester({ cwd: ROOT });
const file = (rel: string) => `${ROOT}/${rel}`;

describe('utilityOf', () => {
  it('should strip plain and bracketed variants', () => {
    expect(utilityOf('hover:bg-primary')).toBe('bg-primary');
    expect(utilityOf('[&>svg]:size-4')).toBe('size-4');
    expect(utilityOf('data-[state=open]:md:bg-muted')).toBe('bg-muted');
    expect(utilityOf('bg-[url(a:b)]')).toBe('bg-[url(a:b)]');
  });
});

describe('rawClassProblem', () => {
  it('should flag palette colors, with or without opacity', () => {
    for (const cls of ['bg-blue-500', 'text-red-600/80', 'hover:border-zinc-50', 'text-white', 'ring-black', '-shadow-slate-950']) {
      expect({ cls, problem: rawClassProblem(cls) }).toEqual({ cls, problem: 'palette' });
    }
  });

  it('should flag arbitrary values', () => {
    for (const cls of ['bg-[#1a73e8]', 'w-[13px]', 'hover:bg-(--brand)', '[mask-type:luminance]']) {
      expect({ cls, problem: rawClassProblem(cls) }).toEqual({ cls, problem: 'arbitrary' });
    }
  });

  it('should allow semantic tokens, opacity suffixes and bracketed variants', () => {
    for (const cls of ['bg-primary', 'hover:bg-primary/90', 'text-muted-foreground', '[&>svg]:size-4', 'data-[state=open]:bg-muted', 'aria-[invalid=true]:border-danger', 'bg-transparent', 'text-current', 'px-4', 'blue-500']) {
      expect({ cls, problem: rawClassProblem(cls) }).toEqual({ cls, problem: undefined });
    }
  });
});

describe('isBarrel', () => {
  it('should treat group index files and src/forms as barrels', () => {
    expect(isBarrel('src/base/index.ts')).toBe(true);
    expect(isBarrel('src/forms/index.ts')).toBe(true);
    expect(isBarrel('src/forms/extra.ts')).toBe(true);
  });

  it('should not treat component index files or tests as barrels', () => {
    expect(isBarrel('src/base/button/index.ts')).toBe(false);
    expect(isBarrel('src/forms/__tests__/forms.test.ts')).toBe(false);
    expect(isBarrel('src/forms/__stories__/Forms.stories.tsx')).toBe(false);
  });
});

tester.run('no-raw-tailwind-in-cva', rules['no-raw-tailwind-in-cva'], {
  valid: [
    "cva('bg-primary text-primary-foreground hover:bg-primary/90')",
    "cva('[&>svg]:size-4 data-[state=open]:bg-muted', { variants: { size: { sm: 'h-8 px-3' } } })",
    "cva('', { variants: { variant: { ghost: 'hover:bg-muted' } }, compoundVariants: [{ variant: 'ghost', class: 'text-foreground' }] })",
    "clsx('bg-blue-500')", // only cva() calls are checked
  ],
  invalid: [
    { code: "cva('bg-blue-500')", errors: [{ messageId: 'palette' }] },
    { code: "cva('', { variants: { tone: { info: 'text-red-600/80' } } })", errors: [{ messageId: 'palette' }] },
    { code: "cva('bg-[#1a73e8] text-white')", errors: [{ messageId: 'arbitrary' }, { messageId: 'palette' }] },
    { code: "cva('', { compoundVariants: [{ size: 'lg', className: 'w-[13px]' }] })", errors: [{ messageId: 'arbitrary' }] },
    { code: 'cva(`h-10 ${x} bg-sky-400`)', errors: [{ messageId: 'palette' }] },
  ],
});

tester.run('layer-boundaries', rules['layer-boundaries'], {
  valid: [
    { code: "import { cn } from '../../core';", filename: file('src/base/button/Button.tsx') },
    { code: "import { buttonVariants } from '../button';", filename: file('src/base/link/Link.tsx') },
    { code: "import { Input } from '../../base/input';", filename: file('src/compositions/form-field/FormField.tsx') },
    { code: "export * from './form-field';", filename: file('src/compositions/index.ts') },
    { code: "export { Input } from '../base/input';\nexport { FormField } from '../compositions/form-field';", filename: file('src/forms/index.ts') },
    { code: "import { clsx } from 'clsx';", filename: file('src/core/cn.ts') },
    { code: "import { Div } from '../../../test-utils/div';", filename: file('src/base/button/__tests__/Button.test.tsx') },
    { code: "import { FormField } from '../../../compositions/form-field';", filename: file('src/base/button/__stories__/Button.stories.tsx') },
  ],
  invalid: [
    { code: "import { FormField } from '../../compositions/form-field';", filename: file('src/base/input/Input.tsx'), errors: [{ messageId: 'forbidden' }] },
    { code: "import { observeTracking } from '../tracking';", filename: file('src/base/index.ts'), errors: [{ messageId: 'forbidden' }] },
    { code: "export * from '../../forms';", filename: file('src/compositions/card/index.ts'), errors: [{ messageId: 'forbidden' }] },
    { code: "import { Button } from '../base/button';", filename: file('src/core/x.ts'), errors: [{ messageId: 'forbidden' }] },
    { code: "const m = import('../../tracking/observe-tracking');", filename: file('src/compositions/card/Card.tsx'), errors: [{ messageId: 'forbidden' }] },
    { code: "import x from '../../../test-utils/x';", filename: file('src/base/button/Button.tsx'), errors: [{ messageId: 'outsideSrc' }] },
    { code: "import { cn } from '../core';", filename: file('src/widgets/thing.ts'), errors: [{ messageId: 'unknownLayer' }] },
  ],
});

tester.run('barrel-reexport-only', rules['barrel-reexport-only'], {
  valid: [
    { code: 'export {};', filename: file('src/base/index.ts') },
    { code: "export * from './button';\nexport { Link, type LinkProps } from './link';", filename: file('src/base/index.ts') },
    { code: 'export const helper = 1;', filename: file('src/base/button/index.ts') },
  ],
  invalid: [
    { code: 'export const x = 1;', filename: file('src/compositions/index.ts'), errors: [{ messageId: 'notReexport' }] },
    { code: "import { Input } from '../base/input';\nexport { Input };", filename: file('src/forms/index.ts'), errors: [{ messageId: 'notReexport' }, { messageId: 'notReexport' }] },
  ],
});
