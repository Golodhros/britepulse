import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withReportModule, report } from '../../../test/helpers.mjs';

test('ReportView renders its report state', async () => {
  await withReportModule(new URL('./ReportView.tsx', import.meta.url), 'ReportView', (render) => {
    const html = render({ report });
    assert.match(html, /role="tablist"/);
    assert.match(html, /aria-selected="true"/);
    assert.match(html, /Compatible profiles/);
    assert.doesNotMatch(html, /Emitted asset breakdown/);
  });
});
