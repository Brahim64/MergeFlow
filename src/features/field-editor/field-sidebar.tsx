import { GripVertical, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { fontOptions } from '@/lib/fonts';
import type { FieldPlacement } from '@/lib/types';
import type { FieldLayout } from './use-field-layout';

type Props = { columns: string[]; fields: FieldPlacement[]; recordCount: number; ready: boolean; layout: FieldLayout };

export function FieldSidebar({ columns, fields, recordCount, ready, layout }: Props) {
  const { active } = layout;
  return <aside className="min-w-0 rounded-xl border bg-card p-4">
    <div className="mb-3 flex items-center justify-between text-sm font-semibold">CSV columns <Badge variant="secondary">{recordCount} records</Badge></div>
    <div className="grid gap-2">{columns.map(column => <div key={column}
      className={'flex cursor-grab items-center gap-1 rounded-lg border bg-background p-1 text-muted-foreground ' + (layout.selected === column ? 'border-primary' : '')}
      draggable={ready} onDragStart={e => { e.dataTransfer.setData('text/plain', column); e.dataTransfer.effectAllowed = 'copy'; }}>
      <GripVertical className="shrink-0" size={16} />
      <Button variant="ghost" size="sm" className="min-w-0 flex-1 justify-start whitespace-normal text-left [overflow-wrap:anywhere]"
        onClick={() => fields.some(f => f.column === column) ? layout.select(column) : layout.add(column)} disabled={!ready}>{column}</Button>
      <Button variant="secondary" size="icon" className="size-7 shrink-0" aria-label={'Add ' + column} disabled={!ready} onClick={() => layout.add(column)}><Plus size={15} /></Button>
    </div>)}</div>
    <Separator className="my-4" />
    <div className="mb-3 text-sm font-semibold">Text coordinates</div>
    {active ? <>
      <p className="mb-3 break-all text-sm font-medium text-muted-foreground">{active.column}</p>
      <div className="grid grid-cols-2 gap-3">{(['x', 'y', 'width', 'height', 'size'] as const).map(key =>
        <div key={key} className="grid min-w-0 gap-1.5"><Label htmlFor={'field-' + key}>{key === 'size' ? 'Font size' : key[0].toUpperCase() + key.slice(1)}</Label>
          <Input className="min-w-0" id={'field-' + key} type="number" min={key === 'x' || key === 'y' ? 0 : 1} step="0.1"
            value={active[key]} onChange={e => layout.changeNumber(key, e.target.value)} />
        </div>)}</div>
      <div className="mt-3 grid gap-1.5"><Label htmlFor="text-font">Text font</Label>
        <Select value={active.font} onValueChange={value => {
          const font = fontOptions.find(option => option.value === value);
          if (font) layout.update(active.column, { font: font.value });
        }}>
          <SelectTrigger id="text-font" className="w-full"><SelectValue /></SelectTrigger>
          <SelectContent>{fontOptions.map(font => <SelectItem key={font.value} value={font.value}>{font.label}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <Button variant="ghost" size="sm" className="mt-3 text-destructive" onClick={layout.remove}><Trash2 size={15} /> Remove field</Button>
    </> : <p className="text-xs text-muted-foreground">Select a placed field to edit its coordinates and size.</p>}
    <p className="mt-3 text-xs text-muted-foreground">Measurements are in PDF points. X and Y start at the bottom left.</p>
  </aside>;
}
