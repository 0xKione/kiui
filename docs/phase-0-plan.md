# Phase 0: Foundations for KiUI

## Context
The **KiUI component library** doc (claude.ai artifact `4oa7toQKRrnCT7Mhqhwhpc`) is the spec. Phase 0 sets up the empty library so later phases only add components:

- tooling
- `src/core`
- the theme
- the shared contract test
- the packaging that makes `@kiui/*` resolve

**Done when (from the doc):** `pnpm build`, `pnpm check:publint` and `pnpm check:types` pass on an empty library.

Environment: Node 24.19, pnpm 10.12.3.

Code snippets in the doc are the source of truth. The places this phase departs from them are listed under [Changes from the spec](#changes-from-the-spec). Each one has a matching suggestion in the doc.

## Decisions
| Decision | Why |
|---|---|
| **Group names: `base` and `compositions`** (`@kiui/base`, `@kiui/compositions`; `src/base/`, `src/compositions/`) | Project choice, replacing the spec's `primitives`/`patterns` paths. The spec's prose terms (primitive, pattern) stay; code and tests use base and compositions (`itHonorsTheBaseContract`). |
| **TypeScript 7** (`~7.0.2`) is a hard requirement | Project choice. TS 7's npm package has no classic JS API, which rules out tools that import `typescript` for it. |
| **Oxlint** (+ oxlint-tsgolint) instead of ESLint | typescript-eslint caps TypeScript below 6.1. Oxlint's type-aware rules run on TS 7 (typescript-go). |
| **tsdown** instead of tsup | tsup 9's dts build fails on TS 7, even with `@typescript/typescript6`. tsdown emits dts with TS 7. |
| **TypeScript 6 only for Storybook docgen** (`@typescript/typescript6`, `typescript.docgenSpecifier`) | Storybook's prop tables need the classic TS API, which TS 7.0 dropped. TS 6 is installed under its own name, so `typescript` and `tsc` stay 7.0.2 and nothing in the library's build, lint or typecheck reads TS 6. |
| **Stories in `__stories__/*.stories.tsx`** (spec: `__fixtures__/*.fixtures.tsx`) | Storybook 11 only generates prop tables (Controls, Docs args) for `*.stories.*` files. With `.fixtures.tsx` the stories render but their props stay empty. |
| **Latest majors** for the rest | vitest 5, vite 8, storybook 11, attw 0.18. Vitest 3 (the doc's range) can't run on Vite 8. |
| **Exact pins** for `oxlint`, `oxlint-tsgolint`, `tsdown` | Oxlint JS plugins are alpha and "not subject to semver"; tsdown is 0.x. |
| **MIT** license, `repository` field set | npm provenance (Phase 5) needs `repository`. |
| `engines.node: ">=20.19"` | It limits consumers, and only `kiui/vite` runs on Node. `.nvmrc` stays at 24 for development. |

TS 7 follow-up: tsdown warns that its TS 7.0 support will be removed in its next minor. Move to TS 7.1 when it's stable, before upgrading tsdown.

## What's in the repo
**Repo basics**
- `CLAUDE.md`: conventions for agents and contributors (TypeScript 7, layers, naming, comments, tests).
- `package.json`: the doc's package fields at `version: 0.0.0`, every script from the Releases block, plus `typecheck`, `storybook` and `build-storybook`.
  - `pnpm.onlyBuiltDependencies: ["esbuild"]` sits in `package.json`. There's no `pnpm-workspace.yaml`, so `check:sample` can install `examples/sample-app` on its own.
- `.gitignore`, `.nvmrc`, `LICENSE`
- `.changeset/config.json` (the doc's config + `$schema`) and `.changeset/README.md`. These are written by hand because `changeset init` (v3) is interactive only.

**TypeScript**
- `tsconfig.json` (dev): strict, `jsx: react-jsx`, `module: ESNext`, `moduleResolution: bundler`, `verbatimModuleSyntax`, `noEmit`. It covers `src`, `test-utils`, `tooling`, `.storybook` and the root `*.config.ts`. There's no `baseUrl`, since TS 7 dropped it.
- `tsconfig.build.json`: `noEmit: false`, `declaration: true`, `src` only, `__tests__` and `__stories__` excluded. tsdown emits no dts without it.
- `config/tsconfig.json`: the shipped `@kiui/*` paths, as in the doc.

**Source**
- `src/core/`: `cn`, `dataIds`, `childId`, `BaseProps`, and an `index.ts` barrel.
- `src/theme/theme.css`: the doc's tokens. `--color-ring` and `--color-link` sit in a separate `@theme inline` block (see Changes).
- `src/vite/plugin.ts`: the `kiui()` alias plugin. The doc shows the regex as `\\/`, which is an artifact of how the doc exports text; the code uses `/^@kiui\/(.*)$/`.
- `src/base`, `src/compositions`, `src/forms`: `index.ts` with `export {};`.
- `src/tracking/` waits for Phase 4, and so does its build entry.

**Build: `tsdown.config.ts`**
- Entries `base/index`, `compositions/index`, `forms/index` and `vite/index`.
- `format: esm`, `platform: neutral`, `dts`, `fixedExtension: false` (so `.js`/`.d.ts` match the exports), `clean`.
- `deps.neverBundle` for react and vite.
- `onSuccess` copies `theme.css`.
- When two entries share code, tsdown re-exports it from the entry that owns it. Phase 1+ may also add `chunk-*` files. Either way, both import paths load one instance.

**Tests**
- `vitest.config.ts` (jsdom) picks up `src/**/__tests__`, `test-utils/**/__tests__` and `tooling/**/__tests__`.
- `test-utils/setup.ts`: jest-dom matchers, vitest-axe matchers, RTL `cleanup`.
- `test-utils/vitest-axe.d.ts`: vitest-axe 0.1.0 types the old `Vi` namespace. Without this file `toHaveNoViolations` fails the typecheck (TS2339).
- `test-utils/base-contract.tsx`: `itHonorsTheBaseContract` (the doc's `itHonorsThePrimitiveContract`, renamed). Its tests are async with `findBy*`, and className is checked by snapshot, per `CLAUDE.md`.
- Tests:
  - core: `ids`, `cn`
  - the vite plugin alias
  - the contract helper, run on a throwaway `<div>` built with `cn` + `dataIds` and given `role: 'group'`. axe rejects `aria-label` on an element with no role.
  - the lint plugin

**Lint**
- `oxlint.config.ts`:
  - plugins `typescript`, `react`, `import`, `vitest`
  - correctness rules as errors, plus `rules-of-hooks`, `exhaustive-deps`, `no-floating-promises` (type-aware) and `import/no-cycle`
  - In `src/`: `no-restricted-imports` blocks `kiui`, `kiui/*` and `@kiui/*`.
- `tooling/oxlint/kiui-plugin.ts`: a local JS plugin, loaded with `jsPlugins`. Node loads it with type stripping, so it uses only erasable TS syntax. It has three rules:
  - `kiui/no-raw-tailwind-in-cva`: inside `cva(...)`, flags palette colors (including `white`/`black`) and arbitrary values (`[…]`, `(…)`). It checks only the utility after the last top-level `:`, so `[&>svg]:` and `data-[state=open]:` pass.
  - `kiui/layer-boundaries`: each layer has an allow-list in `LAYER_ALLOWS`, and anything not listed is an error. Tests and stories are skipped.

    | Layer | May import |
    |---|---|
    | core | core |
    | base | core, base |
    | compositions | core, base, compositions |
    | forms | forms, base, compositions |
    | tracking, vite, theme | only themselves |

  - `kiui/barrel-reexport-only`: `src/<layer>/index.ts` and `src/forms/**` hold only `export * from`, `export { … } from` or the empty `export {}`.
- `tooling/oxlint/__tests__/kiui-plugin.test.ts` uses Oxlint's `RuleTester` (`oxlint/plugins-dev`). Each case is named "should lint as expected: <code>".

**Storybook**
- `.storybook/main.ts`: `@storybook/react-vite`, stories from `src/**/__stories__/*.stories.tsx`, `typescript.docgenSpecifier: '@typescript/typescript6'`, `@tailwindcss/vite` in `viteFinal`.
- `.storybook/preview.ts` + `preview.css`: `@import "tailwindcss" source(none)`, the theme, and `@source "../src"`. `source(none)` keeps Tailwind from scanning tests and tooling, whose class-like strings caused a build warning.
- An empty glob only warns, so there's no placeholder story.

**Scripts that can't pass yet**
`pack:local`, `check:sample` and `verify` are exactly as the doc writes them.
- `check:sample` needs `examples/sample-app` (Phase 1).
- `.size-limit.json` holds a placeholder 1 kB budget for `dist/vite/index.js`. Real budgets come in Phase 5.

`check:types` reads its entry points from `dist/`:
```bash
attw --pack . --profile esm-only --entrypoints $(cd dist && ls -d */ | tr -d /)
```
attw doesn't expand the `./*` wildcard, and it fails on the `./theme.css` subpath. `dist/` mirrors the exports, so the list of its folders is the list of entry points, and new components need no script change.

## Changes from the spec
These are suggested in the doc:
0. Group paths: `@kiui/primitives` → `@kiui/base` and `@kiui/patterns` → `@kiui/compositions`, with `src/primitive/` → `src/base/` and `src/patterns/` → `src/compositions/`.
1. Tooling: ESLint → Oxlint (layer boundaries and token rules in a local plugin), and tsup → tsdown (`tsdown.config.ts`, `fixedExtension: false`).
2. devDependency ranges are the latest majors, with TypeScript `~7.0.2`. The sample app's ranges follow.
3. `check:types` takes its entry points from the `dist/` folders.
4. `theme.css`: derived tokens (`--color-ring`, `--color-link`) go in `@theme inline`. Otherwise they resolve once at `:root`, so a `[data-tenant]` override of `--color-primary` on a subtree doesn't reach them. The trade-off: overriding `--color-link` itself at runtime no longer works; overriding it in an app's `@theme` still does.
5. The contract helper's axe test puts `aria-label` on the element. axe rejects that on elements with no role, so Box/Stack (`div`) and Text (`p`/`span`) need a role passed in `props`, or a different axe check.
6. Stories: `__fixtures__/Button.fixtures.tsx` → `__stories__/Button.stories.tsx`, with the Storybook glob and `tsconfig.build.json` exclude to match.
7. Storybook docgen reads TypeScript 6 through `typescript.docgenSpecifier`; the library stays on TypeScript 7.

## Verification
All run on 2026-12-09:

| Command | Result |
|---|---|
| `pnpm install --frozen-lockfile` | ✅ |
| `pnpm build` | ✅ `dist/` = `base/`, `compositions/`, `forms/`, `vite/` (each `index.js` + `index.d.ts`) + `theme.css` |
| `pnpm check:publint` | ✅ All good |
| `pnpm check:types` | ✅ |
| `pnpm lint` | ✅ |
| `pnpm test` | ✅ 47 tests |
| `pnpm typecheck` | ✅ TS 7.0.2 |
| `pnpm check:size` | ✅ |
| `pnpm storybook --smoke-test --ci` | ✅ warns: no stories yet |
| `pnpm build-storybook` | ✅ theme tokens in the CSS |
| `npm pack --dry-run` | ✅ 13 files: `dist/**`, `config/tsconfig.json`, `package.json`, `README.md`, `LICENSE` |

Lint checks done by hand, then reverted. Each of these errors:
- `import '../../compositions'` and `'../../tracking'` from `src/base/`
- `import '@kiui/button'` in `src/`
- `cva('bg-blue-500')`
- a non-export statement in `src/base/index.ts`

`cva('[&>svg]:size-4 bg-primary')` passes.

## Storybook prop tables (verified)
A throwaway component and story were built and then deleted. They confirmed:
- `pnpm build-storybook` writes the component's props, with types and JSDoc descriptions, to `services/core/docgen/*.json`.
- There's no TypeScript 7 warning.
- `tsc --version` and `require('typescript')` both report 7.0.2.

Remove `@typescript/typescript6` and `docgenSpecifier` once Storybook reads TypeScript 7.1+ directly.
