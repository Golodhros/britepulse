import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withReportModule, report } from '../../../test/helpers.mjs';

test('ComparisonView renders its report state', async () => {
  await withReportModule(
    new URL('./ComparisonView.tsx', import.meta.url),
    'ComparisonView',
    (render) => {
      const html = render({ report });
      assert.match(html, /Compatible profiles/);
      assert.match(html, /Before/);
      assert.match(html, /After/);
      assert.match(html, /150 bytes/);
      const incompatible = render({
        report: { ...report, comparison: { ...report.comparison, compatible: false } },
      });
      assert.match(incompatible, /cannot be compared/);
    },
  );
});
