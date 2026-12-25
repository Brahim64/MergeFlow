import type { Metadata } from 'next';
import './globals.css';
import { AuthGate } from '@/features/auth/auth-gate';
import { themeInitScript } from '@/features/theme/theme';
import { AppShell } from '@/features/navigation/app-shell';

export const metadata: Metadata = { title: 'MergeFlow', description: 'Generate documents from CSV data and a PDF template.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning>
    <head><script dangerouslySetInnerHTML={{ __html: themeInitScript }} /></head>
    <body><AuthGate><AppShell>{children}</AppShell></AuthGate></body>
  </html>;
}
