import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withReportModule } from '../../../test/helpers.mjs';

test('empty report explains how to open or generate a comparison', async () => {
  await withReportModule(
    new URL('./EmptyReportView.tsx', import.meta.url),
    'EmptyReportView',
    (render) => {
      const html = render();
      assert.match(html, /No comparison loaded/);
      assert.match(html, /britepulse compare/);
    },
  );
});
