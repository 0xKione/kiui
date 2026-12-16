# Phase 7: Theme tokens

## Context
Phase 6 is merged (`bc7025e`). Dark themes still have three gaps:
- **Cards disappear.** Card uses the page's own background, so only its border separates it from the page.
- **A good fill can be bad text.** Tags, outline Buttons and colored Text use a color exactly as it is. `#8b5cf6` works as a fill, but as text on a dark Tag it's only 3:1.
- **Nobody has written down what a dark theme needs.** The contrast notes in `theme.css` only cover white.

Phases 8 and 9 build on these tokens: Dialog and Menu need a raised surface, and Code needs a sunken one.

**Done when** purple Tags read on a graphite page in Storybook's Dark theme (light purple text over a `#8b5cf6` tint) with no hard-coded colors, and Cards stand out from the page.

Work on `phase-7-theme-tokens`, off `main`.
## What I checked
I built this on a copy of `theme.css`, compiled it with the repo's Tailwind (4.3.5), and looked at it in Chromium in both themes.

- **One mix makes KiUI's own colors readable as text, except `tertiary`**: 70% of the color and 30% of `--color-primary`, the page's text color. That darkens text in a light theme and lightens it in a dark one. Warning needs 50%. An app's own bright color can still fall short on white: `#eab308` gets 3.4:1, and `#22c55e` 3.9:1.
- **Purple comes out right.** From `#8b5cf6` alone, text in the dark theme is `#a68ef8`. The spec asks for `#a78bfa`.
- **It fixes light themes too.** Warning text is about 2:1 today, and becomes 5.1:1 or better. Danger on a Tag goes from 4.47:1 to 6:1.
- **No `@theme inline` is needed.** With themes on `<html>`, plain `@theme` tokens follow each other and can be overridden. Today, overriding `--color-link` or a `-hover` color at runtime does nothing.
- **A theme that sets only the page and text colors still works.** Its cards follow the page, so none turn white.
- **`#8b5cf6` is awkward as a solid fill.** White text on it is 4.2:1. Near-black text is 4.6:1, but falls to 3.6:1 on the default hover. So the dark theme gives it a lighter hover color.

## Decisions
| Decision | Why |
|---|---|
| **Colored text is mixed from its own color** | You chose this, instead of a text color that each theme has to set. Apps have nothing extra to set, and their own brand colors get the same help, though very bright ones still need a darker shade in a light theme. |
| **It applies to all colored text** | You chose this: Tag, outline and ghost Buttons, Text, Icon, Link and the required marker. Text and links get slightly deeper in the light theme. |
| **A theme covers the whole app** | You chose this. It goes on `<html>`, never on a section. |
| **`--color-muted` stays** | You chose this. `muted` is a quiet fill, and `surface-sunken` is an inset area. |
| **`tone` stays** | You chose this. It stands for whichever color a component was given, so Button needs 10 color lines and 3 variant lines, not 30 combinations. Apps only use `color="danger"`. |
| **Readable text colors are `--text-color-*` tokens** | Tailwind's `text-*` classes look for `--text-color-*` before `--color-*`, so `text-danger` is the readable version of `bg-danger`, with no second class name to learn. Apps get it in their own markup too. I found this in Tailwind's source, not its docs, so `check:consumer` fails if it stops working. Text would then fall back to the unmixed color. |
| **`tone-*` sets `--color-tone` directly** | It removes the `--tone` helper and the last `@theme inline` block. Component classes such as `bg-tone` stay the same. |
| **`surface` follows `background`, and `surface-raised` follows `surface`** | The light theme's cards look the same as today. A dark theme sets them to add depth. |
| **`surface-sunken` is `background` mixed 3% toward `primary`** | A faint grey in light, and a safe default in a dark theme that doesn't set it. |
| **An outline Button's border uses the tone** | The spec asks for this. Today it uses the text color. |
| **Input, TextArea and Select keep `background`** | On a dark Card they look inset. They aren't panels. |
| **Contrast gets a test** | The spec says themes are checked by eye. Colors can be computed, so a test can hold both themes to 4.5:1. |

