import crypto from 'node:crypto';
import { getAdmin } from './store';

const b64 = (b) => Buffer.from(b).toString('base64url');

export async function signToken(payload) {
  const body = b64(JSON.stringify(payload));
  const mac = crypto.createHmac('sha256', (await getAdmin()).secret).update(body).digest('base64url');
  return body + '.' + mac;
}
export async function verifyToken(token) {
  if (typeof token !== 'string' || !token.includes('.')) return null;
  const [body, mac] = token.split('.');
  const good = crypto.createHmac('sha256', (await getAdmin()).secret).update(body).digest('base64url');
  const a = Buffer.from(mac), b = Buffer.from(good);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try { const p = JSON.parse(Buffer.from(body, 'base64url').toString()); return p.exp > Date.now() ? p : null; } catch (e) { return null; }
}
export const newToken = async (user) => signToken({ u: user, exp: Date.now() + 12 * 3600e3 });

/** Wrap an admin API handler: checks the Bearer token, turns thrown errors into JSON 400s. */
export const admin = (fn) => async (request, ctx) => {
  const m = /^Bearer (.+)$/.exec(request.headers.get('authorization') || '');
  if (!m || !(await verifyToken(m[1]))) return Response.json({ error: 'Please sign in again.' }, { status: 401 });
  try {
    const r = await fn(request, ctx);
    return r instanceof Response ? r : Response.json(r);
  } catch (e) { return Response.json({ error: e.message }, { status: 400 }); }
};

/* tiny in-memory rate limiter (shared across bundles through globalThis) */
const hits = (globalThis.__skHits = globalThis.__skHits || new Map());
export function rateLimit(request, name, max, windowMs) {
  const ip = (request.headers.get('x-forwarded-for') || 'local').split(',')[0].trim();
  const key = name + ':' + ip, now = Date.now();
  const h = hits.get(key) || { n: 0, t: now };
  if (now - h.t > windowMs) { h.n = 0; h.t = now; }
  h.n++; hits.set(key, h);
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v.t > windowMs) hits.delete(k);
  return h.n <= max;
}
export const tooMany = () => Response.json({ error: 'Too many attempts. Please wait a moment and try again.' }, { status: 429 });
