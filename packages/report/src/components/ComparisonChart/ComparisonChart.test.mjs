import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withReportModule, row, metric } from '../../../test/helpers.mjs';

test('ComparisonChart renders its report state', async () => {
  await withReportModule(
    new URL('./ComparisonChart.tsx', import.meta.url),
    'ComparisonChart',
    (render) => {
      const html = render({ row, metric, chart: null });
      assert.match(html, /Baseline and candidate/);
      assert.match(html, /known value on both sides/);
    },
  );
});
