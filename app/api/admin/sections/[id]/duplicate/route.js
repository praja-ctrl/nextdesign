import { admin } from '@/lib/auth';
import { duplicateSection } from '@/lib/store';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const POST = admin(async (request, { params }) => await duplicateSection((await params).id));
