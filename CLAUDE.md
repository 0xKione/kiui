# KiUI

React 19 component library: Tailwind v4 themes, `class-variance-authority` variants, one npm package (`@kiui/react`) with an import path per component and per group.

The spec is the **KiUI design** Claude Doc (claude.ai artifact `4oa7toQKRrnCT7Mhqhwhpc`), shared by every framework. React specifics and this repo's phase plans are in **KiUI for React (v1)** (`EUnbxPNbRFzASkedq4gYVA`); Svelte is planned in **KiUI for Svelte** (`RUm3MrVcJuMmcxx93gXk53`). Phase plans aren't kept in the repo. Propose changes to the spec as suggestions in the doc, not direct edits.

## Commands
| Command | What it does |
|---|---|
| `pnpm build` | tsdown → `dist/`, one file per source file, with an `index.js` + `index.d.ts` per export path, plus `theme.css` |
| `pnpm lint` | Oxlint, including KiUI's own rules |
| `pnpm test` | Vitest (jsdom) |
| `pnpm test:update` | Vitest, rewriting snapshots to match. Add a name to limit it: `pnpm test:update Tag.test` |
| `pnpm typecheck` | `tsc --noEmit` on TypeScript 7 |
| `pnpm check:publint`, `pnpm check:types`, `pnpm check:client`, `pnpm check:size` | Package checks; run them after `pnpm build` |
| `pnpm check:consumer` | Packs the library, then typechecks and builds `examples/consumer` against it |
| `pnpm check:consumer:npm` | The same against a version on npm, from `KIUI_VERSION`. For CI: it edits `examples/consumer/package.json` |
| `pnpm storybook` | Storybook on port 6006 |
| `pnpm verify` | Everything a release runs: build, lint, typecheck, tests, the package checks and `check:consumer` |

Run `pnpm lint`, `pnpm test` and `pnpm typecheck` before calling a change done.

## TypeScript 7
- The library is on TypeScript 7 (`typescript ~7.0.2`). Don't downgrade it, and don't swap the `typescript` package for TypeScript 6.
- TS 7 has no classic JS API. Before adding a tool that reads TypeScript, check that it supports TS 7. That's why lint is Oxlint (not ESLint/typescript-eslint) and the build is tsdown (not tsup).
- One exception: Storybook's prop tables read TypeScript 6, installed as `@typescript/typescript6` and wired in through `typescript.docgenSpecifier` in `.storybook/main.ts`. Nothing else uses it.
- `oxlint`, `oxlint-tsgolint` and `tsdown` are pinned exactly. Upgrade them on purpose, not with a range bump.

## Base or composition
- **Base** (`src/base/`): a building block that renders one element. It knows nothing about where it's used.
- **Composition** (`src/compositions/`): combines base components to solve a general pattern, such as a field with a label and an error, or a surface with a title. It's use-case agnostic: no product names, data fetching, fixed copy or business rules.
- Before adding a composition, ask whether two unrelated products could use it unchanged. If not, it belongs in the app. `Card` passes, and `PricingCard` doesn't.
- Name a composition after the pattern, not the use case. Its content comes in through props and children.
- A composition never renders raw HTML. If it needs an element that no base component renders, add the base component first.

