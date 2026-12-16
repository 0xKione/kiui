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

## How it's organized

KiUI has two layers, and your app is the third:

| Layer | What it is | Examples |
|---|---|---|
| **Base** | A building block: one element, with KiUI's look | Button, Input, Text, Stack |
| **Composition** | Base components combined to solve a general pattern, for any product | FormInput, Card, ButtonGroup |
| **Your app** | Anything that knows your product: its data, wording or rules | PricingCard, LoginForm |

Start with a composition if one fits, and use base components if none does. Build product-specific components in your app, from both. KiUI won't have a PricingCard, because only your product knows what goes in it.

## Next.js

Components work in server components with no extra setup. The ones that need the browser, such as Button and Form, are already marked `'use client'`.

`FormField` is the exception. It takes a function as its child, so use it in a file that starts with `'use client'`. FormInput and the other fields don't need that.

## Theme

Override the brand colors after the imports. Give each one a foreground that's readable on it:

```css
@theme {
  --color-brand-primary: #7e22ce;
  --color-brand-primary-foreground: white;
}
```

Hover shades, links and the focus ring follow the brand color. To theme part of a page, set the same variables on any selector, such as `[data-theme='acme']`.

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

It reports clicks, changes and submits. It never reads what someone typed.

## Versions

From `1.0.0`, KiUI follows semver. Renaming or removing a prop, variant, theme token, type or import path is a major version, and so is changing the element a component renders.

## License

MIT
