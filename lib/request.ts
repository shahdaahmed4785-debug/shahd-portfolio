export function sameOrigin(request: Request) {
  const origin = request.headers.get('origin');
  if (!origin) return request.headers.get('sec-fetch-site') !== 'cross-site';
  if (request.headers.get('sec-fetch-site') === 'cross-site') return false;
  const url = new URL(request.url);
  const host = request.headers.get('host');
  if (!host) return origin === url.origin;
  // Next may construct request.url with localhost even when the browser used 127.0.0.1.
  const protocol = process.env.VERCEL === '1' || request.headers.get('x-forwarded-proto') === 'https' ? 'https:' : url.protocol;
  return origin === protocol + '//' + host;
}

export function redirectTo(path: string) {
  return new Response(null, {
    status: 303,
    headers: { Location: path, 'Cache-Control': 'private, no-store' },
  });
}

export async function readBody(request: Request, limit: number) {
  if (Number(request.headers.get('content-length')) > limit) return null;
  const reader = request.body?.getReader();
  if (!reader) return '';
  const decoder = new TextDecoder();
  let length = 0;
  let value = '';
  try {
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) return value + decoder.decode();
      length += chunk.value.byteLength;
      if (length > limit) {
        await reader.cancel();
        return null;
      }
      value += decoder.decode(chunk.value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

export function boundedFetch(milliseconds: number): typeof fetch {
  return (input, init) => {
    const signal = AbortSignal.timeout(milliseconds);
    const combined = init?.signal ? AbortSignal.any([signal, init.signal]) : signal;
    return fetch(input, { ...init, cache: 'no-store', signal: combined });
  };
}
