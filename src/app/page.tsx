'use client';

import { Layers3, FileSpreadsheet, FileText, Download, SlidersHorizontal, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { FieldEditor } from '@/features/field-editor/field-editor';
import { FileUpload } from '@/features/document-workspace/file-upload';
import { useDocumentWorkspace } from '@/features/document-workspace/use-document-workspace';
import { SignOutButton } from '@/features/auth/auth-gate';

export default function Home() {
  const workspace = useDocumentWorkspace();
  return <main className="mx-auto w-full min-w-0 max-w-7xl px-4 pb-14 sm:px-8">
    <header className="flex h-20 items-center justify-between border-b">
      <div className="flex items-center gap-3 text-xl font-semibold tracking-tight">
        <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground"><Layers3 className="size-5" /></span> MergeFlow
      </div>
      <div className="flex items-center gap-3">
        <Badge variant="outline" className="hidden sm:flex"><span className="size-2 rounded-full bg-primary" /> Workspace</Badge>
        <SignOutButton />
      </div>
    </header>
    <section className="py-10">
      <div className="flex items-center gap-2 text-xs font-semibold tracking-widest text-muted-foreground"><Sparkles className="size-4" /> DOCUMENT WORKSPACE</div>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">Generate documents</h1>
      <p className="mt-2 text-muted-foreground">Merge your spreadsheet data into personalized PDFs in one batch.</p>
    </section>
    <Card className="mb-4">
      <CardHeader>
        <CardTitle className="flex items-center gap-3"><Step>01</Step> Upload your files</CardTitle>
        <CardDescription>Choose a CSV data file and a PDF template.</CardDescription>
      </CardHeader>
      <CardContent className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
        <FileUpload title="CSV data" description="Select a file with column headers" file={workspace.csv}
          accept=".csv,text/csv" icon={FileSpreadsheet} onSelect={file => void workspace.readCsv(file)} />
        <FileUpload title="PDF template" description="Select your document design" file={workspace.pdf}
          accept=".pdf,application/pdf" icon={FileText} onSelect={workspace.selectPdf} />
      </CardContent>
    </Card>
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-3"><Step>02</Step> Position your fields</CardTitle>
        <CardDescription>Drag CSV columns onto the first page and resize their text boxes.</CardDescription>
      </CardHeader>
      <CardContent className="min-w-0">
        {workspace.pdf && workspace.columns.length ?
          <FieldEditor pdf={workspace.pdf} columns={workspace.columns} sample={workspace.sample} fields={workspace.fields}
            onChange={workspace.changeFields} recordCount={workspace.count} /> :
          <div className="flex items-center gap-3 rounded-lg bg-muted p-4 text-sm text-muted-foreground"><SlidersHorizontal className="size-5" /> Upload a CSV and PDF to open the field editor.</div>}
      </CardContent>
    </Card>
    <div className="flex flex-col justify-between gap-4 py-6 sm:flex-row sm:items-center">
      <div><strong>Generate your batch</strong><p className="text-sm text-muted-foreground">All documents will be combined into one PDF.</p></div>
      <Button disabled={!workspace.csv || !workspace.pdf || !workspace.fields.length || workspace.busy} onClick={() => void workspace.generate()}>
        <Download className="size-4" /> {workspace.busy ? 'Generating…' : 'Generate PDF'}
      </Button>
    </div>
    {workspace.error && <Alert variant="destructive"><AlertDescription>{workspace.error}</AlertDescription></Alert>}
    {workspace.done && <Alert><AlertDescription>Your PDF is ready and has been downloaded.</AlertDescription></Alert>}
  </main>;
}

function Step({ children }: { children: React.ReactNode }) {
  return <span className="rounded-lg bg-secondary px-2 py-1 text-sm text-secondary-foreground">{children}</span>;
}