## Source layout
- `src/core/`: `cn`, `dataIds`, `childId`, `BaseProps`, and `announce` and `useTrackChange` for tracking. `public.ts` is what `@kiui/react/core` exports, and `index.ts` is for KiUI's own code
- `src/base/`: base components (Button, Input, Link, …), exported as `@kiui/react/base` and `@kiui/react/<name>`
- `src/compositions/`: components built from base ones (FormField, …), exported as `@kiui/react/compositions`
- `src/forms/`: re-exports only
- `src/theme/`: self-contained
- `src/tracking/`: uses only `src/core/track.ts`, which imports nothing, so `@kiui/react/tracking` has no dependencies. React code for tracking goes in `src/core/track-change.ts`
- `src/test-utils/`: the stand-ins for jsdom that ship as `@kiui/react/test-utils/setup`. It imports nothing. KiUI's own test helpers stay in `test-utils/`
- Related parts share one folder and file, such as `table/Table.tsx`, with full names: `TableRow`, not `Row`.
- Write components as arrow functions: `export const Button = ({ … }: ButtonProps) => …`. Use a block body only when there's something before the `return`.
- A component that uses a hook, an event handler or a function as a child starts with `'use client';`, so it works on a Next.js server page. Display-only components leave it out. `use-client.test.ts` checks both, and `check:client` checks that the build keeps it.
- A client component's `cva()` goes in `variants.ts` beside it, because a server component can't call what a `'use client'` file exports.
- What `cva()` can't hold goes in `theme.css` as an `@utility`, such as `grid-fit-*` or `meter-bar`.
- A component that needs a name for screen readers, such as Dialog or Meter, uses the `AccessibleName` type.
- Checkbox and Meter with a `label` are the exception to "one element": a Stack holds the control and its label. `className`, `ref`, `testId` and `trackingId` stay on the control.
- A part finds what it closes with `closest()`, not context: a MenuItem closes `closest('[popover]')`, and ModalDialogHeader's button `closest('dialog')`. Context only wires IDs, such as the title ID that ModalDialog gives its ModalDialogHeader.
- A composition's `testId` goes on the control a test acts on, and each part it renders gets `x__part`. Parts that repeat use their keys, such as `x__row-<rowKey>`. Anything the caller passes in keeps its own.
- Use relative imports in `src/`. `@kiui/react/*` is for apps.
- Layers only import downward. `kiui/layer-boundaries` enforces this; its allow-list is `LAYER_ALLOWS` in `tooling/oxlint/kiui-plugin.ts`.
- Group `index.ts` files and everything in `src/forms/` only re-export (`export * from`, `export { … } from`).
- Variant classes in `cva()` use semantic tokens only (`bg-primary`, not `bg-blue-500` or `bg-[#1a73e8]`).
- `tone` is whichever color a component was given. A component with a `color` prop sets `tone-*` for that color, and draws with `bg-tone`, `border-tone` and `text-tone`. A part with one fixed color uses it directly, such as `border-danger`.
- `text-danger` is a readable version of `bg-danger`, not the same shade. `text-*` classes use `--text-color-*` from `theme.css` when there is one, and every other class uses `--color-*`. A new color needs both.
- Panels use `bg-surface`, not `bg-background`.
- A theme goes on `<html>`, never on part of a page, because derived tokens are worked out there. `theme.test.ts` checks contrast in the light, dark and Acme themes. The README and `.storybook/themes.css` hold the same dark theme, so change both.
- `cn()` only knows the Tailwind class groups in `src/core/merge-config.ts`. A utility that's new to KiUI may need its group added there, and `cn.test.ts` fails until it is. It can't see KiUI's own utilities, such as `grid-fit-*`, so test those there by hand.
- A new export path needs a size budget in `.size-limit.ts`. `pnpm check:size` fails without one. Raise a budget only in the PR that needs it, with the reason in its description.

## Naming
- Component files are PascalCase, folders lowercase: `button/Button.tsx`, `button/__tests__/Button.test.tsx`, `button/__stories__/Button.stories.tsx`.
- Stories must be named `*.stories.tsx`. Storybook only builds prop tables for that name.
- A story under Base shows what that one component does. It can use other components only when that takes them, such as a button that opens a Dialog. A combination, such as a Label with an Input, belongs in a composition's stories.
- Use "base" and "compositions" in code and tests, not "primitive" or "pattern".

## Code style
- Never inline an `if`. Always use braces, with the body on its own line, even for a single statement. The same goes for `else` and loops:
  ```ts
  if (!open) {
    return;
  }
  ```

## Comments
- A comment on its own line never ends with a period: `// Entry names are the dist paths`
- In a comment that spans several lines, periods separate its sentences, but the last one still has none:
  ```ts
  // vitest-axe augments the old global `Vi` namespace, which Vitest no longer reads.
  // Register its matcher on Vitest's own Assertion types instead
  ```

## Tests
- Test names read as requirements: `it('should …')`.
- Write component tests as `async` and query with `findBy*`, not `getBy*`.
- Assert that something is absent with `queryBy*`: `expect(screen.queryByRole('alert')).toBeNull()`
- Never assert on CSS: no `toHaveClass`, `toHaveStyle` or class-string checks on rendered elements. Cover styling with a snapshot (`toMatchSnapshot()`).
- Every base component runs `itHonorsTheBaseContract` from `test-utils/base-contract.tsx`. Elements with no implicit role (`div`, `p`, `span`) pass one in `props`, because axe rejects `aria-label` without a role. A part that's only valid inside another element, such as a `td`, passes a `wrapper`.
- Every form control also runs `itHonorsTheFormContract` from `test-utils/form-contract.tsx`, and every `Form*` composition runs `itHonorsTheFieldContract` from `test-utils/field-contract.tsx`. FormField is the exception: it wraps any control, so it has its own tests.

## Git
- Commit only when asked. Don't commit on `main`.
- Each change that ships to users gets a changeset (`pnpm changeset`).
- A breaking change is a major changeset: one that renames or removes a prop, variant, theme token, type, import path, test ID, tracking event or rendered element, or changes how one behaves. Ask before adding one.
- Don't merge the "Version Packages" PR unless asked: merging it publishes to npm.
- `main` takes a PR only once `test` and `verify` pass. GitHub doesn't run them on the "Version Packages" PR, because its own bot opens it. To start them, someone has to close and reopen that PR.
