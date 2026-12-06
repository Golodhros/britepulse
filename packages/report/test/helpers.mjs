import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const reportRoot = fileURLToPath(new URL('..', import.meta.url));

export async function withReportModule(moduleUrl, name, check) {
  const server = await createServer({
    root: reportRoot,
    configFile: resolve(reportRoot, 'vite.config.ts'),
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });
  try {
    const module = await server.ssrLoadModule(fileURLToPath(moduleUrl));
    const render = (props = {}) => renderToStaticMarkup(createElement(module[name], props));
    await check(render, module);
  } finally {
    await server.close();
  }
}

const baselineId = '11111111-1111-4111-8111-111111111111';
const candidateId = '22222222-2222-4222-8222-222222222222';
const comparisonId = '33333333-3333-4333-8333-333333333333';
export const key = JSON.stringify(['bundle', 'All exported assets', 'JS emittedBytes']);
export const row = {
  key,
  group: 'bundle',
  subject: 'All exported assets',
  label: 'JS emittedBytes',
  baselineSamples: null,
  candidateSamples: null,
};
export const metric = {
  unit: 'bytes',
  direction: 'lower',
  baseline: 100,
  candidate: 150,
  absolute: 50,
  percent: 50,
};
const run = (id, label) => ({
  schemaVersion: 1,
  id,
  label,
  createdAt: '2026-01-01T00:00:00.000Z',
  finishedAt: '2026-01-01T00:00:01.000Z',
  status: 'complete',
  environment: 'local',
  framework: 'vite',
  configFingerprint: 'a'.repeat(64),
  toolVersions: { vite: '8.3.5' },
  git: null,
  artifacts: ['normalized/bundle.json'],
  diagnostics: [],
});
export const report = {
  schemaVersion: 1,
  baseline: run(baselineId, 'Before'),
  candidate: run(candidateId, 'After'),
  baselineComplete: true,
  candidateComplete: true,
  comparison: {
    schemaVersion: 1,
    id: comparisonId,
    baselineId,
    candidateId,
    compatible: true,
    diagnostics: [],
    metrics: { [key]: metric },
  },
  rows: [row],
  bundleAssets: {
    baseline: [{ id: 'bundle.js', kind: 'js', emittedBytes: 100, modules: ['src/chart.js'] }],
    candidate: [{ id: 'bundle.js', kind: 'js', emittedBytes: null, modules: ['src/chart.js'] }],
  },
};
