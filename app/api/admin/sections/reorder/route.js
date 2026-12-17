import { admin } from '@/lib/auth';
import { reorder } from '@/lib/store';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const POST = admin(async (request) => { await reorder((await request.json()).ids); return { ok: true }; });
