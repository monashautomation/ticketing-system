import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@ticketing/db';
import { logger } from '@/lib/logger';
import { bearerToken, personTokenConfig, verifyPersonToken } from '@/lib/personToken';
import { createTicket } from '@/server/tickets';

/**
 * "Report a problem" from the Automation Dashboard, as the signed-in person (their own Authentik
 * token, issued to the dashboard). The ticket is theirs, created exactly as from the app's own
 * form with no group (routed to admins), so the team triages it.
 *   POST /api/dash/v1/tickets { title, description } -> 201 { id, path }
 * 401 bad token, 409 { code: "not_signed_up" } if they've never signed in here, 503 not configured.
 */
const Body = z.object({
  title: z.string().trim().min(3).max(200),
  description: z.string().trim().min(1).max(5000),
});

export async function POST(request: Request) {
  const config = personTokenConfig();
  if (!config) return NextResponse.json({ error: 'not configured' }, { status: 503 });

  const token = bearerToken(request.headers.get('authorization'));
  const sub = token ? await verifyPersonToken(token, config) : null;
  if (!sub) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'invalid input' }, { status: 400 });

  const account = await prisma.account.findFirst({
    where: { providerId: 'authentik', accountId: sub },
    select: { user: { select: { id: true, role: true } } },
  });
  if (!account) {
    return NextResponse.json({ error: 'not signed up', code: 'not_signed_up' }, { status: 409 });
  }

  try {
    const ticket = await createTicket(account.user.id, account.user.role === 'admin' ? 'admin' : 'user', {
      title: parsed.data.title,
      description: parsed.data.description,
    });
    return NextResponse.json({ id: ticket.id, path: `/t/${ticket.id}` }, { status: 201 });
  } catch (err) {
    logger.error(`dashboard ticket create failed for user ${account.user.id}`, err);
    return NextResponse.json({ error: 'unavailable' }, { status: 500 });
  }
}
