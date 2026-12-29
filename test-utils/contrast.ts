// test-utils/contrast.ts: works out a theme's colors and their WCAG contrast, the way a browser does.
// It knows only what theme.css uses: hex, oklch(), black, white, var() and color-mix(in oklab)

/** A block's declarations, such as { '--color-border': 'oklch(0.92 0 0)' } */
export type Declarations = Record<string, string>;

/** Lightness, then the green-red and blue-yellow axes */
export type Oklab = readonly [l: number, a: number, b: number];

type Rgb = readonly [r: number, g: number, b: number];

/** The text of the block that follows a header, such as `@theme`, braces left out */
export const cssBlock = (css: string, header: string) => {
  const start = css.indexOf(`${header} {`);
  if (start === -1) {
    throw new Error(`No ${header} block`);
  }
  const end = css.indexOf('\n}', start);
  if (end === -1) {
    throw new Error(`The ${header} block has no end`);
  }
  return css.slice(start + header.length + 2, end);
};

export const declarations = (block: string): Declarations =>
  Object.fromEntries(
    [...block.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([\w-]+)\s*:\s*([^;]+);/g)].map((match) => [
      match[1]!,
      match[2]!.trim(),
    ]),
  );

const toLinear = (channel: number) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
const toGamma = (channel: number) => (channel <= 0.0031308 ? channel * 12.92 : 1.055 * channel ** (1 / 2.4) - 0.055);

/** From linear sRGB. The constants are from https://bottosson.github.io/posts/oklab */
const rgbToOklab = ([r, g, b]: Rgb): Oklab => {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
};

/** To linear sRGB, with anything a screen can't show clipped to what it can */
const oklabToRgb = ([lightness, a, b]: Oklab): Rgb => {
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const clip = (channel: number) => Math.min(1, Math.max(0, channel));
  return [
    clip(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    clip(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    clip(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
};

/** Splits on commas that aren't inside parentheses */
const splitArgs = (args: string) => args.split(/,(?![^(]*\))/).map((arg) => arg.trim());

/** A color value, with each var() looked up in the theme */
export const resolveColor = (value: string, theme: Declarations): Oklab => {
  if (value === 'black') {
    return [0, 0, 0];
  }
  if (value === 'white') {
    return [1, 0, 0];
  }

  const hex = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(value);
  if (hex) {
    const [r, g, b] = hex.slice(1).map((channel) => toLinear(parseInt(channel, 16) / 255));
    return rgbToOklab([r!, g!, b!]);
  }

  const oklch = /^oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)$/.exec(value);
  if (oklch) {
    const [lightness, chroma, hue] = oklch.slice(1).map(Number);
    const angle = (hue! * Math.PI) / 180;
    return [lightness!, chroma! * Math.cos(angle), chroma! * Math.sin(angle)];
  }

  const name = /^var\((--[\w-]+)\)$/.exec(value)?.[1];
  if (name) {
    const next = theme[name];
    if (!next) {
      throw new Error(`The theme has no ${name}`);
    }
    return resolveColor(next, theme);
  }

  const mix = /^color-mix\(in oklab, (.+)\)$/.exec(value)?.[1];
  if (mix) {
    const [first, second] = splitArgs(mix);
    const weighted = /^(.+) ([\d.]+)%$/.exec(first ?? '');
    if (weighted && second) {
      const weight = Number(weighted[2]) / 100;
      const from = resolveColor(weighted[1]!, theme);
      const to = resolveColor(second, theme);
      const at = (axis: 0 | 1 | 2) => from[axis] * weight + to[axis] * (1 - weight);
      return [at(0), at(1), at(2)];
    }
  }

  throw new Error(`Can't read the color ${value}`);
};

/** What shows when a color at some opacity sits on a background, such as bg-tone/5 */
export const tint = (color: Oklab, opacity: number, background: Oklab): Oklab => {
  // Browsers blend transparency in gamma-encoded sRGB
  const top = oklabToRgb(color).map(toGamma);
  const [r, g, b] = oklabToRgb(background).map((channel, index) =>
    toLinear(top[index]! * opacity + toGamma(channel) * (1 - opacity)),
  );
  return rgbToOklab([r!, g!, b!]);
};

const luminance = (color: Oklab) => {
  const [r, g, b] = oklabToRgb(color);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** The WCAG contrast ratio, from 1 to 21 */
export const contrast = (first: Oklab, second: Oklab) => {
  const [dark, light] = [luminance(first), luminance(second)].sort((a, b) => a - b);
  return (light! + 0.05) / (dark! + 0.05);
};
