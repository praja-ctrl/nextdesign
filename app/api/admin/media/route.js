import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { put, list } from '@vercel/blob';
import { admin } from '@/lib/auth';
import { UPLOAD_DIR, useBlob, loadSite, countUsage } from '@/lib/store';
import { SEED_IMAGES } from '@/lib/seedImages';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const IMG = /\.(png|jpe?g|gif|webp|svg|avif|ico)$/i;
const MAX_MB = process.env.VERCEL ? 4 : 10; // Vercel functions accept request bodies up to 4.5 MB

export const GET = admin(async () => {
  const hay = JSON.stringify(await loadSite());
  let stored = [];
  if (useBlob) {
    const { blobs } = await list({ prefix: 'uploads/', limit: 1000 });
    stored = blobs.map((b) => ({ name: b.pathname.replace(/^uploads\//, ''), url: b.url, size: b.size, time: +new Date(b.uploadedAt) }));
  } else if (fs.existsSync(UPLOAD_DIR)) {
    stored = fs.readdirSync(UPLOAD_DIR).filter((f) => IMG.test(f)).map((f) => {
      const st = fs.statSync(path.join(UPLOAD_DIR, f));
      return { name: f, url: '/uploads/' + f, size: st.size, time: st.mtimeMs };
    });
  }
  stored.sort((a, b) => b.time - a.time);
  const seeds = SEED_IMAGES.map((n) => ({ name: n, url: '/uploads/' + n, size: 0, time: 0, bundled: true }));
  return [...stored, ...seeds].map((i) => ({ ...i, used: countUsage(hay, i.url) }));
});

export const POST = admin(async (request) => {
  const form = await request.formData();
  const files = form.getAll('files').filter((f) => typeof f === 'object' && f.name).slice(0, 20);
  if (process.env.VERCEL && !useBlob) throw new Error('Image storage is not set up. In Vercel, add a Blob store (Storage tab) to this project and redeploy.');
  const out = [];
  for (const file of files) {
    if (!IMG.test(file.name)) throw new Error('Only image files are allowed');
    if (file.size > MAX_MB * 1024 * 1024) throw new Error(`Images must be under ${MAX_MB} MB`);
    const ext = path.extname(file.name).toLowerCase();
    const base = path.basename(file.name, ext).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'image';
    const name = `${base}-${crypto.randomBytes(3).toString('hex')}${ext}`;
    if (useBlob) {
      const b = await put('uploads/' + name, file, { access: 'public', addRandomSuffix: false, contentType: file.type || undefined });
      out.push({ name, url: b.url });
    } else {
      fs.mkdirSync(UPLOAD_DIR, { recursive: true });
      fs.writeFileSync(path.join(UPLOAD_DIR, name), Buffer.from(await file.arrayBuffer()));
      out.push({ name, url: '/uploads/' + name });
    }
  }
  return out;
});
