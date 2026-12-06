'use client';

import { LogIn } from 'lucide-react';
import { useEffect } from 'react';
import { authClient } from '@/lib/auth-client';
import { shouldAutoSignIn } from '@/lib/autoSignIn';
import { buttonPrimary, buttonPrimaryLg } from '@/lib/styles';

export function SignInButton({
  size = 'sm',
  callbackUrl = '/',
  auto = false,
}: {
  size?: 'sm' | 'lg';
  callbackUrl?: string;
  /** Start sign-in by itself (the signed-out home page), so people already signed in to
   * Monash Automation go straight through. Never on public pages (status, share links). */
  auto?: boolean;
}) {
  const onClick = () =>
    authClient.signIn.oauth2({
      providerId: 'authentik',
      callbackURL: callbackUrl,
      // A failed sign-in comes back with ?error, so we show the button instead of looping.
      errorCallbackURL: '/?error=signin',
    });

  useEffect(() => {
    if (auto && shouldAutoSignIn(window.location.search)) void onClick();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on arrival
  }, [auto]);

  if (size === 'lg') {
    return (
      <button className={buttonPrimaryLg} onClick={onClick}>
        <LogIn className="h-4 w-4" />
        Sign in with Authentik
      </button>
    );
  }

  return (
    <button className={buttonPrimary} onClick={onClick}>
      Sign in with Authentik
    </button>
  );
}
