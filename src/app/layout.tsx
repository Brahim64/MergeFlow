import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = { title: 'MergeFlow', description: 'Generate documents from CSV data and a PDF template.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
