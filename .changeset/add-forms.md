---
"@kiui/react": minor
---

Add the form components, from `@kiui/react/forms` and their own paths. Input, TextArea, Select and Checkbox are the native controls with KiUI's look. FormInput, FormTextArea, FormSelect and FormCheckbox add a label, a hint and an error, and FormField does the same for any other control. Form keeps its values after a React action, unless `clearOnSubmit` is set. They all take native props, so they work with plain forms and any form library. Control borders use a new `--color-input` token, which follows `primary` and `background`
