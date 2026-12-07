import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@ticketing/db';
import { sniffImageType } from '@/lib/imageSniff';
import { logger } from '@/lib/logger';
import { bearerToken, personTokenConfig, verifyPersonToken } from '@/lib/personToken';
import { storeTicketImages } from '@/server/attachments';
import { createTicket } from '@/server/tickets';

/**
 * "Report a problem" from the Automation Dashboard, as the signed-in person (their own Authentik
 * token, issued to the dashboard). The ticket is theirs, created exactly as from the app's own
 * form with no group (routed to admins), so the team triages it.
 *   POST /api/dash/v1/tickets { title, description } -> 201 { id, path }
 *   or multipart/form-data: title, description, and up to 4 `image` files (PNG, JPEG, GIF or
 *   WebP, 8 MB each; checked by their bytes), attached to the ticket.
 * 400 invalid input, 401 bad token, 409 { code: "not_signed_up" } if they've never signed in
 * here, 503 not configured.
 */
const Body = z.object({
  title: z.string().trim().min(3).max(200),
  description: z.string().trim().min(1).max(5000),
});

const MAX_IMAGES = 4;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

type Image = { fileName: string; mimeType: string; bytes: Uint8Array };

async function readInput(request: Request): Promise<{ body: unknown; images: Image[] } | { error: string }> {
  const type = request.headers.get('content-type') ?? '';
  if (!type.startsWith('multipart/form-data')) {
    return { body: await request.json().catch(() => null), images: [] };
  }
  const form = await request.formData().catch(() => null);
  if (!form) return { error: 'invalid input' };
  const files = form.getAll('image').filter((f): f is File => f instanceof File);
  if (files.length > MAX_IMAGES) return { error: `at most ${MAX_IMAGES} images` };
  const images: Image[] = [];
  for (const [i, file] of files.entries()) {
    if (file.size > MAX_IMAGE_BYTES) return { error: 'each image must be 8 MB or less' };
    const bytes = new Uint8Array(await file.arrayBuffer());
    const mimeType = sniffImageType(bytes);
    if (!mimeType) return { error: 'images must be PNG, JPEG, GIF or WebP' };
    const ext = mimeType.split('/')[1] === 'jpeg' ? 'jpg' : mimeType.split('/')[1];
    const base = (file.name || `image-${i + 1}`).replace(/\.[^.]*$/, '').slice(0, 100);
    images.push({ fileName: `${base}.${ext}`, mimeType, bytes });
  }
  return { body: { title: form.get('title'), description: form.get('description') }, images };
}

export async function POST(request: Request) {
  const config = personTokenConfig();
  if (!config) return NextResponse.json({ error: 'not configured' }, { status: 503 });

  const token = bearerToken(request.headers.get('authorization'));
  const sub = token ? await verifyPersonToken(token, config) : null;
  if (!sub) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const input = await readInput(request);
  if ('error' in input) return NextResponse.json({ error: input.error }, { status: 400 });
  const parsed = Body.safeParse(input.body);
  if (!parsed.success) return NextResponse.json({ error: 'invalid input' }, { status: 400 });

  const account = await prisma.account.findFirst({
    where: { providerId: 'authentik', accountId: sub },
    select: { user: { select: { id: true, role: true } } },
  });
  if (!account) {
    return NextResponse.json({ error: 'not signed up', code: 'not_signed_up' }, { status: 409 });
  }

  let ticketId: string;
  try {
    const ticket = await createTicket(account.user.id, account.user.role === 'admin' ? 'admin' : 'user', {
      title: parsed.data.title,
      description: parsed.data.description,
    });
    ticketId = ticket.id;
  } catch (err) {
    logger.error(`dashboard ticket create failed for user ${account.user.id}`, err);
    return NextResponse.json({ error: 'unavailable' }, { status: 500 });
  }

  // The ticket exists either way: a storage hiccup shouldn't lose the report itself.
  let imagesSaved = true;
  try {
    await storeTicketImages(ticketId, account.user.id, input.images);
  } catch (err) {
    imagesSaved = false;
    logger.error(`dashboard ticket ${ticketId}: images not stored`, err);
  }
  return NextResponse.json({ id: ticketId, path: `/t/${ticketId}`, imagesSaved }, { status: 201 });
}
