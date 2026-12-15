# Phase 5: Forms

## Context
Phase 4 is merged (`c097b3b`). KiUI still has no form controls, so stories use raw `<input>`s and `kiui/forms` is empty. Phase 5 adds the last components before the first release:
- **Base**: Input, TextArea, Select, Checkbox, and Form, which decides whether a submit clears the fields
- **Compositions**: FormField, and the ready-made FormInput, FormTextArea, FormSelect and FormCheckbox
- **`@kiui/forms`**, which re-exports them with Label

The spec is the **KiUI component library** doc (rev 1023). Its main rule: KiUI forms speak only native HTML (`name`, `defaultValue`, `onChange(event)`, `ref`), so any form library works without adapters.

**Done when:** a native form and a React Hook Form version both submit correctly in KiUI's tests, with no form library in its dependencies.

Work on `phase-5-forms`, off an updated `main`.

## What I checked
I built a prototype of these components outside the repo. It typechecks on TS 7, has no axe violations, and I looked at it and submitted it in Chrome in all three themes. I didn't install React Hook Form, so that part is untested.

- **React clears the form after a server action, even a failed one.** With the spec's example, a user who makes one mistake loses everything they typed.
- **A form can refuse that reset.** React clears it by calling the browser's `reset()`, which can be cancelled. In Chrome, every field then kept its value after an error, Select included, and a Clear button still worked.
- **The spec's FormField has three gaps:** `required` shows no marker on the label, a caller's `aria-describedby` replaces the hint and error, and it covers only Input.
- **`--color-border` is too light for inputs.** It's 1.27:1 on white. WCAG asks for 3:1 on the edge of a control.
- **Tracking over-reports in forms.** Ticking a tracked checkbox through its label, inside a tracked form, sends three events.
- **The observer can't tell whose event it is.** It takes the nearest element with a `data-track-id` and guesses that element's action from its tag. In a tracked Card, clicking a tracked checkbox's label counted as a Card click as well. A tracked `<fieldset>` around radios reported clicks and never changes.

