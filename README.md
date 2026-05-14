# NestJS Modules Template

A small template for building and publishing open source NestJS packages with `pnpm` and Turborepo.

The repository is intentionally minimal: one publishable package, one example API, shared tooling configs, tests, CI, and Changesets release support.

## What's Included

- `packages/nest-core`: publishable NestJS package boilerplate
- `examples/api`: small NestJS app consuming the package from the workspace
- `docs`: Fumadocs documentation app for package guides and API usage
- `packages/configs`: private ESLint, Prettier, and TypeScript presets
- GitHub Actions for CI and npm publishing
- Changesets for package versioning

## Quickstart

Requirements:

- Node.js `22+`
- pnpm `10+`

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
docs/               Fumadocs package documentation
scripts/
  setup-project.ts  replace template placeholders and set the repository URL
  setup-github.ts   configure GitHub labels, rulesets, and milestones
  github/
    labels.json     label definitions
    milestones.json milestone definitions (empty by default)
    rulesets.json   branch protection ruleset for main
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

After pushing to GitHub, run this once to configure labels, branch protection, and rulesets:

```bash
pnpm setup-github
```

Prerequisites: [`gh` CLI](https://cli.github.com) installed and authenticated with admin access on the repository.

What it applies:

- All issue and PR labels (type, status, priority, scope, package)
- Branch ruleset: requires 1 approval and passing CI checks before merging to `main`
- Repository setting: auto-deletes head branches after merge

**Milestones** — `scripts/github/milestones.json` is empty by default. Add entries before running if you want milestones created:

```json
[
  {
    "title": "v1.0.0",
    "description": "First stable release",
    "due_on": "2025-12-31T23:59:59Z"
  }
]
```

**Package labels** — when you rename the example package, update the `package: nest-core` entry in `scripts/github/labels.json` to match your package name.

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

Published packages are versioned with Changesets:

```bash
pnpm changeset
pnpm version-packages
pnpm release
```

The release workflow supports npm provenance. Configure npm trusted publishing for your repository, or adapt `.github/workflows/release.yml` to use `NPM_TOKEN`.

The workflow is skipped until `NPM_PUBLISH_ENABLED` is set to `true` as a GitHub Actions variable (Settings → Secrets and variables → Actions → Variables).

The registry is configured via the `NPM_REGISTRY_URL` variable (set by `pnpm setup-github`). Use `https://registry.npmjs.org` for the public npm registry (default) or `https://npm.pkg.github.com` for GitHub Packages. When using GitHub Packages, authentication uses `GITHUB_TOKEN` automatically — no additional secret is needed.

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
- [ ] Configure npm publishing
- [ ] Update `.github/CODEOWNERS`
- [ ] Run `pnpm setup-github` to configure labels and branch protection
- [ ] Set `NPM_PUBLISH_ENABLED = true` in GitHub Actions variables when ready to publish

## License

MIT