## 1. Theme (`src/theme/theme.css`)
Everything moves to plain `@theme`:
```css
@theme {
  /* Surfaces follow the page until a theme sets them */
  --color-surface: var(--color-background);
  --color-surface-raised: var(--color-surface);
  --color-surface-sunken: color-mix(in oklab, var(--color-background) 97%, var(--color-primary));

  --color-link: var(--text-color-brand-primary);

  /* What text-* classes use: each color mixed toward the page's text color */
  --text-color-danger: color-mix(in oklab, var(--color-danger) 70%, var(--color-primary));
  --text-color-danger-hover: color-mix(in oklab, var(--color-danger) 50%, var(--color-primary));
  /* …and the same for the other intents and the four brand colors */

  /* …ring, input and the -hover colors keep the values they have now */

  /* The current color. brand-primary until a tone-* utility sets another */
  --color-tone: var(--color-brand-primary);
  --text-color-tone: var(--text-color-brand-primary);
  /* …and --color-tone-foreground, --color-tone-hover and --text-color-tone-hover */
}

@utility tone-danger {
  --color-tone: var(--color-danger);
  --color-tone-foreground: var(--color-danger-foreground);
  --color-tone-hover: var(--color-danger-hover);
  --text-color-tone: var(--text-color-danger);
  --text-color-tone-hover: var(--text-color-danger-hover);
}
```
- **Warning mixes at 50% and 30%**, because it's so light.
- **Three `tone-*` utilities differ.** `tone-primary` uses `primary` and `primary-hover` as they are, because mixing `primary` with itself changes nothing. `tone-secondary` and `tone-tertiary` mix their text in the utility, so `text-secondary` and `text-tertiary` stay the colors themselves.
- **`required-marker`** uses `--text-color-danger`.
- **Comments**: say why text is mixed, and replace the one about overriding tokens on a subtree.

## 2. Components
| File | Change |
|---|---|
| `src/base/button/variants.ts` | `outline`: `border-current` → `border-tone`. Text stays `text-tone`, and `ghost` doesn't change |
| `src/compositions/card/Card.tsx` | `bg-background` → `bg-surface` |

No props change. Tag, Text and Icon keep their classes, and get the readable colors from the theme. Link follows through `--color-link` and `buttonVariants`. `cn()` already knows `tone-*`, and takes any color after `text-` and `bg-`.

## 3. The dark theme
One theme, used in both the README and `.storybook/themes.css`:
```css
[data-theme='dark'] {
  color-scheme: dark; /* scrollbars and native controls */
  --color-background: #1f2227;
  --color-surface: #282c33;
  --color-surface-raised: #2e333b;
  --color-surface-sunken: #181a1e;
  --color-muted: #363b45;
  --color-border: oklch(0.38 0 0);

  --color-primary: oklch(0.96 0 0);
  --color-primary-foreground: oklch(0.21 0 0);
  --color-secondary: oklch(0.75 0 0);
  --color-secondary-foreground: oklch(0.21 0 0);
  --color-tertiary: oklch(0.556 0 0);
  --color-tertiary-foreground: oklch(0.99 0 0);

  --color-brand-primary: #60a5fa;
  --color-brand-primary-foreground: oklch(0.21 0 0);
  --color-brand-secondary: #8b5cf6;
  --color-brand-secondary-foreground: oklch(0.16 0 0);
  --color-brand-secondary-hover: #9d75f8; /* the default hover is darker, too dark for its foreground */
  --color-brand-tertiary: #22d3ee;
  --color-brand-tertiary-foreground: oklch(0.21 0 0);
  --color-brand-accent: #e879f9;
  --color-brand-accent-foreground: oklch(0.21 0 0);

  --color-confirm: #4ade80;
  --color-confirm-foreground: oklch(0.21 0 0);
  --color-danger: #f87171;
  --color-danger-foreground: oklch(0.21 0 0);
}
```
Colored text is 4.5:1 or better on the page, surface, raised and sunken colors, and over a Tag's tint. `tertiary` is the exception. Text on `muted` isn't covered: purple is 4.2:1 there.

