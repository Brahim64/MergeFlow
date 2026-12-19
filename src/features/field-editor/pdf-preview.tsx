import { Badge } from '@/components/ui/badge';
import { fontOptions } from '@/lib/fonts';
import type { FieldPlacement } from '@/lib/types';
import type { usePdfPreview } from './use-pdf-preview';
import type { FieldLayout } from './use-field-layout';

type Props = {
  preview: ReturnType<typeof usePdfPreview>;
  layout: FieldLayout;
  fields: FieldPlacement[];
  sample: Record<string, string>;
};

export function PdfPreview({ preview, layout, fields, sample }: Props) {
  const { canvasRef, surfaceRef, page, displayWidth, status } = preview;
  return <div className="min-w-0 rounded-xl border bg-muted/50 p-4">
    <div className="mb-3 flex items-center justify-between text-sm font-semibold">PDF preview <Badge variant="secondary">Page 1</Badge></div>
    {status === 'error' && <p role="alert" className="text-sm text-destructive">Unable to preview this PDF. Try an unencrypted PDF file.</p>}
    {status === 'loading' && <p className="text-sm text-muted-foreground">Loading preview…</p>}
    <div ref={surfaceRef} className="relative w-full min-w-0 overflow-hidden bg-white shadow-sm"
      style={{ display: status === 'ready' ? 'block' : 'none' }}
      onDragOver={e => { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; }}
      onDrop={e => { e.preventDefault(); layout.drop(e.dataTransfer.getData('text/plain'), e.clientX, e.clientY); }}>
      <canvas ref={canvasRef} className="block h-auto w-full max-w-full" aria-label="First page of PDF template" />
      {status === 'ready' && fields.map(field => {
        const font = fontOptions.find(option => option.value === field.font) ?? fontOptions[0];
        return <div key={field.column}
          className={'absolute touch-none cursor-move select-none overflow-hidden bg-emerald-100/70 text-emerald-950 ' + (layout.selected === field.column ? 'z-10 outline-2 outline-emerald-700' : 'outline outline-1 outline-dashed outline-emerald-600')}
          style={{ left: field.x / page.width * 100 + '%', top: (page.height - field.y - field.height) / page.height * 100 + '%',
            width: field.width / page.width * 100 + '%', height: field.height / page.height * 100 + '%',
            fontSize: field.size * displayWidth / page.width, lineHeight: 1.2,
            fontFamily: font.family, fontWeight: font.weight, fontStyle: font.style }}
          title={field.column} onPointerDown={e => layout.start(e, field)} onPointerMove={layout.move}
          onPointerUp={layout.end} onPointerCancel={layout.end}>
          <span dir="auto" className="block overflow-hidden whitespace-pre-wrap [overflow-wrap:anywhere]">{sample[field.column] || field.column}</span>
          <i data-resize className="absolute bottom-0 right-0 size-3 cursor-nwse-resize border border-white bg-emerald-700" aria-hidden="true" />
        </div>;
      })}
    </div>
    <p className="mt-3 text-xs text-muted-foreground">Drag a column onto the page. Move a box or drag its bottom-right handle to resize it.</p>
  </div>;
}
