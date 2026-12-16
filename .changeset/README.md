# Changesets

Every PR that changes what `@kiui/react` ships adds a changeset: run `pnpm changeset`, pick
patch, minor or major, and write a one-line summary. The release workflow turns the
changesets into a version bump and a `CHANGELOG.md` entry.

Until `1.0.0` (Phase 10), a breaking change is a minor: a major would release `1.0.0`.
After that, what counts as which bump is in the KiUI spec under Releases. More on Changesets:
https://github.com/changesets/changesets
