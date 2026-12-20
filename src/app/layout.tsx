import type { Metadata } from 'next';
import './globals.css';
import { AuthGate } from '@/features/auth/auth-gate';

export const metadata: Metadata = { title: 'MergeFlow', description: 'Generate documents from CSV data and a PDF template.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><AuthGate>{children}</AuthGate></body></html>;
}
