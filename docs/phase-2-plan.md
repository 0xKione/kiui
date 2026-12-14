# Phase 2: Base components

## Context
Phase 1 is merged (`4e24615`): Button works from source to tarball to Storybook. Phase 2 adds the rest of the non-form base components, so Phase 3 has what it needs to build compositions: **Link, Text, Label, Box, Stack and Icon**. Input, Textarea, Select and Checkbox stay in Phase 5.

The spec is the **KiUI component library** doc (rev 659). It has a full snippet for Link, but only a one-line inventory row for each of the others, so this plan defines their variants.

**Done when:** every base component passes `itHonorsTheBaseContract`, and `@kiui/base` and `@kiui/<name>` give the same component.

Work on `phase-2-base-components`, off `main`. Save this plan there as `docs/phase-2-plan.md`.

## Decisions to review
| Decision | Why |
|---|---|
| **Button's hover classes change** from `enabled:hover:` to plain `hover:`, with `disabled:` and `aria-disabled:` resets | `:enabled` never matches an `<a>`, so `<Link variant="solid">` and `<a className={buttonVariants()}>` would have no hover color. It also beats a caller's own `hover:` class, so `className="bg-promo hover:bg-promo/90"` loses its color on hover. With plain `hover:`, `cn()` lets the caller's class replace KiUI's. |
| **Inline links get a thicker underline on hover** (`hover:decoration-2`) | The spec's `hover:text-link/80` drops link text from 5.17:1 to 3.62:1 on white, below AA. Darkening it instead fails on the spec's dark background (3.76:1 to 2.99:1). An underline keeps the contrast the same in every theme and needs no new token. |
| **A disabled Link drops its own `href`** | The spec says to set `aria-disabled` and drop `href`, but its own `LinkProps` type rejects that. Callers always pass `href`, and Link leaves it out when `aria-disabled` is true, so `<Link href={url} aria-disabled={off}>` compiles and a disabled link can't navigate. |
| **Box and Stack are two components** (`@kiui/box`, `@kiui/stack`) | The inventory lists them as one row. Card needs padding; ButtonGroup needs flex. |
| **No Heading: Text covers it** | Your call. Text gets six named sizes: `caption`, `body`, `subtitle`, `title`, and two I filled in for the large end, `headline` and `display`. |
| **Text takes an optional `level` (1–6)** and then renders `h1`–`h6` | Size is only looks. Without a real heading element, screen readers can't navigate by headings. Levels 4 to 6 default to `semibold`, so they stand out from body text and level 4 doesn't look lighter than level 5. It can't be left to `asChild`, because Phase 3's Card needs a heading and compositions can't use raw HTML. |
| **Text renders `<p>` by default; `asChild` gives a `<span>`** | `<Text asChild><span>…</span></Text>`. The spec allows only `asChild` for swapping elements, so there's no `as` prop. |
| **Label uses Text's sizes** | One set of names for all text, so `caption` is the same size in both. `sm`, `md` and `lg` are for Button and Icon. |
| **Label's required marker is CSS `::after`** | The spec allows no extra DOM. It's hidden from screen readers; the input's own `required` announces it. |
| **Icon wraps react-icons** and takes `type` or `icon` | Added after the first five were built. `type` names one of 24 built-in Lucide icons; `icon` takes any other react-icons icon. It's a regular dependency, about 85 MB installed, but only the icons used reach an app's bundle. |
| **Icon's `color` starts as `default`, which adds no class** | The icon then inherits from the Button, Link or Text around it. A color passed explicitly still wins there. |
| **Colors are renamed**: `brand` replaces `primary`, and `info` is removed | `brand` is the one color an app overrides, and hover, link and focus ring follow it. Anything that used `info` uses `brand`. |
| **`primary`, `secondary` and `tertiary` are neutrals** | Tailwind's neutral-800, 600 and 400. `primary` and `secondary` are readable as text. `tertiary` is 2.6:1 on white, so hints and captions use `secondary`. They replace `foreground` and `muted-foreground`. `muted` stays as a background only. |
| **Button's shape and color are separate props**: `variant` is `solid`, `outline`, `ghost` or `unstyled`, and `color` is any theme color | Your call. Every shape comes in every color, and `ghost` is no longer a color. The default is solid `brand`. Button-styled Links take the same two props. |

