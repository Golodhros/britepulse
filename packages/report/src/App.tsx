import { useState } from 'react';
import { Bar, ResponsiveContainer, Tooltip, Treemap } from '@britecharts/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  reportDocumentSchema,
  type ReportDocument,
  type ReportRow,
} from '../../britepulse/src/report-data.js';

type LoadState = { report: ReportDocument | null; error: string | null };

function initialReport(): LoadState {
  if (typeof document === 'undefined') return { report: null, error: null };
  const text = document.querySelector('#britepulse-report-data')?.textContent;
  if (!text) return { report: null, error: null };
  try {
    return { report: reportDocumentSchema.parse(JSON.parse(text)), error: null };
  } catch {
    return { report: null, error: 'The comparison data is invalid or uses an unsupported format.' };
  }
}

function value(value: number | null, unit: string): string {
  return value === null ? 'Unknown' : `${value} ${unit}`;
}

function Samples({ row }: { row: ReportRow }) {
  if (!row.baselineSamples && !row.candidateSamples) return null;

  return (
    <div className="mt-3 space-y-1 text-sm text-muted-foreground">
      {[
        ['Baseline', row.baselineSamples],
        ['Candidate', row.candidateSamples],
      ].map(([label, sample]) => {
        if (typeof sample !== 'object' || sample === null)
          return <p key={String(label)}>{String(label)}: samples unavailable</p>;

        return (
          <p key={String(label)}>
            {String(label)}: {sample.validSamples} valid / {sample.attemptedSamples} attempted ·
            median absolute deviation {value(sample.medianAbsoluteDeviation, sample.unit)}
          </p>
        );
      })}
    </div>
  );
}

type MetricDelta = ReportDocument['comparison']['metrics'][string];

