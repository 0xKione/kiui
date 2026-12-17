# KiUI for React

A React component library that stays close to HTML. Each base component renders one element, takes that element's native props, and is styled with Tailwind v4 theme tokens.

> **Not stable yet.** KiUI is still changing on the way to `1.0.0`. Until then, any version can break the one before it.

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

## Build a page

`Container` centers the content and adds side padding, `Grid` makes columns, and `Stack` spaces things out:

```tsx
import { Container, Grid, Image, Link, Stack, Text } from '@kiui/react/base';

export const Projects = () => (
  <Container size="xl">
    <Stack gap="xl">
      <Text level={1}>Projects</Text>
      <Grid minChildWidth="xs" gap="lg">
        <Stack gap="sm">
          <Image src="/lake.jpg" alt="The lake map, zoomed in" ratio="16/9" />
          <Link href="/projects/lake">Lake map</Link>
        </Stack>
      </Grid>
    </Stack>
  </Container>
);
```

`minChildWidth` fits as many columns as it can, down to one on a phone. `columns` is the same on every screen. The side padding is the `--spacing-gutter` token, so your theme can change it, and `px-gutter` lines up anything outside a Container.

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

`DialogHeader` puts a close button beside the title. People using a screen reader on a phone have no Escape key, so give every Dialog one:

```tsx
import { DialogHeader } from '@kiui/react/compositions';

<Dialog aria-labelledby="about" open={open} onClose={() => setOpen(false)}>
  <DialogHeader id="about" closeLabel="Close">About this site</DialogHeader>
  …
</Dialog>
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

An item closes the menu before its `onClick` runs, so a Dialog it opens returns focus to the trigger. Placing the menu below its button needs CSS anchor positioning: Chrome, Safari 26 and Firefox 147. Older browsers show it in the middle of the screen, where it still works.

### Copying

`CopyButton` copies its `value`, then shows and announces `copiedLabel` for two seconds. Browsers only allow copying on `https` pages and `localhost`, and someone can refuse it, so pass `onCopyError` to show your own message:

```tsx
<CopyButton value={command} copiedLabel="Copied" onCopyError={() => setError('Select the text and copy it yourself')}>
  Copy
</CopyButton>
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

## Tracking

Give a component a `trackingId`, and `observeTracking` reports what it does to any analytics tool:

```tsx
import { observeTracking } from '@kiui/react/tracking';

const stop = observeTracking(document, (event) => analytics.track(event.id, event));
```

It reports clicks, changes and submits, and a Disclosure that opens. It never reads what someone typed.

## Versions

From `1.0.0`, KiUI follows semver. Renaming or removing a prop, variant, theme token, type or import path is a major version, and so is changing the element a component renders.

## License

MIT
