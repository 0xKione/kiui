# Phase 6: Packaging and publishing

## Context
Phase 5 is merged (`c105520`). The components work, but nothing could publish them: there was no CI, `verify` skipped `typecheck`, the size budgets were a placeholder, and the README was two lines.

`1.0.0` was part of this phase, and moved to Phase 10 so the library can still change first. This phase proves that publishing works.

**Done when** a canary published from a pull request installs from npm, and the consumer app typechecks and builds with it.

**Status:** done on `phase-6-release` (PR #7), and ready to merge. On npm, `canary` is `0.0.0-canary-20261216191346`, and `latest` is `0.0.0`, which only exists to create the package.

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
| **One package for now** | Other frameworks aren't planned yet. Moving to a monorepo later doesn't change any import. See "Left out". |
| **The first publish is from your laptop** | You chose this. It creates the package, so both trusted publishers can be added, with no token to store. |
| **Trusted publishing after that** | You chose this. No token to leak or rotate. |
| **A canary only on PRs labelled `canary`, approved by you** | You chose this. A PR can edit the workflow and the release scripts, so the approval is what stops one from publishing to `latest`. |
| **A `release` environment, limited to `main`** | `release.yml`'s trusted publisher names it, so no other branch can use that publisher. |
| **`verify` runs `typecheck`** | You chose this. A release can't ship type errors. |
| **`1.0.0` waits for Phase 10** | You chose this. Until then, every changeset is a minor or a patch, because a major one would make `1.0.0`. |
| **Nothing installs KiUI before Phase 10** | You chose this, so there are no `0.x` releases, and canaries only when you want one. |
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

## 6. Changesets and docs
- `class-name.md` describes how `className` merges, and `server-components.md` covers `'use client'`. Neither is a major, so `1.0.0` can't happen by accident.
- `README.md` becomes the npm page: install, use, how base, compositions and the app divide up, Next.js, theme, `className`, tracking and versions.
- `CLAUDE.md` has the rules for what belongs in base, in compositions and in the app, and for changesets before `1.0.0`.

## 7. Server components
- In `0.0.0`, a plain `<Button>` on a Next.js server page failed the build. The 12 components that use hooks, event handlers or a function as a child now start with `'use client'`. Text, Stack, Box, Label, Icon, Tag, Card, ButtonGroup and ClickableText don't need it.
- tsdown's `unbundle` writes one file per source file, because merging them drops the line. `dist/core/cn.js` replaces the hashed chunk.
- Button, Link, Input, TextArea and Checkbox keep their variants in `variants.ts`, so `buttonVariants()` still works on the server.
- `use-client.test.ts` checks the source, and `check:client` (in `verify`) checks the build.
- `FormField` takes a function as its child, so it only works from a client file.

## 8. Publishing setup
All done:
1. Two-factor authentication on npm, and the org `kiui`.
2. `0.0.0`, published from your laptop to create the package.
3. The repo is public, with its history left as it was.
4. On GitHub: Actions can open pull requests, the `release` environment is limited to `main`, the `canary` environment waits for your approval, and there's a `canary` label.
5. On npm: a trusted publisher for `canary.yml`, environment `canary`.
6. The first canary, from PR #7, with provenance.

## 9. Left for Phase 10
Merging PR #7 opens a "Version Packages" PR for `0.1.0`. Leave it open: it collects the changesets from phases 7 to 9, and merging it is what publishes.

To release `1.0.0`:
1. Add a major changeset: "First stable release. From here on, removing or renaming a prop, variant, theme token, type or import path is a major version". Remove the pre-`1.0.0` notes from `README.md`, `CLAUDE.md` and `.changeset/README.md`. Once that merges, "Version Packages" changes to `1.0.0`.
2. **(you)** On npm, add the second trusted publisher: `release.yml`, environment `release`, "Allow npm publish". It expires if it isn't used within 2 days, so do this just before step 4.
3. **(you)** In the package's settings, choose "Require two-factor authentication and disallow tokens".
4. Merge "Version Packages". CI doesn't run on that PR, because GitHub starts no workflows for a PR its own token opened. `release` runs `verify` before it publishes, then installs the new version from npm.
5. In a new app: `npm install @kiui/react`, add the CSS imports, and import `@kiui/react/button`.

## 10. Spec suggestions, once PR #7 merges
- Packages and imports: the name `@kiui/react`, direct imports, and no setup lines or bundler table
- Principles: `className` takes one class of each kind
- Releases: trusted publishing, the three workflows, and canaries that need a label and an approval
- Tooling decisions: the slim `cn()`, `'use client'` with the unbundled build, and no `engines` row
- Layers: what belongs in base, in compositions and in the app
- Consumer check, and the placeholder URL follow-up
- Build phases: Phase 6's new scope and "done when", and `1.0.0` in Phase 10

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
- `gh pr comment --edit-last` should find the bot's own comment. No size budget has failed in CI yet. To test it, lower Button's budget on a PR, then revert.

## Verified
| Check | Result |
|---|---|
| `pnpm verify` | ✅ 534 tests, no snapshot changes |
| A Next.js 16 server page with every component, and all the variant functions | ✅ builds and renders. `FormField` is in a client file |
| A new Vite app outside the repo, from the packed tarball | ✅ typechecks and builds with no plugin or tsconfig mapping |
| A missing budget, and one set too low | ✅ `check:size` fails, and the report names the entry |
| Removing `outline-style` or `resize` from the merge config | ✅ `cn.test.ts` fails |
| `changeset version`, real and snapshot, in a copy | ✅ `1.0.0` and `0.0.0-canary-<date>` |
| `ci.yml` | ✅ passes on PR #7, with npm 11.19.1 |
| `canary.yml` | ✅ published from a pull request, with no token and with provenance, then installed from npm |
| `release.yml` | Hasn't run yet. It first runs when PR #7 merges |
