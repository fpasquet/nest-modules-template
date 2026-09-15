---
name: maintain-project-quality
description: Maintain repository-level tooling — GitHub Actions workflows, Changesets configuration, dependency automation, publint and pack dry-run gates, root pnpm scripts, the @repo/* presets in packages/configs, and stale-reference cleanup. Use whenever editing .github, root scripts, turbo.json, package validation, or anything that affects every package at once.
---

# Maintain project quality

## When to apply

Repository-wide tooling changes: anything under `.github/`, `turbo.json`, root `package.json` scripts, `.changeset/config.json`, `pnpm-workspace.yaml`, the `@repo/*` presets, or `scripts/`. Skip for changes scoped to a single package's own code or docs.

## Cross-cutting rules

- `.github/workflows/` already covers CI (lint / typecheck / test / build), package quality (`publint` + `pack:dry-run`), release (Changesets with npm provenance), and docs deployment to Vercel. Adapt existing jobs rather than adding parallel ones.
- Jobs use `actions/setup-node@v7` with `cache: pnpm`, on Node 24 by default. The unit-test job already runs a `[24, 26]` matrix (24 is the `engines.node` floor) and the e2e job runs on Node 24 — mirror the relevant existing job rather than inventing a version or adding a parallel matrix.
- Docs deployment and package release are independent — never merge them into a single workflow.
- The canonical filter for "publishable packages only" is `--filter './packages/**' --filter '!@repo/*'`. Use it whenever an operation must skip the `@repo/*` presets.
- Prefer extending root `package.json` scripts over duplicating command lines inside workflows.
- New private or example packages must be added to `.changeset/config.json#ignore` so Changesets never proposes a version for them.
- ESLint / Prettier / TypeScript rule changes happen once in the relevant `@repo/*` preset. A downstream package may override only with an explicit justification in its own config file.

## Stale references

Run after any cross-cutting edit — old package names or retired tooling should not survive:

```bash
rg -n "nest-core|nest-config|nestjs-core|@your-org/nest-core|@your-org/nest-config" .github README.md package.json docs packages examples scripts
rg -n "node-version: 20|node-version: 22|Node 20|Node 22|rimraf|vitest|tsup|\.nvmrc" .github README.md package.json docs packages examples scripts
```

Remove every match.

## Validation

Tooling-only changes run the mandatory validation suite from `AGENTS.md`. Add when relevant:

- `pnpm pack:dry-run` and `pnpm -r --filter './packages/**' --filter '!@repo/*' exec publint` for release or publishable-package tooling.
- `pnpm docs:build` for docs deployment changes.
- `nvm use 22` then `nvm use 24` for Node-compatibility changes.