## Decisions to review
| Decision | Why |
|---|---|
| **A `Form` base component that keeps its values after a submit** | Your call: some errors need only a small fix. `clearOnSubmit` clears always, and `clearOnSubmit={state.saved}` clears only on success. Keeping is the default, because losing typed text is the worse surprise. That differs from React, as Button's `type="button"` default differs from HTML. |
| **`Form` renders only a `<form>`** | The spec rules out a form with its own context or provider. This has neither, so React Hook Form and plain forms still work, and a raw `<form>` is still fine. |
| **FormField is the wrapper, and each control gets its own component** | Your call. FormField does the label, hint, error and IDs for any control. FormInput, FormTextArea, FormSelect and FormCheckbox are built on it or on its hook, so each has exactly its control's props. |
| **`TextArea`, with a capital A** | To match your `FormTextArea`. The spec says `Textarea`. Paths are `text-area` and `form-text-area`. |
| **The spec's CheckboxField becomes `FormCheckbox`** | It then matches the other three. |
| **`size` means KiUI's `sm`, `md`, `lg`**, not the HTML attribute | The two clash on `<input>` and `<select>`. Heights match Button's, so they line up in a row. Set width with `className`. |
| **`state="invalid"` also sets `aria-invalid`** | Otherwise a plain Input could look invalid without screen readers knowing. The `Form*` components set `state` from `error`, so they don't take `state` themselves. |
| **New `--color-input` token for control borders** | Halfway between `primary` and `background`, so dark themes get it without setting it: 3.44:1 in light, 4.17:1 in dark. `--color-border` stays for Cards. |
| **Select draws its own arrow in CSS** | The browser's arrow sits hard against the edge. This one follows the theme's text color and adds no extra element. |
| **Select has no `multiple`** | A fixed height would clip it, and multi-select lists are hard to use. Checkboxes do the job. |
| **Checkbox is the browser's own, in `brand-primary`** | `accent-color` keeps it native, with no extra DOM. The browser picks a readable check mark. It has no `state`: FormCheckbox sets `aria-invalid` and shows the error. |
| **FormCheckbox's `label` takes any content** | A terms checkbox needs a link inside its label. The others' `label` stays a string. |
| **Every control's test ID ends in `__input`** | `signup-plan__input` keeps working if the control changes from an input to a select. |
| **`className` and `ref` go to the control**, not the wrapper | The spec's rule for fields: native props reach the main element. To size the whole field, wrap it. |
| **Each component reports its own action** | Your call. A tracked component announces it through a `kiui:track` DOM event, and `observeTracking` only listens for that. Buttons and links report `click`, fields `change`, and `Form` `submit`, so nothing guesses from tags and nothing counts twice. Components still never import `kiui/tracking`. `kiui/tracking` isn't released, so this breaks no one. |
| **Containers report nothing** | Your call. Card, Stack, Box, ButtonGroup, Text, Label, Tag and Icon keep `trackingId` as a `data-track-id` attribute for tag managers and autocapture, but announce nothing. A click on plain text in a tracked Card is no longer reported. |
| **Raw HTML with `data-track-id` isn't reported** | Only KiUI components announce. For an app's own element, such as a third-party widget, `kiui/tracking` exports `announce`. |
| **`kiui:track` is private** | `announce` is the only way to send and `observeTracking` the only way to listen. The event's name and `detail` aren't exported or documented, so how events travel can change without breaking anyone. |
| **Tracking reaches out of shadow DOM** | `kiui:track` is `composed`, so KiUI inside a web component is still heard by `observeTracking(document)`. Outside a shadow root the event's target is the host, so `observeTracking` reads the real element from `composedPath()`. A closed shadow root hides its elements, so those still go unreported. |
| **`document` is the root to use** | It hears every portal. A smaller root only hears the DOM inside it, so a modal or toast portaled to `body` escapes it. KiUI's own overlays, when they come, use the native `<dialog>` and `popover`, which stay in place in the DOM, so any root that contains them hears them. |
| **A smaller root is for pages shared by several apps, and their overlays portal into it** | Your call: it's a real case, such as micro-frontends or an embedded widget, each with its own analytics. Each app portals into a container inside its own root, so its overlays are still heard. KiUI adds nothing for this: a container prop already exists in most portal APIs. To send one section's events to another tool, route by ID instead. |
| **`TrackAction` is open** | KiUI components report `click`, `change` and `submit`. An app can announce its own actions, such as `open` or `view`, and KiUI can add new ones later. A closed union would make each new one a breaking change for apps that `switch` on it. |
| **Text fields report the native `change`** | React's `onChange` fires on every keystroke. The native `change` fires once, when the field loses focus, as the observer reports today. |
| **Placeholders use `tertiary`** | `theme.css` already says so. It's 2.6:1, below AA, so anything a user needs goes in `hint`. |

## 1. Theme
In `src/theme/theme.css`:
```css
/* in @theme inline. Control borders need 3:1 (WCAG 1.4.11), which --color-border doesn't meet */
--color-input: color-mix(in oklab, var(--color-primary) 50%, var(--color-background));
```
```css
/* Select's arrow, drawn in its text color. A utility, because cva() can't hold arbitrary values */
@utility select-arrow {
  appearance: none;
  background-image:
    linear-gradient(45deg, transparent 50%, currentColor 50%),
    linear-gradient(135deg, currentColor 50%, transparent 50%);
  background-position: right 1rem center, right 0.6875rem center;
  background-size: 0.3125rem 0.3125rem;
  background-repeat: no-repeat;
}
```

## 2. Base components
Same files per component as `src/base/button/`. Each exports its props type and a named type per variant key.

**Input** (`src/base/input/Input.tsx`)
```tsx
export const inputVariants = cva(
  'w-full rounded-md border bg-background text-primary placeholder:text-tertiary outline-ring focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      size: { sm: 'h-8 px-3 text-sm', md: 'h-10 px-3 text-base', lg: 'h-12 px-4 text-lg' },
      state: { default: 'border-input', invalid: 'border-danger' },
    },
    defaultVariants: { size: 'md', state: 'default' },
  },
);

// HTML's size attribute is a width in characters, and KiUI's size prop replaces it
export type InputProps = Omit<React.ComponentProps<'input'>, 'size'> & InputVariants & BaseProps;

export const Input = ({ size, state, className, testId, trackingId, ...rest }: InputProps) => (
  <input
    className={cn(inputVariants({ size, state }), className)}
    aria-invalid={state === 'invalid' || undefined}
    {...dataIds({ testId, trackingId })}
    {...rest}
  />
);
```

