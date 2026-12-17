# Phase 8: Website base components

## Context
KiUI covers forms, buttons and cards, but not a whole website. A portfolio-style site also needs page layout, images, code, tables and dialogs. Phase 8 adds eleven base components for that, and extends Stack, Box, Text, Tag and Link. Phase 9's compositions (Menu, Drawer, CodeBlock, CopyButton and others) are built from them.

**Done when** every new base component passes `itHonorsTheBaseContract`, and `@kiui/react/base` and `@kiui/react/<name>` give the same component.

**Status:** done on 2026-12-16, and merged (PR #10, `bd4a054`). It isn't on npm yet: the changesets wait in the "Version Packages" PR.

## What I checked before building
I compiled the new utilities with the repo's Tailwind, tried native elements in Chrome 156, and calculated contrast with `test-utils/contrast.ts`. The checks on the finished components are under Verification.

- **Removing an open dialog loses focus.** If the app unmounts it, focus drops to `<body>`. Calling `close()` first returns focus to the button that opened it.
- **React's StrictMode would close a Dialog as soon as it opens.** It runs effects twice, so a late `close` event arrives while the dialog is open again. Dialog has to ignore that event.
- **A `<details>` that starts open still fires `toggle`**, so tracking has to skip that one.
- **jsdom has no `showModal()`.** Tests need a small stand-in, and focus and Escape need checking in a real browser.
- **`closedby` doesn't work in Safari**, so closing on a backdrop click needs KiUI's own code.
- **Safari doesn't let the keyboard reach a scrolling area** without `tabIndex={0}`.
- **Meter passes 3:1 in every color** in the light, dark and Acme themes when its fill is `text-tone` on a `muted` track. The lowest is 3.8:1. With `bg-tone`, purple in dark is 2.65:1 and warning in light is 1.9:1.
- **React passes `toggle` up to parent components**, which browsers don't. Opening a Disclosure inside another one also runs the outer one's handler.
- **A wide table pushes the page sideways**, even on a tablet. In a wrapper that scrolls, it keeps its normal column widths, fills the space when it fits, and scrolls only when it doesn't. I tried this in Chrome, from 343 to 1280px.
- **`role="caption"` on a `<caption>` fails axe** (`aria-allowed-role`). The plain element passes.
- **axe finds nothing in a closed Dialog**, so the contract has to run on an open one.

## Decisions
| Decision | Why |
|---|---|
| **Full names for parts**: `TableRow`, `DescriptionTerm` | You chose this. |
| **Table stacks on phones, and scrolls instead inside a `TableScroll`** | You chose this. It stays a real `<table>`, so copying into a spreadsheet and reader modes still work. |
| **`TableScroll` is its own part, not a prop on Table** | You chose this. Making the `<table>` itself scroll means nearly even columns, which squeeze a long cell. A wrapper leaves the columns sized by their content. |
| **Table is base parts now, and Phase 9 adds a `DataTable` composition** | You chose this. The parts allow any table, including merged cells and footers. DataTable takes `columns` and `rows`, so each column name is written once and fills in the phone labels. |
| **Dialog takes `open` and `onClose`** | You chose this. Leaving `open` out and calling `showModal()` on a ref works too. |
| **A backdrop click closes a Dialog, and `closeOnBackdropClick={false}` turns that off** | You chose this. |
| **No nested Dialogs** | You chose this. Close one before opening another. |
| **A Dialog can touch the screen edges on phones** | You chose this. Its `max-w-*` class replaces the browser's own margin. |
| **`xl` is 40px and `2xl` is 80px** | You chose this. Stack, Box and Grid share the scale. Card gets the new padding through Stack, and ButtonGroup the new gaps. |
| **Dialog, Meter and TableScroll require a name, and Image requires `alt`** | Screen readers can't describe them without one, so TypeScript reports it. `alt=""` is still allowed for decoration. |
| **Meter is a base component, and gets an optional `label` in Phase 9** | You chose this. The bar is one element, with its fill and gaps drawn in CSS. A label is a basic building block, so it goes in Meter itself, not in a composition. Checkbox gets one too. |
| **Meter is a `div` with `role="meter"`** | Browsers style the native `<meter>` too differently, and it can't show segments. |
| **Page padding is a token, `--spacing-gutter`** | It grows with the screen from 16 to 32px. One `px-gutter` class is easy to override, and a theme can change it. |
| **Disclosure reports `open` when tracked, and Dialog reports nothing** | People act on a Disclosure directly. A Dialog opens because of a Button, which already reports the click. |
| **Tag gets an `lg` size** | Link's `pill` variant shares Tag's styling, and Link already has `lg`. |
| **A `pill` link is at least 24px tall** | You chose this. A small one would be 22px, and WCAG AA asks for 24px unless there's enough space around it. Tag isn't clickable, so it doesn't change. |

## 1. Theme (`src/theme/theme.css`)
- **Tokens**: `--spacing-gutter: clamp(1rem, 4vw, 2rem)` and `--color-overlay: oklch(0 0 0 / 0.5)`.
- **Utilities**, for what `cva()` can't hold:

| Utility | What it does |
|---|---|
| `grid-fit-*` | `repeat(auto-fit, minmax(min(<container size>, 100%), 1fr))`. The `min()` stops overflow on narrow screens |
| `scroll-lock` | `:root:has(&:modal) { overflow: hidden }`, so the page behind a Dialog doesn't scroll |
| `meter-bar`, `meter-steps` | The fill as a `::before` in `currentColor`, and a mask that cuts the gaps. Uses a system color in Windows high contrast mode, which replaces background colors |
| `cell-label` | A stacked cell's column name, from `data-label`. Its alt text is empty, because the column header already names it |

## 2. New base components
Each one goes in `src/base/<name>/`, shaped like `src/base/box/Box.tsx`.

| Component | Props | Notes |
|---|---|---|
| **Grid** | `columns` (1–6, 12) or `minChildWidth` (`3xs`–`lg`), `gap` | TypeScript allows only one of the two. `minChildWidth` adapts to phones, and `columns` doesn't |
| **Container** | `size`: `sm` 640, `md` 768, `lg` 1024 (default), `xl` 1280, `full` | `mx-auto w-full px-gutter` |
| **Image** | `alt`, `ratio` (`1/1`, `4/3`, `3/2`, `16/9`), `fit` (`cover`, `contain`) | `loading` stays native. `imageVariants` can style `next/image` |
| **Meter** | `value`, `max` (default 1, like HTML), `steps`, `color`, `size` | Keeps the bar between 0 and `max`. Sets `aria-valuenow`, `-valuemin` and `-valuemax` |
| **Code**, **Pre** (`code/`) | none | `bg-surface-sunken`, mono. Pre scrolls sideways and has `tabIndex={0}`. Code drops its own background and padding inside a Pre |
| **Table** and parts | see below | |
| **DescriptionList**, **DescriptionTerm**, **DescriptionDetails** | `direction`, `gap` | Wrap each pair in a Stack, which HTML allows. `direction="row"` wraps, for the project details row |
| **Dialog** | `open`, `onClose`, `closeOnBackdropClick`, `size` (`sm`, `md`, `lg`) | see below |
| **Disclosure**, **DisclosureSummary** | native `open`, `name`, `onToggle` | Keeps the browser's marker. The same `name` on several makes an accordion |
| **Status** | `visible` | `role="status"`, and for screen readers only unless `visible`. It has to be on the page before its message changes |
| **VisuallyHidden** | `focusable` | `focusable` shows it while something inside has focus, for skip links |

### Table
`Table`, `TableHead`, `TableBody`, `TableFooter`, `TableRow`, `TableHeader` (`th`), `TableCell` (`td`), `TableCaption` and `TableScroll` (`div`):
```tsx
<TableRow>
  <TableHeader scope="row">Native dialog</TableHeader>
  <TableCell label="Size">0 kB</TableCell>
</TableRow>
```
- **Stacking** is the default below 640px, and Table has no prop for it. The parts stack with classes such as `not-in-data-table-scroll:max-sm:block`, which don't apply inside a `TableScroll`. That needs no React context, so they all work in server components.
- **Stacked**: each row is a block, and `label` shows beside each value. The head row is hidden visually but not from screen readers. A cell with no `label` shows only its value. `label` is plain text, because CSS draws it.
- **Scrolling**: wrap the Table in a `TableScroll`, which works at every width. The table fills the space when it fits, and scrolls when it doesn't:
  ```tsx
  <TableScroll aria-labelledby="sizes">
    <Table>
      <TableCaption id="sizes">Bundle sizes</TableCaption>
      …
    </Table>
  </TableScroll>
  ```
  `TableScroll` writes `data-table-scroll`, and has `overflow-x-auto`, `role="region"`, KiUI's focus ring and `tabIndex={0}`. It can be focused even when the table fits, because only JavaScript could tell.
- **Roles**: each table part except `TableCaption` states its ARIA role, because changing `display` can make a browser stop treating it as a table. `TableHeader` is a `rowheader` with `scope="row"`, and a `columnheader` otherwise.

### Dialog
A client component, with its `cva()` in `variants.ts`.
```tsx
useLayoutEffect(() => {
  const dialog = el.current;
  if (!open || !dialog) return;
  if (!dialog.open) dialog.showModal();
  return () => dialog.close(); // before React removes it, so focus goes back
}, [open]);
```
- **`open` requires `onClose`** in TypeScript. Escape closes the dialog by itself, so the app's state has to follow. `open` never reaches the element, because HTML's own `open` isn't modal.
- **`onClose` is skipped while the dialog is open**, which handles StrictMode.
- **It also closes on unmount when it was opened by ref.** The effect above returns early without `open`, so a second one, with an empty dependency list (`[]`), calls `close()` in its cleanup. Otherwise focus is lost.
- **A backdrop click counts only if the press also started there.** Selecting text and letting go outside must not close it. The dialog has padding, so this compares the pointer with the dialog's edges. `closedby` is left out of the props, so there's one way to set this.
- **Look**: `bg-surface-raised text-primary m-auto backdrop:bg-overlay scroll-lock`, with a height limit and its own scrolling. No display class, because one would show a closed dialog.
- **Refs**: export `setRef` from `src/core/track-change.ts` and `src/core/index.ts`, to fill both the caller's ref and Dialog's own.

### Disclosure
A client component. It remembers whether it was last open, starting from the `open` prop, and announces `open` only when that has just changed. So it stays quiet for:
- the `toggle` from starting open
- a Disclosure inside it. Phase 9's NavList nests them.

## 3. Changes to existing components
| File | Change |
|---|---|
| `src/base/stack/Stack.tsx` | `wrap`, plus `xl` (`gap-10`, `p-10`) and `2xl` (`gap-20`, `p-20`) |
| `src/base/box/Box.tsx` | The same two paddings |
| `src/base/text/Text.tsx` | `family`: `sans` or `mono`. Without it, text inherits |
| `src/base/tag/Tag.tsx` | `lg` size |
| `src/base/link/Link.tsx`, `variants.ts` | `pill`, from `tagVariants` with Link's `color` and `size`. `linkVariants` gets a `pill` variant for what Tag lacks: the focus ring, the disabled look and `min-h-6`. Hover makes the border solid, because a stronger fill would lower the text's contrast. The comments on `color` and `size` say they apply to `pill` too |
| `src/core/types.ts` | `AccessibleName`: `aria-label` or `aria-labelledby` is required. For Dialog, Meter and TableScroll |

## 4. Wiring
- **Each new path** needs a line in `tsdown.config.ts`, a budget in `.size-limit.ts`, an export in `src/base/index.ts`, and both imports in `examples/consumer/src/main.tsx`. Raise the `base` and `cn()` budgets as measured.
- **`src/core/merge-config.ts`**: add the new class groups (`max-w`, `aspect`, `object`, `grid-cols`, `overflow` and others). `cn.test.ts` names any missing Tailwind class, but not KiUI's own utilities. `grid-fit` goes in the `grid-cols` group, so either one replaces the other, and gets its own test there.
- **`'use client'`**: Dialog, and Disclosure for its tracking. Everything else works on the server.

## 5. Tests and stories
- **`base-contract.tsx`** takes an optional `wrapper`, so a `td` or `dt` renders inside valid parents. Every part runs the contract, and Dialog runs it with `open` and `onClose`.
- **`test-utils/setup.ts`** gets a stand-in for `showModal()` and `close()`, with a `close` event that fires late, as in browsers.
- **Dialog**: opens and closes with `open`, works by ref, stays open in StrictMode, closes before unmounting (with `open` and by ref), and calls `onClose` once. It closes on a backdrop click, but not when that's turned off, on a click inside, or on a press that starts inside.
- **Disclosure**: `itAnnouncesWhenTracked` with `open`, and nothing when it starts open, when it closes, or when a Disclosure inside it opens.
- **Meter**: its ARIA values, and values outside 0 to `max`.
- **Table**: roles, `scope` and labels, and `TableScroll`'s name and `tabIndex`.
- **Theme test**: Meter's fill is 3:1 or better on its track, and secondary text is 4.5:1 on the sunken and raised surfaces.
- **Stories** for each component. Include a stacked Table, a `TableScroll` with one very long cell, a Dialog with a form, and a skip link. A story under Base shows one component, not a combination that belongs in a composition.

## 6. Changesets and docs
- **Changesets**, all minor: one for the new components, and one for the Stack, Box, Text, Tag and Link additions. Nothing breaks.
- **`p-gutter`** is the example of an app's own size in `.changeset/class-name.md` and `cn.test.ts`. Use another name in both, now that KiUI defines `gutter`.
- **README**: a short "Build a page" section with Container, Grid and Stack, the Table `label` rule, when to use `TableScroll`, and a Dialog example that says to close one Dialog before opening another.
- **`CLAUDE.md`**: related parts share one folder and file, such as `table/Table.tsx`, and a wrapper is needed to test them.
- **Spec suggestions**, added after the merge and waiting for review: the choices above, Tag's `lg`, the `test` check, Phase 8's status, and `DataTable`, Gallery and the labels below in Phase 9.
- **CI**: the tests also run as their own `test` check, and `main` takes a PR only once `test` and `verify` pass.

## Left out
- **Drawer, CopyButton, CodeBlock and collapsible navigation**: Phase 9.
- **Labels on Checkbox and Meter**: Phase 9. An optional `label`, which can be any content:
  - Without one, each is still one element. With one, a Stack holds the label and the control, beside each other in Checkbox and one above the other in Meter.
  - `className`, `ref`, `testId` and `trackingId` stay on the control.
  - Meter needs a `label`, `aria-label` or `aria-labelledby`, and still works in server components.
  - `FormCheckbox` wraps that Checkbox and adds the hint and error. Its label's test ID changes from `x__label` to `x__input__label`.
  - Until then, put a Text beside the Meter and connect them with `aria-labelledby`.
- **Gallery**: Phase 9. Images in a Grid, cropped to the same shape. Until then, use `Grid` with `minChildWidth` and give each `Image` the same `ratio`.
- **`DataTable`**: Phase 9. It's built only from the Table parts, and has no sorting or data fetching. The shape to start from:
  ```tsx
  <DataTable
    caption="Tradeoffs"
    rows={options}
    columns={[
      { key: 'name', header: 'Option', rowHeader: true },
      { key: 'size', header: 'Size' },
      { key: 'status', header: 'Status', cell: (row) => <Tag>{row.status}</Tag> },
    ]}
  />
  ```
- **Nested Dialogs.** This includes opening a Dialog from Phase 9's Drawer, which is a Dialog itself.
- **Dialog title and footer slots.** That combines components, so it would be a composition.
- **Responsive props**, such as `columns={{ md: 3 }}`. Use `minChildWidth`, or `className="md:grid-cols-3"`.
- **Sorting and selecting in Table.** That's app behavior.

## Verification
```bash
pnpm verify && pnpm build-storybook
```
```bash
pnpm storybook
```
- **Dialog**, in Chrome and Safari: Tab stays inside, Escape and a backdrop click close it, focus returns to the button, and the page behind doesn't scroll.
- **Dialog with a form**: select text and let go outside. It should stay open.
- **Table at 375px**: rows stack with their labels. VoiceOver should still announce a table.
- **`TableScroll` at 375, 768 and 1280px**, in Chrome, Safari and Firefox: a short table fills the width, and a wide one scrolls with the arrow keys without moving the page.
- **Grid at 375px**: one column, with no sideways scrolling.
- **Every new story in Dark**: Code looks inset, Dialog looks raised, and every Meter color is easy to see.
- **Meter in high contrast mode**, emulated with `forced-colors` in Chrome's dev tools: the fill still shows.

**Results**
- `pnpm verify` (953 tests), `pnpm build-storybook` and CI all pass.
- **Chrome**: the Dialog, table, accordion, skip link and `pill` height checks passed in the built Storybook, and so did Meter in dark and in high contrast mode.
- **No recorded check**: Grid at 375px, and the other new stories in Dark.
- **Firefox**: the Dialog, table, accordion and Meter checks passed.
- **Safari and VoiceOver**: you checked these by hand. The stacked table works with VoiceOver.
