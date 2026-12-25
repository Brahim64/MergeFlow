'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FileStack, Layers3, LayoutDashboard } from 'lucide-react';
import { AuthControls } from '@/features/auth/auth-gate';
import { ThemeToggle } from '@/features/theme/theme-toggle';

const links = [
  { href: '/', label: 'Workspace', icon: LayoutDashboard },
  { href: '/my-documents', label: 'My Documents', icon: FileStack },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return <div className="min-h-screen">
    <header className="flex min-h-20 items-center justify-between gap-3 border-b bg-card px-4 sm:px-6">
      <Link href="/" className="flex shrink-0 items-center gap-3 text-xl font-semibold tracking-tight">
        <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground"><Layers3 className="size-5" /></span>
        MergeFlow
      </Link>
      <div className="flex items-center gap-2 sm:gap-3"><ThemeToggle /><AuthControls /></div>
    </header>
    <div className="flex min-h-[calc(100vh-5rem)] flex-col md:flex-row">
      <aside className="shrink-0 border-b bg-card p-3 md:w-56 md:border-r md:border-b-0 md:p-4">
        <nav aria-label="Main navigation" className="flex gap-2 md:flex-col">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return <Link key={href} href={href} aria-current={active ? 'page' : undefined}
              className={'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring ' +
                (active ? 'bg-secondary text-secondary-foreground' : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground')}>
              <Icon className="size-4 shrink-0" />{label}
            </Link>;
          })}
        </nav>
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  </div>;
}
