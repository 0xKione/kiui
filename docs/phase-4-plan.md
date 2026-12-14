# Phase 4: Brand colors, theming and tracking

## Context
Phase 3 is merged (`98b99a9`): eight base components and three compositions. The spec promises that one set of token overrides re-themes all of them, and that `data-track-id` can feed any analytics tool. Nothing proves the first yet, and the code for the second doesn't exist. Phase 4 adds a **theme switcher and `@kiui/tracking`**.

It also gives a brand **four colors instead of one**: `brand-primary`, `brand-secondary`, `brand-tertiary` and `brand-accent`. That goes first, so the themes cover all four from the start.

The spec is the **KiUI component library** doc (rev 902).

**Done when:** every colored component takes all four brand colors, the sample brand visibly changes every component in Storybook, and tracked clicks show up in a story.

Work on `phase-4-theming-tracking`, off `main`.

## What I checked
I applied a dark theme and a one-color sample brand to the built Storybook in headless Chrome, and calculated contrast for every color below.

- **Themes work at runtime.** Dark and the sample brand both changed all 11 components, with no component code changes.
- **The focus ring ignores the theme.** `--color-ring` exists but no component uses it, so focus shows the browser's own blue.
- **The spec's dark theme isn't readable enough.** It leaves `brand`, `confirm` and `danger` at their light values. As text on the dark background they're 3.76, 3.87 and 4.02:1, below AA (4.5:1). Hovered ghost text drops to about 3:1.
- **The spec's tracking snippet has three problems:**
  - `k[5].toLowerCase()` won't compile under our `noUncheckedIndexedAccess`.
  - It picks up unrelated attributes: `data-trackable` becomes a prop called `able`.
  - It throws if `change` or `submit` is dispatched on `document`, which has no `closest`.
- **Disabled links still take clicks**, so tracking would report them. Disabled elements ignore the pointer from now on (section 3).
- **A tenant's brand color is unreadable in dark mode.** The dark theme gives brand colors dark text, and the spec's tenant example overrides only the color. Purple `#7e22ce` then has button text at 2.54:1, and is 2.78:1 as text on the page.

## Decisions to review
| Decision | Why |
|---|---|
| **Brand colors are `brand-primary`, `brand-secondary`, `brand-tertiary` and `brand-accent`** | Your names. They match the neutrals (`primary`, `secondary`, `tertiary`), and the prefix always says which set you're using. |
| **`brand` is renamed to `brand-primary`**, with no alias | One name per color. `kiui` isn't on npm yet, so this breaks no one. After Phase 6 it would be a breaking change. |
| **`brand-primary` stays the default** for Button, Tag, ClickableText, links and the focus ring | The other three appear only where an app asks for them. |
| **Each brand color has its own default**, not a copy of `brand-primary` | The spec says every token has a default. The catch: an app that overrides only `brand-primary` and then uses `brand-accent` gets KiUI's fuchsia, so it should set every brand color it uses. A fallback to `brand-primary` would break per-tenant overrides, because CSS resolves it once at the page root. |
| **`brand-tertiary` is cyan and `brand-accent` is fuchsia** | Your call. Teal and pink sit too close to `confirm` and `danger`, so an accent Tag could read as an error. |
| **A theme that changes a brand color sets its `-foreground` too** | Otherwise a tenant's color can end up with the dark theme's dark text. An app with a dark mode also needs a lighter brand pair for it. |
| **The focus ring uses `--color-ring`** | The spec says `brand` drives it, now `brand-primary`. It also gets a 2px offset, because a brand ring touching a solid brand button can't be seen. |
| **The dark theme lightens the brand colors, `confirm` and `danger`**, with dark text on them | All of them then pass AA everywhere, hover included. `tertiary` stays below it, as in the light theme. |
| **Both sample themes live in `.storybook/`, not in the package** | The spec has apps define their own themes. Shipping a `kiui/dark.css` would be a new public API, and can come later. |
| **The sample brand changes all four brand colors, the radius and the font** | Box, Stack and Label have no brand color of their own, so a color-only brand wouldn't change them. |
| **The sample brand has new colors**, led by purple (`#7e22ce`) | All four pass AA on white. The spec's `acme` orange is 4.34:1, which fails. |
| **The switcher is a few lines in `preview.tsx`** | Storybook's toolbar and one decorator cover it, with no theme addon to install. |
| **No Playwright screenshots** | Your call. Lint blocks hardcoded colors, snapshots catch changed classes, and `check:css` will look for the brand utilities. How a theme looks is checked by eye with the switcher. The catch: nothing automatic notices a purely visual change. |
| **Disabled elements ignore the pointer** (`pointer-events-none`) | Your call. Tracking then needs no rule of its own for them, and the hover resets go away. The catch: no not-allowed cursor, which Phase 1 had chosen instead. |

