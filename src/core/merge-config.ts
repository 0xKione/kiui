// src/core/merge-config.ts: the part of tailwind-merge's default config that KiUI's own classes need.
// The definitions come from tailwind-merge (MIT, https://github.com/dcastil/tailwind-merge).
// A class group is here for one of three reasons:
// 1. A KiUI class belongs to it
// 2. It overrides a group that KiUI uses, as p does px
// 3. It shares a prefix with a group that takes any value. Without bg-size, bg-cover would read as a color and drop bg-primary.
// cn.test.ts compares the result with the full config, and fails when a group is missing
import { validators, type Config } from 'tailwind-merge';

const {
  isAny,
  isAnyNonArbitrary,
  isArbitraryFamilyName,
  isArbitraryImage,
  isArbitraryLength,
  isArbitraryPosition,
  isArbitraryShadow,
  isArbitrarySize,
  isArbitraryValue,
  isArbitraryVariable,
  isArbitraryVariableFamilyName,
  isArbitraryVariableImage,
  isArbitraryVariableLength,
  isArbitraryVariablePosition,
  isArbitraryVariableShadow,
  isArbitraryVariableSize,
  isArbitraryVariableWeight,
  isArbitraryWeight,
  isFraction,
  isInteger,
  isNumber,
  isTshirtSize,
} = validators;

const arbitrary = [isArbitraryVariable, isArbitraryValue];
const spacing = [...arbitrary, 'px', isNumber];
const align = ['start', 'end', 'center', 'between', 'around', 'evenly', 'stretch', 'baseline', 'center-safe', 'end-safe'];
const lineStyle = ['solid', 'dashed', 'dotted', 'double'];
const borderWidth = ['', isNumber, isArbitraryVariableLength, isArbitraryLength];
const shadow = ['none', isTshirtSize, isArbitraryVariableShadow, isArbitraryShadow];
const overflows = ['auto', 'hidden', 'clip', 'visible', 'scroll'];
const sides = ['x', 'y', 's', 'e', 'bs', 'be', 't', 'r', 'b', 'l'];

/** A prefix only one group uses, so whatever follows it belongs to that group, an app's own theme values included */
const only = (prefix: string) => [{ [prefix]: ['', isAny] }];

