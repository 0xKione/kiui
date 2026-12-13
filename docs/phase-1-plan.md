# Phase 1: Button end to end

## Context
Phase 0 is merged (`925923c`): the tooling, `src/core`, the theme, `itHonorsTheBaseContract` and the packaging are in place, and the library is still empty. Phase 1 takes one component, Button, through the whole chain before any other component is built:

source → `dist/` → packed tarball → consumer check, and source → Storybook

That way export-map, `kiui/vite` and `kiui/tsconfig.json` problems surface now, not at release.

There is no sample app to look at. Storybook is where components are seen. It reads `src/` directly, though, so it never touches `dist/`, the tarball or the export map. The consumer check covers that part: a one-file app in `examples/consumer/` that installs the packed tarball, typechecks and builds, and has no page to open.

The spec is the **KiUI component library** doc (rev 444, plus the intent-color suggestions accepted in [Before building](#before-building)). Its snippets are the source of truth, except where `CLAUDE.md` or [Changes from the spec](#changes-from-the-spec) say otherwise.

**Done when (the spec's, with the consumer check in place of the sample app):**
- `pnpm check:consumer` passes: typecheck and build against the packed tarball, with Button's classes in the built CSS.
- The Button stories render in Storybook.

## Before building
1. **Accept the open intent-color suggestions in the spec doc**, on your go-ahead at that point. There are four cards:
   - `primary` → `#2563eb`
   - `danger` → `#dc2626`
   - the `confirm`, `warning` and `info` colors, each with a `-foreground`
   - Button's `confirm`, `warning` and `info` variants, with their ImportsPage line

   The code then follows the spec instead of building on proposals.
2. **Bring the intent colors onto the branch.** Create `phase-1-button` from `main`, taking the uncommitted `src/theme/theme.css` and `.changeset/intent-colors.md` with it. Commit them first, as their own commit, so they ship in the Phase 1 PR. Everything below builds on that commit.

## 1. Button in the library
**`src/theme/theme.css`: hover colors.** Add one hover color per intent color to the `@theme inline` block, after `--color-link`:
```css
/*
 * Hover shades: each intent color mixed 10% toward black. Darkening keeps every foreground
 * above 4.5:1 (5.9–6.5:1). Fading to /90 over a white page drops the light ones to about 4.1:1
 */
--color-primary-hover: color-mix(in oklab, var(--color-primary) 90%, black);
--color-confirm-hover: color-mix(in oklab, var(--color-confirm) 90%, black);
--color-warning-hover: color-mix(in oklab, var(--color-warning) 90%, black);
--color-danger-hover: color-mix(in oklab, var(--color-danger) 90%, black);
--color-info-hover: color-mix(in oklab, var(--color-info) 90%, black);
```
- They go in `@theme inline` for the same reason as `ring` and `link`: a `[data-tenant]` override of `--color-primary` then changes its hover color too. In the block's comment, "ring and link colors" becomes "ring, link and hover colors".
- They're theme colors, not values in Button's classes, because `kiui/no-raw-tailwind-in-cva` rejects `bg-[color-mix(…)]`.
- Browsers without `color-mix` get Tailwind's fixed fallback colors, which are 5.60:1 or more.

**`src/base/button/Button.tsx`**: copy the spec's base-contract snippet as written.
- `buttonVariants`, with eight variants and three sizes (`sm`, `md`, `lg`).
  - The spec's five: `primary`, `secondary`, `ghost`, `danger`, `unstyled`.
    `primary` and `danger` hover with `hover:bg-primary-hover` / `hover:bg-danger-hover` instead of the spec's `/90`. `secondary` (`hover:bg-secondary/80`) and `ghost` stay as written: they have dark text, so fading doesn't hurt contrast.
  - Three more, one per intent color in the theme: `confirm`, `warning`, `info`. Each follows `danger`'s pattern: `bg-confirm text-confirm-foreground hover:bg-confirm-hover`.
  - `ButtonVariant` widens to match, so it's `'primary' | 'secondary' | 'ghost' | 'danger' | 'confirm' | 'warning' | 'info' | 'unstyled'`.
- **Cursor and disabled hover.** The base classes add `cursor-pointer` and `disabled:cursor-not-allowed`, and drop the spec's `disabled:pointer-events-none`, which would hide the not-allowed cursor. Every variant's hover is `enabled:hover:` (`enabled:hover:bg-primary-hover`, `enabled:hover:bg-secondary/80`, `enabled:hover:bg-muted`, …), so a disabled button keeps its color. A disabled `<button>` still never fires `onClick`. The cost: `:enabled:hover` is more specific than `:hover`, so an app that restyles Button's hover through `className` writes `enabled:hover:bg-…`.
- `ButtonVariants`, `ButtonVariant`, `ButtonSize` and `ButtonProps`.
- `type="button"` by default.
- `dataIds(...)` before `...rest`, so a caller's own `data-testid` still wins.
- No `href` and no `asChild`: Button is for actions only.

**`src/base/button/index.ts`**: `export * from './Button';`

**`src/base/index.ts`**: replace the `export {}` placeholder and its comment with `export * from './button';`.

**`tsdown.config.ts`**: add `'button/index': 'src/base/button/index.ts'`. Remove the "added as components land" placeholder comment only if the remaining comment still reads correctly.

**Tests: `src/base/button/__tests__/Button.test.tsx`.** All tests are `async`, use `findBy*`, and are named `should …`.
- `itHonorsTheBaseContract('Button', Button, 'button', { children: 'Save' })`
- It should default to `type="button"`.
- It should keep `type="submit"` when it's passed.
- It should let a caller's `data-testid` override `testId`. This proves `...rest` spreads last.
- It should render each variant, and each size: an `it.each` over the 8 variants at the default size, and one over the 3 sizes at the default variant, with `toMatchSnapshot()` per case (11 snapshots). This covers "each variant maps to its classes" without asserting on CSS. `buttonVariants` has no `compoundVariants`, so variant and size don't affect each other and the full 24-way grid would add no coverage.
- It should have no axe violations when disabled. The spec's testing strategy asks for both the default and disabled states; the contract helper covers only the default.
- It should call `onClick` on click, and not when `disabled`. Add `@testing-library/user-event` as a devDependency; it isn't installed yet.

**Stories: `src/base/button/__stories__/Button.stories.tsx`**, using Storybook's CSF (`Meta<typeof Button>`, `StoryObj`).
- Playground, first: every prop as a live control (variant, size, `disabled`, the label).
- All variants: a labelled grid, one row per variant, with `sm`, `md`, `lg` and a disabled `md`, to check hover and cursor side by side.
- One story per variant: Primary, Secondary, Ghost, Danger, Confirm, Warning, Info, Unstyled.
- A Sizes story that renders `sm`, `md` and `lg` side by side.
- A Disabled story.
- `argTypes` that give `variant` and `size` a select control, with explicit `options`. Don't rely on docgen to read the union through `VariantProps`.

**Changeset**: run `pnpm changeset`, as a minor: "Add Button (`kiui/button`, `kiui/base`), and a `-hover` theme color for each intent color, mixed 10% toward black so text keeps 4.5:1 on hover. Button shows a pointer cursor on hover, and a not-allowed cursor when disabled, where it doesn't darken". The package is still at `0.0.0`, so it versions to `0.1.0`. No publish happens before Phase 6.

## 2. Consumer check: `examples/consumer/`
The spec's sample app, cut down to the part Storybook can't do: install KiUI as an app would, and prove it typechecks and builds. No pages, no dev server, no tests.

```
examples/consumer/
  index.html
  package.json
  tsconfig.json
  vite.config.ts
  src/
    main.tsx        # renders Button from @kiui/button and from @kiui/base
    index.css       # @import "tailwindcss"; @import "kiui/theme.css";
    vite-env.d.ts   # /// <reference types="vite/client" />
```

**`package.json`**: name `kiui-consumer`.
- Scripts: `typecheck` (`tsc --noEmit`), `build` (`vite build`), and `check:css`, which fails unless the built CSS holds `.bg-primary{`. That class only gets there if `theme.css`'s `@source` finds Button inside `node_modules/kiui/dist`.
- Dependencies: `kiui` (`file:../../.tmp/kiui.tgz`), `react`, `react-dom`.
- devDependencies: `@tailwindcss/vite`, `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `tailwindcss`, and `typescript` and `vite` at the root's versions (`~7.0.2`, `^8.4.2`).

**`vite.config.ts`**: `defineConfig` from `vite`, `plugins: [react(), tailwindcss(), kiui()]`.

**`tsconfig.json`**: the spec's. `extends: ["kiui/tsconfig.json"]`, `include: ["src"]`, and no `paths` of its own, so the inherited `@kiui/*` paths stay in effect.

**`src/vite-env.d.ts`**: one line, `/// <reference types="vite/client" />`, as in Vite's own template. Without it TypeScript 7 rejects `import './index.css'` (TS2882), because nothing declares CSS imports.

**`src/main.tsx`**: imports `Button` and `type ButtonVariant` from `@kiui/button`, and `Button as GroupButton` from `@kiui/base`, and renders one of each.

## 3. Root wiring
- **`oxlint.config.ts`**: no change. It has ignored `examples/**` since Phase 0. `tsc --noEmit` in `check:consumer` checks the consumer instead.
- **`.gitignore`**: `node_modules` and `dist` already cover the consumer's. Add `examples/consumer/pnpm-lock.yaml` (below).
- **`pack:local`** gets `mkdir .tmp` after `rm -rf .tmp`. `npm pack --pack-destination` doesn't create the folder, so the spec's script fails with ENOENT:
  ```
  rm -rf .tmp && mkdir .tmp && npm pack --pack-destination .tmp && mv .tmp/kiui-*.tgz .tmp/kiui.tgz
  ```
- **`check:consumer`** replaces the spec's `check:sample`, and `verify` runs it:
  ```
  pnpm pack:local && pnpm --dir examples/consumer install --force && pnpm --dir examples/consumer typecheck && pnpm --dir examples/consumer build && pnpm --dir examples/consumer check:css
  ```
  Each step runs from the root with `--dir`. The consumer isn't a pnpm workspace package, so `--filter` can't reach it. `pack:local` doesn't build: `verify` builds first, so run `pnpm build` before running `check:consumer` on its own.
- **The consumer's lockfile**: `.tmp/kiui.tgz` changes on every pack, so a committed lockfile would always be stale. Gitignore it. A fresh CI checkout then has no lockfile, and under `CI=true` pnpm installs without one and writes a new one.
- **`.size-limit.json`**: no change. Real budgets come in Phase 6.

## Points to check while building
- **tsdown output for the shared Button.** `dist/base/index.js` and `dist/button/index.js` should both re-export one shared chunk, not each hold a copy. Read the files: with no page, nothing shows it at runtime.
- **`check:types`**: attw now sees `base`, `button`, `compositions`, `forms` and `vite` with no script change. That confirms Phase 0's `dist/`-folder approach.
- **Tailwind in the consumer's build**: `check:css` covers `.bg-primary`. Also read the built CSS once for the other Button classes, and for `.hover\:bg-primary-hover:hover` and the other four, each with a fixed fallback and an `@supports (color: color-mix(…))` rule.
- **TypeScript 7 in the consumer**: `extends` through the `./tsconfig.json` export, and `ButtonVariant` resolving through `@kiui/button`, are the two things `typecheck` proves.
- **Third-party types in the consumer's `typecheck`**: the spec's tsconfig has no `skipLibCheck`, so `tsc` checks every `.d.ts` under `node_modules` on TS 7. If that fails on files that aren't KiUI's, add `skipLibCheck: true` and record it under "Changes from the spec".
- **Storybook prop tables**: Button's Docs page should list `variant`, `size`, `testId` and `trackingId`. That's the TypeScript 6 docgen path from Phase 0, now on a real component.
  - Only `testId` and `trackingId` have descriptions (their JSDoc in `BaseProps`). `variant` and `size` come from `VariantProps`, so they show their values with no description.
  - Check that the table isn't filled with the native `<button>` props from `React.ComponentProps<'button'>`. If it is, filter out props declared in `node_modules`.
- **Hover colors and cursors.** axe can't measure contrast in jsdom, and the tests don't assert on CSS, so no test covers this. In Storybook's All variants story, hover each enabled button: it should get darker and show a pointer. Hover the disabled column: no color change, and a not-allowed cursor.

## Changes from the spec
Once Phase 1 is done, these go into the doc as suggestions, not direct edits:
1. **The sample app becomes a consumer check.** Storybook is where components are seen. `examples/sample-app/` becomes `examples/consumer/`: one `main.tsx`, no pages, no tests, no dev server. `check:sample` becomes `check:consumer` (pack, install, typecheck, build, then `check:css`), run with `pnpm --dir`. Its devDependencies drop `vitest`, `jsdom`, `@testing-library/react` and `react-hook-form`, and add `@types/react` and `@types/react-dom`. Its `vite.config.ts` imports `defineConfig` and has no `test` block, and it has `src/vite-env.d.ts`. The consumer's lockfile is gitignored.
2. **The later phases lose their sample-app steps.**
   - Phases 2 and 3: "a line on the sample app's imports page" becomes "a line in the consumer check's `main.tsx`", so each new import path is built against the package too.
   - Phase 2 "Done when": `dist/base/index.js` re-exports each component from the chunk its own entry uses, instead of the sample app's same-instance output.
   - Phase 3 "Done when": the stories show each composition's derived child IDs.
   - Phase 4: the tracking page becomes a Storybook story that logs tracked clicks through `observeTracking`.
   - Phase 5: the forms page and its tests become library tests and stories: a native `<form>` with `FormData`, and a React Hook Form version, with `react-hook-form` as a devDependency only.
   - Phase 6: the canary from a PR is installed in the consumer check instead of the sample app.
3. **Hover darkens instead of fading.** `theme.css` adds a `-hover` color per intent color in `@theme inline` (`color-mix(in oklab, var(--color-<intent>) 90%, black)`), and Button's five intent variants use `hover:bg-<intent>-hover`. In the doc, this is one suggestion card covering the theme block and all five Button variants.
4. **`pack:local` runs `mkdir .tmp`** before `npm pack`.
5. **Phase 1 gets a status line** in Build phases (date, and the checks that passed), like Phase 0's.
6. **Button's cursor and disabled hover.** The base classes add `cursor-pointer` and `disabled:cursor-not-allowed` and drop `disabled:pointer-events-none`. Every variant's hover becomes `enabled:hover:`.

## Verification
```bash
pnpm lint
```
```bash
pnpm typecheck
```
```bash
pnpm test
```
```bash
pnpm build
```
`dist/` should now also hold `button/` (`index.js` and `index.d.ts`).
```bash
pnpm check:publint
```
```bash
pnpm check:types
```
```bash
pnpm check:consumer
```
This runs typecheck, build and `check:css` in the consumer, against `.tmp/kiui.tgz`.
```bash
rm -f examples/consumer/pnpm-lock.yaml && CI=true pnpm check:consumer
```
This is the lockfile check. Deleting the local lockfile first makes the run match a fresh CI checkout.
```bash
pnpm verify
```
The full release check. It should pass end to end for the first time.

Storybook:
- `pnpm build-storybook` should pass.
- Run `pnpm storybook` and open it in the browser pane. Screenshot each Button story and the Docs page with its prop table. Hover each filled variant and screenshot one: it should go darker.

Commit on `phase-1-button` and open a PR, only when asked.
