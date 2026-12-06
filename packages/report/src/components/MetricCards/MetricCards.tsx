import { copy } from '../../copy.js';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { ReportDocument } from '../../../../britepulse/src/report-data.js';
import { formatValue, signedChange } from '../../lib/format.js';

type MetricDelta = ReportDocument['comparison']['metrics'][string];

export function MetricCards({ metric, label }: { metric: MetricDelta; label: string }) {
  const percentage =
    metric.percent === null
      ? copy.comparison.percentageUnavailable
      : `${metric.percent.toFixed(2)}%`;
  const cards = [
    { title: copy.baseline, text: formatValue(metric.baseline, metric.unit), description: label },
    { title: copy.candidate, text: formatValue(metric.candidate, metric.unit), description: label },
    {
      title: copy.change,
      text: signedChange(metric.absolute, metric.unit),
      description: percentage,
    },
  ];

  return (
    <section className="grid gap-5 sm:grid-cols-3" aria-label={copy.comparison.selectedMetric}>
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