**TextArea and Select** reuse `inputVariants`, as Label reuses `textVariants`, and set `aria-invalid` the same way.
- **TextArea** adds `textAreaVariants`: base `h-auto`, `size` (`py-1.5`, `py-2`, `py-2.5`), and `resize`: `none`, **`vertical`**, `both` (`resize-none`, `resize-y`, `resize`). The native `rows` sets its height.
- **Select** adds `select-arrow pr-9`, so text stops before the arrow. It's a physical `pr`, because the arrow is on the right in right-to-left pages too. Its props omit HTML's `size` and `multiple`.

**Checkbox** (`src/base/checkbox/Checkbox.tsx`)
- Classes: `shrink-0 accent-brand-primary`, plus Input's focus and disabled classes. `size`: `size-4`, **`size-5`**, `size-6`.
- Renders `<input type="checkbox">`. Its props omit `type` and HTML's `size`.

**Form** (`src/base/form/Form.tsx`)
```tsx
export type FormProps = React.ComponentProps<'form'> & BaseProps & {
  /**
   * Clears the fields once a server action finishes. They're kept by default, so an error is quick to fix.
   * Pass a result, such as `state.saved`, to clear only on success
   */
  clearOnSubmit?: boolean;
};

export const Form = ({
  clearOnSubmit = false, onSubmit, onReset, testId, trackingId, ...rest
}: FormProps) => {
  // The last submit, kept until the next reset. React cancels it when it runs an action,
  // so a submit without one never holds back a reset button
  const submitEvent = useRef<Event | null>(null);
  return (
    <form
      {...dataIds({ testId, trackingId })}
      {...rest}
      onSubmit={(event) => {
        onSubmit?.(event);
        submitEvent.current = event.defaultPrevented ? null : event.nativeEvent;
      }}
      onReset={(event) => {
        if (submitEvent.current?.defaultPrevented && !clearOnSubmit) event.preventDefault();
        submitEvent.current = null;
        if (!event.defaultPrevented) onReset?.(event);
      }}
    />
  );
};
```
```tsx
<Form action={action}>                                  // keeps every value
<Form action={action} clearOnSubmit={state.saved}>      // clears only on success
<Form action={action} clearOnSubmit>                    // always clears, as React does
```
- `clearOnSubmit` is read when the action finishes, so it sees that submit's result.
- To clear one field and keep the rest, such as a password, change that field's `key`: `<FormInput key={state.attempts} type="password" … />`.
- It affects React actions only. A form library calls `preventDefault`, so nothing resets there anyway.
- `Form` has no classes of its own, so `className` stays in `rest`.

## 3. Compositions
**`src/compositions/form-field/useField.tsx`** holds what FormField and FormCheckbox share. `index.ts` doesn't export it.
```tsx
export type FieldMessageProps = { hint?: string; error?: string };
type FieldOptions = FieldMessageProps & { id?: string; testId?: string; 'aria-describedby'?: string };

/** The IDs that tie a control to its label, hint and error */
export const useField = ({ id, hint, error, testId, 'aria-describedby': describedBy }: FieldOptions) => {
  const autoId = useId();
  const inputId = id ?? autoId;
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  return {
    label: { htmlFor: inputId, testId: childId(testId, 'label') },
    control: {
      id: inputId,
      testId: childId(testId, 'input'),
      // A caller's own description comes first, instead of replacing the hint and error
      'aria-describedby': [describedBy, hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined,
    },
    messages: (
      <>
        {hint && <Text id={hintId} size="caption" color="secondary" testId={childId(testId, 'hint')}>{hint}</Text>}
        {error && <Text id={errorId} size="caption" color="danger" role="alert" testId={childId(testId, 'error')}>{error}</Text>}
      </>
    ),
  };
};
```

