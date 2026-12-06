import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withReportModule } from '../../../test/helpers.mjs';

test('SelectField renders its report state', async () => {
  await withReportModule(new URL('./SelectField.tsx', import.meta.url), 'SelectField', (render) => {
    const html = render({
      label: 'Measurement',
      value: 'js',
      onChange: () => {},
      children: 'Option',
    });
    assert.match(html, /Measurement/);
    assert.match(html, /<select/);
    assert.match(html, /Option/);
  });
});
