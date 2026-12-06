import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withReportModule } from '../../test/helpers.mjs';

test('class utility combines conditional classes and resolves Tailwind conflicts', async () => {
  await withReportModule(new URL('./utils.ts', import.meta.url), 'cn', (_render, { cn }) => {
    assert.equal(cn('p-2', false, ['text-sm', { hidden: true }], 'p-4'), 'text-sm hidden p-4');
    assert.equal(cn(null, undefined, false), '');
  });
});
