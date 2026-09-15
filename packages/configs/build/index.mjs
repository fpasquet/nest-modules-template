#!/usr/bin/env node
// Shared build for publishable packages: wipe dist, then compile with the
// package's own TypeScript against tsconfig.build.json. Keeping it here means a
// change to the build contract is made once, not once per package.
import { spawnSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const cwd = process.cwd();

rmSync(join(cwd, 'dist'), { recursive: true, force: true });

const tscBin = createRequire(join(cwd, 'package.json')).resolve('typescript/bin/tsc');
const tsc = spawnSync(process.execPath, [tscBin, '-p', 'tsconfig.build.json'], {
  stdio: 'inherit',
});

process.exit(tsc.status ?? 1);
