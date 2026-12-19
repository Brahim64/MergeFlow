import Papa from 'papaparse';
import type { DataRow } from './types';

export function parseCsv(text: string): { columns: string[]; rows: DataRow[] } {
  const result = Papa.parse<DataRow>(text.replace(/^\uFEFF/, ''), {
    header: true, skipEmptyLines: 'greedy', transformHeader: h => h.trim(),
  });
  if (result.errors.length) throw new Error(result.errors[0].message);
  const columns = result.meta.fields ?? [];
  if (!columns.length || !result.data.length) throw new Error('CSV must have headers and at least one data row.');
  if (columns.some(c => !c) || new Set(columns).size !== columns.length) throw new Error('CSV headers must be nonempty and unique.');
  return { columns, rows: result.data };
}
