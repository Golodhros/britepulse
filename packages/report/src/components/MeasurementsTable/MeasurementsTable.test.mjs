import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withReportModule, report, row, metric, key } from '../../../test/helpers.mjs';

test('MeasurementsTable renders its report state', async () => {
  await withReportModule(
    new URL('./MeasurementsTable.tsx', import.meta.url),
    'MeasurementsTable',
    (render) => {
      const unknown = { ...metric, baseline: null, absolute: null, percent: null };
      const html = render({
        report: { ...report, comparison: { ...report.comparison, metrics: { [key]: unknown } } },
        subject: row.subject,
        visible: [row],
      });
      assert.match(html, /Unknown/);
      assert.match(html, /Unavailable/);
      assert.match(html, /150 bytes/);
    },
  );
});
