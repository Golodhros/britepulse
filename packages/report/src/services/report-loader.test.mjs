import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withReportModule, report } from '../../test/helpers.mjs';

test('loads embedded and selected JSON while reporting invalid input', async () => {
  await withReportModule(
    new URL('./report-loader.ts', import.meta.url),
    'loadEmbeddedReport',
    async (_render, loader) => {
      assert.deepEqual(loader.loadEmbeddedReport(undefined), { report: null, error: null });
      const page = (textContent) => ({ querySelector: () => ({ textContent }) });
      assert.equal(
        loader.loadEmbeddedReport(page(JSON.stringify(report))).report.comparison.id,
        report.comparison.id,
      );
      assert.match(loader.loadEmbeddedReport(page('{')).error, /invalid/);
      assert.equal(
        (await loader.loadReportFile({ text: async () => JSON.stringify(report) })).report
          .comparison.id,
        report.comparison.id,
      );
      assert.match((await loader.loadReportFile({ text: async () => '{}' })).error, /valid/);
    },
  );
});
