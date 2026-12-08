import { db } from '../../../../lib/db';
import { readBody, redirectTo, sameOrigin } from '../../../../lib/request';

const fail = (code: string) => redirectTo('/admin?error=' + code);

export async function POST(request: Request) {
  if (!sameOrigin(request)) return fail('request');
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/x-www-form-urlencoded') return fail('request');
  try {
    const body = await readBody(request, 12000);
    if (body === null) return fail('request');
    const fields = new URLSearchParams(body);
    const email = (fields.get('email') || '').trim().toLowerCase();
    const password = fields.get('password') || '';
    if (!email || email.length > 254 || !password || password.length > 1024) return fail('credentials');
    const { client, commit } = await db('login');
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      if (error?.status === 429) return fail('rate');
      if (error?.code === 'invalid_credentials') return fail('credentials');
      return fail(error?.status === 0 || (error?.status ?? 0) >= 500 ? 'connection' : 'auth');
    }
    const { data: allowed, error: roleError } = await client.from('owners').select('id').eq('id', data.user.id).maybeSingle();
    if (!allowed || roleError) {
      await client.auth.signOut({ scope: 'local' });
      return fail(roleError ? 'connection' : 'permission');
    }
    commit();
    return redirectTo('/admin');
  } catch {
    return fail('connection');
  }
}
