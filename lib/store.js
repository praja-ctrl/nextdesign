// Storage layer.
//  • Documents (site content, admin login, subscribers):
//      - Upstash Redis REST (Vercel Marketplace)  when KV_REST_API_URL/TOKEN or UPSTASH_REDIS_REST_URL/TOKEN are set
//      - otherwise JSON files in ./data (local development / your own server)
//  • Uploaded images:
//      - Vercel Blob when BLOB_READ_WRITE_TOKEN is set, otherwise ./data/uploads on disk
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { cache } from 'react';
import { SECTION_TYPES, SEED_ORDER } from './schemas';

export const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), 'data');
export const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(DATA_DIR, 'uploads');
const REDIS_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
export const useRedis = !!(REDIS_URL && REDIS_TOKEN);
export const useBlob = !!process.env.BLOB_READ_WRITE_TOKEN;

async function redis(cmd) {
  const r = await fetch(REDIS_URL, { method: 'POST', headers: { Authorization: 'Bearer ' + REDIS_TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(cmd), cache: 'no-store' });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error('Storage error: ' + (j.error || r.status));
  return j.result;
}
function needStorage() {
  if (process.env.VERCEL && !useRedis)
    throw new Error('Storage is not set up. In Vercel, add an Upstash Redis database (Storage tab) to this project and redeploy.');
}
const fileFor = (name) => path.join(DATA_DIR, name + '.json');
async function readDoc(name, fallback) {
  needStorage();
  if (useRedis) { const v = await redis(['GET', 'sk:' + name]); return v ? JSON.parse(v) : fallback; }
  try { return JSON.parse(fs.readFileSync(fileFor(name), 'utf8')); } catch (e) { return fallback; }
}
async function writeDoc(name, obj) {
  needStorage();
  if (useRedis) { await redis(['SET', 'sk:' + name, JSON.stringify(obj)]); return; }
  const file = fileFor(name);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + '.' + process.pid + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 2));
  fs.renameSync(tmp, file);
}

const uid = () => crypto.randomBytes(5).toString('hex');

/* ------------------------------------------------ validation / coercion */
export function clean(fields, data, depth = 0) {
  const out = {};
  data = data && typeof data === 'object' ? data : {};
  for (const f of fields) {
    let v = data[f.key];
    switch (f.type) {
      case 'toggle': out[f.key] = v === true || v === 'true' || v === 1; break;
      case 'number': {
        if (v === '' || v === null || v === undefined) out[f.key] = '';
        else { const n = Number(v); out[f.key] = Number.isFinite(n) ? n : ''; }
        break;
      }
      case 'list': {
        const arr = Array.isArray(v) ? v : [];
        out[f.key] = depth > 4 ? [] : arr.slice(0, 500).map((it) => clean(f.fields, it, depth + 1));
        break;
      }
      default: out[f.key] = v === undefined || v === null ? '' : String(v).slice(0, 200000);
    }
  }
  return out;
}

/* --------------------------------------------------------------- site */
export function defaultSettings() {
  return {
    siteTitle: 'Skyline Properties – Live Above the Skyline',
    metaDescription: 'Luxury residences in prime locations. Elevated living, unmatched views.',
    favicon: '/uploads/logo.png',
    primaryColor: '#0960e1', darkColor: '#0b193c', mutedColor: '#5b6a8a', backgroundColor: '#f6f8fd',
    fontFamily: 'Plus Jakarta Sans',
    headCode: '', customCss: '',
  };
}
function makeSection(type, anchor) {
  return { id: uid(), type, visible: true, anchor: anchor || '', data: SECTION_TYPES[type].defaults() };
}
export async function loadSite() {
  let site = await readDoc('site', null);
  if (!site || !Array.isArray(site.sections)) {
    site = { settings: defaultSettings(), sections: SEED_ORDER.map(([t, a]) => makeSection(t, a)) };
    await writeDoc('site', site);
  }
  site.settings = Object.assign(defaultSettings(), site.settings || {});
  return site;
}
/** One read per request for the public pages (layout + page share it). */
export const getSiteCached = cache(loadSite);
const saveSite = (site) => writeDoc('site', site);

