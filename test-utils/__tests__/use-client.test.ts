import { globSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// What React only allows in a client component: hooks, event handlers, and a function as a child.
// useId is the exception: React allows it in a server component, so Meter can stay one
const CLIENT_ONLY = [/\buse(?!Id\()[A-Z]\w*\(/, /\son[A-Z]\w*=\{/, /^\s*\{\(?\w+\)? =>/m];

const components = globSync('src/{base,compositions}/**/*.tsx')
  // Component files are PascalCase. useField.tsx only runs inside one
  .filter((file) => /\/[A-Z]\w*\.tsx$/.test(file) && !/__(tests|stories)__/.test(file))
  .map((file) => [file, readFileSync(file, 'utf8')] as const);

const filesWhere = (matches: (source: string) => boolean) =>
  components.filter(([, source]) => matches(source)).map(([file]) => file).sort();

describe("'use client'", () => {
  it('should be on every component that needs the browser, and on no other', () => {
    const needed = filesWhere((source) => CLIENT_ONLY.some((pattern) => pattern.test(source)));
    expect(needed.length).toBeGreaterThan(0);
    expect(filesWhere((source) => source.startsWith("'use client';\n"))).toEqual(needed);
  });

  it('should leave variants callable from a server component', () => {
    expect(filesWhere((source) => source.startsWith("'use client';\n") && /\bcva\(/.test(source))).toEqual([]);
  });
});
