import { checkLogin, getAdmin } from '@/lib/store';
import { newToken, rateLimit, tooMany } from '@/lib/auth';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request) {
  if (!rateLimit(request, 'login', 8, 300e3)) return tooMany();
  const { user, password } = (await request.json().catch(() => ({}))) || {};
  try {
    if (!(await checkLogin(user, password))) return Response.json({ error: 'Wrong username or password.' }, { status: 401 });
    return Response.json({ token: await newToken(user), defaultPassword: !!(await getAdmin()).defaultPassword, user });
  } catch (e) { return Response.json({ error: e.message }, { status: 500 }); }
}
