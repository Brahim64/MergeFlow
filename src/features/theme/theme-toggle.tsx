'use client';

import { useEffect } from 'react';
import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { themeStorageKey } from './theme';

export function ThemeToggle() {
  useEffect(() => {
    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
    const syncTheme = () => {
      try {
        const saved = localStorage.getItem(themeStorageKey);
        if (saved === 'dark' || saved === 'light') {
          document.documentElement.classList.toggle('dark', saved === 'dark');
          return;
        }
      } catch {
        // Storage may be unavailable; follow the system theme.
      }
      document.documentElement.classList.toggle('dark', systemTheme.matches);
    };
    syncTheme();
    systemTheme.addEventListener('change', syncTheme);
    window.addEventListener('storage', syncTheme);
    return () => {
      systemTheme.removeEventListener('change', syncTheme);
      window.removeEventListener('storage', syncTheme);
    };
  }, []);

  function toggleTheme() {
    const dark = !document.documentElement.classList.contains('dark');
    document.documentElement.classList.toggle('dark', dark);
    try {
      localStorage.setItem(themeStorageKey, dark ? 'dark' : 'light');
    } catch {
      // The selected theme still applies for this page.
    }
  }

  return <Button type="button" variant="outline" size="icon" onClick={toggleTheme}
    aria-label="Toggle light and dark theme" title="Toggle light and dark theme">
    <Moon className="size-4 dark:hidden" />
    <Sun className="hidden size-4 dark:block" />
  </Button>;
}
