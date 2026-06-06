# Contributing

Thanks for contributing.

## Development

```bash
pnpm install
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Target a single package:

```bash
pnpm --filter @your-org/nest-core test
```

`pnpm install` sets up Git hooks (Husky): `pre-commit` runs lint-staged + typecheck, and
`commit-msg` validates Conventional Commits.

## Agent skills

The `.agents/skills/` folder contains shared workflows for Claude Code and Codex. Activate them in your clone with the [`skills`](https://skills.sh) CLI:

```bash
npx skills add ./.agents/skills/ --agent claude-code --skill '*' -y
```

See the Skills section of `AGENTS.md` for details.

## Pull requests

Every pull request should include:

- A clear description of the change.
- Tests for behavior changes.
- Documentation updates for public API changes.
- A changeset when a published package changes.

Scope labels (`scope:*` and `package:*`) are applied **automatically** from the changed
files — no need to label PRs by hand. CI runs formatting, lint, typecheck, tests, build,
commit-message and PR-title linting, and the package gates (`publint`, `pack:dry-run`,
`attw`). Keep the **PR title** a valid Conventional Commit: the repo squash-merges, so the
title becomes the commit subject on `main`.

## Changesets

Add a changeset for any user-visible package change:

```bash
pnpm changeset
```

Use:

- `patch` for fixes and small improvements.
- `minor` for backward-compatible features — and for breaking changes while a package is
  in `0.x` (add a `BREAKING:` note in the changeset body).
- `major` only for the deliberate v1 cut, coordinated by maintainers — do not add major
  changesets in regular PRs.

## Commit convention

Prefer Conventional Commits:

```text
feat(nest-core): add module option
fix(nest-core): handle missing option
docs: update publishing guide
```

## Breaking changes

Breaking changes must include:

- A `minor` changeset (while the package is in `0.x`).
- A `BREAKING:` note in the changeset body.
- A migration note and updated examples where relevant.

## Releasing

Releases follow an **alpha-first** lifecycle and run in CI from `main`. The full runbook,
label/milestone automation, and the one-time repository setup live in
[MAINTAINERS.md](MAINTAINERS.md).
