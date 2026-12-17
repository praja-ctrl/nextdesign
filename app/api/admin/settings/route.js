import { admin } from '@/lib/auth';
import { updateSettings } from '@/lib/store';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const PUT = admin(async (request) => await updateSettings((await request.json()) || {}));
