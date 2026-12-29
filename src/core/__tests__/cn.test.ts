import { globSync, readFileSync } from 'node:fs';
import { getDefaultConfig, twMerge } from 'tailwind-merge';
import { describe, expect, it } from 'vitest';
import { cn } from '../cn';

/** Whether a merge function knows a class: one it knows replaces itself */
const knows = (merge: (classes: string) => string, cls: string) => merge(`${cls} ${cls}`) === cls;

/** Every string in KiUI's components, split into words. Only some of them are classes */
const words = new Set(
  globSync('src/{base,compositions}/**/*.{ts,tsx}')
    .filter((file) => !/__(tests|stories)__/.test(file))
    .flatMap((file) => [...readFileSync(file, 'utf8').matchAll(/(['"`])((?:(?!\1)[^\n])*)\1/g)])
    .flatMap((match) => match[2]!.split(/\s+/)),
);

/** The words that are Tailwind classes. The full tailwind-merge config decides, so a class ours misses still counts */
const kiuiClasses = [...words].filter((word) => /^[a-z]/.test(word) && knows(twMerge, word));

/** Values that tailwind-merge tells apart by their shape, such as a length from a color */
const VALUES = [
  '2', '1/2', '50%', 'sm', '2xl', 'red-500', 'brand', '[3px]', '[#fff]', '[url(a.png)]', '[0_1px_2px_red]',
  '[length:3px]', '[position:top]', '(--x)', '(length:--x)', '(color:--x)', '(image:--x)', '(position:--x)',
];

const fullConfig = getDefaultConfig();

type Validator = ((value: string) => boolean) & { isThemeGetter?: undefined };
type ThemeGetter = ((theme: typeof fullConfig.theme) => readonly Definition[]) & { isThemeGetter: true };
type Definition = string | Validator | ThemeGetter | readonly Definition[] | { readonly [part: string]: readonly Definition[] };

/** Classes from one part of tailwind-merge's config: each name it lists, and each of VALUES its patterns accept */
const samples = (definition: Definition, prefix = ''): string[] => {
  const join = (part: string) => [prefix, part].filter(Boolean).join('-');
  if (typeof definition === 'string') {
    return [join(definition)];
  }
  if (typeof definition === 'function') {
    if (definition.isThemeGetter) {
      return samples(definition(fullConfig.theme), prefix);
    }
    return VALUES.filter(definition).map(join);
  }
  if (Array.isArray(definition)) {
    return definition.flatMap((part: Definition) => samples(part, prefix));
  }
  return Object.entries(definition).flatMap(([part, values]) => samples(values as Definition, join(part)));
};

/** A caller's classes: samples of every group in the full config, not only the ones KiUI uses */
const callerClasses = [
  ...new Set(Object.values(fullConfig.classGroups).flatMap((group) => samples(group as readonly Definition[]))),
];

describe('cn', () => {
  it('should let a later class win a tailwind conflict', () => {
    expect(cn('px-2', 'px-4')).toBe('px-4');
  });

  it('should drop falsy values', () => {
    expect(cn('a', false, undefined, null, 'b')).toBe('a b');
  });

  it('should know every Tailwind class KiUI writes', () => {
    expect(kiuiClasses.length).toBeGreaterThan(80);
    expect(kiuiClasses.filter((cls) => !knows(cn, cls))).toEqual([]);
  });

  it('should have enough caller classes to compare with', () => {
    expect(callerClasses.length).toBeGreaterThan(1000);
  });

  // One test for each class, so a failure names it and lists only its own pairs
  it.each(kiuiClasses)('should let a caller class replace %s the way the full tailwind-merge does', (own) => {
    const variant = /^.*:/.exec(own)?.[0] ?? '';
    const different = callerClasses
      .map((caller) => `${own} ${variant}${caller}`)
      .filter((classes) => cn(classes) !== twMerge(classes));
    expect(different).toEqual([]);
  });

  it("should replace KiUI's tone with a caller's", () => {
    expect(cn('bg-tone tone-brand-primary', 'tone-danger')).toBe('bg-tone tone-danger');
  });

  // tailwind-merge doesn't know KiUI's grid-fit-*, so the tests above can't cover it
  it('should let grid-fit and grid-cols replace each other', () => {
    expect(cn('grid-fit-xs', 'grid-cols-3')).toBe('grid-cols-3');
    expect(cn('grid-cols-3', 'grid-fit-xs')).toBe('grid-fit-xs');
  });

  it("should replace a size from Tailwind's scale with one from an app's theme", () => {
    expect(cn('p-4', 'p-page')).toBe('p-page');
  });
});
