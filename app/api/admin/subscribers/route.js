import { admin } from '@/lib/auth';
import { getSubs, deleteSub } from '@/lib/store';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const GET = admin(async () => await getSubs());
export const DELETE = admin(async (request) => { await deleteSub(new URL(request.url).searchParams.get('email')); return { ok: true }; });
