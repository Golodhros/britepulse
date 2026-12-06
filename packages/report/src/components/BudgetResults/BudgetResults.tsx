import { copy } from '../../copy.js';
import type { ReportDocument } from '../../../../britepulse/src/report-data.js';
import { formatValue } from '../../lib/format.js';

export function BudgetResults({ report }: { report: ReportDocument }) {
  if (!report.budgets) return null;

  return (
    <section aria-label={copy.budgets.label} className="space-y-3 rounded-lg border p-4">
      <h2 className="text-xl font-semibold">
        {copy.budgets.label}: {report.budgets.status}
      </h2>
      {report.budgets.results.map(({ rule, result }) => (
        <div key={`${result.metric}:${rule.mode}`} className="break-words text-sm">
          <p>
            {rule.subject} · {rule.metric} · {rule.mode}: <strong>{result.status}</strong>
          </p>
          <p>
            {copy.budgets.observed} {formatValue(result.observed, result.unit)} ·{' '}
            {copy.budgets.limit} {formatValue(result.limit, result.unit)} ·{' '}
            {result.direction === 'lower' ? copy.budgets.maximum : copy.budgets.minimum}
          </p>
          {result.reason && <p>{result.reason}</p>}
        </div>
      ))}
    </section>
  );
}