**README**, a "Dark theme" section after "Theme":
- the block above, and `class="bg-background text-primary"` on `<body>`
- that a theme goes on `<html>`, not on `<body>` or a section, because derived colors are worked out there. This replaces "To theme part of a page…"
- how to follow the system setting instead, with `@media (prefers-color-scheme: dark)` on `:root`
- what each surface is for
- that colored text adjusts itself, but a dark theme still needs lighter brand colors: with the light theme's, most text drops below 4.5:1 on raised surfaces
- that a light theme needs brand colors dark enough to read: bright yellows, greens and cyans need a darker shade
- that `tertiary` is for placeholders and decoration only

## 4. Tests
**`src/theme/__tests__/theme.test.ts`**, with the color math in `test-utils/contrast.ts`. The helper resolves `var()`, `color-mix(in oklab)`, hex and `oklch()`, and covers alpha for tints. The mix percentages come from `theme.css`, and the dark theme from the README, so neither is copied into the test. For the light, dark and Acme themes:
- It should give every tone's text 4.5:1 on the page, surface, raised and sunken colors, and over a Tag's tint. `tertiary` is the one exception.
- It should do the same for links, and for ghost Button text on hover.
- It should give every foreground 4.5:1 on its tone, and on that tone's hover color.
- It should give `--color-input` 3:1 on the page and surface. Outline Buttons aren't included: light warning's border is 2.15:1, as it is today.
- It should give the focus ring 3:1 on the page, surface, raised and sunken colors.
- It should keep the README's dark theme the same as Storybook's.

**Existing tests**: update snapshots with `pnpm test:update`. Only the class changes from section 2 should show up in the diff.

## 5. Stories
- **`src/theme/__stories__/Theme.stories.tsx`**: one page with a Card, a raised and a sunken area, and every tone as a Tag, as each Button variant, and as Text. This is the story to check in each theme.
- **Tag's "Custom brand" story goes.** It themes a single `<div>`, which is no longer supported, and the Dark theme now shows the same thing.

## 6. Changeset and docs
- **Changeset**, minor: the surface tokens, readable colored text, derived tokens that a theme can override, and themes that go on `<html>`.
- **`CLAUDE.md`**:
  - What `tone` is, and when to use it: a component with a `color` prop sets `tone-*` for the color and draws with `bg-tone`, `border-tone` and `text-tone`. Anything with one fixed color uses it directly, such as `border-danger`.
  - Panels use `bg-surface`, and themes go on `<html>`.
- **Spec suggestions**, once this merges:
  - Phase 7: `--text-color-*` tokens, mixed from each color, instead of a `--color-<tone>-text` token per tone, and its status
  - the `theme.css` and dark theme snippets, and Button and Tag's classes
  - the rules "Derived tokens are inlined" (now "Themes go on `<html>`") and "Themes are checked by eye"
  - the rule "Control borders use `--color-input`": 4.17:1 in dark becomes 4.13:1

Phase 6's spec suggestions are in the doc, waiting to be accepted. Accept those first, so the two sets don't overlap.

## Left out
- **Themes on part of a page.** They could come back later, by having each derived token repeat its own name as the first choice. I tested that too.
- **Shipping the dark theme in the package.** Most apps have their own colors, so it's a block to copy. An export can be added later without breaking anything.
- **Shadows for raised surfaces.** Phase 9's Menu and Drawer are the first to need one.

## Verification
```bash
pnpm verify && pnpm build-storybook
```
```bash
pnpm storybook
```
- **Theme story, Dark**: Cards stand out from the page, and purple Tags read clearly.
- **Theme story, Default**: cards and solid Buttons look the same as today. Colored text and links are slightly deeper, and warning text is a dark amber.
- **Theme story, Acme**: the brand colors still reach links, rings and hover.
- **Runtime override**: set `--color-link` on `<html>` in dev tools. Links should change, which they don't today.
- **The tests fail when they should**: change `--color-brand-secondary` to `#7c3aed` in the README. The contrast and "same theme" tests should both fail.

Commit and open a PR only when asked.
