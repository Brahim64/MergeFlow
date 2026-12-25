'use client';

import { useRef, useState } from 'react';
import { fetchAuthSession } from 'aws-amplify/auth';
import { useAuthStatus } from '@/features/auth/auth-gate';
import { parseCsv } from '@/lib/csv';
import type { FieldPlacement } from '@/lib/types';
import { MAX_CSV_BYTES, MAX_PDF_BYTES } from '@/lib/generation-limits';
import { saveBatch } from '@/features/document-storage/save-batch';

export function useDocumentWorkspace() {
  const authStatus = useAuthStatus();
  const [csv, setCsv] = useState<File | null>(null);
  const [pdf, setPdf] = useState<File | null>(null);
  const [fields, setFields] = useState<FieldPlacement[]>([]);
  const [columns, setColumns] = useState<string[]>([]);
  const [sample, setSample] = useState<Record<string, string>>({});
  const [count, setCount] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sampleLoading, setSampleLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [storageMessage, setStorageMessage] = useState('');
  const csvReadVersion = useRef(0);

  async function readCsv(file?: File) {
    const version = ++csvReadVersion.current;
    setError(''); setDone(false); setStorageMessage(''); setCsv(null); setFields([]); setColumns([]); setCount(0);
    if (!file) return;
    if (file.size > MAX_CSV_BYTES) { setError('CSV files must be 5 MB or smaller.'); return; }
    try {
      const { columns, rows } = parseCsv(await file.text());
      if (version !== csvReadVersion.current) return;
      if (columns.length > 100) throw new Error('A maximum of 100 columns is supported.');
      setColumns(columns); setSample(rows[0]); setCount(rows.length); setCsv(file);
    } catch (error) {
      if (version === csvReadVersion.current) setError(error instanceof Error ? error.message : 'Unable to read CSV.');
    }
  }
  async function loadSample() {
    setSampleLoading(true);
    setError(''); setDone(false); setStorageMessage('');
    try {
      const [csvResponse, pdfResponse] = await Promise.all([
        fetch('/examples/students.csv'),
        fetch('/examples/template.pdf'),
      ]);
      if (!csvResponse.ok || !pdfResponse.ok) {
        throw new Error('Unable to load the sample files. Please try again.');
      }
      const [csvBlob, pdfBlob] = await Promise.all([csvResponse.blob(), pdfResponse.blob()]);
      const csvFile = new File([csvBlob], 'students.csv', { type: 'text/csv' });
      const pdfFile = new File([pdfBlob], 'template.pdf', { type: 'application/pdf' });
      selectPdf(pdfFile);
      await readCsv(csvFile);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unable to load the sample files.');
    } finally {
      setSampleLoading(false);
    }
  }
  function selectPdf(file?: File) {
    setStorageMessage('');
    if (file && file.size > MAX_PDF_BYTES) {
      setPdf(null); setFields([]); setDone(false); setError('PDF files must be 15 MB or smaller.');
      return;
    }
    setPdf(file ?? null); setFields([]); setDone(false); setError('');
  }
  function changeFields(next: FieldPlacement[]) {
    setFields(next); setDone(false);
  }
  async function generate() {
    if (!csv || !pdf || !fields.length) return;
    setBusy(true); setError(''); setDone(false); setStorageMessage('');
    try {
      const body = new FormData();
      body.set('csv', csv); body.set('pdf', pdf); body.set('mapping', JSON.stringify(fields));
      const token = authStatus === 'signedIn'
        ? (await fetchAuthSession()).tokens?.accessToken.toString()
        : undefined;
      if (authStatus === 'signedIn' && !token) throw new Error('Please sign in again.');
      const response = await fetch('/api/generate', {
        method: 'POST', body, headers: token ? { Authorization: 'Bearer ' + token } : undefined,
      });
      if (!response.ok) {
        const data: { error?: string } = await response.json().catch(() => ({}));
        throw new Error(data.error || 'Generation failed. Please try again.');
      }
      const generated = await response.blob();
      downloadPdf(generated);
      setDone(true);
      if (authStatus === 'signedIn') {
        try {
          await saveBatch(csv, pdf, generated);
          setStorageMessage('Your files were saved to your private AWS storage.');
        } catch (error) {
          setStorageMessage(error instanceof Error ? error.message : 'Your PDF was downloaded, but files could not be saved to AWS.');
        }
      }
    } catch (error) { setError(error instanceof Error ? error.message : 'Generation failed.'); }
    finally { setBusy(false); }
  }
  return { csv, pdf, fields, columns, sample, count, error, busy, sampleLoading, done, storageMessage, readCsv, selectPdf, changeFields, loadSample, generate };
}

function downloadPdf(blob: Blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url; link.download = 'merged-documents.pdf'; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
