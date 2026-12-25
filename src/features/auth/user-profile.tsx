'use client';

import { useEffect, useState } from 'react';
import { fetchAuthSession, fetchUserAttributes, signOut } from 'aws-amplify/auth';
import { LoaderCircle, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';

type Profile = { name: string; picture?: string };

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

export function UserProfile() {
  const [profile, setProfile] = useState<Profile>({ name: 'Your account' });
  const [loading, setLoading] = useState(true);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    async function loadProfile() {
      const [session, attributes] = await Promise.allSettled([fetchAuthSession(), fetchUserAttributes()]);
      if (!mounted) return;
      const claims: Record<string, unknown> = session.status === 'fulfilled' ? session.value.tokens?.idToken?.payload ?? {} : {};
      const attrs: Record<string, string | undefined> = attributes.status === 'fulfilled' ? attributes.value : {};
      const name = text(attrs.name) || text(claims.name) ||
        [text(attrs.given_name) || text(claims.given_name), text(attrs.family_name) || text(claims.family_name)].filter(Boolean).join(' ') ||
        text(attrs.email) || text(claims.email) || 'Your account';
      const picture = text(attrs.picture) || text(claims.picture);
      setProfile({ name, picture: /^https:\/\//i.test(picture) ? picture : undefined });
      setLoading(false);
    }
    void loadProfile();
    return () => { mounted = false; };
  }, []);

  async function logout() {
    setError(''); setBusy(true);
    try { await signOut(); }
    catch { setError('Could not sign out. Please try again.'); }
    finally { setBusy(false); }
  }

  const initials = profile.name.split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase()).join('');
  return <div className="flex items-center gap-2">
    {loading
      ? <span role="status" aria-label="Loading profile" className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary text-secondary-foreground">
          <LoaderCircle className="size-5 animate-spin motion-reduce:animate-none" />
        </span>
      : profile.picture && !imageFailed
      ? <span className="relative grid size-10 shrink-0 place-items-center rounded-full bg-secondary">
          {!imageLoaded && <LoaderCircle role="status" aria-label="Loading profile picture" className="size-5 animate-spin motion-reduce:animate-none" />}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={profile.picture} alt="" referrerPolicy="no-referrer" onLoad={() => setImageLoaded(true)}
            onError={() => setImageFailed(true)}
            className={'absolute inset-0 size-10 rounded-full border object-cover ' + (imageLoaded ? 'opacity-100' : 'opacity-0')} />
        </span>
      : <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary text-sm font-semibold text-secondary-foreground">{initials}</span>}
    <div className="grid min-w-0 gap-0.5">
      <span className="max-w-36 truncate text-sm font-semibold sm:max-w-56" title={loading ? undefined : profile.name}>
        {loading ? 'Loading profile…' : profile.name}
      </span>
      <Button variant="ghost" size="sm" className="h-auto justify-start px-0 py-0 text-xs text-muted-foreground"
        disabled={busy} onClick={() => void logout()}><LogOut className="size-3" /> Sign out</Button>
      {error && <span role="alert" className="text-xs text-destructive">{error}</span>}
    </div>
  </div>;
}
