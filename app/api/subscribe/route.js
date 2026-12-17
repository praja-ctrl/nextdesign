import { addSub } from '@/lib/store';
import { rateLimit, tooMany } from '@/lib/auth';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request) {
  if (!rateLimit(request, 'sub', 10, 600e3)) return tooMany();
  try { const b = await request.json(); await addSub(b && b.email); return Response.json({ ok: true }); }
  catch (e) { return Response.json({ error: e.message }, { status: 400 }); }
}
