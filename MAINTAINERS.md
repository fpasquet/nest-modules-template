# Maintainers guide

Everything needed to release, automate, and administer this monorepo. Day-to-day
contributor guidance lives in [CONTRIBUTING.md](CONTRIBUTING.md); this file is for
maintainers.

## Tooling at a glance

| Concern            | Tool                              | Entry point                                        |
| ------------------ | --------------------------------- | -------------------------------------------------- |
| Task orchestration | Turborepo                         | `turbo.json` (always via root `pnpm` scripts)      |
| Versioning/publish | Changesets                        | `.changeset/config.json`, `scripts/changesets/*`   |
| Git hooks          | Husky + lint-staged + commitlint  | `.husky/`, `*.config.mjs`                          |
| Lint/format/types  | `@repo/*` presets                 | `packages/configs/*`                               |
| Package gates      | publint, `npm pack` dry-run, attw | `pnpm publint` / `pnpm pack:dry-run` / `pnpm attw` |
| Package build      | `@repo/build`                     | `repo-build` / `repo-clean` (no `rimraf`)          |
| E2E                | Jest + supertest                  | `examples/api/test/` — `pnpm test:e2e`             |
| Coverage           | Codecov (one flag per package)    | `codecov.yml` — opt-in via `CODECOV_TOKEN`         |
| Docs site          | Fumadocs (Next.js)                | `docs/` — deployed by `deploy-docs.yml`            |

## Quality gates

Mandatory before delivery (also enforced in CI):

```bash
pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm build
```

When the example app or a behaviour it exercises over HTTP changes, run the end-to-end suite:

```bash
pnpm test:e2e       # boots examples/api against the built packages (supertest)
```

When a publishable package's manifest or public exports change, also run the publish gates:

```bash
pnpm publint            # manifest / exports correctness
pnpm pack:dry-run       # what actually ends up in the tarball
pnpm attw               # Are the Types Wrong? — type resolution across module systems
pnpm check:api-exports  # every barrel export listed in its API reference page
```

CI maps these to workflows: **CI** (`ci.yml`: `check` + a Node 24/26 test matrix + an `e2e`
job, with an aggregate `CI` gate), **Quality** (`quality.yml`: publint + pack + attw +
documented exports), **CodeQL** (`codeql.yml`, informational), plus **Validate commit
messages** and **Semantic PR title** gates. The branch ruleset (`.github/rulesets.json`)
requires `CI`, `Package and docs quality checks`, `Validate commit messages`, and `Semantic PR
title`.

Coverage upload is opt-in: the test job pushes one Codecov flag per package (thresholds in
`codecov.yml`) only when the `CODECOV_TOKEN` secret exists, so forks and un-configured repos
are unaffected.

## Releasing

The release job (`release.yml`) runs on **every push to `main`** — never from a developer
machine. While changesets are pending it opens/updates a version PR titled
`chore(release): version packages` (runs `pnpm version-packages` = `changeset version`).
Actual publishing is **opt-in**: the publish step only runs once the `NPM_PUBLISH_ENABLED`
Actions variable is `true`.

Publishing to the public npm registry uses **npm trusted publishing (OIDC)** — no npm token
is stored anywhere, and provenance attestations are generated automatically.

Packages are versioned **independently** (`.changeset/config.json` has an empty `fixed` group),
so each package moves only when a changeset bumps it.

### Release lifecycle (alpha-first)

A project starts in **alpha**, accumulates features, then graduates: alpha → (beta) →
stable v1. While in alpha, releases may ship breaking changes.

#### 1. Enter alpha prerelease mode (one-time)

```bash
pnpm changeset:pre:alpha     # writes .changeset/pre.json
git commit -am "chore: enter alpha prerelease"
```

Every version is now suffixed `-alpha.N`, and `pnpm release` resolves the `alpha` dist-tag
from `pre.json` automatically.

#### 2. Accumulate changes

Merge PRs, each carrying a `pnpm changeset`. CI keeps the version PR up to date — it always
shows what the next alpha will contain. Leave it open until you decide to release.

#### 3. First publish — manual (once per package)

npm **trusted publishing can only be configured for a package that already exists** on the
registry, so the very first publish runs from a maintainer machine:

```bash
# after merging the version PR
git checkout main && git pull
pnpm install && pnpm build
npm login                    # npm whoami to verify
pnpm release                 # publishes with the alpha dist-tag, creates git tags
git push --follow-tags       # tags trigger the production docs deploy
```

#### 4. Configure trusted publishing (once per package)

On npmjs.com, for each published package: **Settings → Trusted Publisher → GitHub
Actions**, with your organization/user, the repository, workflow filename `release.yml`,
and no environment.

