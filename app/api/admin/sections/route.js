import { admin } from '@/lib/auth';
import { addSection } from '@/lib/store';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const POST = admin(async (request) => {
  const b = await request.json();
  return await addSection(b.type, Number.isInteger(b.index) ? b.index : undefined);
});
