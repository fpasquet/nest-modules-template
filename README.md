# NestJS Modules Template

A small template for building and publishing open source NestJS packages with `pnpm` and Turborepo.

The repository is intentionally minimal: one publishable package, one example API, shared tooling configs, tests, CI, and Changesets release support.

## What's Included

- `packages/nest-core`: publishable NestJS package boilerplate
- `examples/api`: small NestJS app consuming the package from the workspace
- `docs`: Fumadocs documentation app for package guides and API usage (English, i18n-ready)
- `packages/configs`: private ESLint, Prettier, and TypeScript presets
- GitHub Actions for CI (Node 24/26 matrix, e2e job, coverage upload), package quality gates (publint, pack, attw, documented exports), CodeQL, and npm publishing
- Git hooks (Husky + lint-staged + commitlint) and declarative repository config
- Changesets for package versioning

## Quickstart

Requirements:

- Node.js `24+`
- pnpm `11+` (installed automatically from the `packageManager` field)

```bash
pnpm install
pnpm build
pnpm test
```

Run the example API:

```bash
pnpm example:dev
```

Then open `GET http://localhost:3000/health`.

Run the documentation:

```bash
pnpm docs:dev
```

Then open `http://localhost:3002`.

## Repository Layout

```text
packages/
  nest-core/        publishable NestJS package
  configs/          private workspace tooling configs
examples/
  api/              local app used to try the package
docs/               Fumadocs package documentation (English, `.en.mdx`)
scripts/
  setup-project.ts  replace template placeholders and set the repository URL
.github/
  labels.yml        label definitions (synced by the Repository config workflow)
  milestones.yml    milestone definitions
  rulesets.json     branch protection ruleset for main (applied once, manually)
  labeler.yml       path → label mappings for PR auto-labelling
```

## Package Pattern

The boilerplate package shows the recommended shape for a configurable NestJS library:

```text
src/
  index.ts
  nest-core.builder.ts
  nest-core.module.ts
```

Use the module synchronously:

```ts
NestCoreModule.forRoot({
  enabled: true,
});
```

Or asynchronously:

```ts
NestCoreModule.forRootAsync({
  useFactory: () => ({
    enabled: true,
  }),
});
```

Expose public APIs from `src/index.ts` and keep implementation details private. Add your own `providers` and `services/` as your package grows.

## Creating Your Package

After creating a repository from this template:

1. Run `pnpm setup-project <org> <repo>`.
2. Rename `packages/nest-core` to your package name.
3. Replace the example module and options with your own API.
4. Update or add package pages under `docs/content/docs/packages`.
5. Update package metadata in `package.json` files.
6. Run `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build`.

## GitHub Repository Setup

Repository config is **declarative**. Labels and milestones are defined in
`.github/labels.yml` and `.github/milestones.yml` and synced automatically by the
**Repository config** workflow (`.github/workflows/repo-config.yml`) on merge to `main` —
or on demand via **Actions → Repository config → Run workflow**.

The one-time setup (branch ruleset, repo settings, Actions variables, npm trusted
publishing, CODEOWNERS) is applied by hand with the [`gh` CLI](https://cli.github.com). For
example, the branch ruleset:

```bash
gh api --method POST /repos/OWNER/REPO/rulesets --input .github/rulesets.json
```

The full runbook lives in [MAINTAINERS.md](MAINTAINERS.md).

**Package labels** — when you rename the example package, update the `package: nest-core`
entry in `.github/labels.yml` and its path mapping in `.github/labeler.yml` to match.

## Common Commands

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm docs:dev
pnpm changeset
```

Target a single package:

```bash
pnpm --filter @your-org/nest-core test
```

## Publishing

Packages follow an **alpha-first** lifecycle, versioned with Changesets. Enter prerelease mode once after creating the project:

```bash
pnpm changeset:pre:alpha
```

Then add a changeset with each change (`pnpm changeset`). The Release workflow keeps a `chore(release): version packages` PR up to date on `main`; merging it versions the packages.

Publishing to npm uses **trusted publishing (OIDC)** — no npm token is stored. Because a trusted publisher can only be configured for a package that already exists, the **first publish is manual** (`npm login` + `pnpm release`). Then configure the trusted publisher on npmjs.com and set the `NPM_PUBLISH_ENABLED` Actions variable to `true` (Settings → Secrets and variables → Actions → Variables): merging the version PR now publishes automatically with provenance.

The registry is configured via the `NPM_REGISTRY_URL` GitHub Actions variable. Use `https://registry.npmjs.org` for the public npm registry (default) or `https://npm.pkg.github.com` for GitHub Packages. When using GitHub Packages, authentication uses `GITHUB_TOKEN` automatically — no trusted publisher is needed and the first publish can run from CI.

Maintainer-facing details — quality gates, the full release runbook, and repository automation — live in [MAINTAINERS.md](MAINTAINERS.md).

**Dependabot** — patch and minor dependency updates are auto-approved and merged once CI passes. Major updates require manual review.

## Documentation Deployment

The documentation app is deployed to Vercel by `.github/workflows/deploy-docs.yml`.

Required GitHub configuration:

- secret `VERCEL_TOKEN`
- variable `VERCEL_ORG_ID`
- variable `VERCEL_PROJECT_ID`

Pushes to `main` deploy a preview environment. Tags matching `@scope/package@version` (created automatically on release) deploy production.

The workflow is skipped until `VERCEL_PROJECT_ID` is set as a GitHub Actions variable.

The documentation displays live GitHub repository stats (stars, forks) via the `GithubInfo` component. To avoid GitHub API rate limiting during the docs build, set a `GITHUB_TOKEN` environment variable in your Vercel project (Settings → Environment Variables).

## Checklist

- [ ] Run `pnpm setup-project <org> <repo>` to replace placeholders and set the repository URL
- [ ] Rename the example package
- [ ] Update package descriptions and keywords
- [ ] Update `LICENSE` copyright holder
- [ ] Enter alpha prerelease mode: `pnpm changeset:pre:alpha` (commit `.changeset/pre.json`)
- [ ] Update `.github/CODEOWNERS`
- [ ] Apply the branch ruleset and seed labels/milestones (see [MAINTAINERS.md](MAINTAINERS.md))
- [ ] Publish the first alpha manually, then configure npm trusted publishing (see [MAINTAINERS.md](MAINTAINERS.md))
- [ ] Set `NPM_PUBLISH_ENABLED = true` in GitHub Actions variables once trusted publishing is configured

## License

MIT
