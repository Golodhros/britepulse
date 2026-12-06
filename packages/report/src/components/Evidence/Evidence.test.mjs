import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withReportModule, report } from '../../../test/helpers.mjs';

test('Evidence renders its report state', async () => {
  await withReportModule(new URL('./Evidence.tsx', import.meta.url), 'Evidence', (render) => {
    const data = {
      ...report,
      comparison: { ...report.comparison, diagnostics: ['Same diagnostic'] },
      baseline: { ...report.baseline, diagnostics: ['Same diagnostic'] },
    };
    const html = render({ report: data });
    assert.equal((html.match(/<li[^>]*>Same diagnostic<\/li>/g) ?? []).length, 1);
    assert.match(html, /Collection metadata/);
  });
});
