'use client';

import { useState } from 'react';
import { fetchAuthSession } from 'aws-amplify/auth';
import { parseCsv } from '@/lib/csv';
import type { FieldPlacement } from '@/lib/types';

export function useDocumentWorkspace() {
  const [csv, setCsv] = useState<File | null>(null);
  const [pdf, setPdf] = useState<File | null>(null);
  const [fields, setFields] = useState<FieldPlacement[]>([]);
  const [columns, setColumns] = useState<string[]>([]);
  const [sample, setSample] = useState<Record<string, string>>({});
  const [count, setCount] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function readCsv(file?: File) {
    setError(''); setDone(false); setCsv(null); setFields([]); setColumns([]); setCount(0);
    if (!file) return;
    try {
      const { columns, rows } = parseCsv(await file.text());
      if (columns.length > 100) throw new Error('A maximum of 100 columns is supported.');
      setColumns(columns); setSample(rows[0]); setCount(rows.length); setCsv(file);
    } catch (error) { setError(error instanceof Error ? error.message : 'Unable to read CSV.'); }
  }
  function selectPdf(file?: File) {
    setPdf(file ?? null); setFields([]); setDone(false); setError('');
  }
  function changeFields(next: FieldPlacement[]) {
    setFields(next); setDone(false);
  }
  async function generate() {
    if (!csv || !pdf || !fields.length) return;
    setBusy(true); setError(''); setDone(false);
    try {
      const body = new FormData();
      body.set('csv', csv); body.set('pdf', pdf); body.set('mapping', JSON.stringify(fields));
      const session = await fetchAuthSession();
      const token = session.tokens?.accessToken.toString();
      if (!token) throw new Error('Please sign in again.');
      const response = await fetch('/api/generate', {
        method: 'POST', body, headers: { Authorization: 'Bearer ' + token },
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Generation failed.');
      }
      downloadPdf(await response.blob());
      setDone(true);
    } catch (error) { setError(error instanceof Error ? error.message : 'Generation failed.'); }
    finally { setBusy(false); }
  }
  return { csv, pdf, fields, columns, sample, count, error, busy, done, readCsv, selectPdf, changeFields, generate };
}

function downloadPdf(blob: Blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url; link.download = 'merged-documents.pdf'; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
