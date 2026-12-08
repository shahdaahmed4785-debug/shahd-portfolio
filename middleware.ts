import {
  createServerClient,
  type CookieOptions
} from '@supabase/ssr';

import {
  NextResponse,
  type NextRequest
} from 'next/server';

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) return response;

  const client = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },

      setAll(
        all: {
          name: string;
          value: string;
          options: CookieOptions;
        }[]
      ) {
        all.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });

        response = NextResponse.next({ request });

        all.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      }
    }
  });

  try { await client.auth.getUser(); } catch { /* admin route verifies authorization independently */ }

  return response;
}

export const config = {
  matcher: ['/admin/:path*']
};
