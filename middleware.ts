import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { boundedFetch } from './lib/request';

export async function middleware(request: NextRequest) {
  const admin = request.nextUrl.pathname.startsWith('/admin');
  const secure = process.env.VERCEL === '1' || request.nextUrl.protocol === 'https:' ||
    request.headers.get('x-forwarded-proto') === 'https';
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-portfolio-language', !admin && request.nextUrl.searchParams.get('lang') === 'en' ? 'en' : 'ar');
  let response = NextResponse.next({ request: { headers: requestHeaders } });
  if (!admin || request.method !== 'GET') return response;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return response;

  const client = createServerClient(url, key, {
    global: { fetch: boundedFetch(5500) },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (updates: { name: string; value: string; options: CookieOptions }[]) => {
        for (const { name, value } of updates) request.cookies.set(name, value);
        requestHeaders.set('cookie', request.cookies.toString());
        const previous = response.cookies.getAll();
        response = NextResponse.next({ request: { headers: requestHeaders } });
        for (const cookie of previous) response.cookies.set(cookie);
        for (const { name, value, options } of updates) {
          response.cookies.set(name, value, { ...options, httpOnly: true, secure, sameSite: 'lax', path: '/' });
        }
      },
    },
  });
  if (request.cookies.getAll().some(cookie => cookie.name.startsWith('sb-'))) {
    try { await client.auth.getUser(); } catch { /* Admin verifies the session again. */ }
  }
  return response;
}

export const config = { matcher: ['/', '/work/:path*', '/admin/:path*'] };
