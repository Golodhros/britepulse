import { copy } from '../../copy.js';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { ReportDocument, ReportRow } from '../../../../britepulse/src/report-data.js';
import { formatValue } from '../../lib/format.js';

export function MeasurementsTable({
  report,
  subject,
  visible,
}: {
  report: ReportDocument;
  subject: string;
  visible: ReportRow[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy.comparison.exact}</CardTitle>
        <CardDescription>
          {subject} · {copy.comparison.unknownDescription}
        </CardDescription>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">{copy.comparison.tableCaption(subject)}</caption>
          <thead>
            <tr>
              <th scope="col">{copy.comparison.measurement}</th>
              <th scope="col">{copy.baseline}</th>
              <th scope="col">{copy.candidate}</th>
              <th scope="col">{copy.comparison.difference}</th>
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
                  <td>{formatValue(delta.baseline, delta.unit)}</td>
                  <td>{formatValue(delta.candidate, delta.unit)}</td>
                  <td>
                    {delta.absolute === null
                      ? copy.unavailable
                      : formatValue(delta.absolute, delta.unit)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
