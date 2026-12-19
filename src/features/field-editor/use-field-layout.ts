import { useRef, useState, type PointerEvent, type RefObject } from 'react';
import type { FieldPlacement } from '@/lib/types';
import type { PageSize } from './use-pdf-preview';

type Point = { x: number; y: number };
type NumericField = 'x' | 'y' | 'width' | 'height' | 'size';
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max));
const round = (n: number) => Math.round(n * 10) / 10;

type Options = {
  fields: FieldPlacement[];
  columns: string[];
  page: PageSize;
  ready: boolean;
  surfaceRef: RefObject<HTMLDivElement | null>;
  onChange: (fields: FieldPlacement[]) => void;
};

export function useFieldLayout({ fields, columns, page, ready, surfaceRef, onChange }: Options) {
  const [selected, setSelected] = useState<string | null>(null);
  const drag = useRef<{ field: FieldPlacement; start: Point; resize: boolean } | null>(null);
  const active = fields.find(field => field.column === selected);

  function update(column: string, patch: Partial<FieldPlacement>) {
    onChange(fields.map(field => field.column === column ? { ...field, ...patch } : field));
  }
  function position(clientX: number, clientY: number): Point {
    const rect = surfaceRef.current!.getBoundingClientRect();
    return { x: (clientX - rect.left) / rect.width * page.width, y: page.height - (clientY - rect.top) / rect.height * page.height };
  }
  function add(column: string, point?: Point) {
    if (!ready || !columns.includes(column)) return;
    const existing = fields.find(field => field.column === column);
    const width = existing?.width ?? Math.min(180, page.width);
    const height = existing?.height ?? Math.min(40, page.height);
    const field: FieldPlacement = {
      column, width, height, size: existing?.size ?? 16, font: existing?.font ?? 'Helvetica',
      x: round(clamp(point?.x ?? 20, 0, page.width - width)),
      y: round(clamp(point ? point.y - height : page.height - height - 20, 0, page.height - height)),
    };
    onChange(existing ? fields.map(f => f.column === column ? field : f) : [...fields, field]);
    setSelected(column);
  }
  function start(e: PointerEvent<HTMLDivElement>, field: FieldPlacement) {
    if (e.button !== 0) return;
    e.preventDefault();
    setSelected(field.column);
    drag.current = { field, start: position(e.clientX, e.clientY), resize: !!(e.target as HTMLElement).closest('[data-resize]') };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    const { field, start, resize } = drag.current;
    const point = position(e.clientX, e.clientY);
    const dx = point.x - start.x, dy = point.y - start.y;
    if (resize) {
      const height = round(clamp(field.height - dy, 1, field.y + field.height));
      update(field.column, { width: round(clamp(field.width + dx, 1, page.width - field.x)), height, y: round(field.y + field.height - height) });
    } else {
      update(field.column, { x: round(clamp(field.x + dx, 0, page.width - field.width)), y: round(clamp(field.y + dy, 0, page.height - field.height)) });
    }
  }
  function changeNumber(key: NumericField, value: string) {
    if (!active || value === '') return;
    const n = Number(value);
    if (!Number.isFinite(n)) return;
    const limits = { x: [0, page.width - active.width], y: [0, page.height - active.height], width: [1, page.width - active.x], height: [1, page.height - active.y], size: [1, 200] };
    update(active.column, { [key]: round(clamp(n, limits[key][0], limits[key][1])) });
  }
  function remove() {
    if (!active) return;
    onChange(fields.filter(field => field.column !== active.column));
    setSelected(null);
  }
  return { active, selected, select: setSelected, update, add, start, move, changeNumber, remove,
    drop: (column: string, x: number, y: number) => add(column, position(x, y)),
    end: () => { drag.current = null; } };
}
export type FieldLayout = ReturnType<typeof useFieldLayout>;
