---
name: create-nestjs-package
description: Scaffold, rename, or restructure a publishable NestJS package under packages/<name> in this monorepo. Use when adding a new package, renaming an existing one, or changing its public exports, peer dependencies, or build/test configuration. Mirrors the shape of packages/nest-core so consumers get a uniform install + module experience.
---

# Create a NestJS package

## When to apply

Adding a new `packages/<name>` directory, renaming one, splitting one, or restructuring its public surface. Skip for purely internal changes inside an existing package (use ordinary editing) and for `packages/configs/*` (those are private `@repo/*` presets, not publishable packages).

## Reference shape

`packages/nest-core` is the canonical model — read it before scaffolding. Mirror its filesystem layout, module pattern, and `package.json` field-for-field unless there is a concrete reason to diverge. Any divergence needs an explicit reason in the change.

## Module pattern

- Define `<Name>ModuleOptions` and `<Name>ModuleAsyncOptions` in `<name>.builder.ts`. Build the module via `ConfigurableModuleBuilder` with a renamed `MODULE_OPTIONS_TOKEN`.
- `<name>.module.ts` extends `ConfigurableModuleClass` and exposes `forRoot` / `forRootAsync`. Add an `isGlobal` option and forward it as `global` on the returned `DynamicModule`.
- Services consume options via `@Inject(<TOKEN>)` with `@Optional()` so defaults work when the consumer skips the option object.
- TSDoc every public symbol — option fields, module class, service methods, the exported token.

## Public exports

`src/index.ts` exposes only what consumers need: the module class, the option types (`export type { ... }`), the service(s), and the injection token if it is useful externally. Nothing internal. No deep paths.

## Example app

If the package is meant to be demonstrated, add `"@your-org/<name>": "workspace:*"` to `examples/api/package.json` and configure the module in `examples/api/src/app.module.ts`. Keep the demonstration minimal — the example is illustration, not a test bed.

## Renames

When renaming a package, keep the filesystem path, package name, module / service class names, exported symbols, docs pages, and the example app aligned in the same change. Search the repo for the old name before committing.

## Closing checklist

- After scaffolding, run `pnpm install` so workspace links resolve.
- Public usage changed → update the matching Fumadocs pages.
- User-visible change → `pnpm changeset` with the appropriate bump.
- `pnpm --filter @your-org/<name> lint typecheck test build` clean.
- `pnpm pack:dry-run` and `publint` clean before opening the PR.
