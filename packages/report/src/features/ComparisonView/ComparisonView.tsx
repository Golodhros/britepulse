import { ComparisonChart } from '../../components/ComparisonChart/ComparisonChart.js';
import { Evidence } from '../../components/Evidence/Evidence.js';
import { MeasurementsTable } from '../../components/MeasurementsTable/MeasurementsTable.js';
import { RunIdentities } from '../../components/RunIdentities/RunIdentities.js';
import { SelectField } from '../../components/SelectField/SelectField.js';
import { copy } from '../../copy.js';
import { useState } from 'react';
import type { ReportDocument } from '../../../../britepulse/src/report-data.js';
import { BudgetResults } from '../../components/BudgetResults/BudgetResults.js';
import { MetricCards } from '../../components/MetricCards/MetricCards.js';

export function ComparisonView({ report }: { report: ReportDocument }) {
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
          { name: copy.baseline, value: metric.baseline },
          { name: copy.candidate, value: metric.candidate },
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
          {compatible ? copy.comparison.compatible : copy.comparison.incompatible}
        </span>
        {partial && (
          <span className="rounded-full border px-3 py-1">{copy.comparison.partial}</span>
        )}
      </div>
      {!compatible && (
        <p role="alert" className="rounded-lg border p-4">
          {copy.comparison.incompatibleNote}
        </p>
      )}
      {(partial || smallSample) && (
        <p role="note" className="rounded-lg border border-dashed p-4 text-sm">
          {copy.comparison.partialNote}
        </p>
      )}
      <BudgetResults report={report} />
      <RunIdentities report={report} />
      {!row || !metric ? (
        <p role="status">{copy.comparison.empty}</p>
      ) : (
        <>
          <section aria-label={copy.comparison.filters} className="flex flex-wrap gap-6">
            <SelectField label={copy.comparison.subject} value={subject} onChange={setSubject}>
              {subjects.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </SelectField>
            <SelectField
              label={copy.comparison.measurement}
              value={row.key}
              onChange={setSelectedKey}
            >
              {visible.map((item) => (
                <option key={item.key} value={item.key}>
                  {item.label} ({report.comparison.metrics[item.key]!.unit})
                </option>
              ))}
            </SelectField>
          </section>
          <MetricCards metric={metric} label={row.label} />
          <ComparisonChart row={row} metric={metric} chart={chart} />
          <MeasurementsTable report={report} subject={subject} visible={visible} />
        </>
      )}
      <Evidence report={report} />
    </>
  );
}
