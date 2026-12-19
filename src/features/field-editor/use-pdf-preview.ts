import { useEffect, useRef, useState } from 'react';

export type PageSize = { width: number; height: number };

export function usePdfPreview(pdf: File) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState<PageSize>({ width: 0, height: 0 });
  const [displayWidth, setDisplayWidth] = useState(0);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    let cancelled = false;
    let destroy: (() => Promise<void>) | undefined;
    setStatus('loading');

    async function render() {
      const pdfjs = await import('pdfjs-dist');
      pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();
      const data = new Uint8Array(await pdf.arrayBuffer());
      if (cancelled) return;
      const task = pdfjs.getDocument({ data });
      destroy = () => task.destroy();
      const doc = await task.promise;
      const first = await doc.getPage(1);
      const base = first.getViewport({ scale: 1, rotation: 0 });
      const viewport = first.getViewport({ scale: Math.min(2, 1400 / base.width), rotation: 0 });
      const canvas = canvasRef.current;
      if (cancelled || !canvas) return;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Canvas is unavailable.');
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      await first.render({ canvas, canvasContext: context, viewport }).promise;
      if (!cancelled) {
        setPage({ width: base.width, height: base.height });
        setStatus('ready');
      }
    }
    void render().catch(() => { if (!cancelled) setStatus('error'); });
    return () => { cancelled = true; if (destroy) void destroy().catch(() => {}); };
  }, [pdf]);

  useEffect(() => {
    if (status !== 'ready' || !surfaceRef.current) return;
    const observer = new ResizeObserver(entries => setDisplayWidth(entries[0].contentRect.width));
    observer.observe(surfaceRef.current);
    return () => observer.disconnect();
  }, [status]);

  return { canvasRef, surfaceRef, page, displayWidth, status };
}
