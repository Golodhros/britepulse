import { EmptyReportView } from './features/EmptyReportView/EmptyReportView.js';
import { Shell } from './components/Shell/Shell.js';
import { useState } from 'react';
import { loadEmbeddedReport, loadReportFile } from './services/report-loader.js';
import { ReportView } from './features/ReportView/ReportView.js';

export default function App() {
  const [state, setState] = useState(() =>
    loadEmbeddedReport(typeof document === 'undefined' ? undefined : document),
  );

  return (
    <Shell onFileSelect={async (file) => setState(await loadReportFile(file))}>
      {state.error && <p role="alert">{state.error}</p>}
      {state.report ? (
        <ReportView key={state.report.comparison.id} report={state.report} />
      ) : (
        <EmptyReportView />
      )}
    </Shell>
  );
}
