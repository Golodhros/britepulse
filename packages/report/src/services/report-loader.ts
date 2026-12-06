import { reportDocumentSchema, type ReportDocument } from '../../../britepulse/src/report-data.js';
import { copy } from '../copy.js';

export type LoadState = { report: ReportDocument | null; error: string | null };

export function loadEmbeddedReport(page: Document | undefined): LoadState {
  const text = page?.querySelector('#britepulse-report-data')?.textContent;
  if (!text) return { report: null, error: null };
  try {
    return { report: reportDocumentSchema.parse(JSON.parse(text)), error: null };
  } catch {
    return { report: null, error: copy.app.invalidEmbedded };
  }
}

export async function loadReportFile(file: Pick<File, 'text'>): Promise<LoadState> {
  try {
    return { report: reportDocumentSchema.parse(JSON.parse(await file.text())), error: null };
  } catch {
    return { report: null, error: copy.app.invalidFile };
  }
}
