import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withReportModule, report } from '../../../test/helpers.mjs';

test('BudgetResults renders its report state', async () => {
  await withReportModule(
    new URL('./BudgetResults.tsx', import.meta.url),
    'BudgetResults',
    (render) => {
      assert.equal(render({ report }), '');
      const html = render({
        report: {
          ...report,
          budgets: {
            status: 'fail',
            results: [
              {
                rule: { subject: 'bundle', metric: 'JS', mode: 'absolute' },
                result: {
                  metric: 'JS',
                  status: 'fail',
                  observed: null,
                  limit: 100,
                  unit: 'bytes',
                  direction: 'lower',
                  reason: 'Missing value',
                },
              },
            ],
          },
        },
      });
      assert.match(html, /CI budgets: fail/);
      assert.match(html, /Unknown/);
      assert.match(html, /Missing value/);
    },
  );
});
