import { createClient } from '@supabase/supabase-js';
import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { cookies, headers } from 'next/headers';
import { cache } from 'react';
import { normalizePublicContent, isRecord } from './public-content';
import { boundedFetch } from './request';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const configured = Boolean(url && key);

type CookieUpdate = { name: string; value: string; options: CookieOptions };

export function service() {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !secret) throw Error('Database not configured');
  return createClient(url, secret, {
    auth: { persistSession: false },
    global: { fetch: boundedFetch(7000) },
  });
}

export async function db(mode: 'read' | 'write' | 'login' = 'read') {
  if (!url || !key) throw Error('Database not configured');
  const jar = await cookies();
  const requestHeaders = await headers();
  const secure = process.env.VERCEL === '1' || requestHeaders.get('x-forwarded-proto') === 'https';
  const pending = new Map<string, CookieUpdate>();
  const commit = () => {
    for (const { name, value, options } of pending.values()) {
      jar.set(name, value, { ...options, httpOnly: true, secure, sameSite: 'lax', path: '/' });
    }
    pending.clear();
  };
  const client = createServerClient(url, key, {
    global: { fetch: boundedFetch(7500) },
    cookies: {
      getAll: () => {
        const values = new Map(jar.getAll().map(cookie => [cookie.name, cookie]));
        for (const { name, value } of pending.values()) values.set(name, { name, value });
        return [...values.values()];
      },
      setAll: (updates: CookieUpdate[]) => {
        for (const cookie of updates) pending.set(cookie.name, cookie);
        if (mode === 'write') commit();
      },
    },
  });
  return { client, commit };
}

export async function owner(mode: 'read' | 'write' = 'read') {
  if (!configured) return null;
  const { client } = await db(mode);
  const { data: { user }, error } = await client.auth.getUser();
  if (!user) {
    if (error && (error.status === undefined || error.status === 0 || error.status >= 500)) throw Error('Auth is unavailable');
    return null;
  }
  const { data, error: roleError } = await client.from('owners').select('id').eq('id', user.id).maybeSingle();
  if (roleError) throw Error('Owner lookup failed');
  return data ? { client, user } : null;
}

export async function storedContent(client: Awaited<ReturnType<typeof db>>['client']) {
  const { data, error } = await client.from('portfolio').select('data').eq('id', 1).maybeSingle();
  if (error || (data && !isRecord(data.data))) throw Error('Portfolio read failed');
  return { raw: data?.data as Record<string, unknown> | undefined ?? null, editor: normalizePublicContent(data?.data, true) };
}

export const publicContent = cache(async () => {
  if (!url || !key) return normalizePublicContent(null);
  try {
    const { data, error } = await createClient(url, key, {
      auth: { persistSession: false },
      global: { fetch: boundedFetch(2200) },
    }).from('portfolio').select('data').eq('id', 1).abortSignal(AbortSignal.timeout(2800)).maybeSingle();
    if (error) throw Error('Portfolio unavailable');
    return normalizePublicContent(data?.data);
  } catch {
    console.warn('Portfolio read failed, using bundled content');
    return normalizePublicContent(null);
  }
});
