# @kiui/react

## 1.0.0

### Major Changes

- 66e7654: First stable release. KiUI follows semver from here: a major version is the only one that can break your app, by renaming or removing a prop, variant, theme token, type, import path, test ID, tracking event or rendered element, or changing how one behaves. Class strings and DOM structure beyond roles and elements aren't part of the API.
  
  Install it with Tailwind v4 and React 19, then import `tailwindcss` and `@kiui/react/theme.css` in your CSS. Every component has its own import path, such as `@kiui/react/button`, and each group has one: `@kiui/react/base`, `@kiui/react/compositions`, `@kiui/react/forms` and `@kiui/react/tracking`.
  
  **Base components** each render one element and take its native props, plus `className`, `ref`, `testId` and `trackingId`:
  
  - Layout: Box, Stack, Grid and Container
  - Content: Text, Link, Icon, Tag, Image, Code, Pre, List with ListItem, DescriptionList with DescriptionTerm and DescriptionDetails, Nav and Article
  - Actions: Button, with separate `variant` and `color`
  - Table and its parts. Rows stack on phones, with each cell's `label` beside its value, or scroll sideways inside a TableScroll
  - Dialog, a native modal that takes `open` and `onClose`, or opens by ref, and Disclosure with DisclosureSummary
  - Meter, Status and VisuallyHidden
  - Form controls: Form, Label, Input, TextArea, Select and Checkbox. Checkbox and Meter take an optional `label`
  
  **Compositions** combine base components into general patterns:
  
  - ClickableText, ButtonGroup and CopyButton
  - Card, with a `title` that can link out in a new tab through `href`, `meta`, `description` and `media`
  - Menu with MenuItem and MenuLink, on the browser's popover, with arrow keys and items that can be `checked`
  - ModalDialog and Drawer, each with a header, a body that alone scrolls, and a footer. The header's `title` names the dialog and takes focus when it opens
  - NavList with NavListLink and NavListGroup, and NavTabs with NavTab
  - CodeBlock, DataTable and Gallery
  
  **Forms**: FormInput, FormTextArea, FormSelect and FormCheckbox add a label, a hint and an error to their control, and FormField does the same for any other control. They take native props, so they work with plain forms, React actions and any form library.
  
  **Theme**: `theme.css` holds the tokens. Neutrals `primary`, `secondary` and `tertiary`; brand colors `brand-primary`, `brand-secondary`, `brand-tertiary` and `brand-accent` to override; intents `confirm`, `warning` and `danger`; surfaces, `input`, `link`, `ring` and `overlay`. Every `-foreground` meets WCAG AA on its background, and colored text gets its own readable shade. A theme, such as the dark one in the README, goes on `<html>`. A class in `className` replaces the component's own class of the same kind.
  
  **Tracking**: `observeTracking` from `@kiui/react/tracking` hands clicks, changes, submits and opened Disclosures from components with a `trackingId` to any analytics tool, in one event shape. `announce` reports an app's own elements. It has no dependencies and never reads what someone typed.
  
  **Server components**: components work on server pages, such as in Next.js. The ones that need the browser are marked `'use client'`, and variant functions such as `buttonVariants` can be called on the server.
  
  Titles, labels and captions are plain text.
