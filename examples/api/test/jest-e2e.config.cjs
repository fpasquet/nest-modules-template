/**
 * E2E config — boots the real AppModule over HTTP with supertest.
 *
 * Workspace packages resolve to their `dist/`, so rebuild them (`pnpm build`) after changing
 * any `packages/*` source, or the assertions run against stale code. The turbo `test:e2e` task
 * declares `dependsOn: ["^build"]`, which takes care of it when run through `pnpm test:e2e`.
 */

/** @type {import('jest').Config} */
module.exports = {
  preset: '@repo/jest-config',
  rootDir: '..',
  testMatch: ['<rootDir>/test/**/*.e2e-spec.ts'],
  setupFiles: ['reflect-metadata', '<rootDir>/test/setup-env.ts'],
  // Each spec boots its own application; serialising keeps ports and any shared
  // fixture state predictable.
  maxWorkers: 1,
  testTimeout: 30000,
  collectCoverage: false,
  // The shared preset enforces a 90% global threshold meant for unit suites — not applicable here.
  coverageThreshold: {},
};
