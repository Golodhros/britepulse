import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withReportModule } from '../../../test/helpers.mjs';

test('shell presents report content and a labeled file picker', async () => {
  await withReportModule(new URL('./Shell.tsx', import.meta.url), 'Shell', (render) => {
    const html = render({ children: 'Report content', onFileSelect: () => {} });
    assert.match(html, /Understand the change/);
    assert.match(html, /Open comparison JSON/);
    assert.match(html, /type="file"/);
    assert.match(html, /Report content/);
    assert.match(html, /Local measurements/);
  });
});
