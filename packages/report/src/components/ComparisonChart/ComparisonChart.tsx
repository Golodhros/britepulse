import { Bar, ResponsiveContainer, Tooltip } from '@britecharts/react';
import { copy } from '../../copy.js';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { ReportDocument, ReportRow } from '../../../../britepulse/src/report-data.js';
import { Samples } from '../Samples/Samples.js';

type Metric = ReportDocument['comparison']['metrics'][string];
type Point = { name: string; value: number };

export function ComparisonChart({
  row,
  metric,
  chart,
}: {
  row: ReportRow;
  metric: Metric;
  chart: Point[] | null;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy.comparison.chartTitle}</CardTitle>
        <CardDescription>
          {row.subject} · {row.label} · {metric.unit} ·{' '}
          {metric.direction === 'lower' ? copy.comparison.lower : copy.comparison.higher}{' '}
          {copy.comparison.isBetter}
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
                    a11yTitle={copy.comparison.chartLabel(row.label, metric.unit)}
                  />
                )}
              />
            )}
          />
        ) : (
          <p role="status">{copy.comparison.chartUnavailable}</p>
        )}
        <Samples row={row} />
      </CardContent>
    </Card>
  );
}
