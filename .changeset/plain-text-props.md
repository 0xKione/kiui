---
"@kiui/react": minor
---

**Breaking:** titles, labels and captions take plain text, not any content: Card's `title` and `meta`, CodeBlock's `title`, NavListGroup's `label`, the `label` of Checkbox, FormCheckbox and Meter, DataTable's `caption`, and the headers of ModalDialog and Drawer. ModalDialogHeader and DrawerHeader take their title as a `title` prop instead of children. A link inside a Checkbox's label now goes beside it instead

Card takes an optional `href`, which makes its title a link that opens in a new tab. An icon beside the title shows that it links out, and `newTabLabel`, such as "Opens in a new tab", names it for screen readers. The link's test ID is `<testId>__link`
