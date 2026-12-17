---
"@kiui/react": minor
---

Add base components for building a website, each from its own path and `@kiui/react/base`:

- **Layout**: Grid, with a set number of `columns` or as many as fit with `minChildWidth`, and Container, which centers the page and pads its sides with the new `--spacing-gutter` token
- **Content**: Image, with a fixed `ratio` and a required `alt`, Code and Pre, and DescriptionList with DescriptionTerm and DescriptionDetails
- **Table** and its parts. Rows stack on phones, with each cell's `label` beside its value. Inside a TableScroll, the table scrolls sideways instead
- **Dialog**, a native modal that takes `open` and `onClose`, or opens by ref. Escape and a backdrop click close it, and `closeOnBackdropClick={false}` turns the second one off. The page behind is dimmed with the new `--color-overlay` token
- **Disclosure** and DisclosureSummary, which report `open` when tracked
- **Meter**, a bar for an amount such as a skill level, with optional `steps`
- **Status** and VisuallyHidden, for screen reader messages, hidden labels and skip links
