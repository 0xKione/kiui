import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contrast, cssBlock, declarations, resolveColor, tint, type Declarations } from '../../../test-utils/contrast';

const themeCss = readFileSync('src/theme/theme.css', 'utf8');
const storybookCss = readFileSync('.storybook/themes.css', 'utf8');
const readme = readFileSync('README.md', 'utf8');

const DARK = "[data-theme='dark']";
const light = declarations(cssBlock(themeCss, '@theme'));

const themes: [name: string, theme: Declarations][] = [
  ['light', light],
  ['dark', { ...light, ...declarations(cssBlock(readme, DARK)) }],
  ['acme', { ...light, ...declarations(cssBlock(storybookCss, "[data-theme='acme']")) }],
];

/** Each tone-* utility, and the variables it sets */
const tones = [...themeCss.matchAll(/@utility tone-([\w-]+) \{/g)].map((match): [string, Declarations] => [
  match[1]!,
  declarations(cssBlock(themeCss, `@utility tone-${match[1]}`)),
]);

// tertiary is for placeholders and decoration, so it doesn't have to read as text
const textTones = tones.filter(([name]) => name !== 'tertiary');

const SURFACES = ['background', 'surface', 'surface-raised', 'surface-sunken'];

/** The opacity of Tag's fill, and of an outline Button's on hover */
const TINT = 0.05;

const token = (name: string, theme: Declarations) => resolveColor(`var(--color-${name})`, theme);

/** What a text-* class uses, when the theme has a text color of that name */
const textToken = (name: string, theme: Declarations) => resolveColor(`var(--text-color-${name})`, theme);

/** The pairs that fall short, as 'danger on surface: 4.21', so a failure names each one */
const tooLow = (minimum: number, pairs: [label: string, ratio: number][]) =>
  pairs.filter(([, ratio]) => ratio < minimum).map(([label, ratio]) => `${label}: ${ratio.toFixed(2)}`);

describe('theme.css', () => {
  it('should have all ten tones', () => {
    expect(tones.map(([name]) => name)).toEqual([
      'brand-primary', 'brand-secondary', 'brand-tertiary', 'brand-accent', 'primary', 'secondary', 'tertiary',
      'confirm', 'warning', 'danger',
    ]);
  });

  it("should keep the README's dark theme the same as Storybook's", () => {
    expect(cssBlock(readme, DARK)).toBe(cssBlock(storybookCss, DARK));
  });
});

describe.each(themes)('the %s theme', (_, theme) => {
  it("should give every tone's text 4.5:1 on each surface, and over a Tag's tint", () => {
    const pairs = textTones.flatMap(([name, tone]) =>
      SURFACES.flatMap((surface): [string, number][] => {
        const vars = { ...theme, ...tone };
        const text = textToken('tone', vars);
        const background = token(surface, vars);
        return [
          [`${name} on ${surface}`, contrast(text, background)],
          [`${name} on its tint over ${surface}`, contrast(text, tint(token('tone', vars), TINT, background))],
        ];
      }),
    );
    expect(tooLow(4.5, pairs)).toEqual([]);
  });

  it("should give links, and a ghost Button's text on hover, 4.5:1 on each surface", () => {
    const pairs = SURFACES.flatMap((surface): [string, number][] => {
      const background = token(surface, theme);
      return [
        [`link on ${surface}`, contrast(token('link', theme), background)],
        ...textTones.map(([name, tone]): [string, number] => [
          `${name} hover on ${surface}`,
          contrast(textToken('tone-hover', { ...theme, ...tone }), background),
        ]),
      ];
    });
    expect(tooLow(4.5, pairs)).toEqual([]);
  });

  it('should give every foreground 4.5:1 on its tone, and on its hover color', () => {
    const pairs = tones.flatMap(([name, tone]): [string, number][] => {
      const vars = { ...theme, ...tone };
      const foreground = token('tone-foreground', vars);
      return [
        [name, contrast(foreground, token('tone', vars))],
        [`${name} hover`, contrast(foreground, token('tone-hover', vars))],
      ];
    });
    expect(tooLow(4.5, pairs)).toEqual([]);
  });

  it("should give Meter's fill 3:1 on its track", () => {
    const pairs = tones.map(([name, tone]): [string, number] => {
      const vars = { ...theme, ...tone };
      return [`${name} on muted`, contrast(textToken('tone', vars), token('muted', vars))];
    });
    expect(tooLow(3, pairs)).toEqual([]);
  });

  // In a DescriptionList or a stacked Table, on any surface
  it('should give secondary text 4.5:1 on each surface', () => {
    const pairs = SURFACES.map((surface): [string, number] => [
      `secondary on ${surface}`,
      contrast(token('secondary', theme), token(surface, theme)),
    ]);
    expect(tooLow(4.5, pairs)).toEqual([]);
  });

  it('should give control borders 3:1 on the page and on a surface', () => {
    const pairs = ['background', 'surface'].map((surface): [string, number] => [
      `input on ${surface}`,
      contrast(token('input', theme), token(surface, theme)),
    ]);
    expect(tooLow(3, pairs)).toEqual([]);
  });

  it('should give the focus ring 3:1 on each surface', () => {
    const pairs = SURFACES.map((surface): [string, number] => [
      `ring on ${surface}`,
      contrast(token('ring', theme), token(surface, theme)),
    ]);
    expect(tooLow(3, pairs)).toEqual([]);
  });
});
