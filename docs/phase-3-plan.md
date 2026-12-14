# Phase 3: Compositions

## Context
Phase 2 is merged (`16de741`): seven base components ship from `kiui/base` and their own paths. Phase 3 adds the first components built out of them: **ClickableText, ButtonGroup and Card**. FormField and CheckboxField wait for the form controls in Phase 5.

The spec (**KiUI component library** doc, rev 902) has a snippet for ClickableText. ButtonGroup and Card have only a "Built from" row, so this plan defines their props.

**Done when:** each one passes its wiring tests, and Card's stories show its derived child IDs.

Work on `phase-3-compositions`, off `main`. This plan is committed there.

## Decisions to review
| Decision | Why |
|---|---|
| **`ghost` changes only its text color on hover** | Your call. It takes the color's hover shade (darker, except `primary`, which gets slightly lighter), with no background. On white, hovered text is 6.1:1 or better in every color except `warning` (2.84:1) and `tertiary` (3.4:1), which were already too light at rest. `outline` keeps its 5% background tint. |
| **`ghost` and `unstyled` have no default size** | Your call: leave `size` out and there's no height or padding. `solid` and `outline` still default to `md`, and any variant with a `size` gets that size. The catch: a ghost Cancel next to Save needs `size="md"` to keep a full-size click area. |
| **ClickableText is a `ghost` Button plus an underline and Text's sizes** | Your call. Its `color` is Button's, `brand` by default, so hover shades come with it. That drops two of Text's colors: `link` (the same blue as `brand`, unless an app overrides `--color-link` alone) and `default`. To match the text around it, pass `className="text-inherit hover:text-inherit"`. |
| **ClickableText inherits its text size** unless `size` is passed | With Text's default, "Resend" inside a `caption` sentence would be larger than the words around it. Inline links already inherit. Its weight defaults to `medium`, like a standalone Link. That applies at every size, as in Label, so `size="title"` is medium here and semibold in Text. |
| **The consumer positions ClickableText and Button, through `className`** | Your call. Neither gets an alignment prop, and ClickableText adds no alignment classes. `className` already wins over Button's `justify-center`, so Button needs no change for this. |
| **ButtonGroup is a spaced row, not joined buttons** | It covers the common case, such as Cancel and Save. Joined buttons need their own corner, border and focus rules, and can come later as a new variant without breaking anything. |
| **ButtonGroup doesn't set its buttons' size or color** | Doing that needs context inside Button, or cloning children. Each Button keeps its own props. |
| **Card takes props (`title`, `description`), not parts (`<CardHeader>`)** | It's the spec's rule: tag the whole thing once and each part gets a derived ID. FormField will work the same way. |
| **Card has no `footer` prop** | A ButtonGroup goes in `children`. A footer can be added later. |
| **Card's title is a real heading, level 3 by default** | `level` changes only the element, never the look, so a card can fit any page outline. |
| **Card uses Stack as well as Box and Text** | It needs gaps between its parts, and compositions can't use a raw `<div>`. |

## 1. Components
Each one gets `src/compositions/<name>/` with the same files as `src/base/button/`: `<Name>.tsx`, `index.ts`, `__tests__/` and `__stories__/`. They import from `../../base/<name>` and `../../core`, and render no raw HTML. Button changes first, because ClickableText needs it. No theme changes and no new dependencies.

### Button: `ghost` hover, and no default size on `ghost` and `unstyled`
In `src/base/button/Button.tsx`:
```tsx
        ghost: 'text-tone hover:text-tone-hover disabled:hover:text-tone aria-disabled:hover:text-tone',
```
```tsx
    // With no size, solid and outline are md. ghost and unstyled have no height or padding
    compoundVariants: [{ variant: ['solid', 'outline'], size: undefined, class: 'h-10 px-4' }],
    defaultVariants: { variant: 'solid', color: 'brand' },
```
- Both are in `buttonVariants`, so button-styled Links and `buttonVariants()` follow them with no change to Link.
- I tried this in memory: types pass across `src/`, and the only existing snapshots that change are the `ghost` and `unstyled` ones, for Button and Link.
- The icon-only Close button in `src/base/icon/__stories__/Icon.stories.tsx` is a ghost, so it gets `size="md"`.

