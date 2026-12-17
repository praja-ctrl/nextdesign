import { admin } from '@/lib/auth';
import { loadSite, getAdmin } from '@/lib/store';
import { SECTION_TYPES } from '@/lib/schemas';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const GET = admin(async () => {
  const types = {};
  for (const [k, v] of Object.entries(SECTION_TYPES)) types[k] = { label: v.label, icon: v.icon, description: v.description, fields: v.fields };
  const site = await loadSite(); const a = await getAdmin();
  return { types, sections: site.sections, settings: site.settings, user: a.user, defaultPassword: !!a.defaultPassword };
});
