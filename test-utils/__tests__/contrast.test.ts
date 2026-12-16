import { describe, expect, it } from 'vitest';
import { contrast, cssBlock, declarations, resolveColor, tint } from '../contrast';

const color = (value: string) => resolveColor(value, {});

describe('contrast', () => {
  it('should match known WCAG ratios', () => {
    expect(contrast(color('black'), color('white'))).toBeCloseTo(21, 1);
    expect(contrast(color('#767676'), color('#ffffff'))).toBeCloseTo(4.54, 2);
    expect(contrast(color('#ffffff'), color('#767676'))).toBeCloseTo(4.54, 2);
  });

  it('should follow var() and mix in oklab, as Chromium does', () => {
    const theme = { '--a': 'var(--b)', '--b': '#8b5cf6', '--text': 'oklch(0.96 0 0)' };
    const mixed = resolveColor('color-mix(in oklab, var(--a) 70%, var(--text))', theme);
    expect(contrast(mixed, color('#a68ef8'))).toBeCloseTo(1, 1);
  });

  it('should blend a tint into its background', () => {
    expect(contrast(tint(color('black'), 0, color('white')), color('white'))).toBeCloseTo(1, 5);
    expect(contrast(tint(color('black'), 0.5, color('white')), color('#808080'))).toBeCloseTo(1, 1);
  });

  it('should refuse a color it cannot read, or a token the theme lacks', () => {
    expect(() => color('hsl(0 0% 0%)')).toThrow("Can't read the color");
    expect(() => color('var(--missing)')).toThrow('The theme has no --missing');
  });
});

describe('cssBlock', () => {
  it('should give the declarations of one block, without its comments', () => {
    const css = '.a {\n  --x: 1;\n}\n.b {\n  /* not: this; */\n  --x: 2; /* or: this; */\n  --y: 3;\n}\n';
    expect(declarations(cssBlock(css, '.b'))).toEqual({ '--x': '2', '--y': '3' });
    expect(() => cssBlock(css, '.c')).toThrow('No .c block');
  });
});
