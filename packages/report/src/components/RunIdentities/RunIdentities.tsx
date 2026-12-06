import { copy } from '../../copy.js';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { ReportDocument } from '../../../../britepulse/src/report-data.js';

export function RunIdentities({ report }: { report: ReportDocument }) {
  return (
    <section className="grid gap-5 sm:grid-cols-2" aria-label={copy.comparison.runIdentities}>
      {[
        [copy.baseline, report.baseline],
        [copy.candidate, report.candidate],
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
  );
}
