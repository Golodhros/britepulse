import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withReportModule, report } from '../../../test/helpers.mjs';

test('BreakdownView renders its report state', async () => {
  await withReportModule(
    new URL('./BreakdownView.tsx', import.meta.url),
    'BreakdownView',
    (render) => {
      assert.match(
        render({ report: { ...report, bundleAssets: undefined } }),
        /No bundle asset breakdown/,
      );
      const html = render({ report });
      assert.match(html, /excluded from the treemap/);
      assert.match(html, /bundle\.js/);
      assert.match(html, /Unknown/);
    },
  );
});