#### 5. Enable CI publishing

```bash
gh variable set NPM_PUBLISH_ENABLED --body true
```

From now on, merging the version PR publishes automatically via OIDC with provenance.

### Beta and stable releases

Switch channels by changing the Changesets prerelease mode:

```bash
pnpm changeset:pre:exit      # leave alpha
pnpm changeset:pre:beta      # optional: open a beta channel
```

For the stable v1 cut: `pnpm changeset:pre:exit`, commit, then add a deliberate `major`
changeset.

> Manual fallback only: `pnpm release:alpha` / `release:beta` / `release:stable` publish from
> a logged-in machine (`npm login`). Prefer CI — local publishing skips the CI gates.

### GitHub Packages alternative

Set the `NPM_REGISTRY_URL` Actions variable to `https://npm.pkg.github.com`: authentication
falls back to `GITHUB_TOKEN` (no trusted publisher, no npm upgrade needed) and the first
publish can run directly from CI.

### Versioning policy (0.x)

While in `0.x`, breaking changes ship as a **minor** with a `BREAKING:` note in the
changeset body; `major` is reserved for the deliberate v1 cut. This is a convention, not a
CI gate — review changesets accordingly.

## Repository automation

### Labels & milestones (declarative, auto-synced)

- Edit `.github/labels.yml` / `.github/milestones.yml`, open a PR. On merge to `main`,
  `repo-config.yml` syncs them (labels via `ghaction-github-labeler`; milestones create-if-missing).
- Manual run: **Actions → Repository config → Run workflow**. Tick **prune-labels** to delete
  labels not declared in `labels.yml` (off by default).

### PR auto-labelling

`pr-labeler.yml` (+ `.github/labeler.yml`) applies `scope:*` and `package:*` labels from the
changed paths. Adding a package only requires a new mapping in `labeler.yml` and a new label
in `labels.yml` — no template edits.

### Dependabot

`dependabot.yml` groups npm + GitHub Actions updates; `dependabot-auto-merge.yml`
auto-approves and squash-merges patch/minor bumps.

## One-time setup (manual)

These rarely change, so they are applied by hand rather than scripted. Run with an admin
`gh` login (`gh auth login`). Replace `OWNER/REPO` with your repository.

```bash
# 1. Branch protection ruleset (uses the committed definition).
gh api --method POST /repos/OWNER/REPO/rulesets --input .github/rulesets.json
#    To update an existing ruleset, find its id and PUT:
#    gh api /repos/OWNER/REPO/rulesets --jq '.[] | "\(.id)\t\(.name)"'
#    gh api --method PUT /repos/OWNER/REPO/rulesets/<id> --input .github/rulesets.json

# 2. Repo settings: auto-delete merged branches + allow auto-merge.
gh api --method PATCH /repos/OWNER/REPO -F delete_branch_on_merge=true -F allow_auto_merge=true

# 3. Publish gate — only after the first manual publish and the npmjs.com
#    trusted-publisher configuration (see Releasing above).
gh variable set NPM_PUBLISH_ENABLED --body true

# 4. CODEOWNERS — edit `.github/CODEOWNERS` (`* @your-org/maintainers`) as the
#    maintainer set changes.

# 5. Coverage (optional) — enable the repo on codecov.io, then store its token.
#    Without it the upload step is skipped, and nothing else changes.
gh secret set CODECOV_TOKEN
```

After applying the ruleset, trigger **Repository config** once to seed labels and milestones.

## Docs deployment

`docs/` is a standalone Fumadocs (Next.js) app deployed to Vercel by `.github/workflows/deploy-docs.yml`
— gated by the `VERCEL_PROJECT_ID` variable (plus `VERCEL_ORG_ID` and the `VERCEL_TOKEN`
secret). It releases independently of the packages. Validate locally with `pnpm docs:build`.

Two build-time environment variables shape the published site's SEO surface (canonical URLs,
`sitemap.xml`, `robots.txt`, Open Graph tags and JSON-LD), all read in `docs/lib/constants.ts`:

| Variable                               | Purpose                                                           |
| -------------------------------------- | ----------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`                 | Public base URL of the docs site. **Set this before publishing.** |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Optional `google-site-verification` token.                        |

Set `VERCEL_DEEP_CLONE=true` on the Vercel project so the full git history is available at
build time: the `last-modified` plugin derives each page's `<lastmod>` / `dateModified` from it.

The docs build also reads `GITHUB_TOKEN` (provided by CI) to authenticate the repository-stats
request made while prerendering — anonymous calls share a 60 req/h per-IP limit and fail the build.