**FormField** (`src/compositions/form-field/FormField.tsx`) wraps any control:
```tsx
/** What every Form* component takes on top of its control's own props */
export type FieldProps = FieldMessageProps & { label: string };
export type FormFieldControlProps = ReturnType<typeof useField>['control'] & { required?: boolean; state: InputState };

export type FormFieldProps = FieldProps & {
  id?: string;
  testId?: string;
  required?: boolean;
  'aria-describedby'?: string;
  /** Renders the control, with the props that connect it to the label, hint and error */
  children: (control: FormFieldControlProps) => React.ReactNode;
};

export const FormField = ({ label, required, children, ...options }: FormFieldProps) => {
  const field = useField(options);
  return (
    <Stack gap="xs" testId={options.testId}>
      <Label {...field.label} required={required}>{label}</Label>
      {children({ ...field.control, required, state: options.error ? 'invalid' : 'default' })}
      {field.messages}
    </Stack>
  );
};
```

**FormInput, FormTextArea and FormSelect** are the same few lines around their control, each in its own folder:
```tsx
export type FormInputProps = Omit<InputProps, 'state'> & FieldProps;

export const FormInput = ({
  label, hint, error, id, testId, required, 'aria-describedby': describedBy, ...rest
}: FormInputProps) => (
  <FormField
    label={label} hint={hint} error={error} id={id} testId={testId} required={required} aria-describedby={describedBy}
  >
    {(control) => <Input {...control} {...rest} />}
  </FormField>
);
```
```tsx
<FormInput label="Email" name="email" type="email" required error={state.errors?.email} />
<FormTextArea label="Bio" name="bio" rows={4} />
<FormSelect label="Plan" name="plan"><option value="free">Free</option></FormSelect>

// An app's own control
<FormField label="Start date" hint="Weekdays only">
  {({ id, 'aria-describedby': describedBy }) => <DatePicker id={id} aria-describedby={describedBy} />}
</FormField>
```
`trackingId`, `className` and `ref` are in `rest`, so they land on the control.

**FormCheckbox** (`src/compositions/form-checkbox/FormCheckbox.tsx`) uses `useField` directly, because its label sits beside the control:
```tsx
// Centers each size on the label's first line
const offsets: Record<CheckboxSize, string> = { sm: 'mt-1', md: 'mt-0.5', lg: 'mt-0' };

export type FormCheckboxProps = CheckboxProps & FieldMessageProps & { label: React.ReactNode };
```
A row Stack (`gap="sm"`, `align="start"`) holds the Checkbox, then a column Stack (`gap="xs"`) with the Label and messages. `required` goes to both the Checkbox and the Label, so the marker shows. It sets `aria-invalid` from `error`, and puts the offset on the Checkbox before the caller's `className`.

## 4. Tracking
**`src/core/track.ts`**, exported from `src/core/index.ts`:
```ts
/** The actions KiUI components report. Apps can announce their own, such as 'open' or 'view' */
export type TrackAction = 'click' | 'change' | 'submit' | (string & {});

/** The DOM event a tracked component dispatches on itself. observeTracking listens for it */
export const TRACK_EVENT = 'kiui:track';

/** Tells observeTracking that a tracked element acted. Nothing else in KiUI listens */
export const announce = (el: Element, action: TrackAction) =>
  // composed, so it leaves a shadow root and an app's web components don't hide KiUI inside them
  el.dispatchEvent(new CustomEvent<TrackAction>(TRACK_EVENT, { bubbles: true, composed: true, detail: action }));
```

**Who announces what.** Each one announces only when it has a `trackingId`, and only after the caller's own handler has run:

| Component | Action | Through |
|---|---|---|
| Button, so ClickableText too | `click` | `onClick` |
| Link, `asChild` included | `click` | `onClick`. Slot runs the child's handler first, then Link's |
| Input, TextArea | `change` | a native `change` listener, through a ref callback |
| Select, Checkbox | `change` | `onChange`, which fires with the native `change` for these two |
| Form | `submit` | `onSubmit`, even when the caller prevents the default (React Hook Form always does) |
| Card, Stack, Box, ButtonGroup, Text, Label, Tag, Icon, FormField | nothing | `trackingId` stays an attribute only |

The `Form*` components pass `trackingId` to their control, so they report through it. A disabled Button fires no `onClick`, so it reports nothing. An `aria-disabled` Button or Link ignores the pointer but still reports the keyboard, as in Phase 4.

```tsx
// Button
onClick={(event) => {
  onClick?.(event);
  if (trackingId) announce(event.currentTarget, 'click');
}}
```

