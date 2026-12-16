---
"@kiui/react": minor
---

Make dark themes work, and colored text readable:

- Add `surface`, `surface-raised` and `surface-sunken` colors. They follow `background` until a theme sets them, and Card now uses `surface`
- Colored text in Tag, Text, Icon, Link, outline and ghost Buttons, and the required marker is mixed toward `--color-primary`, so a color that works as a fill is easier to read as text. In the light theme it's slightly deeper than before. An outline Button's border keeps the color itself
- `text-brand-primary`, `text-danger` and the other brand and intent colors do the same in your own markup, so they're a slightly different shade from `bg-brand-primary` and `bg-danger`. Set `--text-color-*` to choose a shade yourself
- A theme can now override `--color-link`, `--color-ring`, `--color-input` and the `-hover` colors
- **Breaking:** set a theme on `<html>`, not on part of a page. Links, hover colors and the focus ring are worked out there
