'use client';

import { Button } from '@monashautomation/ui/button';
import { SignInCard } from '@monashautomation/ui/sign-in-card';
import { type ReactNode, useEffect, useState } from 'react';
import { authClient } from '@/lib/auth-client';
import { shouldAutoSignIn } from '@/lib/autoSignIn';

function signIn(callbackUrl: string) {
    return authClient.signIn.oauth2({
        providerId: 'authentik',
        callbackURL: callbackUrl,
        // A failed sign-in comes back with ?error, so we show the button instead of looping.
        errorCallbackURL: '/?error=signin',
    });
}

/**
 * The signed-out home page signs in by itself: people already signed in to Monash Automation see
 * "Signing you in…" (never a login form) while Authentik sends them straight back. After signing
 * out, a failed sign-in or a recent attempt (see shouldAutoSignIn), `children` (the usual sign-in
 * page) shows instead. Never used on public pages (status, share links).
 */
export function AutoSignIn({
    callbackUrl,
    autoStart,
    children,
}: {
    callbackUrl: string;
    /** False when the URL says not to (?signedout, ?error), so the first paint is right. */
    autoStart: boolean;
    children: ReactNode;
}) {
    const [signingIn, setSigningIn] = useState(autoStart);
    useEffect(() => {
        if (!autoStart || !shouldAutoSignIn(window.location.search)) {
            setSigningIn(false);
            return;
        }
        void signIn(callbackUrl);
    }, [autoStart, callbackUrl]);

    if (!signingIn) return <>{children}</>;
    return (
        <div className="flex min-h-[70vh] items-center justify-center px-4">
            <SignInCard
                appName="Tickets"
                signingIn
                action={<Button onClick={() => void signIn(callbackUrl)}>Sign in with Monash Automation</Button>}
            />
        </div>
    );
}
