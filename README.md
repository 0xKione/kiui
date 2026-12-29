# KiUI for React

A React component library that stays close to HTML. Each base component renders one element, takes that element's native props, and is styled with Tailwind v4 theme tokens.

See every component, with its variants and props, in [Storybook](https://0xkione.github.io/kiui/).

## Install

```bash
npm install @kiui/react
```

KiUI needs React 19 and [Tailwind CSS v4](https://tailwindcss.com/docs/installation). It ships as ES modules only.

Import the theme after Tailwind in your app's CSS:

```css
@import "tailwindcss";
@import "@kiui/react/theme.css";
```

That's all the setup. TypeScript reads the types from the package, as long as `moduleResolution` is `bundler`, `node16` or `nodenext`.

## Use

```tsx
import { Button } from '@kiui/react/button';
import { Form, FormInput } from '@kiui/react/forms';

type SignUpProps = {
  action: (formData: FormData) => Promise<void>;
  error?: string;
};

export const SignUp = ({ action, error }: SignUpProps) => (
  <Form action={action} aria-label="Sign up">
    <FormInput label="Email" name="email" type="email" required error={error} />
    <Button type="submit">Sign up</Button>
  </Form>
);
```

`Form` is a native form that keeps its values after a React action, so an error is quick to fix. Pass `clearOnSubmit` to empty it instead.

Every component has its own path. Groups import several at once:

| Path | What's in it |
|---|---|
| `@kiui/react/button`, `@kiui/react/card`, … | One component, its variants and its types |
| `@kiui/react/base` | Every base component: Button, Link, Text, Input, … |
| `@kiui/react/compositions` | Components built from base ones: Card, ButtonGroup, FormInput, … |
| `@kiui/react/forms` | Everything for forms. Works with plain forms and any form library |
| `@kiui/react/tracking` | `observeTracking` and `announce` |
| `@kiui/react/core` | `cn`, which merges class names as KiUI does, and shared types such as `AccessibleName` |
| `@kiui/react/test-utils/setup` | Stand-ins for the dialogs and popovers that jsdom lacks. See [Testing](#testing) |

## Build a page

`Container` centers the content and adds side padding, `Grid` makes columns, and `Stack` spaces things out:

```tsx
import { Article, Container, Grid, Image, Stack, Text } from '@kiui/react/base';
import { Card } from '@kiui/react/card';

export const Projects = () => (
  <Container size="xl">
    <Stack gap="xl">
      <Text level={1}>Projects</Text>
      <Grid minChildWidth="xs" gap="lg">
        <Article aria-label="Lake map">
          <Card
            media={<Image src="/lake.jpg" alt="" ratio="16/9" />}
            title="Lake map"
            href="https://lake.example.com"
            newTabLabel="Opens in a new tab"
            titleLevel={2}
            meta="2026"
          >
            A map drawn from survey data.
          </Card>
        </Article>
      </Grid>
    </Stack>
  </Container>
);
```

With `href`, a Card's title links out, in a new tab, with an icon that `newTabLabel` names. The titles of Card, CodeBlock and ModalDialogHeader take any content, such as an icon and a file name. A Card's title with `href` is inside a link, so don't put another link in it. Every other title, label and caption in KiUI is plain text.

`minChildWidth` fits as many columns as it can, down to one on a phone. `columns` is the same on every screen. The side padding is the `--spacing-gutter` token, so your theme can change it, and `px-gutter` lines up anything outside a Container.

A Card's `media` reaches its edges, with its top corners rounded to match. `meta` sits beside the title and wraps below it when there's no room. Wrap the Card in an `Article` when it stands on its own, such as a post or a project.

`Section` is a part of the page that screen readers can jump to, so it needs a name. It has no look of its own, so set its spacing with `className`:

```tsx
<Section aria-labelledby="projects" className="py-14">
  <Text id="projects" level={2}>Projects</Text>
  …
</Section>
```

`Nav` marks a block of links as navigation. Name it with `aria-label` when a page has more than one. `List` is a `ul`, or an `ol` with `variant="number"`. Its `plain` variant has no markers and still reads as a list in Safari:

```tsx
<Nav aria-label="Main">
  <List variant="plain" gap="sm">
    <ListItem><Link href="/">Home</Link></ListItem>
    <ListItem><Link href="/projects">Projects</Link></ListItem>
  </List>
</Nav>
```

### Tables

Below 640px, each row of a `Table` stacks into a block. Give every `TableCell` a `label`, the name of its column, because the header row is hidden there:

```tsx
<TableRow>
  <TableHeader scope="row">Native dialog</TableHeader>
  <TableCell label="Size">0 kB</TableCell>
</TableRow>
```

For a table with many columns, or one that people compare across rows, wrap it in a `TableScroll` instead. It never stacks, and scrolls sideways when it doesn't fit. Name it after the table's caption:

```tsx
<TableScroll aria-labelledby="sizes">
  <Table>
    <TableCaption id="sizes">Bundle sizes</TableCaption>
    …
  </Table>
</TableScroll>
```

`DataTable` builds the whole table from `rows` and `columns`, with the labels filled in. Each column's `key` is a field of the row, or the column draws its cells with `cell`. `rowKey` names a field that tells rows apart, and `scroll` wraps the table in a TableScroll:

```tsx
<DataTable
  caption="Bundle sizes"
  rows={options}
  rowKey="id"
  columns={[
    { key: 'name', header: 'Option', rowHeader: true },
    { key: 'size', header: 'Size' },
    { key: 'status', header: 'Status', cell: (option) => <Tag>{option.status}</Tag> },
  ]}
/>
```

It doesn't sort, select or page. Do that to `rows` in your app.

### Navigation

`NavList` is a column of links, such as a docs sidebar, and `NavListGroup` holds more links under a heading that opens and closes. `NavTabs` puts links in a row of tabs, which scrolls when they don't fit. Each needs a name. Mark the current page with `aria-current="page"`, which most routers set for you:

```tsx
<NavList aria-label="Docs">
  <NavListLink href="/">Home</NavListLink>
  <NavListGroup label="Guides" open>
    <NavListLink href="/guides/forms" aria-current="page">Forms</NavListLink>
  </NavListGroup>
</NavList>

<NavTabs aria-label="Open files">
  <NavTab href="/button" aria-current="page" end={closeButton}>Button.tsx</NavTab>
</NavTabs>
```

A NavTab also marks `aria-current="true"` and `"location"`, for tabs that link to parts of the same page.

Their links take Link's props, so `asChild` takes your router's link. A NavTab's `end` sits beside its link, such as a button that closes the tab.

### Dialogs

```tsx
'use client';
import { useState } from 'react';
import { Button, Dialog, Text } from '@kiui/react/base';

export const About = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>About</Button>
      <Dialog aria-labelledby="about" open={open} onClose={() => setOpen(false)}>
        <Text id="about" level={2}>About this site</Text>
        <Button onClick={() => setOpen(false)}>Close</Button>
      </Dialog>
    </>
  );
};
```

Escape and a click outside close it, and `onClose` tells your app. Pass `closeOnBackdropClick={false}` if a stray click would lose someone's work. Close one Dialog before opening another: nesting them isn't supported.

`ModalDialog` lays a Dialog out for you, with a `ModalDialogHeader`, a `ModalDialogBody` and a `ModalDialogFooter`. The header's title names the dialog, and its button closes it: people using a screen reader on a phone have no Escape key, so give every dialog a way out. Only the body scrolls, so the title and the actions stay in view:

```tsx
import { ModalDialogBody, ModalDialogFooter, ModalDialogHeader, ModalDialog } from '@kiui/react/modal-dialog';

<ModalDialog open={open} onClose={() => setOpen(false)}>
  <ModalDialogHeader title="About this site" closeLabel="Close" />
  <ModalDialogBody>…</ModalDialogBody>
  <ModalDialogFooter>
    <Button onClick={() => setOpen(false)}>Done</Button>
  </ModalDialogFooter>
</ModalDialog>
```

The header's title takes focus when the dialog opens, so screen readers read its name before the close button. Without a ModalDialogHeader, name it with `aria-label`, and focus goes to the first control inside. ModalDialog takes Dialog's props, such as `size` and `closeOnBackdropClick`.

`Drawer` slides in from the `start` side of the screen, or the `end`, such as a site's menu on a phone. It has its own `DrawerHeader`, `DrawerBody` and `DrawerFooter`, which work the same way. A Drawer stays open when a link inside it changes the page, so close it in the link's `onClick` or when your router's location changes. Like a Dialog, it can't open another one:

```tsx
<Drawer open={open} onClose={() => setOpen(false)}>
  <DrawerHeader title="Menu" closeLabel="Close menu" />
  <DrawerBody>
    <NavList aria-label="Main">…</NavList>
  </DrawerBody>
</Drawer>
```

### Menus

A `Menu` takes your own Button as its `trigger`. The `id` names both, as `options-trigger` and `options-menu`:

```tsx
'use client';
import { Button } from '@kiui/react/base';
import { Menu, MenuItem, MenuLink } from '@kiui/react/compositions';

type FileMenuProps = { wrap: boolean; onRename: () => void; onWrap: () => void };

export const FileMenu = ({ wrap, onRename, onWrap }: FileMenuProps) => (
  <Menu id="options" trigger={<Button variant="outline">Options</Button>}>
    <MenuItem onClick={onRename}>Rename</MenuItem>
    <MenuItem checked={wrap} closeOnClick={false} onClick={onWrap}>Wrap lines</MenuItem>
    <MenuLink href="/settings">Settings</MenuLink>
  </Menu>
);
```

An item closes the menu before its `onClick` runs, so a Dialog it opens returns focus to the trigger. The menu opens below its button, or above it when only that side has room. The browser places it with CSS anchor positioning, and Menu does it in Safari before 26 and Firefox before 147.

An icon in an item lines up beside its text. A long name is cut off with a "…", but beside an icon of your own it needs a span: `<MenuItem><Icon type="folder" /><span className="truncate">{name}</span></MenuItem>`.

A `checked` item is a menu item checkbox, and screen readers say whether it's on. VoiceOver doesn't announce the change when someone toggles it: it reads the new state once focus comes back to the item.

### Copying

`CopyButton` copies its `value`, then shows and announces `copiedLabel` for two seconds. VoiceOver in Safari doesn't announce it, though it does in Chrome and Firefox. Browsers only allow copying on `https` pages and `localhost`, and someone can refuse it, so pass `onCopyError` to show your own message:

```tsx
<CopyButton value={command} copiedLabel="Copied" onCopyError={() => setError('Select the text and copy it yourself')}>
  Copy
</CopyButton>
```

### Code

`CodeBlock` shows `code` as plain text, or your highlighter's output as children. `title` names it for screen readers, and `lineNumbers` adds numbers that aren't copied with the code:

```tsx
<CodeBlock
  code={source}
  title="Button.tsx"
  lineNumbers
  actions={<CopyButton value={source} copiedLabel="Copied">Copy</CopyButton>}
>
  {highlighted}
</CodeBlock>
```

### Galleries

`Gallery` lays `images` out in a grid and crops them all to one `ratio`. Each image takes Image's props, such as `loading="lazy"`:

```tsx
<Gallery images={photos} ratio="4/3" minChildWidth="2xs" />
```

## How it's organized

KiUI has two layers, and your app is the third:

| Layer | What it is | Examples |
|---|---|---|
| **Base** | A building block: one element, with KiUI's look | Button, Input, Text, Stack, Dialog |
| **Composition** | Base components combined to solve a general pattern, for any product | FormInput, Card, ButtonGroup |
| **Your app** | Anything that knows your product: its data, wording or rules | PricingCard, LoginForm |

Start with a composition if one fits, and use base components if none does. Build product-specific components in your app, from both. KiUI won't have a PricingCard, because only your product knows what goes in it.

## Next.js

Components work in server components with no extra setup. The ones that need the browser, such as Button, Form and Dialog, are already marked `'use client'`.

`FormField` is the exception. It takes a function as its child, so use it in a file that starts with `'use client'`. FormInput and the other fields don't need that.

## Theme

Override the brand colors after the imports. Give each one a foreground that's readable on it:

```css
@theme {
  --color-brand-primary: #7e22ce;
  --color-brand-primary-foreground: white;
}
```

Hover shades, links and the focus ring follow the brand color. So does colored text. `text-brand-primary` and `text-danger` are mixed toward `--color-primary` to make them easier to read, so they're a slightly different shade from `bg-brand-primary` and `bg-danger`. To choose the shade yourself, set `--text-color-brand-primary`.

On a light page, pick brand colors dark enough to read. Bright yellows, greens and cyans need a darker shade.

`tertiary` is for placeholders and decoration. It's too faint for text that people need to read.

### Dark theme

KiUI doesn't ship a dark theme, because most apps have their own colors. Copy this one to start from:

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

Turn it on with `<html data-theme="dark">`, and give `<body>` the page's colors with `class="bg-background text-primary"`.

- **Set a theme on `<html>`**, not on `<body>` or a section. Links, hover shades and the focus ring are worked out from your colors there, so a theme further down wouldn't reach them.
- **Use lighter brand colors than in a light theme.** Colored text adjusts itself, but the light theme's colors are still too dark to read easily on a raised surface, and some are on a Card too.
- **To follow the system setting**, put the same variables on `:root` inside `@media (prefers-color-scheme: dark)`.

Each background has a job:

| Token | Use it for |
|---|---|
| `background` | The page |
| `surface` | Panels, such as Card |
| `surface-raised` | Anything that floats above the page, such as a menu |
| `surface-sunken` | Inset areas, such as a code block |
| `muted` | Quiet fills. Colored text can be hard to read on it |

Until a theme sets them, `surface` and `surface-raised` match the page, and `surface-sunken` is the page's color with a hint of the text color.

## Styling with `className`

- A Tailwind class in `className` replaces the component's own class of the same kind: `className="px-6"` beats Button's `px-4`.
- Pass one class of each kind. With `shadow-sm shadow-lg`, KiUI keeps both and the order of Tailwind's CSS decides.
- Your own class names work too, but avoid ones that look like Tailwind's. KiUI reads `bg-hero` as a background color, and drops its own.
- To merge classes the same way in your own components, use `cn` from `@kiui/react/core`: `cn('px-4', className)`. It knows only the kinds of class that KiUI uses, and keeps every other class.

## Tracking

Give a component a `trackingId`, and `observeTracking` reports what it does to any analytics tool:

```tsx
import { observeTracking } from '@kiui/react/tracking';

const stop = observeTracking(document, (event) => analytics.track(event.id, event));
```

It reports clicks, changes and submits, and a Disclosure that opens. It never reads what someone typed.

## Testing

jsdom has no modal dialogs or popovers, so Dialog, ModalDialog, Drawer and Menu don't open in it. Add KiUI's stand-ins to your Vitest setup:

```ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: { environment: 'jsdom', setupFiles: ['@kiui/react/test-utils/setup'] },
});
```

They open and close a dialog or a popover and send its events. They don't move focus, close on Escape or place a menu, so check those in a real browser.

## Versions

KiUI follows semver. A major version is the only one that can break your app: one that renames or removes a prop, variant, theme token, type, import path, test ID, tracking event or rendered element, or changes how one behaves. Class strings and DOM structure beyond roles and elements aren't part of the API.

## License

MIT
