import { createHash } from 'node:crypto';
import { service } from '../../../lib/db';
import { readBody, redirectTo, sameOrigin } from '../../../lib/request';
import { isRecord, validEmail } from '../../../lib/public-content';

export async function POST(request: Request) {
  const contentType = request.headers.get('content-type')?.split(';')[0];
  const native = contentType === 'application/x-www-form-urlencoded';
  let lang = 'ar';
  const respond = (ok: boolean, status: number) => native
    ? redirectTo('/?lang=' + lang + '&contact=' + (ok ? 'sent' : 'failed') + '#contact')
    : Response.json(ok ? { ok: true } : { error: 'request_failed' }, { status });

  if (!sameOrigin(request)) return respond(false, 403);
  if (!native && contentType !== 'application/json') return respond(false, 415);
  try {
    const body = await readBody(request, 12000);
    if (body === null) return respond(false, 413);
    let fields: unknown;
    try { fields = native ? Object.fromEntries(new URLSearchParams(body)) : JSON.parse(body); }
    catch { return respond(false, 400); }
    if (!isRecord(fields)) return respond(false, 400);
    lang = fields.lang === 'en' ? 'en' : 'ar';
    if (fields.website) return respond(true, 200);
    const { name, email, message } = fields;
    if (typeof name !== 'string' || !name.trim() || name.length > 100 ||
        !validEmail(email) || email.length > 200 ||
        typeof message !== 'string' || !message.trim() || message.length > 2000) return respond(false, 400);
    const extras = ['company', 'service', 'phone'].flatMap(key => {
      const value = fields[key];
      return typeof value === 'string' && value.trim() ? [key + ': ' + value.trim().slice(0, 120)] : [];
    });
    const rateKey = createHash('sha256').update(email.toLowerCase()).digest('hex');
    const { error } = await service().rpc('submit_inquiry', {
      p_name: name.trim(), p_email: email, p_message: [...extras, message.trim()].join('\n'), p_key: rateKey,
    });
    return respond(!error, !error ? 200 : error.code === 'P0001' && error.message === 'rate limit' ? 429 : 503);
  } catch {
    return respond(false, 503);
  }
}
