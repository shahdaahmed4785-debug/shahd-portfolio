import { createClient } from '@supabase/supabase-js';
import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { initial, Content } from './content';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const configured = !!(url && key);

export function service() {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !secret) {
    throw new Error('Database not configured');
  }

  return createClient(url, secret, {
    auth: { persistSession: false }
  });
}

export async function db() {
  if (!url || !key) {
    throw new Error('Database not configured');
  }

  const jar = await cookies();

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return jar.getAll();
      },
      setAll(
        all: {
          name: string;
          value: string;
          options: CookieOptions;
        }[]
      ) {
        try {
          all.forEach(({ name, value, options }) => {
            jar.set(name, value, options);
          });
        } catch {
          // Cookies cannot be modified in Server Components.
        }
      }
    }
  });
}

export async function content(): Promise<Content> {
  if (!configured) return initial;

  const { data, error } = await createClient(url!, key!, {
    auth: { persistSession: false },
    global: {
      fetch: (input: RequestInfo | URL, init?: RequestInit) =>
        fetch(input, { ...init, cache: 'no-store' })
    }
  })
    .from('portfolio')
    .select('data')
    .eq('id', 1)
    .maybeSingle();

  if (error) throw new Error(error.message);

  return data?.data ?? initial;
}

export async function owner() {
  if (!configured) return null;

  const client = await db();

  const {
    data: { user }
  } = await client.auth.getUser();

  if (!user) return null;

  const { data } = await client
    .from('owners')
    .select('id')
    .eq('id', user.id)
    .maybeSingle();

  return data ? client : null;
}