### ClickableText: an action that reads as text
```tsx
export type ClickableTextProps = Omit<ButtonProps, 'variant' | 'size'> & Omit<TextVariants, 'color'>;

export const ClickableText = ({ size = null, weight = 'medium', className, ...rest }: ClickableTextProps) => (
  <Button
    variant="ghost"
    className={cn(
      // Text's size, not Button's. null adds none, so the text inherits
      textVariants({ size, weight }),
      'underline-offset-4 hover:underline disabled:hover:no-underline aria-disabled:hover:no-underline',
      className,
    )}
    {...rest}
  />
);
```
- Callers leave `size` out to inherit. Nothing is passed to Button's own `size`.
- It's one `<button>`, so `testId` and `trackingId` land on it directly and there are no child IDs.
- `color`, `type="button"` and the disabled look come from Button.
- Also export `ClickableTextColor` (Button's colors), `ClickableTextSize` and `ClickableTextWeight` (Text's), as aliases.
- The consumer positions it, and Button works the same way. With no `className`, a stretched button keeps its label centered:

  | The consumer wants | `className` |
  |---|---|
  | The button at the start of a column Stack, at its own width | `self-start` |
  | A stretched button with its label at the start | `justify-start text-start` |
  | The button pushed to the end of a row | `ms-auto` |

### ButtonGroup: related buttons, laid out together
```tsx
export type ButtonGroupProps = Omit<StackProps, 'padding'>;

export const ButtonGroup = ({
  direction = 'row', gap = 'sm', align = direction === 'row' ? 'center' : 'stretch', className, ...rest
}: ButtonGroupProps) => (
  <Stack role="group" direction={direction} gap={gap} align={align} className={cn('flex-wrap', className)} {...rest} />
);
```
- It wraps on narrow screens. Pass `className="justify-end"` to right-align it.
- The JSDoc asks for `aria-label` or `aria-labelledby`, so screen readers can name the group.
- The caller writes the buttons, so the caller gives them their IDs. It derives none.
- Also export `ButtonGroupDirection`, `ButtonGroupGap` and `ButtonGroupAlign`, as aliases of Stack's types.

### Card: a bordered surface with an optional heading
```tsx
export type CardPadding = StackPadding;
export type CardLevel = TextLevel;

export type CardProps = Omit<StackProps, 'title' | 'direction' | 'gap' | 'align'> & {
  /** Inline content only: it renders inside a heading */
  title?: React.ReactNode;
  /** Inline content only: it renders inside a paragraph */
  description?: React.ReactNode;
  /** The title's heading level. Changes the element, not the look */
  level?: CardLevel;
};

// Unlike a truthy check, keeps 0 and skips a list of only false or null
const hasContent = (node: React.ReactNode) => Children.toArray(node).some((child) => child !== '');

export const Card = ({
  title, description, level = 3, padding = 'md', className, testId, trackingId, children, ...rest
}: CardProps) => (
  <Stack
    padding={padding}
    className={cn('rounded-md border border-border bg-background text-primary', className)}
    testId={testId}
    trackingId={trackingId}
    {...rest}
  >
    {(hasContent(title) || hasContent(description)) && (
      <Stack gap="xs" testId={childId(testId, 'header')}>
        {hasContent(title) && (
          <Text level={level} size="subtitle" weight="semibold" testId={childId(testId, 'title')}>{title}</Text>
        )}
        {hasContent(description) && (
          <Text size="caption" color="secondary" testId={childId(testId, 'description')}>{description}</Text>
        )}
      </Stack>
    )}
    {hasContent(children) && <Box testId={childId(testId, 'body')}>{children}</Box>}
  </Stack>
);
```
- `title` replaces the HTML `title` attribute, which would show a tooltip.
- `bg-background` and `text-primary` are set together, so text stays readable if a dark theme covers only part of the page.
- `trackingId` goes on the card only. A tracked Button inside keeps its own.
- `hasContent` (with `Children` from `react`) stays private to `Card.tsx`. With `children &&`, a `0` would print outside the body, and `{a && <X />}{b && <Y />}` with both false would leave an empty one.

## 2. Wiring
- **`src/compositions/index.ts`**: replace the placeholder comments and `export {}` with one `export *` line per component.
- **`tsdown.config.ts`**: add `'clickable-text/index'`, `'button-group/index'` and `'card/index'`.
- **`examples/consumer/src/main.tsx`**: render each from its own path and from `@kiui/compositions`, and import one named type from each path (`ClickableTextSize`, `ButtonGroupGap`, `CardPadding`).
- **Changeset** `.changeset/add-compositions.md`, minor: the three components and their import paths, `ghost` changing its text color on hover instead of its background, and `ghost` and `unstyled` buttons and links having no height or padding unless `size` is passed.

## 3. Tests
They follow `CLAUDE.md`: `async`, `findBy*`, `should …`, styling by snapshot only. All three also run `itHonorsTheBaseContract`, because each spreads its props onto one root element. Card passes `role: 'group'` to it.

