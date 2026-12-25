'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { fetchAuthSession, signInWithRedirect } from 'aws-amplify/auth';
import { Hub } from 'aws-amplify/utils';
import { LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { authConfigured } from './amplify-client';
import { UserProfile } from './user-profile';

type AuthStatus = 'loading' | 'signedIn' | 'signedOut';
const AuthContext = createContext<AuthStatus>('loading');
export const useAuthStatus = () => useContext(AuthContext);

export function AuthGate({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>(authConfigured ? 'loading' : 'signedOut');
  useEffect(() => {
    if (!authConfigured) return;
    let mounted = true;
    async function refresh() {
      try {
        const session = await fetchAuthSession();
        if (mounted) setStatus(session.tokens?.accessToken ? 'signedIn' : 'signedOut');
      } catch {
        if (mounted) setStatus('signedOut');
      }
    }
    const unsubscribe = Hub.listen('auth', ({ payload }) => {
      if (payload.event === 'signedIn' || payload.event === 'signInWithRedirect') void refresh();
      if (payload.event === 'signedOut' || payload.event === 'tokenRefresh_failure' ||
          payload.event === 'signInWithRedirect_failure') setStatus('signedOut');
    });
    void refresh();
    return () => { mounted = false; unsubscribe(); };
  }, []);
  return <AuthContext.Provider value={status}>{children}</AuthContext.Provider>;
}

export function AuthControls() {
  const status = useAuthStatus();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function login(google: boolean) {
    setError(''); setBusy(true);
    try {
      await signInWithRedirect(google ? { provider: 'Google' } : undefined);
    } catch {
      setError('Could not start sign-in. Please try again.');
      setBusy(false);
    }
  }
  if (status === 'signedIn') return <UserProfile />;
  return <div className="relative">
    <Button variant="outline" size="sm" aria-expanded={open} onClick={() => setOpen(!open)}><LogIn className="size-4" /> Sign in</Button>
    {open && <div className="absolute right-0 z-20 mt-2 grid w-60 gap-2 rounded-xl border bg-card p-3 shadow-lg">
      {!authConfigured ? <p role="alert" className="text-sm text-destructive">
        Sign-in is unavailable. The app needs its Cognito settings configured before deployment.
      </p> : status === 'loading' ? <p className="text-sm text-muted-foreground">Checking your session…</p> : <>
        <Button disabled={busy} onClick={() => void login(true)}>Continue with Google</Button>
        <Button variant="outline" disabled={busy} onClick={() => void login(false)}>Sign in with email</Button>
      </>}
    </div>}
    {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
  </div>;
}