**Input and TextArea** use a hook from `src/core/track-change.ts`, which returns the caller's `ref` merged with the listener. It's kept out of `track.ts`, which imports nothing, so `kiui/tracking` doesn't import React:
```tsx
/** The caller's ref, plus a native change listener when the element is tracked */
export const useTrackChange = <T extends HTMLElement>(ref: React.Ref<T> | undefined, trackingId?: string) =>
  useCallback(
    (el: T | null) => {
      const cleanup = setRef(ref, el);
      if (!el || !trackingId) return cleanup;
      const onChange = () => announce(el, 'change');
      el.addEventListener('change', onChange);
      return () => {
        el.removeEventListener('change', onChange);
        cleanup();
      };
    },
    [ref, trackingId],
  );
```
`setRef` fills an object ref or calls a callback ref, and returns what undoes it: the callback's own cleanup (React 19), a call with `null`, or setting `.current` back to `null`. Input and TextArea get a block body for the hook.

**`src/tracking/observe-tracking.ts`** listens for one event, and loses `closest`, the `root.contains` check and every selector:
```ts
/**
 * Reports what tracked KiUI components announce inside `root`. Returns a function that stops it.
 * Pass `document`: a smaller root doesn't hear what a portal renders outside it
 */
export const observeTracking = (root: Document | HTMLElement, send: (event: TrackEvent) => void) => {
  const listener = (event: Event) => {
    // Not event.target, which is the shadow host once the event leaves a shadow root
    const el = event.composedPath()[0];
    if (!(el instanceof HTMLElement) || !(event instanceof CustomEvent) || typeof event.detail !== 'string') return;
    if (!el.dataset.trackId) return;
    const props = Object.entries(el.dataset)
      .filter(([key]) => isTrackProp(key))
      .map(([key, value]) => [propName(key), value ?? '']);
    send({
      id: el.dataset.trackId,
      action: event.detail,
      element: el.tagName.toLowerCase(),
      props: Object.fromEntries(props),
      href: el.getAttribute('href') ?? undefined,
    });
  };
  root.addEventListener(TRACK_EVENT, listener);
  return () => root.removeEventListener(TRACK_EVENT, listener);
};
```
- It re-exports `announce` and `TrackAction` from `core`, so an app can announce its own elements: `announce(el, 'open')`. `TRACK_EVENT` stays private: `core` isn't an entry point, and `kiui/tracking` doesn't re-export it.
- `TrackEvent` and the `data-track-*` props stay as they are, and it still never reads values.
- A caller's `stopPropagation()` on the click doesn't hide anything, because `announce` dispatches a new event. So the listener no longer needs `capture`.

## 5. Wiring
- **`src/base/index.ts`, `src/compositions/index.ts`**: one line per new component.
- **`tooling/oxlint/kiui-plugin.ts`**: `LAYER_ALLOWS.tracking` becomes `['tracking', 'core']`, so `observeTracking` shares `TRACK_EVENT` and `announce` with the components. In `CLAUDE.md`'s source layout, `src/tracking/` is no longer self-contained (it uses `core`), and `src/core/` also lists `announce` and `useTrackChange`.
- **Button and Link** (`src/base/button/Button.tsx`, `src/base/link/Link.tsx`): announce `click`, as in section 4.
- **`src/forms/index.ts`**: replace the placeholder with re-exports of Input, TextArea, Select, Checkbox, Form, Label, FormField, FormInput, FormTextArea, FormSelect and FormCheckbox.
- **`tsdown.config.ts`**: ten entries: `input`, `text-area`, `select`, `checkbox`, `form`, `form-field`, `form-input`, `form-text-area`, `form-select`, `form-checkbox`.
- **`examples/consumer/src/main.tsx`**: each from its own path with one named type, and all of them from `@kiui/forms`.
- **`package.json`**: `react-hook-form` as a devDependency. Its latest version, 7.93.0, lists React 19 as supported.
- **Existing stories**: Label's With input and the tracking story use Input instead of a raw `<input>`. The tracking story's form also gets a tracked FormCheckbox. Its comment on the Card changes: a click on plain text inside the Card now reports nothing.
- **Changesets**: `.changeset/add-forms.md`, minor. Rewrite `add-tracking.md`: tracked buttons and links report clicks, fields report changes when they lose focus, and forms report submits. Containers report nothing, and `announce` covers an app's own elements and actions.
- **`CLAUDE.md`**: add the form contract to the Tests section.

