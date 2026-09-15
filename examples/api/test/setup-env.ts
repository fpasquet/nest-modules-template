/**
 * Runs before each spec file's imports (jest `setupFiles`). This is the only safe place to set
 * env vars a module reads at import time — `app.module.ts` is evaluated as soon as a spec
 * imports it, so anything set inside a `beforeAll` would be too late.
 */
process.env['NODE_ENV'] = 'test';
