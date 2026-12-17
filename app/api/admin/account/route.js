import { admin, newToken } from '@/lib/auth';
import { checkLogin, changeCredentials, getAdmin } from '@/lib/store';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const POST = admin(async (request) => {
  const { currentPassword, user, password } = (await request.json()) || {};
  if (!(await checkLogin((await getAdmin()).user, currentPassword))) throw new Error('Current password is wrong.');
  await changeCredentials(user, password);
  return { ok: true, token: await newToken(user) };
});
