import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withReportModule } from '../test/helpers.mjs';

test('App renders its report state', async () => {
  await withReportModule(new URL('./App.tsx', import.meta.url), 'default', (render) => {
    assert.match(render(), /No comparison loaded/);
    assert.match(render(), /Open comparison JSON/);
  });
});