- **ClickableText**
  - It should render a button, default to `type="button"`, and call `onClick` on click, Enter and Space.
  - It should not call `onClick` when disabled.
  - Snapshots: the default look (no `h-10` or `px-4`), and each color, size and weight.
  - It should let a caller position its label (snapshot with `className="justify-start text-start"`).
  - It should reject `href`, `variant` and Text-only colors such as `link` (`@ts-expect-error`).
- **Button** (added to `src/base/button/__tests__/Button.test.tsx`)
  - It should let a caller position its label (the same snapshot).
  - The existing `ghost` and `unstyled` snapshots update, and so do Link's: the new hover on `ghost`, and no height or padding on either.
  - It should use a `size` passed to `ghost` or `unstyled` (a snapshot of each with `size="md"`).
- **ButtonGroup**
  - It should be a group named by its `aria-label`, containing its buttons (`within`).
  - It should keep each button's own `data-testid`.
  - It should let a caller's `role` win (`toolbar`).
  - Snapshots: the row and column directions.
- **Card**
  - It should derive `plan__header`, `plan__title`, `plan__description` and `plan__body` from `testId="plan"`.
  - It should render no `data-testid` when there's no `testId`.
  - It should render the title as a level 3 heading, and follow `level`.
  - It should leave out each part whose prop is missing.
  - It should render a `0` inside `plan__body`, and leave the body out when its children are all `false` or `null`.
  - It should not set the HTML `title` attribute.
  - It should put `trackingId` on the card and not on its parts.
  - Snapshots: each padding, and the title at two levels with the same classes.
  - It should have no axe violations with a title, description and ButtonGroup.

## 4. Stories
Titles are `Compositions/<Name>`. Each has a Playground with explicit `options`.
- **ClickableText**: All variants, Disabled, In a sentence (inside `caption` and `body` text, next to an inline Link), and Positioning.
- **Button** (existing stories): add Positioning. Both Positioning stories show the three `className` rows from section 1, in a column Stack and a row.
- **ButtonGroup**: Directions, Mixed variants (with the ghost at `size="md"`), and Wrapping (in a narrow container).
- **Card**: Paddings, With actions (a ButtonGroup in the body), and **Child IDs**, which reads the `data-testid`s from the rendered card and lists them next to it.

## Points to check while building
- **Ghost on a dark background**: hover darkens the text, which lowers its contrast there. Phase 2 measured that for links (3.76:1 to 2.99:1). There's no dark theme until Phase 4, so fix the hover tokens then.
- **Storybook controls**: `title` and `description` are `ReactNode`, so set them to `text` in `argTypes`.
- **Long ClickableText**: a `<button>` wraps as a block, not word by word like a link. Check it in the In a sentence story. If it looks wrong, document it for short labels only, since no CSS fixes it.

## Changes from the spec
These go in as suggestions once Phase 3 is built:
1. ClickableText's snippet: built on `ghost`, with Button's colors instead of Text's, the inherited size, `medium` weight, the disabled hover, and that the consumer positions it through `className`. Those lines already have an open Phase 2 suggestion, so I'd update that one. "Built from" becomes "Button (ghost) + Text sizes".
2. Snippets for ButtonGroup and Card.
3. The inventory's Card row becomes "Stack, Box, Text", and ButtonGroup's becomes "Stack, around the caller's Buttons".
4. The Compositions intro: derived IDs apply to parts the composition renders itself. Children passed in keep their own. So Phase 3's "Done when" asks only Card's stories to show derived IDs: ClickableText and ButtonGroup derive none.
5. Button's snippet: `ghost`'s hover, and the size rule. The Level 3 example changes with it: `promo` passes `size ?? 'md'` to `buttonVariants`, or a promo button with no `size` would have no height.
6. A status line for Phase 3.

## Verification
```bash
pnpm verify
```
```bash
pnpm typecheck
```
`verify` doesn't run `typecheck`, so run both. `check:types` should list 14 entry points, up from 11.

Same component from both paths, after `pnpm build`. This should print `true` three times:
```bash
node --input-type=module -e 'const g = await import("./dist/compositions/index.js"); for (const [n, p] of [["ClickableText","clickable-text"],["ButtonGroup","button-group"],["Card","card"]]) console.log(n, g[n] === (await import(`./dist/${p}/index.js`))[n])'
```

Storybook, in the browser pane (`pnpm storybook`, then `pnpm build-storybook`):
- Solid and outline Buttons should look the same as before. Ghost should have no background on hover, only a text color change, and no padding without a `size`.
- ClickableText should line up with the sentence around it, match its size, and underline on hover unless disabled.
- In both Positioning stories, each button and label should sit where its `className` puts it.
- Tab should reach each ClickableText and grouped Button, with a visible focus ring.
- ButtonGroup should wrap in the narrow container without overflowing.
- Card's Child IDs story should list all four derived IDs.

Commit and open a PR only when asked.
