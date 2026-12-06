import { copy } from '../../copy.js';
import type { ReportRow } from '../../../../britepulse/src/report-data.js';
import { formatValue } from '../../lib/format.js';

export function Samples({ row }: { row: ReportRow }) {
  if (!row.baselineSamples && !row.candidateSamples) return null;

  return (
    <div className="mt-3 space-y-1 text-sm text-muted-foreground">
      {[
        [copy.baseline, row.baselineSamples],
        [copy.candidate, row.candidateSamples],
      ].map(([label, sample]) => {
        if (typeof sample !== 'object' || sample === null)
          return <p key={String(label)}>{copy.comparison.samplesUnavailable(String(label))}</p>;

        return (
          <p key={String(label)}>
            {copy.comparison.samples(
              String(label),
              sample.validSamples,
              sample.attemptedSamples,
              formatValue(sample.medianAbsoluteDeviation, sample.unit),
            )}
          </p>
        );
      })}
    </div>
  );
}
