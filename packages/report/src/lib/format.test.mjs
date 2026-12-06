import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withReportModule } from '../../test/helpers.mjs';

test('measurement formatting preserves unknowns, zero and signed changes', async () => {
  await withReportModule(
    new URL('./format.ts', import.meta.url),
    'formatValue',
    (_render, { formatValue, signedChange }) => {
      assert.equal(formatValue(null, 'bytes'), 'Unknown');
      assert.equal(formatValue(0, 'bytes'), '0 bytes');
      assert.equal(formatValue(1.25, 'ms'), '1.25 ms');
      assert.equal(signedChange(null, 'bytes'), 'Unavailable');
      assert.equal(signedChange(0, 'bytes'), '0 bytes');
      assert.equal(signedChange(42, 'bytes'), '+42 bytes');
      assert.equal(signedChange(-5, 'ms'), '-5 ms');
    },
  );
});
