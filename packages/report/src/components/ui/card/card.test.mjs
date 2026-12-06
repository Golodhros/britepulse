import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { withReportModule } from '../../../../test/helpers.mjs';

test('card primitives retain semantic slots and content', async () => {
  await withReportModule(new URL('./card.tsx', import.meta.url), 'Card', (render, module) => {
    assert.match(render({ children: 'Content', className: 'extra' }), /data-slot="card"/);
    assert.match(render({ children: 'Content', className: 'extra' }), /extra/);
    for (const [name, slot] of [
      ['CardHeader', 'card-header'],
      ['CardTitle', 'card-title'],
      ['CardDescription', 'card-description'],
      ['CardContent', 'card-content'],
    ]) {
      const html = renderToStaticMarkup(createElement(module[name], { children: 'Example' }));
      assert.match(html, new RegExp(`data-slot="${slot}"`));
      assert.match(html, /Example/);
    }
  });
});
