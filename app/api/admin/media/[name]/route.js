import fs from 'node:fs';
import path from 'node:path';
import { list, del } from '@vercel/blob';
import { admin } from '@/lib/auth';
import { UPLOAD_DIR, useBlob, useRedis, loadSite, countUsage, deleteImage } from '@/lib/store';
import { SEED_IMAGES } from '@/lib/seedImages';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const DELETE = admin(async (request, { params }) => {
  const name = path.basename((await params).name);
  if (!/\.(png|jpe?g|gif|webp|svg|avif|ico)$/i.test(name)) throw new Error('Invalid file');
  if (SEED_IMAGES.includes(name)) throw new Error('This is one of the starter images bundled with the project and cannot be deleted. Just stop using it.');
  const hay = JSON.stringify(await loadSite());
  if (useBlob) {
    const { blobs } = await list({ prefix: 'uploads/' + name });
    const b = blobs.find((x) => x.pathname === 'uploads/' + name);
    if (!b) throw new Error('Image not found');
    const n = countUsage(hay, b.url);
    if (n && new URL(request.url).searchParams.get('force') !== '1') throw new Error(`This image is used ${n} time(s) on the website.`);
    await del(b.url);
  } else if (useRedis) {
    const n = countUsage(hay, '/uploads/' + name);
    if (n && new URL(request.url).searchParams.get('force') !== '1') throw new Error(`This image is used ${n} time(s) on the website.`);
    await deleteImage(name);
  } else {
    const n = countUsage(hay, '/uploads/' + name);
    if (n && new URL(request.url).searchParams.get('force') !== '1') throw new Error(`This image is used ${n} time(s) on the website.`);
    fs.unlinkSync(path.join(UPLOAD_DIR, name));
  }
  return { ok: true };
});
