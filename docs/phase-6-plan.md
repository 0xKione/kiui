# Phase 6: First release

## Context
Phase 5 is merged (`c105520`). Everything the spec lists for `1.0.0` is built, but nothing publishes it: there's no CI, `verify` skips `typecheck`, the size budgets are a placeholder, and the README is two lines.

**Done when** a new app installs `"@kiui/react": "^1.0.0"` from npm, adds the CSS imports, and imports `@kiui/react/button`.

**Status:** the repo work (sections 1 to 7) is built on `phase-6-release`, and `pnpm verify` passes. `0.0.0` is on npm, and the repo is public, which covers steps 1 to 4 of the runbook (section 8). Step 5 is next.

## What I checked
- **`kiui` is probably blocked on npm.** An unrelated `ki-ui` exists, and npm rejects a new unscoped name that matches an existing one once punctuation is removed ([its rule](https://blog.npmjs.org/post/168978377570/new-package-moniker-rules.html)). A 404 for `kiui` doesn't show that.
- **The repo had to be public.** npm only makes provenance from a public repo.
- **Trusted publishing** needs npm 11.5.1+, Node 22.14+, and a package that exists on npm. Each publisher names one workflow file. It allows only staged publishing unless "Allow npm publish" is ticked, and expires if it isn't used within 2 days. npm can't limit one to a dist-tag.
- **npm tokens** are on the way out: npm's docs say publishing directly with one ends in January 2027.
- **`changesets/action@v2`** uses `version-script` and `publish-script`, and the job's own GitHub token by default.
- **size-limit 14** bundles with Rolldown, so entries are adjusted with `modifyRolldownConfig`.
- **Changesets**: `--snapshot canary` gives `0.0.0-canary-<date>`, and exits 1 without a pending changeset. Publishing through pnpm passes `--no-git-checks`.

## Decisions
| Decision | Why |
|---|---|
| **The package is `@kiui/react`** | You chose this. It avoids the blocked name, and leaves room for `@kiui/vue` and `@kiui/web-components` under one npm org. |
| **No alias** | You chose this. Apps import `@kiui/react/button`, which the package's `exports` already resolves. An alias for `@kiui/*` would also catch `@kiui/vue`, and needed setting up in every bundler. |
| **One package for `1.0.0`** | Other frameworks aren't planned yet. Moving to a monorepo later doesn't change any import. See "Left out". |
| **The first publish is from your laptop** | You chose this. It creates the package, so both trusted publishers can be added, with no token to store. |
| **Trusted publishing after that** | You chose this. No token to leak or rotate. |
| **A canary only on PRs labelled `canary`, approved by you** | You chose this. A PR can edit the workflow and the release scripts, so the approval is what stops one from publishing to `latest`. |
| **A `release` environment, limited to `main`** | `release.yml`'s trusted publisher names it, so no other branch can use that publisher. |
| **`verify` runs `typecheck`** | You chose this. A release can't ship type errors. |
| **`1.0.0` comes from a major changeset** | From `0.0.0`, the minor changesets alone would make `0.1.0`. |
| **KiUI stays Tailwind-only** | You chose this. |
| **`cn()` uses a slim tailwind-merge** | You chose this. It's 3.7 kB lighter in every app, and keeps every override of KiUI's own classes. |
| **Budgets: each entry's own code, +20%** | You chose this, with one budget for `cn()` and one for an app that uses only Button. |
| **A PR comment only when a budget fails** | You chose this. |

## 1. The rename
- `package.json`: the name, plus `homepage` and `bugs`. The `./tsconfig.json` export, the `vite` peer and `engines` are gone, because only the Vite plugin used them.
- `src/vite/` and `config/` are deleted.
- `examples/consumer/` imports `@kiui/react/…` with no plugin and no `extends`.
- The eight changesets, `CLAUDE.md` and comments use the new name.
- Unchanged: the repo name, the `kiui/…` lint rules and the `kiui:track` event.

## 2. Scripts
- `verify` runs `typecheck`.
- `check:consumer:app` typechecks and builds the consumer app. `check:consumer` runs it against the packed tarball, and `check:consumer:npm` against `KIUI_VERSION` from npm.
- `wait:npm` waits up to ten minutes for that version to appear on npm. `0.0.0` took about five.

## 3. Workflows (`.github/workflows/`)
- **`ci.yml`**, on pull requests and `main`: `verify` and `build-storybook`. If a size budget fails, `tooling/size/size-report.ts` writes the table and `gh` posts it. One comment per PR, updated in place. Pull requests from forks get no comment.
- **`release.yml`**, on `main`: opens or updates "Version Packages" while changesets are waiting, and otherwise publishes a new version. It then installs that version from npm into the consumer app. That check doesn't depend on `published`, so running a failed job again still does it.
- **`canary.yml`**, on labelled pull requests: waits for your approval, publishes a snapshot on the `canary` tag, and installs it from npm.

## 4. A slim tailwind-merge (`src/core/merge-config.ts`)
- It holds KiUI's class groups, the groups that override them (`p` over `px`), and any group whose class would otherwise be misread (`bg-cover` as a color). It also adds `tone-*`, so a caller's `tone-danger` replaces a Button's tone.
- Where one group owns a prefix, it takes any value. So an app's own `p-gutter` replaces `p-4`, which the full config misses.
- `cn()` is **4.35 kB, from 8.05 kB**.
- `cn.test.ts` reads every class KiUI writes and merges it with samples from all 388 of tailwind-merge's groups. The results must match the full config. Removing a needed group fails it.

## 5. Size budgets (`.size-limit.ts`)
- Each entry's own code, at +20% rounded up to 0.25 kB, without its dependencies or `cn()`. For example Button 1 kB, FormInput 2 kB, `base` 3.25 kB.
- `cn()`: 5.25 kB. An app that uses only Button: 6.25 kB (5.08 kB today, 8.78 kB before).
- `check:size` fails if an entry has no budget, or if the build moves `cn()`.

## 6. Changesets and README
- `first-release.md` (major) makes `1.0.0`. `class-name.md` describes how `className` merges.
- `README.md` becomes the npm page: install, use, import paths, theme, `className`, tracking and versions.

## 7. Server components
- In `0.0.0`, a plain `<Button>` on a Next.js server page failed the build. The 12 components that use hooks, event handlers or a function as a child now start with `'use client'`. Text, Stack, Box, Label, Icon, Tag, Card, ButtonGroup and ClickableText don't need it.
- tsdown's `unbundle` writes one file per source file, because merging them drops the line. `dist/core/cn.js` replaces the hashed chunk.
- Button, Link, Input, TextArea and Checkbox keep their variants in `variants.ts`, so `buttonVariants()` still works on the server.
- `use-client.test.ts` checks the source, and `check:client` (in `verify`) checks the build.
- `FormField` takes a function as its child, so it only works from a client file.

## 8. Release runbook
Steps marked **(you)** happen on your machine, GitHub or npmjs.com, with your login.
1. Commit, and run `pnpm verify`.
2. **(you)** Turn on two-factor authentication for npm and create the free org `kiui`. If that name is taken, stop: the package name depends on it.
3. **(you)** On `phase-6-release`: `npm login`, then `pnpm build && npm publish --tag canary --provenance=false`. This publishes `0.0.0`. The flag is needed because npm only makes provenance in CI. npm may also point `latest` at it until `1.0.0`.
4. **(you)** Make the repo public. Done, with the history left as it is.
5. **(you)** In the repo settings:
   - Actions > General: "Allow GitHub Actions to create and approve pull requests"
   - an environment `release`, limited to `main`
   - an environment `canary`, with you as required reviewer and "Prevent self-review" off
   - a label `canary`
6. **(you)** On npm, in the package's settings, add a trusted publisher: GitHub Actions, `0xKione/kiui`, `canary.yml`, environment `canary`, "Allow npm publish".
7. Open the PR and label it `canary`. **(you)** Approve the run. It should publish with provenance, and install from npm.
8. Merge the PR. `release.yml` opens "Version Packages" with `1.0.0`. `ci.yml` doesn't run on that PR, because GitHub starts no workflows for a PR its own token opened. `release` runs `verify` before it publishes.
9. **(you)** On npm, add the second trusted publisher: `release.yml`, environment `release`, "Allow npm publish". Then choose "Require two-factor authentication and disallow tokens".
10. Merge "Version Packages". `1.0.0` publishes, and the consumer check installs it from npm.

## 9. Spec suggestions, after the release
- Packages and imports: the name `@kiui/react`, direct imports, and no setup lines or bundler table
- Principles: `className` takes one class of each kind
- Releases: trusted publishing, the three workflows, and canaries that need a label and an approval
- Tooling decisions: the slim `cn()`, `'use client'` with the unbundled build, and no `engines` row
- Consumer check, the placeholder URL follow-up, and Phase 6's checklist and "done when"

## Left out
- **A monorepo.** When a second framework is real:
  - `packages/theme` (`@kiui/theme`): the tokens and `tone-*`. Each framework package keeps a `theme.css` that imports it and adds its own `@source "./"`
  - `packages/tracking` (`@kiui/tracking`): `observeTracking` and `announce`. `useTrackChange` stays with React
  - `packages/styles` (`@kiui/styles`): `cn()` and the `cva()` variants, moved out of the `.tsx` files
  - `packages/react`, `packages/vue`: the components. They re-export the shared parts, so today's import paths keep working
  - `pack:local` then needs `pnpm pack`, which replaces `workspace:` versions, and each package needs its own first publish and trusted publishers
- **Hosting Storybook**, and **a size table on every PR**.
- **A stylesheet for apps without Tailwind.**

## Still to confirm
- npm's docs don't say whether trusted publishing accepts `pull_request` runs. Step 7 tests it before `1.0.0`. If it's refused, the canary moves to `workflow_dispatch`.
- `gh pr comment --edit-last` should find the bot's own comment. Test it on the PR by lowering Button's budget, then reverting.
- npm in CI should be 11.5.1 or later. The canary's log shows it.

## Verified
| Check | Result |
|---|---|
| `pnpm verify` | ✅ 534 tests, no snapshot changes |
| A Next.js 16 server page with every component, and all the variant functions | ✅ builds and renders. `FormField` is in a client file |
| A new Vite app outside the repo, from the packed tarball | ✅ typechecks and builds with no plugin or tsconfig mapping |
| A missing budget, and one set too low | ✅ `check:size` fails, and the report names the entry |
| Removing `outline-style` or `resize` from the merge config | ✅ `cn.test.ts` fails |
| `changeset version`, real and snapshot, in a copy | ✅ `1.0.0` and `0.0.0-canary-<date>` |
| `ci.yml` | ✅ passed on the PR. `canary.yml` and `release.yml` have not run yet |