## 1. Shared changes
**`src/theme/theme.css`**
- The colors, replacing Phase 1's:

  | Token | Value | Contrast |
  |---|---|---|
  | `brand` | `#2563eb` | white text on it is 5.02:1 |
  | `primary` | `oklch(0.269 0 0)` (neutral-800) | 15.1:1 on white |
  | `secondary` | `oklch(0.439 0 0)` (neutral-600) | 7.8:1 on white, 6.9:1 on `muted` |
  | `tertiary` | `oklch(0.708 0 0)` (neutral-400) | 2.6:1 on white: placeholders, decoration and disabled text only. As a solid button it has dark text, 6.8:1 |
  | `confirm`, `warning`, `danger` | unchanged | 4.5:1 or better with their foregrounds |

- Solid buttons darken 10% on hover. `primary` is already dark, so it moves 15% toward `background`, which also works in a dark theme.
- Add a utility for Label. It can't go in `cva()`, because `kiui/no-raw-tailwind-in-cva` rejects `after:content-['*']`:
  ```css
  /* The empty alt text keeps the marker out of the accessible name. Older browsers use the first line */
  @utility required-marker {
    &::after {
      content: "*";
      content: "*" / "";
      color: var(--color-danger);
      margin-inline-start: --spacing(0.5);
    }
  }
  ```

**`src/base/button/Button.tsx`**
- `variant` sets the shape and `color` the color. Each color is a `tone-*` utility in `theme.css` that sets `--tone`, `--tone-foreground` and `--tone-hover`, and the shapes use `bg-tone`, `text-tone` and `hover:bg-tone-hover`. That replaces 14 `compoundVariants`, and a new color is one utility and one line. `unstyled` never uses the color.
- Hover is plain `hover:`, with resets so a disabled button keeps its color:

  | Variant | Look | Hover |
  |---|---|---|
  | **`solid`** | `bg-tone text-tone-foreground` | `hover:bg-tone-hover disabled:hover:bg-tone aria-disabled:hover:bg-tone` |
  | `outline` | `border border-current text-tone` | `hover:bg-tone/5 disabled:hover:bg-transparent aria-disabled:hover:bg-transparent` |
  | `ghost` | `text-tone` | Same as `outline` |

- `outline` and `ghost` tint by only 5%. A 10% tint takes `danger` text from 4.83:1 to 4.14:1; 5% leaves it at 4.47:1 and `brand` at 4.83:1.
- `outline` and `ghost` are hard to read in `warning` (2.15:1) and `tertiary` (2.6:1) on white. Use `solid` for those.
- The catch: a button with custom colors that can be disabled needs its own `disabled:hover:` class, or it shows KiUI's color when hovered while disabled.
- The base classes add `aria-disabled:cursor-not-allowed aria-disabled:opacity-50`, so a disabled link with a button look matches a disabled Button.
- Update the comment above the variants, and the Button snapshots.

## 2. Components
Each one follows `src/base/button/`: `<Name>.tsx`, `index.ts`, `__tests__/<Name>.test.tsx`, `__stories__/<Name>.stories.tsx`. Each uses `cn`, `dataIds` and `BaseProps` from `src/core`, spreads `...rest` last, and exports its `cva` variants, its props type and a named type per variant key.

| Component | Element | Variants (default in bold) |
|---|---|---|
| **Link** | `a`, `asChild` | `variant`: **`inline`**, `standalone`, or any `ButtonVariant`. `color` and `size`: as Button, button variants only |
| **Text** | `p`, `h1`–`h6` with `level`, or `asChild` | `size`: `caption`, **`body`**, `subtitle`, `title`, `headline`, `display`. `color`: **`default`**, `primary`, `secondary`, `tertiary`, `brand`, `link`, `confirm`, `warning`, `danger`. `weight`: `normal`, `medium`, `semibold`, `bold` (default comes from the size) |
| **Label** | `label` | `size`: the same list as Text, default **`body`**. `required`: boolean, adds the marker |
| **Box** | `div` | `padding`: **`none`**, `sm`, `md`, `lg` (`p-0`, `p-2`, `p-4`, `p-6`) |
| **Stack** | `div` (flex) | `direction`: **`column`**, `row`. `gap`: `none`, `xs`, `sm`, **`md`**, `lg` (`gap-0`, `1`, `2`, `4`, `6`). `align`: `start`, `center`, `end`, **`stretch`**, `baseline`. `padding`: as Box |
| **Icon** | `svg` | `type` (built-in) or `icon` (from react-icons), one of the two. `color`: the same list as Text. `size`: `sm`, `md`, `lg` (16, 20, 24px); without it, `1em` |

