import type { Alias, UserConfig } from 'vite';
import { describe, expect, it } from 'vitest';
import kiui from '../plugin';

const aliasFrom = () => {
  const config = (kiui().config as () => UserConfig)();
  const aliases = (config.resolve?.alias ?? []) as Alias[];
  expect(aliases).toHaveLength(1);
  return aliases[0]!;
};

describe('kiui vite plugin', () => {
  it('should map @kiui/button to kiui/button', () => {
    const { find, replacement } = aliasFrom();
    expect('@kiui/button'.replace(find, replacement)).toBe('kiui/button');
  });

  it('should leave other imports alone', () => {
    const { find } = aliasFrom();
    expect((find as RegExp).test('kiui/button')).toBe(false);
    expect((find as RegExp).test('@kiuix/button')).toBe(false);
  });
});
