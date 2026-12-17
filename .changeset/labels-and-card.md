---
"@kiui/react": minor
---

Give Checkbox and Meter an optional `label`, which can be any content. Checkbox puts it beside the box and ticks when it's clicked, and Meter puts it above the bar and is named by it. Without one, each still renders one element. `testId`, `trackingId`, `className` and `ref` stay on the control, and the label's test ID is `<testId>__label`

FormCheckbox now uses Checkbox's label. Its label's test ID changes from `<testId>__label` to `<testId>__input__label`, which breaks tests that look it up

Card's `title` takes any content, such as a Link, and `titleLevel` changes its heading level. `meta` sits beside the title, such as a date, and `media` sits above everything, edge to edge, such as an Image
