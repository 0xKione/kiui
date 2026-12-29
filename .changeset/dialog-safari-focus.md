---
"@kiui/react": patch
---

Fix a closing Dialog, ModalDialog or Drawer returning focus to a parent of the button that opened it in Safari, such as `<main tabindex="-1">`, instead of the button
