import { z } from 'zod';
import { fontNames } from '@/lib/fonts';

export const MAX_CSV_BYTES = 5_000_000;
export const MAX_PDF_BYTES = 15_000_000;
export const MAX_RECORDS = 1000;

export const placementSchema = z.array(z.object({
  column: z.string().min(1),
  x: z.number().min(0).max(10000),
  y: z.number().min(0).max(10000),
  size: z.number().min(1).max(200),
  width: z.number().min(1).max(10000),
  height: z.number().min(1).max(10000),
  font: z.enum(fontNames).default('Helvetica'),
})).min(1).max(100);