**Link**: the spec's snippet, with these changes:
- `inline` is `text-link underline hover:decoration-2 aria-disabled:hover:decoration-auto`. `standalone` is `text-link font-medium hover:underline aria-disabled:hover:no-underline`.
- `linkVariants`' base classes add `aria-disabled:cursor-not-allowed aria-disabled:opacity-50`.
- `LinkProps` keeps the spec's two options: `href`, or `asChild`. A bare `<Link>` still doesn't compile.
- When `aria-disabled` is `true` or `'true'` and there's no `asChild`, it leaves out `href` and sets `role="link"`, because an `<a>` without `href` has no role. A caller's own `role` still wins.
- With `asChild`, the child owns its destination, so `aria-disabled` changes only the look and the child can still navigate. The prop's JSDoc says so.

**Text**: one component for all text, headings included.

| `size` | Classes | Default for `level` |
|---|---|---|
| `caption` | `text-sm font-normal` | 6, with `weight="semibold"` |
| `body` | `text-base font-normal` | 5, with `weight="semibold"`; also the default with no `level` |
| `subtitle` | `text-lg font-medium` | 4, with `weight="semibold"` |
| `title` | `text-2xl font-semibold tracking-tight` | 3 |
| `headline` | `text-3xl font-semibold tracking-tight` | 2 |
| `display` | `text-4xl font-bold tracking-tight` | 1 |

```tsx
<Text>Body copy</Text>                            // <p>, body
<Text size="caption" color="secondary">Hint</Text>     // <p>, small and grey
<Text level={2}>Billing</Text>                    // <h2>, headline
<Text level={2} size="title">Billing</Text>       // <h2>, title
```

- `size` always beats the level's default, so structure and looks stay independent.
- `weight` sits after `size` in the `cva`, so `cn()` lets an explicit weight replace the size's own. It also replaces the `semibold` default on levels 4 to 6.
- `color`: `default` adds no class, so text inherits its color and works inside colored containers. Each of the others is `text-<name>`.
- `ref` is typed `React.Ref<HTMLElement>`, so paragraph, heading and span refs all compile. Props based on `<p>` alone reject a span ref. The component casts it internally.
- `level` and `asChild` can't be used together: with `asChild`, the child is the element. The props type enforces it.
- `warning` (2.15:1) and `tertiary` (2.6:1) are too light on white for body text.
- Exports `textVariants`, `TextVariants`, `TextSize`, `TextColor`, `TextWeight` and `TextLevel`. Phase 3's ClickableText uses the first two.

**Label**: `size` comes from `textVariants`, so Label and Text share one scale. Every size is `font-medium`. `required` adds `required-marker`.

**Icon**: the built-in icons are in `Icon.tsx`, next to the component.
- `inline-block`, because Tailwind's reset makes every `svg` a block. `align-text-bottom` lines it up with the text beside it.
- It's `aria-hidden` unless it has an `aria-label`, `aria-labelledby` or `title`. Then it's `role="img"`.
- `warning` is 2.15:1 on white, below the 3:1 guideline for icons, so pair it with text.
- KiUI's `IconType` is the union of built-in names. react-icons exports a different type with the same name.

## 3. Wiring
- **`src/base/index.ts`**: one `export *` line per component.
- **`tsdown.config.ts`**: one entry per component (`'link/index': 'src/base/link/index.ts'`, …).
- **`examples/consumer/src/main.tsx`**: render each component from its own path, and import all of them from `@kiui/base`.
- **`examples/consumer/package.json`**: `check:css` only looks for one Button class today. Extend it to look for `.required-marker` and its `"*" / ""` content line too.
- **Changeset** `.changeset/add-base-components.md`, minor: the six components, `buttonVariants` hover now working on links, and a caller's `hover:` class now overriding Button's.

One new dependency, for Icon: `react-icons` ^5.7.0. `@radix-ui/react-slot` 1.5.3 is already installed.

## 4. Tests and stories
Tests follow `CLAUDE.md`: `async`, `findBy*`, `should …`, styling by snapshot only.

- **Button**: a snapshot of every `variant` and every `color`.
- **All six**: the contract, plus one snapshot per value of each variant key.
  - Text, Box and Stack pass a `role` to the contract, per `CLAUDE.md`. Label passes only `children`: a role would replace its label semantics.
