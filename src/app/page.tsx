'use client';

import { FileSpreadsheet, FileText, Download, SlidersHorizontal, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { FieldEditor } from '@/features/field-editor/field-editor';
import { FileUpload } from '@/features/document-workspace/file-upload';
import { useDocumentWorkspace } from '@/features/document-workspace/use-document-workspace';
import { useAuthStatus } from '@/features/auth/auth-gate';
import { GUEST_RECORD_LIMIT } from '@/lib/generation-limits';

export default function Home() {
  const workspace = useDocumentWorkspace();
  const authStatus = useAuthStatus();
  return <main className="mx-auto w-full min-w-0 max-w-7xl px-4 pb-14 sm:px-8">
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
        <div className="col-span-full flex flex-col items-start gap-2 rounded-lg bg-muted/50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <strong className="text-sm">Want to see how it works?</strong>
            <p className="text-sm text-muted-foreground">Load the included CSV and PDF sample into the workspace.</p>
          </div>
          <Button variant="outline" disabled={workspace.sampleLoading} onClick={() => void workspace.loadSample()}>
            {workspace.sampleLoading ? 'Loading sample…' : 'Try the sample files'}
          </Button>
        </div>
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
      <div><strong>Generate your batch</strong><p className="text-sm text-muted-foreground">
        {authStatus === 'signedIn' ? 'All records will be combined into one PDF. Your files are saved to your private storage when enabled.' :
          'Guests can generate up to ' + GUEST_RECORD_LIMIT + ' pages using the first template page and CSV records. Sign in for the full batch.'}
      </p></div>
      <Button disabled={!workspace.csv || !workspace.pdf || !workspace.fields.length || workspace.busy || authStatus === 'loading'} onClick={() => void workspace.generate()}>
        <Download className="size-4" /> {workspace.busy ? 'Generating…' : 'Generate PDF'}
      </Button>
    </div>
    {workspace.error && <Alert variant="destructive"><AlertDescription>{workspace.error}</AlertDescription></Alert>}
    {workspace.done && <Alert><AlertDescription>Your PDF is ready and has been downloaded.</AlertDescription></Alert>}
    {workspace.storageMessage && <Alert className="mt-3"><AlertDescription>{workspace.storageMessage}</AlertDescription></Alert>}
  </main>;
}

function Step({ children }: { children: React.ReactNode }) {
  return <span className="rounded-lg bg-secondary px-2 py-1 text-sm text-secondary-foreground">{children}</span>;
}
