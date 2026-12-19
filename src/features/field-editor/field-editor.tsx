'use client';

import type { FieldPlacement } from '@/lib/types';
import { usePdfPreview } from './use-pdf-preview';
import { useFieldLayout } from './use-field-layout';
import { PdfPreview } from './pdf-preview';
import { FieldSidebar } from './field-sidebar';

type Props = {
  pdf: File;
  columns: string[];
  sample: Record<string, string>;
  fields: FieldPlacement[];
  onChange: (fields: FieldPlacement[]) => void;
  recordCount: number;
};

export function FieldEditor({ pdf, columns, sample, fields, onChange, recordCount }: Props) {
  const preview = usePdfPreview(pdf);
  const ready = preview.status === 'ready';
  const layout = useFieldLayout({ fields, columns, page: preview.page, surfaceRef: preview.surfaceRef, ready, onChange });
  return <div className="grid min-w-0 grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
    <PdfPreview preview={preview} layout={layout} fields={fields} sample={sample} />
    <FieldSidebar layout={layout} columns={columns} fields={fields} recordCount={recordCount} ready={ready} />
  </div>;
}
