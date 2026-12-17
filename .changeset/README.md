# Changesets

Every PR that changes what `@kiui/react` ships adds a changeset: run `pnpm changeset`, pick
patch, minor or major, and write a one-line summary. The release workflow turns the
changesets into a version bump and a `CHANGELOG.md` entry.

A change that renames or removes a prop, variant, theme token, type, import path, test ID, tracking event or rendered element, or changes how one behaves, is a major. The KiUI spec's Releases section says what counts as which bump. More on Changesets:
https://github.com/changesets/changesets
