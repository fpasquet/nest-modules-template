## Summary

<!-- Explain what changed and why. -->

## Related issue

<!-- Fixes #123 -->

<!--
Scope labels (`scope:*`, `package:*`) are applied automatically from the changed
files — no need to label by hand. CI runs formatting, lint, typecheck, unit and
e2e tests, build, commit-message and PR-title linting, plus the package gates
(publint, pack:dry-run, attw, documented public exports). Keep the PR title a
valid Conventional Commit: the repo squash-merges, so the title becomes the
commit subject on main.
-->

## Checklist

<!-- Formatting, lint, typecheck, tests, build and commit conventions are all
     verified automatically by CI — nothing to confirm about them here. -->

- [ ] Tests were added or updated to cover the change
- [ ] Documentation was added or updated
- [ ] A changeset was added, or this PR does not affect published packages

## Breaking changes

- [ ] This PR includes breaking changes

If yes, describe the migration path. While the suite is in `0.x`, ship breaking
changes as a `minor` changeset with a `BREAKING:` note — `major` is reserved for
the deliberate v1 cut (see CONTRIBUTING.md).
