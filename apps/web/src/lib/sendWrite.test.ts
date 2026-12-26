import { afterEach, describe, expect, it, vi } from 'vitest';
import { sendWrite } from './sendWrite';

function respond(status: number, body: unknown) {
  const fetchMock = vi.fn(async () => new Response(body === undefined ? null : JSON.stringify(body), { status }));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => vi.unstubAllGlobals());

describe('sendWrite', () => {
  it('returns the data once the server confirms', async () => {
    const fetchMock = respond(200, { success: true, data: { id: 't1' } });
    expect(await sendWrite('/api/tags', 'POST', { name: 'CAD' }, 'Couldn’t add the tag')).toEqual({
      ok: true,
      data: { id: 't1' },
    });
    expect(fetchMock).toHaveBeenCalledWith('/api/tags', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"name":"CAD"}',
    });
  });

  it('counts an empty success as confirmed', async () => {
    respond(204, undefined);
    expect((await sendWrite('/x', 'DELETE', undefined, 'no')).ok).toBe(true);
  });

  it('fails when a 200 says success: false', async () => {
    respond(200, { success: false, error: 'Group is in use' });
    expect(await sendWrite('/x', 'DELETE', undefined, 'no')).toMatchObject({ ok: false, error: 'Group is in use' });
  });

  it.each([
    [403, { error: 'Cannot cc yourself on a ticket' }, 'Cannot cc yourself on a ticket'],
    [400, { error: 'Invalid request', details: {} }, 'Couldn’t save'],
    [500, { error: 'Internal server error' }, 'Couldn’t save'],
    [502, undefined, 'Couldn’t save'],
    [401, { error: 'Unauthorized' }, 'You’re signed out. Sign in and try again'],
  ])('explains a %i in plain words', async (status, body, error) => {
    respond(status, body);
    expect(await sendWrite('/x', 'PATCH', {}, 'Couldn’t save')).toMatchObject({ ok: false, error });
  });

  it('reports a dropped connection instead of throwing', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    const result = await sendWrite('/x', 'PATCH', {}, 'Couldn’t save');
    expect(result).toMatchObject({ ok: false, error: expect.stringContaining('Couldn’t reach the server') });
  });
});
