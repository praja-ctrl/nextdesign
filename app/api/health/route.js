import { useRedis, useBlob, imageMode, loadSite } from '@/lib/store';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Open /api/health on your deployment to see whether storage is connected (no secrets shown). */
export async function GET() {
  const out = { vercel: !!process.env.VERCEL, redisConfigured: useRedis, blobConfigured: useBlob, imageStorage: imageMode, adminPasswordEnv: !!process.env.ADMIN_PASSWORD };
  try { const s = await loadSite(); out.sections = s.sections.length; out.storage = useRedis ? 'ok (redis)' : process.env.VERCEL ? 'NOT CONNECTED – connect a Redis database in the Vercel Storage tab (REDIS_URL), then redeploy' : 'ok (local files)'; }
  catch (e) { out.storage = 'ERROR: ' + e.message; }
  return Response.json(out);
}