## 6. Tests
**`test-utils/form-contract.tsx`**, `itHonorsTheFormContract`, run by all four controls on top of the base contract. The spec's second case, reaching the element through `ref`, is already in the base contract.
- It should submit its value through FormData when uncontrolled.
- It should call `onChange` with the native event.
- It should leave its value out of FormData when disabled.

**Controls**
- Snapshots of every size, state and `resize`.
- It should set `aria-invalid` only when invalid, and let a caller override it.
- Checkbox: it should submit `on` when ticked and nothing when not, and toggle with Space.
- `@ts-expect-error`: a number for `size`, `multiple` on Select, `type` on Checkbox.

**Form**
- The base contract, with an `aria-label`.
- After an action that returns an error, it should keep every value, Select and Checkbox included.
- With `clearOnSubmit`, it should clear after every submit.
- With `clearOnSubmit={state.saved}`, it should keep the values after an error and clear them after a success.
- A reset button should still clear it, before and after a submit, and after a submit that isn't a React action.
- It should call the caller's `onSubmit` and `onReset`, and not call `onReset` when it keeps the values.

**FormField**
- It should connect a custom control, such as a plain `<input>`, to its label, hint and error.

**FormInput, FormTextArea, FormSelect and FormCheckbox**
- It should focus the control (or tick the checkbox) when its label is clicked.
- It should describe the control by its hint and error, and keep a caller's `aria-describedby`.
- It should be invalid, and show an alert, only when `error` is set. An empty string counts as no error.
- It should derive `__label`, `__input`, `__hint` and `__error`, and put `trackingId` on the control only.
- It should pass `ref`, `className` and `required` to the control, and use a caller's `id`.
- It should have no axe violations with a hint and an error.
- FormCheckbox: clicking a link inside its label shouldn't tick the box.

