---
"@kiui/react": minor
---

Add ModalDialog and Drawer, each from its own path and `@kiui/react/compositions`.

ModalDialog is a Dialog laid out with a DialogHeader, a DialogBody and a DialogFooter. The header's title names the dialog, and its button, named by `closeLabel`, closes it. Only the body scrolls, so the header and footer stay in view. It takes Dialog's props, such as `size`

Drawer is a modal panel against the `start` or `end` side of the screen, such as a site's menu on a phone, with its own DrawerHeader, DrawerBody and DrawerFooter. It slides in as it opens, and stays still for people who ask for less motion
