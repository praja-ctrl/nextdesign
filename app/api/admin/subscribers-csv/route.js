import { admin } from '@/lib/auth';
import { getSubs } from '@/lib/store';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const GET = admin(async () => {
  const rows = ['email,date'].concat((await getSubs()).map((s) => `"${s.email.replace(/"/g, '""')}",${s.date}`));
  return new Response(rows.join('\n'), { headers: { 'Content-Type': 'text/csv', 'Content-Disposition': 'attachment; filename="subscribers.csv"' } });
});
