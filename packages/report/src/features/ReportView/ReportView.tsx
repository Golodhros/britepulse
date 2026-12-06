import { copy } from '../../copy.js';
import { useState } from 'react';
import type { ReportDocument } from '../../../../britepulse/src/report-data.js';
import { BreakdownView } from '../BreakdownView/BreakdownView.js';
import { ComparisonView } from '../ComparisonView/ComparisonView.js';

export function ReportView({ report }: { report: ReportDocument }) {
  const [tab, setTab] = useState<'comparison' | 'breakdown'>('comparison');

  return (
    <>
      <div
        role="tablist"
        aria-label={copy.tabs.label}
        className="flex w-fit gap-1 rounded-lg bg-gray-200 p-1"
      >
        {(['comparison', 'breakdown'] as const).map((view) => (
          <button
            key={view}
            id={`tab-${view}`}
            type="button"
            role="tab"
            aria-selected={tab === view}
            aria-controls={`panel-${view}`}
            tabIndex={tab === view ? 0 : -1}
            className={`rounded-md px-4 py-2 font-semibold capitalize focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#267b68] ${
              tab === view ? 'bg-[#1b6657] text-white shadow-sm' : 'text-gray-700 hover:bg-white'
            }`}
            onClick={() => setTab(view)}
            onKeyDown={(event) => {
              if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
              event.preventDefault();
              let next: 'comparison' | 'breakdown' =
                view === 'comparison' ? 'breakdown' : 'comparison';
              if (event.key === 'Home') next = 'comparison';
              if (event.key === 'End') next = 'breakdown';
              setTab(next);
              document.getElementById(`tab-${next}`)?.focus();
            }}
          >
            {copy.tabs[view]}
          </button>
        ))}
      </div>
      <div
        id="panel-comparison"
        role="tabpanel"
        aria-labelledby="tab-comparison"
        hidden={tab !== 'comparison'}
        className="space-y-7"
      >
        <ComparisonView report={report} />
      </div>
      <div
        id="panel-breakdown"
        role="tabpanel"
        aria-labelledby="tab-breakdown"
        hidden={tab !== 'breakdown'}
      >
        {tab === 'breakdown' && <BreakdownView report={report} />}
      </div>
    </>
  );
}
