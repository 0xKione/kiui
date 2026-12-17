---
"@kiui/react": minor
---

Add three compositions, each from its own path and `@kiui/react/compositions`:

- **Menu**, with MenuItem and MenuLink: your Button opens a list of actions. It uses the browser's popover, so it opens on top of everything and closes on Escape or a click outside. Arrow keys, Home and End move between items, Tab closes it, and focus goes back to the button. An item can be `checked`, and `closeOnClick={false}` keeps the menu open. The menu is at most 10 items tall, then scrolls, and goes up to 320px wide. It sits below its button, and flips where there's no room, in browsers with CSS anchor positioning. Older browsers show it in the middle of the screen
- **DialogHeader**: the title of a Dialog, with a button that closes it. `closeLabel` names the button
- **CopyButton**: copies `value`, and shows and announces `copiedLabel` for two seconds. If the browser refuses, it calls `onCopyError` and never says it copied. Without children it shows only an icon, and needs an `aria-label`

Also adds the `anchor-below` utility to `theme.css`, for placing a popover under its trigger
