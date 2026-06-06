## Summary

<!-- Explain what changed and why. -->

## Related issue

<!-- Fixes #123 -->

<!--
Scope labels (`scope:*`, `package:*`) are applied automatically from the changed
files — no need to label by hand. CI runs formatting, lint, typecheck, tests,
build, commit-message and PR-title linting, plus the package gates (publint,
pack:dry-run, attw). Keep the PR title a valid Conventional Commit: the repo
squash-merges, so the title becomes the commit subject on main.
-->

## Checklist

- [ ] Tests were added or updated
- [ ] Documentation was added or updated
- [ ] A changeset was added, or this PR does not affect published packages

## Breaking changes

- [ ] This PR includes breaking changes

If yes, describe the migration path. While the suite is in `0.x`, ship breaking
changes as a `minor` changeset with a `BREAKING:` note (major bumps are gated).
