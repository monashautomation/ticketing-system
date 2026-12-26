const SIGNED_OUT_MESSAGE = 'You’re signed out. Sign in and try again';
export const OFFLINE_MESSAGE = 'Couldn’t reach the server. Check your connection and try again';

export type WriteResult<T> = { ok: true; data: T } | { ok: false; error: string; body: unknown };

/**
 * Sends a write and says whether the server confirmed it, so callers only show "saved" after a
 * real yes. Never throws: a dropped connection is a failure like any other, with a message to show.
 * `fallback` is what to say when the server gives no reason a person could act on.
 */
export async function sendWrite<T = unknown>(
  url: string,
  method: 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  payload: unknown,
  fallback: string,
): Promise<WriteResult<T>> {
  let res: Response;
  try {
    res = await fetch(
      url,
      payload === undefined
        ? { method }
        : { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) },
    );
  } catch {
    return { ok: false, error: OFFLINE_MESSAGE, body: null };
  }
  const body = (await res.json().catch(() => null)) as { success?: boolean; data?: T; error?: unknown } | null;
  if (res.ok && body?.success !== false) return { ok: true, data: body?.data as T };
  return { ok: false, error: reasonFrom(res.status, body?.error, fallback), body };
}

function reasonFrom(status: number, error: unknown, fallback: string): string {
  if (status === 401) return SIGNED_OUT_MESSAGE;
  // handleApiError's catch-alls name no cause, so the caller's own words are clearer.
  if (status >= 500 || typeof error !== 'string' || error === 'Invalid request') return fallback;
  return error;
}