// Order matters where groups share a prefix: the one that takes any value comes last
const classGroups: Config<string, string>['classGroups'] = {
  // Layout
  display: [
    'block', 'inline-block', 'inline', 'flex', 'inline-flex', 'table', 'inline-table', 'table-caption', 'table-cell',
    'table-column', 'table-column-group', 'table-footer-group', 'table-header-group', 'table-row-group', 'table-row',
    'flow-root', 'grid', 'inline-grid', 'contents', 'list-item', 'hidden',
  ],
  sr: ['sr-only'],
  'not-sr': ['not-sr-only'],
  visibility: ['visible', 'invisible', 'collapse'],
  overflow: [{ overflow: overflows }],
  'overflow-x': [{ 'overflow-x': overflows }],
  'overflow-y': [{ 'overflow-y': overflows }],
  aspect: only('aspect'),
  'object-fit': [{ object: ['contain', 'cover', 'fill', 'none', 'scale-down'] }],
  'flex-direction': [{ flex: ['row', 'row-reverse', 'col', 'col-reverse'] }],
  'flex-wrap': [{ flex: ['nowrap', 'wrap', 'wrap-reverse'] }],
  flex: [{ flex: [isNumber, isFraction, 'auto', 'initial', 'none', ...arbitrary] }],
  shrink: only('shrink'),
  // grid-fit-* is KiUI's own, from theme.css. It sets the columns too
  'grid-cols': [{ 'grid-cols': ['', isAny], 'grid-fit': [isAny] }],
  gap: [{ gap: spacing }],
  'gap-x': only('gap-x'),
  'justify-content': [{ justify: [...align, 'normal'] }],
  'align-items': only('items'),
  'place-content': only('place-content'),
  'place-items': only('place-items'),

  // Spacing and size
  p: only('p'),
  px: only('px'),
  py: only('py'),
  pr: only('pr'),
  ps: only('ps'),
  pe: only('pe'),
  m: only('m'),
  mx: only('mx'),
  my: only('my'),
  mt: only('mt'),
  ms: only('ms'),
  me: only('me'),
  size: only('size'),
  w: only('w'),
  h: only('h'),
  'min-w': only('min-w'),
  'min-h': only('min-h'),
  'max-h': only('max-h'),
  'max-w': only('max-w'),

  // Text
  'font-size': [{ text: ['base', isTshirtSize, isArbitraryVariableLength, isArbitraryLength] }],
  'font-weight': [
    {
      font: [
        'thin', 'extralight', 'light', 'normal', 'medium', 'semibold', 'bold', 'extrabold', 'black',
        isArbitraryVariableWeight, isArbitraryWeight,
      ],
    },
  ],
  'font-stretch': only('font-stretch'),
  'font-features': only('font-features'),
  'font-family': [{ font: [isArbitraryVariableFamilyName, isArbitraryFamilyName, isAnyNonArbitrary] }],
  tracking: only('tracking'),
  'line-clamp': only('line-clamp'),
  'text-alignment': [{ text: ['left', 'center', 'right', 'justify', 'start', 'end'] }],
  truncate: ['truncate'],
  'text-overflow': ['text-ellipsis', 'text-clip'],
  'text-wrap': [{ text: ['wrap', 'nowrap', 'balance', 'pretty'] }],
  whitespace: [{ whitespace: ['normal', 'nowrap', 'pre', 'pre-line', 'pre-wrap', 'break-spaces'] }],
  'text-shadow': [{ 'text-shadow': shadow }],
  'text-shadow-color': only('text-shadow'),
  'text-color': [{ text: [isAny] }],
  'text-decoration': ['underline', 'overline', 'line-through', 'no-underline'],
  'text-decoration-style': [{ decoration: [...lineStyle, 'wavy'] }],
  'text-decoration-thickness': [
    {
      decoration: [
        isNumber, 'from-font', 'auto', isArbitraryVariableLength, isArbitraryVariablePosition, isArbitraryLength,
      ],
    },
  ],
  'text-decoration-color': [{ decoration: [isAny] }],
  'underline-offset': only('underline-offset'),
  'vertical-align': only('align'),

  // Backgrounds
  'bg-attachment': [{ bg: ['fixed', 'local', 'scroll'] }],
  'bg-clip': only('bg-clip'),
  'bg-origin': only('bg-origin'),
  'bg-blend': only('bg-blend'),
  'bg-position': [
    {
      bg: [
        'center', 'top', 'bottom', 'left', 'right', 'top-left', 'left-top', 'top-right', 'right-top', 'bottom-right',
        'right-bottom', 'bottom-left', 'left-bottom', isArbitraryVariablePosition, isArbitraryPosition,
        { position: arbitrary },
      ],
    },
  ],
  'bg-repeat': [{ bg: ['no-repeat', { repeat: ['', 'x', 'y', 'space', 'round'] }] }],
  'bg-size': [{ bg: ['auto', 'cover', 'contain', isArbitraryVariableSize, isArbitrarySize, { size: arbitrary }] }],
  'bg-image': [
    {
      bg: [
        'none',
        {
          linear: [{ to: ['t', 'tr', 'r', 'br', 'b', 'bl', 'l', 'tl'] }, isInteger, ...arbitrary],
          radial: ['', ...arbitrary],
          conic: ['', isInteger, ...arbitrary],
        },
        isArbitraryVariableImage,
        isArbitraryImage,
      ],
    },
  ],
  'bg-color': [{ bg: [isAny] }],

  // Borders and outlines
  rounded: [{ rounded: ['', 'none', 'full', isTshirtSize, ...arbitrary] }],
  'border-w': [{ border: borderWidth }],
  'border-style': [{ border: [...lineStyle, 'hidden', 'none'] }],
  'border-collapse': [{ border: ['collapse', 'separate'] }],
  'border-spacing-x': only('border-spacing-x'),
  'border-spacing-y': only('border-spacing-y'),
  'border-spacing': only('border-spacing'),
  ...Object.fromEntries(
    sides.flatMap((side) => [
      [`border-w-${side}`, [{ [`border-${side}`]: borderWidth }]],
      [`border-color-${side}`, [{ [`border-${side}`]: [isAny] }]],
    ]),
  ),
  'border-color': [{ border: [isAny] }],
  'outline-style': [{ outline: [...lineStyle, 'none', 'hidden'] }],
  'outline-offset': only('outline-offset'),
  'outline-w': [{ outline: borderWidth }],
  'outline-color': [{ outline: [isAny] }],

  // Effects and interaction
  opacity: only('opacity'),
  transition: [{ transition: ['', 'all', 'colors', 'opacity', 'shadow', 'transform', 'none', ...arbitrary] }],
  duration: [{ duration: [isNumber, 'initial', ...arbitrary] }],
  ease: [{ ease: ['linear', 'initial', 'in', 'out', 'in-out', ...arbitrary] }],
  translate: [{ translate: [isFraction, 'full', ...spacing] }],
  'translate-none': ['translate-none'],
  'translate-x': [{ 'translate-x': [isFraction, 'full', ...spacing] }],
  accent: only('accent'),
  cursor: only('cursor'),
  'pointer-events': only('pointer-events'),
  resize: only('resize'),
  select: [{ select: ['none', 'text', 'all', 'auto'] }],
  shadow: [{ shadow: ['', 'inner', ...shadow] }],
  'shadow-color': [{ shadow: [isAny] }],
  'list-style-type': [{ list: ['disc', 'decimal', 'none', ...arbitrary] }],

  // KiUI's own tone-* utilities, from theme.css
  tone: only('tone'),
};

