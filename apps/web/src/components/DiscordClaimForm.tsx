'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { buttonPrimary } from '@/lib/styles';

/** The confirm button for linking a Discord account. `claim` is the server action that does it. */
export function DiscordClaimForm({ claim }: { claim: () => Promise<{ ticketId: string } | null> }) {
  const router = useRouter();
  const [isLinking, setIsLinking] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setIsLinking(true);
    const result = await claim().catch(() => null);
    if (!result) {
      setIsLinking(false);
      toast.error('Couldn’t link your Discord account. Reload the page and try again');
      return;
    }
    toast.success('Discord account linked');
    router.push(`/t/${result.ticketId}`);
  }

  return (
    <form onSubmit={handleSubmit}>
      <button type="submit" disabled={isLinking} className={buttonPrimary}>
        {isLinking ? 'Linking…' : 'Link account and view ticket'}
      </button>
    </form>
  );
}
