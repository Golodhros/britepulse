import { copy } from '../../copy.js';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { ReportDocument } from '../../../../britepulse/src/report-data.js';

export function Evidence({ report }: { report: ReportDocument }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy.comparison.evidence}</CardTitle>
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
          <summary>{copy.comparison.metadata}</summary>
          <pre className="mt-3 overflow-x-auto text-xs">
            {JSON.stringify({ baseline: report.baseline, candidate: report.candidate }, null, 2)}
          </pre>
        </details>
      </CardContent>
    </Card>
  );
}
