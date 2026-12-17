import { useRedis, useBlob, loadSite } from '@/lib/store';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Open /api/health on your deployment to see whether storage is connected (no secrets shown). */
export async function GET() {
  const out = { vercel: !!process.env.VERCEL, redisConfigured: useRedis, blobConfigured: useBlob, adminPasswordEnv: !!process.env.ADMIN_PASSWORD };
  try { const s = await loadSite(); out.sections = s.sections.length; out.storage = useRedis ? 'ok (redis)' : process.env.VERCEL ? 'NOT CONNECTED – add Upstash Redis in the Vercel Storage tab, then redeploy' : 'ok (local files)'; }
  catch (e) { out.storage = 'ERROR: ' + e.message; }
  return Response.json(out);
}
