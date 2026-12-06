import { resolve } from 'node:path';
import { run } from './lib/run.mjs';
await run(process.execPath, [resolve('scripts/build-package.mjs')]);
await run(process.execPath, [
  '--test',
  'packages/britepulse/test/*.test.mjs',
  'fixtures/synthetic/server.test.mjs',
]);
