import { SelectField } from '../../components/SelectField/SelectField.js';
import { copy } from '../../copy.js';
import { useState } from 'react';
import { ResponsiveContainer, Tooltip, Treemap } from '@britecharts/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { ReportDocument } from '../../../../britepulse/src/report-data.js';

export function BreakdownView({ report }: { report: ReportDocument }) {
  const [side, setSide] = useState<'baseline' | 'candidate'>('candidate');
  const assets = report.bundleAssets?.[side];
  if (!report.bundleAssets || (!report.bundleAssets.baseline && !report.bundleAssets.candidate))
    return <p role="status">{copy.breakdown.unavailable}</p>;
  const chart = (assets ?? [])
    .filter((asset) => asset.emittedBytes !== null && asset.emittedBytes > 0)
    .map((asset) => ({ name: asset.id, value: asset.emittedBytes! }));
  const unknown = (assets ?? []).filter((asset) => asset.emittedBytes === null).length;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy.breakdown.title}</CardTitle>
        <CardDescription>{copy.breakdown.description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <SelectField
          label={copy.breakdown.run}
          value={side}
          onChange={(value) => setSide(value as 'baseline' | 'candidate')}
        >
          <option value="baseline">
            {copy.baseline} · {report.baseline.label}
          </option>
          <option value="candidate">
            {copy.candidate} · {report.candidate.label}
          </option>
        </SelectField>
        {!assets ? (
          <p role="status">{copy.breakdown.noAssets}</p>
        ) : (
          <>
            {unknown > 0 && <p role="note">{copy.breakdown.unknown(unknown)}</p>}
            {chart.length ? (
              <ResponsiveContainer
                render={({ width }) => (
                  <Tooltip
                    data={chart}
                    title={copy.breakdown.bytes}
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
                        a11yTitle={copy.breakdown.chartLabel(side)}
                      />
                    )}
                  />
                )}
              />
            ) : (
              <p role="status">{copy.breakdown.noPositive}</p>
            )}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">{copy.breakdown.tableCaption(side)}</caption>
                <thead>
                  <tr>
                    <th scope="col">{copy.breakdown.asset}</th>
                    <th scope="col">{copy.breakdown.type}</th>
                    <th scope="col">{copy.breakdown.bytes}</th>
                  </tr>
                </thead>
                <tbody>
                  {assets.map((asset) => (
                    <tr key={asset.id}>
                      <th scope="row" className="break-all font-normal">
                        {asset.id}
                        {asset.modules.length > 0 && (
                          <details>
                            <summary>{copy.breakdown.modules(asset.modules.length)}</summary>
                            <ul>
                              {asset.modules.map((name) => (
                                <li key={name}>{name}</li>
                              ))}
                            </ul>
                          </details>
                        )}
                      </th>
                      <td>{asset.kind}</td>
                      <td>{asset.emittedBytes === null ? copy.unknown : asset.emittedBytes}</td>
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
