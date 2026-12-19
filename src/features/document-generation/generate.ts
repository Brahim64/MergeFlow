import { parseCsv } from '@/lib/csv';
import { generatePdf } from './pdf';
import { MAX_CSV_BYTES, MAX_PDF_BYTES, MAX_RECORDS, placementSchema } from './validation';

export class InputError extends Error {
  constructor(message: string, public readonly status = 400) {
    super(message);
    this.name = 'InputError';
  }
}

export async function generateDocuments(form: FormData) {
  const csv = form.get('csv');
  const pdf = form.get('pdf');
  const mapping = form.get('mapping');
  if (!(csv instanceof File) || !(pdf instanceof File) || typeof mapping !== 'string') {
    throw new InputError('CSV, PDF and field placements are required.');
  }
  if (csv.size > MAX_CSV_BYTES || pdf.size > MAX_PDF_BYTES) {
    throw new InputError('File size limit exceeded.', 413);
  }
  let parsed: ReturnType<typeof parseCsv>;
  try {
    parsed = parseCsv(await csv.text());
  } catch (error) {
    throw new InputError(error instanceof Error ? error.message : 'Invalid CSV.');
  }
  const { columns, rows } = parsed;
  if (rows.length > MAX_RECORDS) throw new InputError('A maximum of 1,000 records is supported per batch.');
  let fields: ReturnType<typeof placementSchema.parse>;
  try {
    fields = placementSchema.parse(JSON.parse(mapping));
  } catch {
    throw new InputError('Invalid field placements.');
  }
  if (fields.some(field => !columns.includes(field.column))) throw new InputError('A mapped column is missing from the CSV.');
  return generatePdf(new Uint8Array(await pdf.arrayBuffer()), rows, fields);
}
