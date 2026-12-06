import { resolve } from 'node:path';
import { run } from './lib/run.mjs';
await run(process.execPath, [resolve('scripts/build-package.mjs')]);
await run(process.execPath, [
  '--test',
  'packages/britepulse/test/*.test.mjs',
  'fixtures/synthetic/server.test.mjs',
]);

await run(process.execPath, [
  '--test',
  '--test-concurrency=1',
  'packages/report/src/App.test.mjs',
  'packages/report/src/components/**/*.test.mjs',
  'packages/report/src/features/**/*.test.mjs',
  'packages/report/src/lib/*.test.mjs',
  'packages/report/src/services/*.test.mjs',
]);
