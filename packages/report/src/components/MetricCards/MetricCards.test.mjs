import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withReportModule, row, metric } from '../../../test/helpers.mjs';

test('MetricCards renders its report state', async () => {
  await withReportModule(new URL('./MetricCards.tsx', import.meta.url), 'MetricCards', (render) => {
    const html = render({ metric, label: row.label });
    assert.match(html, /100 bytes/);
    assert.match(html, /150 bytes/);
    assert.match(html, /\+50 bytes/);
    assert.match(
      render({
        metric: { ...metric, baseline: null, absolute: null, percent: null },
        label: row.label,
      }),
      /Percentage unavailable/,
    );
  });
});
