import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { copy } from '../../copy.js';

export function EmptyReportView() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy.app.emptyTitle}</CardTitle>
        <CardDescription>{copy.app.emptyDescription}</CardDescription>
      </CardHeader>
      <CardContent>
        <code>{copy.app.command}</code>
      </CardContent>
    </Card>
  );
}
