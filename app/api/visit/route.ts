import { service } from '../../../lib/db';
import { sameOrigin } from '../../../lib/request';

export async function POST(request: Request) {
  if (!sameOrigin(request)) return new Response(null, { status: 403 });
  try {
    const { error } = await service().from('visits').insert({});
    return new Response(null, { status: error ? 503 : 204 });
  } catch {
    return new Response(null, { status: 503 });
  }
}
