import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withReportModule, row } from '../../../test/helpers.mjs';

test('Samples renders its report state', async () => {
  await withReportModule(new URL('./Samples.tsx', import.meta.url), 'Samples', (render) => {
    assert.equal(render({ row }), '');
    const sample = {
      validSamples: 2,
      attemptedSamples: 3,
      medianAbsoluteDeviation: null,
      unit: 'ms',
    };
    const html = render({ row: { ...row, baselineSamples: sample } });
    assert.match(html, /2 valid \/ 3 attempted/);
    assert.match(html, /Unknown/);
    assert.match(html, /Candidate: samples unavailable/);
  });
});
