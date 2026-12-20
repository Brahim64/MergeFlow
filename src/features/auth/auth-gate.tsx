'use client';

import { useEffect, useState } from 'react';
import { fetchAuthSession, signInWithRedirect, signOut } from 'aws-amplify/auth';
import { Hub } from 'aws-amplify/utils';
import { Layers3, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { authConfigured } from './amplify-client';

export function AuthGate({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<'loading' | 'signedIn' | 'signedOut'>('loading');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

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
      if (payload.event === 'signedIn' || payload.event === 'signInWithRedirect') {
        setBusy(false);
        void refresh();
      } else if (payload.event === 'signedOut' || payload.event === 'tokenRefresh_failure') {
        setStatus('signedOut');
        setBusy(false);
      } else if (payload.event === 'signInWithRedirect_failure') {
        setError('Sign-in could not be completed. Please try again.');
        setBusy(false);
        setStatus('signedOut');
      }
    });
    void refresh();
    return () => { mounted = false; unsubscribe(); };
  }, []);

  async function login(google: boolean) {
    setError(''); setBusy(true);
    try {
      await signInWithRedirect(google ? { provider: 'Google' } : undefined);
    } catch {
      setError('Could not start sign-in. Please try again.');
      setBusy(false);
    }
  }

  if (!authConfigured) return <AuthMessage>Authentication is not configured. Set the Cognito user pool, client ID, managed login hostname and redirect URL.</AuthMessage>;
  if (status === 'loading') return <AuthMessage>Loading your session…</AuthMessage>;
  if (status === 'signedIn') return <>{children}</>;

  return <main className="grid min-h-screen place-items-center px-4 py-10">
    <Card className="w-full max-w-sm">
      <CardHeader>
        <span className="mb-2 grid size-11 place-items-center rounded-xl bg-primary text-primary-foreground"><Layers3 className="size-5" /></span>
        <CardTitle>Sign in to MergeFlow</CardTitle>
        <CardDescription>Access your document workspace.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        <Button disabled={busy} onClick={() => void login(true)}>Continue with Google</Button>
        <Button variant="outline" disabled={busy} onClick={() => void login(false)}>Sign in with email</Button>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      </CardContent>
    </Card>
  </main>;
}

function AuthMessage({ children }: { children: React.ReactNode }) {
  return <main className="grid min-h-screen place-items-center p-6 text-sm text-muted-foreground">{children}</main>;
}

export function SignOutButton() {
  const [error, setError] = useState('');
  async function logout() {
    try { await signOut(); }
    catch { setError('Could not sign out. Please try again.'); }
  }
  return <div className="flex items-center gap-2">
    {error && <span role="alert" className="text-xs text-destructive">{error}</span>}
    <Button variant="outline" size="sm" onClick={() => void logout()}><LogOut className="size-4" /> Sign out</Button>
  </div>;
}
