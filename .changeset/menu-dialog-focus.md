---
"@kiui/react": patch
---

Focus fixes for Menu and Dialog, found in Safari, Firefox and VoiceOver:

- Tab closes a Menu and leaves focus on its button, as Escape does, instead of moving on past it
- In Safari, choosing a Menu item puts focus back on the button. Safari doesn't focus what's clicked, so focus was lost
- In Safari, clicking an item that stays open, such as a checked one, leaves focus on it, so the arrow keys go on from there
- In Safari, closing a Dialog that a click opened puts focus back on what opened it, instead of leaving it in the closed dialog. ModalDialog and Drawer get this too
- ModalDialogHeader's and DrawerHeader's title takes focus when the dialog opens, instead of the close button, so VoiceOver reads the dialog's name first
- In Safari, a Drawer slides in as it opens. Safari skipped the slide, because it started from a CSS variable
- Copying again while CopyButton shows `copiedLabel` announces it again. VoiceOver in Safari doesn't announce it at all, and the docs now say so