- **Link**:
  - It should render an `<a>` carrying `data-testid` and classes when `asChild` wraps a router link (a small stand-in component, no router dependency).
  - It should leave out `href`, keep the link role and have no axe violations when `aria-disabled` is true.
  - It should keep `href` when `aria-disabled={false}`.
  - It should reject a missing destination (`@ts-expect-error`).
- **Text**:
  - The contract runs twice: as a `<p>`, and as an `<h2>` with `level={2}`.
  - It should render `h1`–`h6` for each level (`findByRole('heading', { level })`), with a snapshot of each default size.
  - It should let `size` override the level's default, and `weight` override the size's (snapshots).
  - `asChild` should render the child element with the classes and IDs.
  - It should reject `level` together with `asChild` (`@ts-expect-error`), and accept a span ref with `asChild`.
- **Label**: clicking it should focus its input. The marker's effect on the accessible name is checked in the browser, because tests load no CSS.
- **Button**: it should reject `href` (`@ts-expect-error`, from the spec's rules). It should let a caller's `hover:` class replace its own (snapshot with `className="bg-promo hover:bg-promo/90"`).
- **Icon**: the contract runs for `type` and for `icon`. Snapshots cover every built-in icon, color and size. It should be hidden from screen readers without a name, and an image when it has one. It should reject both, neither, or an unknown `type`.

`pnpm typecheck` is what enforces the `@ts-expect-error` tests.

**Stories**: for each component, a Playground with explicit `options`, then an overview story showing every variant. Link also gets Disabled and As child stories. Button gets a Custom colors story (`className="bg-confirm hover:bg-confirm-hover"`). Text also gets a Headings story, showing all six levels at their default sizes.

## Points to check while building
- **Types on TS 7**: `asChild ? Slot : 'a'` and `` `h${level}` `` as JSX tags. If one fails, narrow it with a local cast, and keep the public props type unchanged.
- **The double `content` line**: Lightning CSS keeps it when minifying, and `check:css` confirms it in the consumer's build.
- **Prop tables**: Link's props are a union, which Storybook docgen can flatten badly. Add explicit `argTypes` if so.

## Changes from the spec
These go in as suggestions once Phase 2 is built:
1. Button's hover, reset and `aria-disabled` classes. These lines are already in an open Phase 1 suggestion, so I'd update that card rather than stack a second one.
2. Link: the underline hover, dropping `href` when `aria-disabled`, and `role="link"`. The "Disabled links" rule changes to match, including the `asChild` case.
3. `theme.css`: `required-marker`.
4. Heading goes away. Its inventory row is removed, Card is built from Box and Text, the `asChild` rule names only Link and Text, and Phase 2's component list drops it.
5. Text's sizes are the six names above. FormField's hint and error text change from `size="sm"` to `size="caption"`.
6. Snippets for Text, Label, Box and Stack, and separate inventory rows for Box and Stack. The count stays at ten base components, until Icon makes it eleven.
7. The Level 3 brand-button example passes `variant: 'unstyled'` to `buttonVariants`. Without it, the solid `brand` classes come along.
8. A status line for Phase 2.
9. Colors: the new tokens, Button's separate `variant` and `color`, and Text and Icon colors. The Level 3 example's own variant is renamed `promo`, because `brand` is now built in.
10. Icon: its snippet, inventory row and `react-icons` dependency, with the count going from ten to eleven.

The doc still has Phase 1's suggestions open, including the sample app → consumer check rewrite. They don't block this work, but accepting them first keeps the new ones easy to review.

## Verification
```bash
pnpm verify
```
```bash
pnpm typecheck
```
`verify` doesn't run `typecheck`, so run both. `check:types` should list 11 entry points, up from 5.

Same component from both paths, after `pnpm build`. This should print `true` for every component:
```bash
node --input-type=module -e 'const b = await import("./dist/base/index.js"); for (const n of ["Button","Link","Text","Label","Box","Stack","Icon"]) console.log(n, b[n] === (await import(`./dist/${n.toLowerCase()}/index.js`))[n])'
```

Storybook, in the browser pane (`pnpm storybook`, then `pnpm build-storybook`):
- Hover Button and a button-styled Link side by side: both should darken the same way. This also closes Phase 1's open item, checking the hover colors by eye.
- The Custom colors Button should keep its own color on hover.
- A disabled Link should show the not-allowed cursor, keep its look on hover, and not navigate when clicked.
- Label's marker should be red and follow the text. In the browser's accessibility tree, the label's name should have no `*`.
- Every Playground should list its component's props in the Controls panel. (The docs addon isn't installed.)

Commit and open a PR only when asked.