## 1. Brand colors
**`src/theme/theme.css`**: `--color-brand` and its foreground, hover and `tone-*` utility become four sets. All pass AA on white as text, on their own 5% tint, under light text, and on hover:

| Token | Default | As text on white | Light text on it |
|---|---|---|---|
| `--color-brand-primary` | `#2563eb` (today's `brand`) | 5.17:1 | 5.02:1 |
| `--color-brand-secondary` | `#7c3aed` (violet) | 5.70:1 | 5.54:1 |
| `--color-brand-tertiary` | `#0e7490` (cyan) | 5.36:1 | 5.21:1 |
| `--color-brand-accent` | `#a21caf` (fuchsia) | 6.32:1 | 6.14:1 |

For each one:
- In `@theme`: the color, and a `-foreground` of `oklch(0.99 0 0)`.
- In `@theme inline`: a `-hover`, mixed 10% toward black like the others.
- A utility, following today's `tone-brand`:
  ```css
  @utility tone-brand-accent {
    --tone: var(--color-brand-accent);
    --tone-foreground: var(--color-brand-accent-foreground);
    --tone-hover: --theme(--color-brand-accent-hover);
  }
  ```
- `--color-link` and `--color-ring` point at `--color-brand-primary`. Update the comments that name `--color-brand`.

**Components**: in each `color` variant, the `brand` line becomes four.
- `Button.tsx` and `Tag.tsx` use `'brand-accent': 'tone-brand-accent'`, and default to `brand-primary`.
- `Text.tsx` and `Icon.tsx` use `'brand-accent': 'text-brand-accent'`.
- Link and ClickableText take Button's colors, so they need no code change.

```tsx
<Button color="brand-accent">Upgrade</Button>
<Tag color="brand-secondary">Beta</Tag>
<Text color="brand-tertiary">Now in preview</Text>
```

**Everything else that says `brand`**:
- The `colors` lists in the tests and stories of Button, Link, Tag, Text, Icon and ClickableText, plus the two "by default" test names.
- Tag's Custom brand story, which sets `--color-brand`.
- `examples/consumer/src/main.tsx`.

**`check:css`** in `examples/consumer/package.json` also checks that all four utilities reach the built CSS. It already runs in `pnpm verify`. As shell, before escaping it for JSON:
```sh
for c in primary secondary tertiary accent; do
  grep -q "\.tone-brand-$c[,{]" dist/assets/*.css || { echo "tone-brand-$c is missing from the built CSS: check theme.css" >&2; exit 1; }
done
```

Also update the three changesets that describe `brand` (`intent-colors`, `add-button`, `add-tag`). Nothing is released, so edit them rather than add a "renamed" one.

When it's done, this should find only plain-English uses of the word, such as "brand override" and "Custom brand" (it finds 45 lines today):
```bash
git grep -nP "\bbrand(?!-(primary|secondary|tertiary|accent)\b)" -- src examples .changeset ':!*.snap'
```

## 2. Focus ring
In `src/base/button/Button.tsx` and `src/base/link/Link.tsx`, `focus-visible:outline-2` becomes:
```
outline-ring focus-visible:outline-2 focus-visible:outline-offset-2
```
- `outline-ring` has no `focus-visible:`, because `transition-colors` also animates the outline color. With the prefix, a Button's ring would fade in from its text color.
- ClickableText and button-styled Links get it from `buttonVariants`.

## 3. Disabled elements
- **Button** (`src/base/button/Button.tsx`): in the base classes, `disabled:pointer-events-none` and `aria-disabled:pointer-events-none` replace the two `cursor-not-allowed` classes.
- **Link** (`src/base/link/Link.tsx`): `aria-disabled:pointer-events-none` replaces `aria-disabled:cursor-not-allowed`.
- **All three, ClickableText included**: remove every `disabled:hover:` and `aria-disabled:hover:` class, and Button's comment about them. An element that ignores the pointer can't be hovered.
- **Button's Custom colors story**: drop `disabled:hover:bg-confirm`, and the half of its comment that asks for it. An app's own `hover:` class no longer needs a disabled version.
- **Button's and Link's All variants stories**: their comments say the disabled column is there to check the cursor. Reword them.
- **`.changeset/add-button.md`**: replace the not-allowed cursor with "disabled buttons ignore the pointer".

What changes for users:
- The not-allowed cursor is gone. The 50% opacity stays.
- A disabled element shows no tooltip on hover, such as one from `title`.
- A click lands on whatever is behind. A disabled Link in a tracked Card counts as a click on the Card, like a click on its plain text.
- The keyboard still works on an `aria-disabled` Button and a disabled `asChild` Link. Those really do act, so tracking them is right.

Run `pnpm test:update` after sections 1 to 3. Only the brand names, the focus ring and the disabled classes should change in the snapshots.

## 4. Theme switcher
**`.storybook/themes.css`**, imported by `preview.css` after `theme.css`:
```css
[data-theme='dark'] {
  color-scheme: dark; /* scrollbars and native controls */
  --color-background: oklch(0.16 0 0);
  --color-muted: oklch(0.26 0 0);
  --color-border: oklch(0.3 0 0);
  --color-primary: oklch(0.96 0 0);
  --color-primary-foreground: oklch(0.21 0 0);
  --color-secondary: oklch(0.708 0 0);
  --color-secondary-foreground: oklch(0.21 0 0);
  --color-tertiary: oklch(0.556 0 0);
  --color-tertiary-foreground: oklch(0.99 0 0);
  --color-brand-primary: #60a5fa;
  --color-brand-primary-foreground: oklch(0.21 0 0);
  --color-brand-secondary: #a78bfa;
  --color-brand-secondary-foreground: oklch(0.21 0 0);
  --color-brand-tertiary: #22d3ee;
  --color-brand-tertiary-foreground: oklch(0.21 0 0);
  --color-brand-accent: #e879f9;
  --color-brand-accent-foreground: oklch(0.21 0 0);
  --color-confirm: #4ade80;
  --color-confirm-foreground: oklch(0.21 0 0);
  --color-danger: #f87171;
  --color-danger-foreground: oklch(0.21 0 0);
}

/* Each brand color comes with its foreground, so text on it stays readable over any other theme */
[data-theme='acme'] {
  --color-brand-primary: #7e22ce;
  --color-brand-primary-foreground: oklch(0.99 0 0);
  --color-brand-secondary: #c2410c;
  --color-brand-secondary-foreground: oklch(0.99 0 0);
  --color-brand-tertiary: #4d7c0f;
  --color-brand-tertiary-foreground: oklch(0.99 0 0);
  --color-brand-accent: #0369a1;
  --color-brand-accent-foreground: oklch(0.99 0 0);
  --radius-md: 1rem;
  --font-sans: Georgia, serif;
}
```
- **`preview.css`** also gives `body` `var(--color-background)` and `var(--color-primary)`, as an app would. Storybook's page is otherwise always white.
- **`.storybook/preview.ts` becomes `preview.tsx`**: a `theme` toolbar menu (Default, Dark, Acme), `initialGlobals: { theme: 'default' }`, and a decorator that sets `data-theme` on `<html>`. A URL can then pick a theme with `&globals=theme:dark`.

## 5. Tracking
**`src/tracking/observe-tracking.ts`**: no dependencies, and no imports from the rest of KiUI.
```ts
export type TrackAction = 'click' | 'change' | 'submit';

export type TrackEvent = {
  /** `data-track-id` */
  id: string;
  action: TrackAction;
  /** The tracked element's tag: 'button', 'a', … */
  element: string;
  /** Every other `data-track-*`: data-track-plan="pro" gives { plan: 'pro' } */
  props: Record<string, string>;
  /** Links only */
  href?: string;
};

// The capital keeps out data-trackable and data-tracking-*, which aren't ours
const isTrackProp = (key: string) => /^track[A-Z]/.test(key) && key !== 'trackId';
const propName = (key: string) => key.charAt(5).toLowerCase() + key.slice(6);

/** Reports events on tracked elements inside `root`. Returns a function that stops it */
export const observeTracking = (root: Document | HTMLElement, send: (event: TrackEvent) => void) => {
  const report = (action: TrackAction) => (event: Event) => {
    if (!(event.target instanceof Element)) return; // an event can be dispatched on document itself
    const el = event.target.closest<HTMLElement>('[data-track-id]');
    if (!el || !root.contains(el)) return;
    const props = Object.entries(el.dataset)
      .filter(([key]) => isTrackProp(key))
      .map(([key, value]) => [propName(key), value ?? '']);
    send({
      id: el.dataset.trackId ?? '',
      action,
      element: el.tagName.toLowerCase(),
      props: Object.fromEntries(props),
      href: el.getAttribute('href') ?? undefined,
    });
  };
  const listeners = (['click', 'change', 'submit'] as const).map((type) => [type, report(type)] as const);
  // Capture, so a handler that stops propagation doesn't hide the event
  listeners.forEach(([type, listener]) => root.addEventListener(type, listener, { capture: true }));
  return () => listeners.forEach(([type, listener]) => root.removeEventListener(type, listener, { capture: true }));
};
```
- **`tsdown.config.ts`**: uncomment the `tracking/index` entry, and drop its `// Phase 4` note.
- **`examples/consumer/src/main.tsx`**: import `observeTracking` and `TrackEvent` from `@kiui/tracking`, and log to the console.

**Tests**, `src/tracking/__tests__/observe-tracking.test.tsx`:
- It should report the nearest tracked ancestor (click an Icon inside a tracked Button, inside a tracked Card).
- It should collect `data-track-*` attributes as props, and ignore `data-trackable` and `data-tracking-*`.
- It should stop reporting after cleanup.
- It should report `href` for links only.
- It should report `change` and `submit` from native elements, without the input's value.
- It should ignore untracked elements, tracked ancestors outside `root`, and events dispatched on `document`.
- It should still report when a handler stops propagation.

**Story**, `src/tracking/__stories__/observe-tracking.stories.tsx` (`Tracking/observeTracking`): a tracked Button with `data-track-plan`, a Link, a disabled Link, a tracked Card with an untracked ClickableText inside, and a small native form. Each event is added to a list on the page. jsdom doesn't load Tailwind, so this story is also where clicks on the disabled Link get checked.

## 6. Wiring
- **Changesets**, both minor: `.changeset/add-tracking.md` (`kiui/tracking`) and `.changeset/focus-ring.md` (the ring follows `brand-primary`).

## Point to check while building
- **Tracked containers**: a click anywhere in a tracked Card counts as a click on the Card, even on plain text. That follows from "nearest tracked ancestor", so the spec should say it.

## Left out
- **More than four brand colors.** An app can add its own through `className` with the `unstyled` variant, as the spec's Level 3 shows. A fifth built-in color is one token set, one utility, and a line in four components.
- **`danger` on its own 5% tint is 4.47:1 in the light theme**, just under AA. It affects danger Tags, and outline buttons on hover. It's an existing color choice, so it needs your call.
- **Duplicate events in forms**: a checkbox sends both `click` and `change`, and a tracked submit button sends `click` as well as its form's `submit`. A tracked `<form>` also reports every click and field change inside it. Phase 5 can settle this with the real form controls.

## Changes from the spec
These go in as suggestions once Phase 4 is built:
1. The four brand colors: `theme.css`, the color lists, the Level 1 and 2 examples, and the "One color to override" rule. Some of these lines are in open Phase 2 suggestions, so I'd update those.
2. The dark theme's lightened colors and `color-scheme`, a sample brand that passes AA, and the rule that a brand color and its foreground are overridden together. The tenant example should set both, with a lighter pair for dark mode.
3. The focus ring and disabled classes in the Button and Link snippets. Button's original snippet already has `disabled:pointer-events-none`, and an open suggestion removes it, so update that suggestion.
4. The `observeTracking` snippet, with its stricter attribute match, the `document` guard, and the note on tracked containers.
5. Remove the Playwright screenshots from Phase 4, and reword its "Done when" to a check in Storybook.
6. A status line for Phase 4.

## Verification
```bash
pnpm verify
```
```bash
pnpm typecheck
```
`check:types` should list 16 entry points, up from 15.

By eye:
- The four brand colors should be easy to tell apart on Button and Tag. `brand-accent` shouldn't read as `danger`, or `brand-tertiary` as `confirm`.
- Acme should change all 11 components. Box, Stack and Label change only their font.
- In Storybook, switch between the three themes on Button, Tag, Card and Text. Nothing should stay white or become unreadable in Dark.
- Tab through Button and Link in each theme. The ring should be the `brand-primary` color, with a gap around solid buttons.
- Hover and click a disabled Button, Link and ClickableText. Nothing should change, and the cursor should be the normal one.
- In the tracking story, the disabled Link should add nothing to the list.

Commit and open a PR only when asked.
