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

## Changesets

Add a changeset for any user-visible package change:

```bash
pnpm changeset
```

Use:

- `patch` for fixes and small improvements.
- `minor` for backward-compatible features.
- `major` for breaking changes.

## Commit convention

Prefer Conventional Commits:

```text
feat(nest-core): add module option
fix(nest-core): handle missing option
docs: update publishing guide
```

## Breaking changes

Breaking changes must include:

- A `major` changeset.
- A migration note.
- Updated examples where relevant.