function BundleTreemap({ report }: { report: ReportDocument }) {
  const [side, setSide] = useState<'baseline' | 'candidate'>('candidate');
  const assets = report.bundleAssets?.[side];
  if (!report.bundleAssets || (!report.bundleAssets.baseline && !report.bundleAssets.candidate))
    return <p role="status">No bundle asset breakdown is available for this comparison.</p>;
  const chart = (assets ?? [])
    .filter((asset) => asset.emittedBytes !== null && asset.emittedBytes > 0)
    .map((asset) => ({ name: asset.id, value: asset.emittedBytes! }));
  const unknown = (assets ?? []).filter((asset) => asset.emittedBytes === null).length;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Emitted asset breakdown</CardTitle>
        <CardDescription>
          Rectangle area represents emitted bytes for each output file. Module names do not indicate
          module sizes.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <label className="flex flex-col gap-2 text-sm font-medium">
          Run for asset breakdown
          <select
            value={side}
            onChange={(event) => setSide(event.target.value as 'baseline' | 'candidate')}
          >
            <option value="baseline">Baseline · {report.baseline.label}</option>
            <option value="candidate">Candidate · {report.candidate.label}</option>
          </select>
        </label>
        {!assets ? (
          <p role="status">No bundle assets are available for this run.</p>
        ) : (
          <>
            {unknown > 0 && (
              <p role="note">
                {unknown} assets have unknown sizes and are excluded from the treemap.
              </p>
            )}
            {chart.length ? (
              <ResponsiveContainer
                render={({ width }) => (
                  <Tooltip
                    data={chart}
                    title="Emitted bytes"
                    layout="single"
                    numberFormat=",.0f"
                    // The Tooltip mounts itself after the chart; forwarding createTooltip
                    // would create duplicates because its single layout uses a different class.
                    render={({ data, customMouseMove, customMouseOut, customMouseOver }) => (
                      <Treemap
                        data={data}
                        customMouseMove={customMouseMove}
                        customMouseOut={customMouseOut}
                        customMouseOver={customMouseOver}
                        width={width}
                        height={360}
                        a11yTitle={`${side} emitted asset sizes in bytes`}
                      />
                    )}
                  />
                )}
              />
            ) : (
              <p role="status">No assets with known positive emitted bytes to display.</p>
            )}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">{side} emitted assets and modules</caption>
                <thead>
                  <tr>
                    <th scope="col">Asset</th>
                    <th scope="col">Type</th>
                    <th scope="col">Emitted bytes</th>
                  </tr>
                </thead>
                <tbody>
                  {assets.map((asset) => (
                    <tr key={asset.id}>
                      <th scope="row" className="break-all font-normal">
                        {asset.id}
                        {asset.modules.length > 0 && (
                          <details>
                            <summary>Modules ({asset.modules.length})</summary>
                            <ul>
                              {asset.modules.map((name) => (
                                <li key={name}>{name}</li>
                              ))}
                            </ul>
                          </details>
                        )}
                      </th>
                      <td>{asset.kind}</td>
                      <td>{asset.emittedBytes === null ? 'Unknown' : asset.emittedBytes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

function signedChange(amount: number | null, unit: string): string {
  if (amount === null) return 'Unavailable';

  return `${amount > 0 ? '+' : ''}${amount} ${unit}`;
}

function MetricCards({ metric, label }: { metric: MetricDelta; label: string }) {
  const percentage =
    metric.percent === null ? 'Percentage unavailable' : `${metric.percent.toFixed(2)}%`;
  const cards = [
    { title: 'Baseline', text: value(metric.baseline, metric.unit), description: label },
    { title: 'Candidate', text: value(metric.candidate, metric.unit), description: label },
    { title: 'Change', text: signedChange(metric.absolute, metric.unit), description: percentage },
  ];

  return (
    <section className="grid gap-5 sm:grid-cols-3" aria-label="Selected metric">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardHeader>
            <CardDescription>{card.title}</CardDescription>
            <CardTitle className="text-2xl tabular-nums">{card.text}</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">{card.description}</CardContent>
        </Card>
      ))}
    </section>
  );
}

function BudgetResults({ report }: { report: ReportDocument }) {
  if (!report.budgets) return null;

  return (
    <section aria-label="CI budgets" className="space-y-3 rounded-lg border p-4">
      <h2 className="text-xl font-semibold">CI budgets: {report.budgets.status}</h2>
      {report.budgets.results.map(({ rule, result }) => (
        <div key={`${result.metric}:${rule.mode}`} className="break-words text-sm">
          <p>
            {rule.subject} · {rule.metric} · {rule.mode}: <strong>{result.status}</strong>
          </p>
          <p>
            Observed {value(result.observed, result.unit)} · limit{' '}
            {value(result.limit, result.unit)} ·{' '}
            {result.direction === 'lower' ? 'maximum' : 'minimum'}
          </p>
          {result.reason && <p>{result.reason}</p>}
        </div>
      ))}
    </section>
  );
}

function ComparisonView({ report }: { report: ReportDocument }) {
  const subjects = [...new Set(report.rows.map((row) => row.subject))];
  const [subject, setSubject] = useState(subjects[0] ?? '');
  const visible = report.rows.filter((row) => row.subject === subject);
  const [selectedKey, setSelectedKey] = useState(visible[0]?.key ?? '');
  const row = visible.find((item) => item.key === selectedKey) ?? visible[0];
  const metric = row ? report.comparison.metrics[row.key]! : null;
  const compatible = report.comparison.compatible;
  const chart =
    metric && compatible && metric.baseline !== null && metric.candidate !== null
      ? [
          { name: 'Baseline', value: metric.baseline },
          { name: 'Candidate', value: metric.candidate },
        ]
      : null;
  const partial = !report.baselineComplete || !report.candidateComplete;
  const smallSample =
    row &&
    [row.baselineSamples, row.candidateSamples].some((sample) => sample && sample.validSamples < 3);

  return (
    <>
      <div className="flex flex-wrap gap-3 text-sm">
        <span className="rounded-full border px-3 py-1">
          {compatible ? 'Compatible profiles' : 'Incompatible profiles'}
        </span>
        {partial && <span className="rounded-full border px-3 py-1">Partial measurements</span>}
      </div>
      {!compatible && (
        <p role="alert" className="rounded-lg border p-4">
          These profiles cannot be compared. Numeric differences and comparison charts are
          unavailable.
        </p>
      )}
      {(partial || smallSample) && (
        <p role="note" className="rounded-lg border border-dashed p-4 text-sm">
          Inspect these measurements with their sample counts and diagnostics. Partial data or fewer
          than three valid samples cannot establish a passing budget.
        </p>
      )}
      <BudgetResults report={report} />
      <section className="grid gap-5 sm:grid-cols-2" aria-label="Run identities">
        {[
          ['Baseline', report.baseline],
          ['Candidate', report.candidate],
        ].map(([label, run]) => {
          if (typeof run !== 'object') return null;

          return (
            <Card key={String(label)}>
              <CardHeader>
                <CardDescription>{String(label)}</CardDescription>
                <CardTitle>{run.label}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1 break-all text-sm">
                <p>{run.id}</p>
                <p>
                  {run.createdAt} · {run.environment} · {run.status}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </section>
      {!row || !metric ? (
        <p role="status">This comparison has no measurements to display.</p>
      ) : (
        <>
          <section aria-label="Comparison filters" className="flex flex-wrap gap-6">
            <label className="flex flex-col gap-2 text-sm font-medium">
              Subject
              <select value={subject} onChange={(event) => setSubject(event.target.value)}>
                {subjects.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium">
              Measurement
              <select value={row.key} onChange={(event) => setSelectedKey(event.target.value)}>
                {visible.map((item) => (
                  <option key={item.key} value={item.key}>
                    {item.label} ({report.comparison.metrics[item.key]!.unit})
                  </option>
                ))}
              </select>
            </label>
          </section>
          <MetricCards metric={metric} label={row.label} />
          <Card>
            <CardHeader>
              <CardTitle>Baseline and candidate</CardTitle>
              <CardDescription>
                {row.subject} · {row.label} · {metric.unit} ·{' '}
                {metric.direction === 'lower' ? 'Lower' : 'Higher'} is better
              </CardDescription>
            </CardHeader>
            <CardContent>
              {chart ? (
                <ResponsiveContainer
                  render={({ width }) => (
                    <Tooltip
                      data={chart}
                      title={metric.unit}
                      render={(props) => (
                        <Bar
                          {...props}
                          width={width}
                          height={280}
                          a11yTitle={`Baseline and candidate ${row.label} in ${metric.unit}`}
                        />
                      )}
                    />
                  )}
                />
              ) : (
                <p role="status">
                  A comparison chart requires compatible profiles and a known value on both sides.
                </p>
              )}
              <Samples row={row} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Exact measurements</CardTitle>
              <CardDescription>{subject} · unknown values are not zero</CardDescription>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">Stored comparison values for {subject}</caption>
                <thead>
                  <tr>
                    <th scope="col">Measurement</th>
                    <th scope="col">Baseline</th>
                    <th scope="col">Candidate</th>
                    <th scope="col">Difference</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((item) => {
                    const delta = report.comparison.metrics[item.key]!;

                    return (
                      <tr key={item.key}>
                        <th scope="row" className="font-normal">
                          {item.label}
                        </th>
                        <td>{value(delta.baseline, delta.unit)}</td>
                        <td>{value(delta.candidate, delta.unit)}</td>
                        <td>
                          {delta.absolute === null
                            ? 'Unavailable'
                            : value(delta.absolute, delta.unit)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </>
      )}
      <Card>
        <CardHeader>
          <CardTitle>Evidence and diagnostics</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <ul className="list-disc space-y-1 pl-5">
            {[
              ...new Set([
                ...report.comparison.diagnostics,
                ...report.baseline.diagnostics,
                ...report.candidate.diagnostics,
              ]),
            ].map((message) => (
              <li key={message} className="break-words">
                {message}
              </li>
            ))}
          </ul>
          <details>
            <summary>Collection metadata</summary>
            <pre className="mt-3 overflow-x-auto text-xs">
              {JSON.stringify({ baseline: report.baseline, candidate: report.candidate }, null, 2)}
            </pre>
          </details>
        </CardContent>
      </Card>
    </>
  );
}

function ReportView({ report }: { report: ReportDocument }) {
  const [tab, setTab] = useState<'comparison' | 'breakdown'>('comparison');

  return (
    <>
      <div
        role="tablist"
        aria-label="Report views"
        className="flex w-fit gap-1 rounded-lg bg-gray-200 p-1"
      >
        {(['comparison', 'breakdown'] as const).map((view) => (
          <button
            key={view}
            id={`tab-${view}`}
            type="button"
            role="tab"
            aria-selected={tab === view}
            aria-controls={`panel-${view}`}
            tabIndex={tab === view ? 0 : -1}
            className={`rounded-md px-4 py-2 font-semibold capitalize focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#267b68] ${
              tab === view ? 'bg-[#1b6657] text-white shadow-sm' : 'text-gray-700 hover:bg-white'
            }`}
            onClick={() => setTab(view)}
            onKeyDown={(event) => {
              if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
              event.preventDefault();
              let next: 'comparison' | 'breakdown' =
                view === 'comparison' ? 'breakdown' : 'comparison';
              if (event.key === 'Home') next = 'comparison';
              if (event.key === 'End') next = 'breakdown';
              setTab(next);
              document.getElementById(`tab-${next}`)?.focus();
            }}
          >
            {view}
          </button>
        ))}
      </div>
      <div
        id="panel-comparison"
        role="tabpanel"
        aria-labelledby="tab-comparison"
        hidden={tab !== 'comparison'}
        className="space-y-7"
      >
        <ComparisonView report={report} />
      </div>
      <div
        id="panel-breakdown"
        role="tabpanel"
        aria-labelledby="tab-breakdown"
        hidden={tab !== 'breakdown'}
      >
        {tab === 'breakdown' && <BundleTreemap report={report} />}
      </div>
    </>
  );
}

export default function App() {
  const [state, setState] = useState(initialReport);

  return (
    <main className="mx-auto max-w-6xl space-y-7 px-5 py-10 sm:px-10">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">BRITEPULSE / COMPARISON REPORT</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">Understand the change</h1>
          <p className="mt-2 text-muted-foreground">Stored baseline and candidate measurements.</p>
        </div>
        <label className="inline-flex cursor-pointer items-center rounded-md border bg-white px-4 py-2 text-sm font-medium hover:bg-gray-50 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#267b68]">
          <span>Open comparison JSON</span>
          <input
            className="sr-only"
            type="file"
            accept=".json,application/json"
            onChange={async (event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              try {
                setState({
                  report: reportDocumentSchema.parse(JSON.parse(await file.text())),
                  error: null,
                });
              } catch {
                setState({
                  report: null,
                  error: 'Choose a valid BritePulse comparison report JSON file.',
                });
              }
            }}
          />
        </label>
      </header>
      {state.error && <p role="alert">{state.error}</p>}
      {state.report ? (
        <ReportView key={state.report.comparison.id} report={state.report} />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>No comparison loaded</CardTitle>
            <CardDescription>
              Generate a report from two saved runs with the compare and report commands, or open a
              saved comparison JSON file.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <code>britepulse compare --baseline &lt;run ID&gt; --candidate &lt;run ID&gt;</code>
          </CardContent>
        </Card>
      )}
      <footer className="text-sm text-muted-foreground">
        BritePulse · Local measurements · Budget verdicts apply only to the displayed rules; no
        statistical significance is implied.
      </footer>
    </main>
  );
}
