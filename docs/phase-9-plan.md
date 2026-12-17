# Phase 9: Website compositions

## Context
Phase 8 added the building blocks for a website. Phase 9 combines them into the patterns a portfolio-style site needs: menus, a drawer, site navigation, code blocks, data tables and a gallery. It also extends Card, and gives Checkbox and Meter their own labels. It's the last phase before the `1.0.0` release in Phase 10.

**Done when** every composition passes its wiring tests, and Menu, Drawer and CopyButton work by keyboard and screen reader in Storybook.

It ships as two PRs:
- **PR 1** goes on `phase-9-interactive`, off `main` (Phase 8 is merged, `bd4a054`). It holds Menu, DialogHeader, CopyButton and the change to Dialog. `docs/phase-8-plan.md` has uncommitted edits, so include them on this branch with this plan.
- **PR 2** goes on `phase-9-website-compositions`, off `main` once PR 1 is merged. It holds everything else, Drawer included, so Drawer is built once, with the NavList it usually holds.

**Status:**
- PR 1 merged on 2026-12-17 (PR #11, `90465f2`). Its results are under Verification. Spec suggestions for it are in the doc, waiting for your review.
- PR 2 is in progress. Nav, List, Article, the labels on Checkbox and Meter, FormCheckbox, Card, Gallery, DataTable, NavList, NavTabs, CodeBlock, ModalDialog and Drawer are built. Everything in the plan for PR 2 is done.
- ModalDialog, with DialogHeader, DialogBody and DialogFooter, replaced PR 1's DialogHeader before it was published. It had only reached the "Version Packages" PR, so PR 1's changeset drops it and nothing breaks.

## What I checked
I tried the native elements in Chrome 156, compiled the new classes with the repo's Tailwind, and calculated contrast with `test-utils/contrast.ts`. I haven't tried Safari or Firefox, or built any of this in React yet.

- **The browser's `popover` does most of Menu's work.** It opens on top of everything, even from an area that clips its content, and closes on Escape or an outside click. Near the screen's edge it flips to the other side.
- **A popover can lose focus when it closes.** If the button wasn't focused when the menu opened, focus stays on the hidden item. As far as I know, Safari doesn't focus a button on click, so Menu returns focus itself.
- **A Menu works inside a Dialog.** After real clicks, the first Escape closes only the menu. When a script opened both, one Escape closed both, so test this with real clicks.
- **An outside click leaves focus where the person clicked**, not on the menu's button.
- **Placing the menu needs CSS anchor positioning**, which came with Safari 26 and Firefox 147. Older browsers can show the menu in the middle of the screen, where it still works.
- **jsdom has no `showPopover()`**, so tests need a stand-in, as Dialog did.
- **A button can close the dialog it's in** with `closest('dialog').close()`, so it needs no context.
- **Line numbers can stay out of copied code.** With `select-none`, selecting the whole block copies only the code.
- **A highlighted menu item needs the hover text color.** On `muted`, `text-tone` drops to 4.19:1 for purple in dark. `text-tone-hover` is 5.2:1 or better for every color in all three themes.

A review of this plan then tried these in Chrome 159, on a plain HTML page:
- **Tailwind's reset removes the popover's `margin: auto`.** Without anchor positioning, the menu then sits in the top-left corner, not the middle. The menu has to set `margin: auto` itself.
- **A long menu runs off the screen.** With 30 items it covered its button, and the last items couldn't be reached. `max-height: 100%` alone stops it flipping: near the bottom of the screen it shrank to 30px.
- **One backdrop click closed both a Menu and the Dialog it was in.**
- **React 19.0's `useId` gives `:r1:`, and Chrome rejects `--:r1:` as an anchor name.** 19.1's `«r1»` and 19.2's `_r_1_` both work, and KiUI supports `react ^19.0.0`.
- **Focus from a script after a mouse click doesn't match `:focus-visible`**, so a highlight on `focus-visible:` wouldn't show on a menu opened by mouse.
- **`muted` is only 1.12:1 on `surface-raised`.** A highlighted item needs more than its background to stand out.
- **jsdom always answers false to `matches(':popover-open')`.**
- **Slot lets the child's props win.** A trigger with its own `id` keeps it.

## Decisions
| Decision | Why |
|---|---|
| **New base components: Nav, List, ListItem and Article** | You chose this over an `as` prop. Each still renders one element. |
| **A Card in an article is `<Article><Card /></Article>`** | You chose this. Card always renders a `div`, so the spec's `as` option is dropped. |
| **Menu takes an `id` and a `trigger`, and passes the ID to both** | You chose this. The trigger is your own Button, so Button's props stay off Menu. The ID is written once, so the two can't disagree. There's no context or helper. |
| **`id` is optional on Menu** | Without one, Menu makes its own, as FormInput does. |
| **Menu items can be `checked`, and can stay open** | You chose this. Screen readers announce a checked item as on or off. |
| **Menu is at most 10½ items tall, then scrolls** | You chose this. The half item shows that there's more. |
| **Menu is at least as wide as its button, and at most 320px** | You chose this. Each item is one line, and a longer label is cut off, so 10½ items is always the same height. |
| **With a Menu open in a Dialog, a backdrop click closes only the menu** | You chose this. Escape works the same way, and a Dialog with a form keeps its work. |
| **ModalDialog has its own parts: DialogHeader, DialogBody and DialogFooter** | You chose this over `title` and `footer` props, and over `Dialog.Header`. The parts are named exports, because a server component can't dot into a client module, and base Dialog renders one element. ModalDialog passes its title ID to DialogHeader through context, so it names itself. |
| **Drawer has its own parts** | You chose this. It doesn't share ModalDialog's. |
| **Drawer slides in, with CSS only** | You chose this. It closes at once, and doesn't move for people who ask for reduced motion. |
| **Checkbox and Meter take an optional `label`**, and there's no labelled Meter composition | You chose this in Phase 8. |
| **The current page is marked with the native `aria-current="page"`** | NavList and NavTabs style that attribute, so there's no extra prop, and routers that set it themselves work too. |
| **CodeBlock takes `code` as plain text, and colored code as children** | The text gives the line count, and the same string goes to CopyButton. KiUI bundles no highlighter. |
| **Labels such as "Copied" and "Close" are required props** | A composition has no fixed copy, so every app can translate them. |
| **Test IDs go on the control, and repeated parts use their keys** | You chose this. It's the rule Checkbox's `label` already follows, and IDs stay with their row when an app sorts a table. |
| **Two PRs, with Menu first** | You chose this. Menu has the most unknowns, so it's built and tried in every browser before the rest. |

## 1. New base components
In PR 2. Each works in server components.

| Component | Element | Props and notes |
|---|---|---|
| **Nav** | `nav` | Native props only. Name it when a page has more than one |
| **List** (`list/`) | `ul`, or `ol` for `number` | `variant`: `bullet` (default), `number` or `plain`. `gap` uses Stack's scale. `plain` sets `role="list"`, because Safari stops announcing a list that has no markers |
| **ListItem** (`list/`) | `li` | Native props only |
| **Article** | `article` | Native props only |

## 2. Changes to existing components
**Dialog** (PR 1): a backdrop click while a popover inside it is open closes only that popover. Dialog checks this on `pointerdown`, because the browser closes the popover only when the button is released.

**Checkbox and Meter: `label`** (PR 2), which can be any content.
- Without one, each still renders one element. With one, a Stack holds the label and the control: side by side for Checkbox, and one above the other for Meter.
- `className`, `ref`, `testId`, `trackingId` and native props stay on the control. The label's test ID is `x__label`.
- Checkbox uses Label with `htmlFor`, and passes `required` to it for the marker. FormCheckbox's offsets, which line the box up with the label's first line, move into Checkbox.
- Meter uses a Box and `aria-labelledby`, because a `<label>` can't name a `div`, and a Text paragraph can't hold a Stack.
- Meter requires a `label`, `aria-label` or `aria-labelledby`. It stays a server component, because React allows `useId` there.

**FormCheckbox** wraps that Checkbox, and adds the hint and error, lined up under the label's text. Its label's test ID changes from `x__label` to `x__input__label`.

**Card** (PR 2):

| Prop | What it does |
|---|---|
| `title` | Now any content, such as a Link |
| `titleLevel` | 1 to 6, default 3. Changes the heading, not its size |
| `meta` | Sits beside the title, such as a date. Wraps below it when there's no room. Test ID `x__meta` |
| `media` | Sits above everything, edge to edge, such as an Image. Its top corners are rounded to match the Card's, by the `card-media` utility: the first child, and an image or video directly in it, such as in a Link. It has no specificity, so a caller's `rounded-*` wins. Card doesn't use `overflow-hidden` for this, because it would cut off focus rings. The padding moves to an inner Stack, only when `media` is set. Test ID `x__media` |

## 3. New compositions
Each goes in `src/compositions/<name>/`, with related parts in one file.

**Test IDs**, for all of them: each part a composition renders itself gets `x__part`. Anything the caller passes in keeps its own, such as a Menu's trigger, CodeBlock's `actions` or a NavTab's `end`. A component the caller renders, such as MenuItem or NavTab, takes its own `testId`, and it goes on the control.

### Menu (PR 1)
`Menu`, `MenuItem` and `MenuLink`, all client components:
```tsx
<Menu id="options" trigger={<Button variant="outline">Options</Button>}>
  <MenuItem onClick={rename}>Rename</MenuItem>
  <MenuItem checked={wrap} closeOnClick={false} onClick={toggleWrap}>Wrap lines</MenuItem>
  <MenuItem color="danger" onClick={remove}>Delete</MenuItem>
  <MenuLink href="/settings">Settings</MenuLink>
</Menu>
```
- **Structure**: Menu renders the trigger, then a Box with `popover="auto"` and `role="menu"`. `id="options"` gives `options-trigger` and `options-menu`, like a form field's `-hint` and `-error`. A trigger with its own `id` keeps it, because Slot lets the child win, so the menu is named after that ID instead.
- **Wiring**: Slot puts `id`, `popoverTarget`, `aria-haspopup="menu"` and the anchor name on the trigger, as `asChild` does. The menu is named after it with `aria-labelledby`. Menu's other props go on the menu itself.
- **Test IDs**: `x` goes on the menu. Menu derives none, because the trigger and the items are yours.
- **MenuItem** is a Button with `role="menuitem"`, or `menuitemcheckbox` when `checked` is passed. **MenuLink** is a Link, so `asChild` works for router links. Both are one line, cut off with `truncate`.
- **Keys**: opening focuses the first item. Up and Down wrap around, Home and End jump, and disabled items are skipped. Tab closes the menu and moves on from the trigger.
- **Closing**: an item closes its menu with `closest('[popover]')`, before it runs your `onClick`. Focus is then back on the trigger if the click opens a Dialog, and returns there when the Dialog closes. In a Dialog, a backdrop click closes only the menu.
- **Focus**: when the menu closes with focus inside, Menu focuses the trigger. That covers Escape, Tab and choosing an item.
- **Highlight**: the focused item uses `focus:`, not `focus-visible:`, with `bg-muted` and `text-tone-hover`, because a menu opened by mouse gets no `:focus-visible`. Keyboard use also gets the focus ring. High contrast mode removes the background, so there the item gets an outline.
- **Size**: at least as wide as the trigger, with `anchor-size(width)`, and at most `max-w-xs` (320px). At most 10½ items tall, then it scrolls. Moving focus to an item scrolls it into view.
- **Placement**: a new `anchor-below` utility in `theme.css`:
  ```css
  margin: auto; /* Tailwind's reset removes the browser's centering */
  @supports (position-area: block-end) {
    margin: 0;
    position-area: block-end span-inline-end;
    position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline, --menu-scroll-below, --menu-scroll-above;
  }
  ```
  The two last fallbacks are `@position-try` rules beside it, for a screen too short for 10½ items. They set `max-height: 100%`, so the menu fits the space left, and a minimum height, so the browser skips a side with too little room.
- **Anchor name**: it comes from `useId`, not from your `id`, so any `id` is safe in CSS. Menu keeps only the letters, digits and `_`, because React 19.0's `:r1:` isn't valid in an anchor name.
- **No display class on the menu**, because one would show it while it's closed.

### ModalDialog (PR 2, replacing PR 1's DialogHeader)
```tsx
<ModalDialog open={open} onClose={() => setOpen(false)}>
  <DialogHeader closeLabel="Close">Settings</DialogHeader>
  <DialogBody>…</DialogBody>
  <DialogFooter><Button onClick={save}>Save</Button></DialogFooter>
</ModalDialog>
```
- **ModalDialog** takes Dialog's props, and is a column with no padding of its own. It names itself after DialogHeader's heading, through a context that holds the title ID: `<id>-title`, or one from `useId`. Without a DialogHeader, TypeScript can't tell, so pass `aria-label`. `x` goes on the dialog.
- **DialogHeader** is the heading, `level` 2 by default, and a 32px ghost Button that closes the dialog it's in with `closest('dialog')`, so `onClose` runs as usual. A line sits under it. Test IDs `x__title` and `x__close`.
- **DialogBody** is the only part that scrolls, so the header and footer stay in view.
- **DialogFooter** is a row of actions at the end, with a line above it. It wraps on narrow screens.
- Each part takes its own `testId`. None takes `padding`, because each sets its own.

### Drawer (PR 2)
```tsx
<Drawer side="start" open={open} onClose={() => setOpen(false)}>
  <DrawerHeader closeLabel="Close menu">Menu</DrawerHeader>
  <DrawerBody><NavList aria-label="Main">…</NavList></DrawerBody>
  <DrawerFooter><Button>Sign out</Button></DrawerFooter>
</Drawer>
```
- **Drawer** takes Dialog's props, without `size`, plus `side`: `start` (default) or `end`, which follow the page's direction. It's 320px wide at most, full height, with square corners and `max-h-none`, because browsers cap a dialog's height. The slide is a `starting:open:` class with `motion-reduce:transition-none`. `x` goes on the dialog.
- **DrawerHeader, DrawerBody and DrawerFooter** are its own parts, built like ModalDialog's, with less padding: a title ID through context, a 32px close button, and only the body scrolling. Each takes its own `testId`, and DrawerHeader adds `x__title` and `x__close`.
- Close it in a link's `onClick`, or when the router's location changes: a page change doesn't close it.

### NavList and NavTabs (PR 2)
```tsx
<NavList aria-label="Docs">
  <NavListLink href="/" aria-current="page">Home</NavListLink>
  <NavListGroup label="Guides" open>
    <NavListLink href="/guides/forms">Forms</NavListLink>
  </NavListGroup>
</NavList>

<NavTabs aria-label="Open files">
  <NavTab href="/button" aria-current="page" end={closeButton}>Button.tsx</NavTab>
</NavTabs>
```
- Both are a Nav around a `plain` List, and TypeScript requires a name. Their links take Link's props, so `asChild` works.
- **Test IDs**: `x` goes on the Nav. Each NavListLink, NavListGroup and NavTab takes its own `testId`, which goes on its link, or on a group's summary.
- **NavListGroup** is a Disclosure holding another List, so groups can nest. Pass `open` to the group with the current page.
- **NavTabs** scrolls sideways when the tabs don't fit. These are links, not ARIA tabs, so the Tab key moves between them. `end` sits beside the link, never inside it.
- **How they look**: a NavListLink is a block link in `secondary` text, `primary` on hover. The current page is `primary` and semibold, with a 2px bar in `tone` on its start edge. NavTabs sit in a row over a 1px border. The current tab is `primary`, with a 2px bar in `tone` under it, and the others are `secondary`. Weight or a bar marks the current page, not color alone.
- **Focus rings** are drawn inside each NavTab, with a negative `outline-offset`, because the scrolling row cuts off anything outside it.

### CodeBlock and CopyButton (CopyButton in PR 1, CodeBlock in PR 2)
```tsx
<CodeBlock
  code={source} title="Button.tsx" lineNumbers
  actions={<CopyButton value={source} copiedLabel="Copied">Copy</CopyButton>}
>
  {highlighted}
</CodeBlock>
```
- **CodeBlock**: children default to `code`. The header shows only with a `title` or `actions`. With a `title`, the block gets `role="region"` and is named after the title, because a `pre` can't have a name without a role. Line numbers are a separate column that stays in view while the code scrolls, hidden from screen readers. One newline at the end of `code` adds no line number. Test IDs `x__header`, `x__title`, `x__lines` and `x__code`, which is the Pre.
- **CopyButton** takes Button's props, without Button's native `value`, plus `value`, `copiedLabel` and an optional `onCopyError`. Its icon and text change for two seconds, and a Status beside it announces `copiedLabel`. The timer is cleared if it unmounts first. Without children it's icon-only, and needs an `aria-label`. `x` goes on the Button, and the Status is `x__status`.
- **If copying fails**, CopyButton never says "Copied". It calls `onCopyError`, or lets the error surface if there isn't one. Browsers have no clipboard on plain `http` pages, so that counts as a failure too.

### DataTable (PR 2)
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
- `header` is plain text, and is also the label of each stacked cell. `scroll` wraps the table in a TableScroll, named after the caption.
- `key` must be a field of the row that React can render, or the column needs a `cell`. TypeScript checks this.
- `rowKey` gives each row its React key. Without it, the key is the row's position.
- **Test IDs**: `x` always goes on the Table, and `scroll` adds `x__scroll`, so tests find the table the same way either way. Rows are `x__row-<key>`, from `rowKey` or the position. Cells get none: find the row, then the cell in it.
- It works in server components. Footers and merged cells still use the Table parts.

### Gallery (PR 2)
`<Gallery images={[{ src, alt }]} ratio="4/3" minChildWidth="2xs" gap="md" />` is a `plain` List laid out with `gridVariants`, with one Image per item. Each image takes Image's props except `ratio`, which is the same for all of them. `x` goes on the List, and each image is `x__image-<src>`.

## 4. Wiring
- **12 new export paths**. PR 1 adds `menu`, `dialog-header` and `copy-button`. PR 2 adds `nav`, `list`, `article`, `drawer`, `nav-list`, `nav-tabs`, `code-block`, `data-table` and `gallery`. Each needs a line in `tsdown.config.ts`, `.size-limit.ts`, its group's `index.ts` and `examples/consumer/src/main.tsx`.
- **Size budgets**, in the PR that needs them: raise `base`, `compositions`, `dialog`, `checkbox`, `meter`, `card`, `cn()`, the form ones and "An app that uses only Button", which includes `cn()`, as measured, and give the reason in the PR.
- **`src/core/merge-config.ts`**: add the new class groups. `cn.test.ts` names what's missing.
- **`'use client'`**: Menu, DialogHeader and CopyButton. Any `cva()` they need goes in `variants.ts`.
- **`use-client.test.ts`** has to accept `useId` without `'use client'`, for Meter, CodeBlock and DataTable. That's in PR 2.

## 5. Tests and stories
- **`test-utils/setup.ts`** (PR 1): a stand-in for `showPopover()`, `hidePopover()` and `popoverTarget` clicks, with `beforetoggle` and `toggle` events. It also makes `matches(':popover-open')` true for an open popover.
- **`field-contract.tsx`** (PR 2): an option for the label's test ID, for FormCheckbox.
- **Base**: Nav, List, ListItem and Article run `itHonorsTheBaseContract`, and ListItem passes a `wrapper`. Checkbox and Meter run theirs unchanged, plus tests with a `label`, including Checkbox's required marker.
- **Dialog**: a backdrop click with a popover open inside it closes only the popover, and the next one closes the Dialog.
- **Menu**: every key above, disabled items, `checked`, staying open, both IDs, a trigger with its own `id`, focus returning, and an item that opens a Dialog. The trigger keeps its own ref, `onClick` and tracking. The anchor name has only letters, digits and `_`, for `:r1:` and `«r1»` too.
- **DialogHeader**: closes its dialog and calls `onClose` once.
- **CopyButton**: copies, announces, changes back, and handles a refused or missing clipboard.
- **CodeBlock**: the line count with and without a newline at the end, and the name from `title`.
- **DataTable**: labels, row headers, `cell`, and `@ts-expect-error` for a wrong `key`.
- **Card**: each new prop. Existing snapshots shouldn't change.
- **Test IDs**: each composition's, as listed in section 3.
- **Theme test**: `text-tone-hover` on `muted` is 4.5:1 or better.
- **Stories** for each, including a Menu inside a Dialog, near the screen's edge, with 30 items and with a long label, a DialogHeader in a Dialog, a Drawer with a NavList, and an icon-only CopyButton.

## 6. Changesets and docs
- **Changesets**, all minor:
  - PR 1: Menu, DialogHeader and CopyButton, and Dialog's backdrop click.
  - PR 2: the new base components, the other new compositions, the Card, Checkbox and Meter additions, and FormCheckbox's new test ID, which is a breaking change.
- **README**: short sections on navigation, menus, code and data tables, each in its own PR. Say that a Drawer has to be closed when a router link changes the page, and that a Drawer can't open a Dialog.
- **`CLAUDE.md`**: Checkbox and Meter with a `label` are the exception to "one element". Menu items and DialogHeader find what to close with `closest()`, not context. Test IDs go on the control, and repeated parts use their keys.
- **Spec suggestions**, once each PR merges: the new base components, ModalDialog and its parts, no `as` on Card, focus after an outside click, the Menu's size, the backdrop click, the test ID rule, and Phase 9's status. Phase 8's suggestions are still waiting for your review.

## Build order
**PR 1**
1. The popover stand-in, then Menu. Try its stories in Chrome, Safari and Firefox before going on.
2. Dialog's backdrop click.
3. DialogHeader.
4. CopyButton.

**PR 2**
1. Nav, List and Article, then the `label` on Checkbox and Meter, FormCheckbox and Card.
2. Gallery, DataTable, NavList, NavTabs and CodeBlock, which have no behavior of their own.
3. ModalDialog, replacing DialogHeader.
4. Drawer, with a NavList in its story.

## Left out
- **Submenus, radio items, and typing a letter to jump to an item** in Menu.
- **Sorting, selecting, paging and an empty message** in DataTable. That's app behavior.
- **Opening a Gallery image in a lightbox**, and captions.
- **Scrolling the current NavTab into view.**
- **A closing slide on Drawer.** Dialog closes before React removes it, so there's nothing left to move.

## Verification
For each PR:
```bash
pnpm verify && pnpm build-storybook
```
```bash
pnpm storybook
```
**PR 1** results, in headless Chrome on the built Storybook (`pnpm verify` and `pnpm build-storybook` passed):
- **Menu**: click, Enter and Space open it and focus the first item. The arrows wrap and skip disabled items, and Home and End work. Escape, Tab and a chosen item close it. Escape and a chosen item put focus back on the button, and Tab and Shift+Tab move it to the next or previous element. After a click outside, focus stays where the click landed. It flips at all four edges.
- **30 items**: the menu is 384px tall and scrolls, and End scrolls the last item into view. On a screen 375px tall, it fits in 323px, above or below the button.
- **Width**: a wide button sets the menu's width, and a long label stops it at 320px, cut off with an ellipsis.
- **In a Dialog**: the first backdrop click closes only the menu, and the second closes the Dialog, with focus back on its button. A Dialog without a menu still closes on the first.
- **DialogHeader** names its Dialog, its close button is 32×32, and closing puts focus back on the button that opened it. ModalDialog's DialogHeader has since replaced it.
- **CopyButton** puts the text on the clipboard. The button and the Status both say "Copied", then reset after 2 seconds. Icon-only, it's 32×32 and named by its `aria-label`.
- **Not done yet**: Safari, Firefox, VoiceOver and high contrast mode, from the list below.

**PR 1**, to check by hand
- **Menu**, in Chrome, Safari and Firefox: every key above, focus back on the button after a mouse click in Safari, and flipping at the screen's edge. Inside a Dialog, the first Escape closes only the menu, and so does a backdrop click.
- **Menu with 30 items**, with its button high, midway and low on the screen, and on a screen 375px tall: part of the 11th item shows, it scrolls, and it never runs off the screen.
- **Menu with a long label**: the menu stops at 320px, and the label is cut off.
- **Menu, DialogHeader and CopyButton with VoiceOver**: the menu's name, checked items, the button's open state, the close button in a Dialog, and "Copied" read once.
- **Menu in high contrast mode**: the highlighted item still shows.

**PR 2**
- **Drawer at 375px**: slides in from each side without scrolling the page, and stays still with reduced motion on.
- **Drawer with VoiceOver**: its name, the close button, and the NavList inside it.
- **CodeBlock**: select all and copy. The line numbers shouldn't be in it. With VoiceOver, a block with a `title` is named after it.
- **NavTabs**: tab through them, and each focus ring shows in full.
- **DataTable at 375px**: rows stack with their labels, and `scroll` scrolls.

**Both**: every new story in Dark.

Commit and open a PR only when asked.
