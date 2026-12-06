import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withReportModule, report } from '../../../test/helpers.mjs';

test('RunIdentities renders its report state', async () => {
  await withReportModule(
    new URL('./RunIdentities.tsx', import.meta.url),
    'RunIdentities',
    (render) => {
      const html = render({ report });
      assert.match(html, /Before/);
      assert.match(html, /After/);
      assert.match(html, /local/);
    },
  );
});
