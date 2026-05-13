---
name: update-package-docs
description: Edit the Fumadocs site under docs/ — package guides, tutorials, generated API reference, navigation meta, and bilingual fr/en content. Use whenever a publishable package's public API, options, or consumer usage changes, or when the docs navigation, examples, or tutorials need to evolve.
---

# Update package docs

## When to apply

- **Public API change** (new option, new export, type rename) → `packages/<name>.{,en.}mdx` for the narrative **and** `api-reference/<name>.{,en.}mdx` for the `<AutoTypeTable>` entries.
- **New end-to-end usage flow** → add a tutorial under `tutorials/` and list it in `tutorials/meta.json`.
- **New publishable package** → `packages/<name>.{,en.}mdx`, `api-reference/<name>.{,en.}mdx`, the two corresponding `meta.json` files, and optionally a tutorial.
- **Internal-only change** (refactor, test, tooling) → no docs change.

## Bilingual layout

`docs/lib/i18n.ts` sets `fr` as the default and `en` as the alternate. French files use the bare slug (`<page>.mdx`); English files use `<page>.en.mdx`. Every page exists in both languages with identical structure — headings, ordering, code blocks, callouts. `meta.json` is language-agnostic: one entry per slug, no `.en` suffix.

## Content rules

- Write for someone who runs `pnpm add @your-org/<name>` in their own NestJS app. Never mention the workspace, monorepo, Turborepo, Changesets, releases, CI, or that this repository is a template.
- Reference `examples/api` only as a finished consumer-side example, never as workspace setup.
- Code samples are short, copy-pastable, and use the public import path (`@your-org/<name>`), not source paths.
- `<AutoTypeTable path="packages/<name>/src/..." name="..." />` is the only generator used. Its `path` is relative to the repo root.
- TSDoc in `src/` feeds `<AutoTypeTable>`. If a description is missing in the rendered table, fix the TSDoc upstream rather than duplicating prose in the MDX.

## Validation

Build the docs:

```bash
pnpm docs:build
```

Scan for content that does not belong in consumer docs and review every match — keep one only when it appears inside generated API output or a legitimate consumer-facing code sample:

```bash
rg -n "publish|publication|publier|release|changeset|contribut|monorepo|workspace|template|maintenance|maintain|internal|interne|pnpm --filter" docs/content/docs docs/lib docs/app
```
