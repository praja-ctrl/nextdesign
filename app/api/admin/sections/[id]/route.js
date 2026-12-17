import { admin } from '@/lib/auth';
import { updateSection, deleteSection } from '@/lib/store';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const PUT = admin(async (request, { params }) => await updateSection((await params).id, await request.json()));
export const DELETE = admin(async (request, { params }) => { await deleteSection((await params).id); return { ok: true }; });