**Whole forms**, in `src/forms/__tests__/`
- `native-form.test.tsx`: a `Form` with a server action (`useActionState`) and all four controls. Its action rejects a taken email, a mistake the browser can't catch. It should submit every value, show the returned error, keep what the user entered, then submit the corrected form.
- `react-hook-form.test.tsx`: the same form through `register()` and `handleSubmit`, with `noValidate`. Without it, `required` (which also shows the label's marker) makes the browser block an empty submit before `handleSubmit` runs. It should submit every value, show each error, and focus the first invalid field.

**Tracking**
- **`test-utils/tracking-contract.tsx`**, `itAnnouncesWhenTracked(name, Comp, action, act)`, run by Button, Link (plain and `asChild`), Input, TextArea, Select, Checkbox and Form:
  - It should announce its action when it has a `trackingId`, after the caller's own handler.
  - It should announce nothing without a `trackingId`.
- Input and TextArea: typing should announce nothing until the field loses focus, then one `change`. A caller's object ref and callback ref should both still be filled.
- `observe-tracking.test.tsx`:
  - The existing cases for props, cleanup, `href` and stopped propagation stay.
  - "Nearest tracked ancestor" becomes: a click on an Icon inside a tracked Button, inside a tracked Card, should report the Button only.
  - Ticking a tracked checkbox through its label, inside a tracked Card and a tracked form, should report one `change`.
  - Clicking plain text in a tracked Card, and a raw `<a data-track-id>`, should report nothing.
  - `announce` on an app's own element should be reported, with its own action such as `open`.
  - An announcement on an element with no `data-track-id` should report nothing.
  - An announcement outside `root` should not be reported.
  - With a subtree root, a tracked Button portaled into a container inside it should be reported, and one portaled to `body` should not.
  - A tracked Button in an open shadow root should be reported to `observeTracking(document)`, with `element: 'button'` and its own `data-track-*`.

## 7. Stories
- Each control: Playground, All variants, Disabled. Each `Form*` component: Playground, With hint and error. FormField: Custom control. Form: Keeps values, Clears on success, Always clears.
- `src/forms/__stories__/`: **Native form** and **React Hook Form**, the same sign-up form built both ways. Each shows what it submitted. Native form has a Clear button, and its action rejects an email that's already taken. React Hook Form passes `noValidate`.

## Points to check while building
- **`@kiui/form` and `@kiui/forms`** are one letter apart: the component and the group. If that reads badly in use, export Form from `@kiui/forms` and `@kiui/base` only.
- **Clear while an action runs**: the browser sends the same event for a Clear button and for React's reset, so `Form` can't tell them apart. A click on Clear does nothing then, and if the action fails, React's reset clears the fields. Disable Clear while the action is pending (`isPending` from `useActionState`), as the Native form story does.
- **`<output>` inside a form**: the browser resets its text too, so React can stop updating it. Show results in a `Text`, in stories and tests.
- **StrictMode** runs ref callbacks twice in development. The listener's cleanup should leave exactly one attached: the Input test covers it.
- **Safari and iOS**: I checked Chrome only. Look at Select's arrow in Safari. iOS zooms in on fields with text under 16px, so expect that with `size="sm"`.

## Left out
- **Overlays (Dialog, Popover).** When they come, they use the native `<dialog>` and `popover` instead of a portal, so tracking hears them from any root that contains them.
- **Radio buttons, switches, file inputs and comboboxes.** The spec doesn't list them. They can come after 1.0 without breaking anything.

## Changes from the spec
These go in as suggestions once Phase 5 is built:
1. FormField becomes a wrapper for any control, with the required marker, the merged `aria-describedby`, and Stack instead of the `<div>`. Today's `<FormField type="email">` examples become `<FormInput>`.
2. Snippets and inventory rows for the new components, with `Textarea` renamed to `TextArea` and CheckboxField to FormCheckbox. Select has no `multiple`, and `size` isn't the HTML attribute. The inventory's counts become thirteen base components and eight compositions, and the `@kiui/forms` row lists the new names.
3. The server action example uses `<Form>`. The row that rules out a `<Form>` with its own context or provider stays as it is. Two other lines change: "Variants are the only new API" makes an exception for `clearOnSubmit`, and Button's `type="button"` is no longer "the one deliberate departure", because `Form` keeps values where React clears them.
4. `theme.css`: `--color-input` and `select-arrow`.
5. Tracking: components announce their own action through `kiui:track`, containers report nothing, and `announce` is exported for an app's own elements. `TrackAction` is open, and `kiui:track` stays undocumented. The examples keep `document` as the root, with a note that a smaller root misses portals and that KiUI's own overlays won't use them. `kiui:track` crosses shadow roots. The tracking snippet, "turns DOM events on tracked elements into one shape", the tracked-containers note and the adapter test names change with it.
6. Tracking gets a **Choosing a root** note:
   - Use `document`. To send different events to different tools, route by ID in one callback: `(e) => e.id.startsWith('checkout.') ? segment(e) : posthog(e)`.
   - Use a smaller root when several apps share a page and each sends its own events. A smaller root only hears the DOM inside it, so a modal or toast portaled to `body` is missed.
   - Portal that app's overlays into a container inside its root, such as `createPortal(node, container)`, Radix's `container`, MUI's `container` or Floating UI's `root`. Put the container last in the root:
     ```tsx
     <div id="checkout-app">
       …
       <div ref={setModalLayer} /> {/* overlays land here, inside the observed root */}
     </div>
     ```
   - Keep that root plain. `overflow: hidden` clips overlays inside it. A `z-index`, `transform`, `filter` or `opacity` below 1 stops them rising above the rest of the page. A `transform`, `filter` or `contain` makes `position: fixed` relative to the root, so a full-screen modal fills only the root.
   - KiUI's own overlays, when they come, use the native `<dialog>` and `popover`, so they're heard from any root that contains them, with no container.
7. The form contract's cases, and a status line for Phase 5.

## Verification
```bash
pnpm verify
```
```bash
pnpm typecheck
```
`check:types` should list 26 entry points, up from 16. `react-hook-form` should appear only under `devDependencies`, and this should find nothing:
```bash
grep -rl "react-hook-form" dist
```

In Storybook:
- In each theme, check every control's border, focus ring, disabled and invalid look. An Input, Select and Button of the same size should line up.
- Open a Select in Dark: its list should be dark too.
- In Native form, submit the taken email. The error should show, and every field should keep its value. Its Clear button should empty it.
- In React Hook Form, submit it empty. Each error should show, and focus should move to the first invalid field.
- In the tracking story, tick, type and submit. Each tracked element should add one event, and typing only once you leave the field. Clicking the Card's text should add nothing.

Commit and open a PR only when asked.
