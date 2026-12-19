import { ArrowRight, Check, type LucideIcon } from 'lucide-react';
import { Input } from '@/components/ui/input';

type Props = {
  title: string;
  description: string;
  file: File | null;
  accept: string;
  icon: LucideIcon;
  onSelect: (file?: File) => void;
};

export function FileUpload({ title, description, file, accept, icon: Icon, onSelect }: Props) {
  return <label className="flex cursor-pointer flex-col items-start gap-2 rounded-xl border border-dashed bg-muted/30 p-5 transition-colors hover:bg-muted/60 focus-within:ring-2 focus-within:ring-ring">
    <span className="rounded-lg bg-secondary p-2.5 text-secondary-foreground"><Icon className="size-5" /></span>
    <strong>{title}</strong>
    <span className="break-all text-sm text-muted-foreground">{file?.name ?? description}</span>
    <span className="flex items-center gap-2 text-sm font-medium text-primary">
      {file ? <><Check className="size-4" /> Change file</> : <>Browse files <ArrowRight className="size-4" /></>}
    </span>
    <Input className="sr-only" type="file" accept={accept} onChange={e => onSelect(e.target.files?.[0])} />
  </label>;
}