export const mergeConfig: Config<string, string> = {
  cacheSize: 500,
  theme: {},
  classGroups,
  // Each group, and the ones a later class from it replaces
  conflictingClassGroups: {
    flex: ['shrink'],
    'place-content': ['justify-content'],
    'place-items': ['align-items'],
    gap: ['gap-x'],
    p: ['px', 'py', 'pr', 'ps', 'pe'],
    px: ['pr', 'ps', 'pe'],
    m: ['mx', 'my', 'mt', 'ms', 'me'],
    mx: ['ms', 'me'],
    my: ['mt'],
    size: ['w', 'h'],
    'line-clamp': ['display', 'overflow'],
    translate: ['translate-x', 'translate-none'],
    'translate-none': ['translate', 'translate-x'],
    overflow: ['overflow-x', 'overflow-y'],
    truncate: ['overflow', 'overflow-x', 'overflow-y', 'text-overflow', 'whitespace'],
    sr: ['not-sr', 'size', 'w', 'h', 'p', 'px', 'py', 'pr', 'ps', 'pe', 'm', 'mx', 'my', 'mt', 'ms', 'me', 'overflow', 'overflow-x', 'overflow-y', 'whitespace'],
    'not-sr': ['sr'],
    'border-w': sides.map((side) => `border-w-${side}`),
    'border-w-x': ['border-w-s', 'border-w-e', 'border-w-r', 'border-w-l'],
    'border-w-y': ['border-w-bs', 'border-w-be', 'border-w-t', 'border-w-b'],
    'border-color': sides.map((side) => `border-color-${side}`),
  },
  conflictingClassGroupModifiers: {},
  orderSensitiveModifiers: [
    '*', '**', 'after', 'backdrop', 'before', 'details-content', 'file', 'first-letter', 'first-line', 'marker',
    'placeholder', 'selection',
  ],
};