export async function addSection(type, index) {
  if (!SECTION_TYPES[type]) throw new Error('Unknown section type');
  const site = await loadSite(); const s = makeSection(type, '');
  if (Number.isInteger(index) && index >= 0 && index <= site.sections.length) site.sections.splice(index, 0, s);
  else site.sections.push(s);
  await saveSite(site); return s;
}
export async function updateSection(id, body) {
  const site = await loadSite(); const s = site.sections.find((x) => x.id === id);
  if (!s) throw new Error('Section not found');
  if (body.data !== undefined) s.data = clean(SECTION_TYPES[s.type].fields, body.data);
  if (body.anchor !== undefined) s.anchor = String(body.anchor).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 60);
  if (body.visible !== undefined) s.visible = !!body.visible;
  await saveSite(site); return s;
}
export async function deleteSection(id) {
  const site = await loadSite(); const i = site.sections.findIndex((s) => s.id === id);
  if (i < 0) throw new Error('Section not found');
  site.sections.splice(i, 1); await saveSite(site);
}
export async function duplicateSection(id) {
  const site = await loadSite(); const i = site.sections.findIndex((s) => s.id === id);
  if (i < 0) throw new Error('Section not found');
  const src = site.sections[i];
  const copy = { id: uid(), type: src.type, visible: src.visible, anchor: '', data: JSON.parse(JSON.stringify(src.data)) };
  site.sections.splice(i + 1, 0, copy); await saveSite(site); return copy;
}
export async function reorder(ids) {
  if (!Array.isArray(ids)) throw new Error('ids required');
  const site = await loadSite(); const map = new Map(site.sections.map((s) => [s.id, s]));
  const next = ids.filter((id) => map.has(id)).map((id) => map.get(id));
  for (const s of site.sections) if (!ids.includes(s.id)) next.push(s);
  site.sections = next; await saveSite(site);
}
export async function updateSettings(body) {
  const site = await loadSite(); const d = defaultSettings();
  for (const k of Object.keys(d)) if (body[k] !== undefined) site.settings[k] = String(body[k]).slice(0, 100000);
  await saveSite(site); return site.settings;
}
/** How many times an image URL is used in the site content (haystack = JSON.stringify(site)). */
export const countUsage = (hay, url) => hay.split(JSON.stringify(url).slice(1, -1)).length - 1;

/* -------------------------------------------------------------- admin */
const hashPw = (pw, salt) => crypto.scryptSync(pw, salt, 64).toString('hex');
export async function getAdmin() {
  let a = await readDoc('admin', null);
  if (!a) {
    // First start. On a public deployment set ADMIN_USER / ADMIN_PASSWORD in the environment.
    const salt = crypto.randomBytes(16).toString('hex');
    a = { user: process.env.ADMIN_USER || 'admin', salt, hash: hashPw(process.env.ADMIN_PASSWORD || 'admin123', salt),
      secret: crypto.randomBytes(32).toString('hex'), defaultPassword: !process.env.ADMIN_PASSWORD };
    await writeDoc('admin', a);
  }
  return a;
}
export async function checkLogin(user, pw) {
  const a = await getAdmin();
  if (typeof user !== 'string' || typeof pw !== 'string') return false;
  const h = Buffer.from(hashPw(pw, a.salt), 'hex'); const b = Buffer.from(a.hash, 'hex');
  return user === a.user && crypto.timingSafeEqual(h, b);
}
export async function changeCredentials(user, pw) {
  if (!user || String(user).length < 3) throw new Error('Username must be at least 3 characters');
  if (!pw || String(pw).length < 8) throw new Error('Password must be at least 8 characters');
  const a = await getAdmin();
  a.user = String(user); a.salt = crypto.randomBytes(16).toString('hex');
  a.hash = hashPw(String(pw), a.salt); a.defaultPassword = false;
  a.secret = crypto.randomBytes(32).toString('hex'); // invalidates old tokens
  await writeDoc('admin', a);
}

/* -------------------------------------------------------- subscribers */
export const getSubs = () => readDoc('subscribers', []);
export async function addSub(email) {
  email = String(email || '').trim().toLowerCase();
  if (!/^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/.test(email)) throw new Error('Please enter a valid e-mail address');
  const subs = await getSubs();
  if (!subs.find((s) => s.email === email)) { subs.push({ email, date: new Date().toISOString() }); await writeDoc('subscribers', subs); }
}
export async function deleteSub(email) { await writeDoc('subscribers', (await getSubs()).filter((s) => s.email !== email)); }
