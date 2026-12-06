import { test, expect } from '@playwright/test';
import type { ReportDocument } from '../../britepulse/src/report-data.js';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const source = resolve('.artifacts/consumers/vite-react/comparison-report.html');
const directory = resolve('.artifacts/browser-reports');

test('opening saved comparison JSON displays its asset breakdown', async ({ page }) => {
  const html = await readFile(source, 'utf8');
  const embedded = JSON.parse(
    html.match(
      /<script id="britepulse-report-data" type="application\/json">(.*?)<\/script>/s,
    )![1]!,
  );
  const saved = resolve(
    '.artifacts/consumers/vite-react/.britepulse/comparisons',
    embedded.comparison.id,
    'report.json',
  );
  await page.goto(pathToFileURL(source).href);
  await page.getByLabel('Open comparison JSON').setInputFiles(saved);
  await page.getByRole('tab', { name: 'Breakdown' }).click();
  await expect(page.getByLabel('candidate emitted asset sizes in bytes')).toBeVisible();
});

async function variant(name: string, edit: (value: ReportDocument) => void): Promise<string> {
  const html = await readFile(source, 'utf8');
  const pattern =
    /(<script id="britepulse-report-data" type="application\/json">)(.*?)(<\/script>)/s;
  const match = html.match(pattern)!;
  const data = JSON.parse(match[2]!) as ReportDocument;
  delete data.budgets;
  edit(data);
  const json = JSON.stringify(data).replaceAll('<', '\\u003c');
  await mkdir(directory, { recursive: true });
  const path = join(directory, `${name}.html`);
  await writeFile(
    path,
    html.replace(pattern, () => `${match[1]}${json}${match[3]}`),
  );

  return pathToFileURL(path).href;
}

test('standalone file renders real bundle comparison, filters, chart and narrow layout', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(pathToFileURL(source).href);
  await expect(page.getByText('No file chosen')).toHaveCount(0);
  await expect(page.getByText('Open comparison JSON')).toBeVisible();
  await expect(page.getByText('Compatible profiles', { exact: true })).toBeVisible();
  await expect(page.getByRole('region', { name: 'CI budgets' })).toContainText('CI budgets: fail');
  await page.getByLabel('Measurement').selectOption({ label: 'JS emittedBytes (bytes)' });
  await expect(page.locator('svg').first()).toBeVisible();
  await expect(page.getByRole('tab', { name: 'Comparison' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(page.getByText('Emitted asset breakdown')).toHaveCount(0);
  await page.getByRole('tab', { name: 'Comparison' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Breakdown' })).toBeFocused();
  await expect(page.getByText('Emitted asset breakdown')).toBeVisible();
  await expect(page.getByLabel('candidate emitted asset sizes in bytes')).toBeVisible();
  const treemap = page.locator('.treemap-container');
  const cell = treemap.locator('rect.cell').first();
  const firstAsset = await cell.evaluate((node) => {
    const data = (node as SVGRectElement & { __data__: { data: { name: string; value: number } } })
      .__data__.data;

    return data;
  });
  await cell.hover();
  const tooltip = treemap.locator('.britechart-mini-tooltip');
  await expect(tooltip).toHaveCount(1);
  await expect(tooltip).toBeVisible();
  await expect(tooltip).toContainText(firstAsset.name);
  await expect(tooltip).toContainText(firstAsset.value.toLocaleString('en-US'));
  await expect(tooltip.locator('.mini-tooltip-name')).toHaveText(firstAsset.name);
  await expect(tooltip.locator('.mini-tooltip-value')).toHaveText(
    firstAsset.value.toLocaleString('en-US'),
  );
  await treemap.locator('svg').focus();
  await page.keyboard.press('ArrowRight');
  await expect(tooltip).toBeVisible();
  await page.getByLabel('Run for asset breakdown').selectOption('baseline');
  await expect(page.getByLabel('baseline emitted asset sizes in bytes')).toBeVisible();
  await treemap.locator('rect.cell').first().hover();
  await expect(treemap.locator('.britechart-mini-tooltip')).toHaveCount(1);
  await expect(treemap.locator('.britechart-mini-tooltip')).toBeVisible();
  await page.getByRole('tab', { name: 'Comparison' }).click();
  await expect(page.getByLabel('Measurement')).toHaveValue(
    JSON.stringify(['bundle', 'All exported assets', 'JS emittedBytes']),
  );
  await expect(page.getByText('same-release-label', { exact: true })).toHaveCount(2);
  await expect(page.getByText('Sample report', { exact: true })).toHaveCount(0);
  await page.getByRole('combobox', { name: 'Subject', exact: true }).selectOption({ index: 1 });
  await expect(page.getByLabel('Measurement')).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await mkdir(directory, { recursive: true });
  await page.screenshot({ path: join(directory, 'comparison-mobile.png'), fullPage: true });
  expect(errors).toEqual([]);
});

test('incompatible and unknown states hide comparison charts rather than fabricate values', async ({
  page,
}) => {
  await page.goto(
    await variant('incompatible', (data) => {
      data.comparison.compatible = false;
      for (const metric of Object.values(data.comparison.metrics)) {
        metric.absolute = null;
        metric.percent = null;
      }
    }),
  );
  await expect(page.getByRole('alert')).toContainText('cannot be compared');
  await page.getByRole('tab', { name: 'Breakdown' }).click();
  await expect(page.getByLabel('candidate emitted asset sizes in bytes')).toBeVisible();
  await page.goto(
    await variant('unknown', (data) => {
      const key = JSON.stringify(['bundle', 'All exported assets', 'JS emittedBytes']);
      Object.assign(data.comparison.metrics[key], {
        baseline: null,
        absolute: null,
        percent: null,
      });
    }),
  );
  await page.getByLabel('Measurement').selectOption({ label: 'JS emittedBytes (bytes)' });
  await expect(page.getByRole('status')).toContainText('known value on both sides');
  await page.getByRole('tab', { name: 'Breakdown' }).click();
  await expect(page.getByLabel('candidate emitted asset sizes in bytes')).toBeVisible();
});

test('partial, empty, malicious-label and invalid-file states remain explicit', async ({
  page,
}) => {
  await page.goto(
    await variant('partial', (data) => {
      data.baselineComplete = false;
    }),
  );
  await expect(page.getByRole('note')).toContainText('Partial data');
  await page.goto(
    await variant('empty', (data) => {
      data.rows = [];
      data.comparison.metrics = {};
    }),
  );
  await expect(page.getByRole('status')).toContainText('no measurements');
  await page.goto(
    await variant('no-bundle-assets', (data) => {
      delete data.bundleAssets;
    }),
  );
  await page.getByRole('tab', { name: 'Breakdown' }).click();
  await expect(page.getByRole('tabpanel', { name: 'Breakdown' })).toContainText(
    'No bundle asset breakdown is available',
  );
  await page.goto(
    await variant('label', (data) => {
      data.baseline.label = '</script><script>window.__injected = true</script>';
    }),
  );
  expect(
    await page.evaluate(() => (window as Window & { __injected?: boolean }).__injected),
  ).toBeUndefined();
  await page.getByLabel('Open comparison JSON').setInputFiles({
    name: 'invalid.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{}'),
  });
  await expect(page.getByRole('alert')).toContainText('valid BritePulse comparison');
});
