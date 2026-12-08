// Loopback only. This replaces the Supabase backend, not the Next.js server or SDK.
const http = require('node:http');
const { isDeepStrictEqual } = require('node:util');
const ts = require('typescript');
const fs = require('node:fs');
const seed = { exports: {} };
new Function('exports', ts.transpileModule(fs.readFileSync('lib/content.ts', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText)(seed.exports);

const users = {
  'owner@example.test': { id: '11111111-1111-1111-1111-111111111111', owner: true },
  'other@example.test': { id: '22222222-2222-2222-2222-222222222222', owner: true },
  'visitor@example.test': { id: '33333333-3333-3333-3333-333333333333', owner: false },
};
const setup = () => ({ ...structuredClone(seed.exports.updatedInitial), preservedMetadata: { legacy: true } });
let portfolio = setup();
let inquiries = [];
let visits = 3;
let outage = false;
let uploads = 0;
const sessions = new Map();
const token = id => ['eyJhbGciOiJIUzI1NiJ9', Buffer.from(JSON.stringify({ sub: id, jti: crypto.randomUUID(), exp: Math.floor(Date.now() / 1000) + 3600 })).toString('base64url'), 'Zml4dHVyZQ'].join('.');

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  const path = url.pathname;
  const end = (status, value) => {
    res.statusCode = status;
    if (value === undefined) return res.end();
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify(value));
  };
  if (path === '/_fixture/reset') {
    portfolio = setup(); inquiries = []; visits = 3; outage = false; uploads = 0; sessions.clear();
    return end(200, { ok: true });
  }
  if (path === '/_fixture/outage') {
    outage = !outage;
    return end(200, { outage });
  }
  if (path === '/_fixture/state') return end(200, { portfolio, inquiries, visits, uploads });
  if (outage) return end(503, { code: 'fixture_outage', message: 'fixture unavailable' });
  const access = req.headers.authorization?.split(' ')[1];
  const current = sessions.get(access);
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const body = Buffer.concat(chunks);
  const json = () => body.length ? JSON.parse(body.toString()) : {};
  if (path === '/auth/v1/token') {
    const credentials = json();
    const user = users[credentials.email];
    if (!user || credentials.password !== 'Fixture-password-52') {
      return end(400, { code: 'invalid_credentials', error_code: 'invalid_credentials', msg: 'Invalid login credentials' });
    }
    const publicUser = { id: user.id, email: credentials.email, aud: 'authenticated', role: 'authenticated' };
    const accessToken = token(user.id);
    sessions.set(accessToken, { user: publicUser, owner: user.owner });
    return end(200, { access_token: accessToken, refresh_token: 'fixture-' + user.id, token_type: 'bearer', expires_in: 3600, user: publicUser });
  }
  if (path === '/auth/v1/user') {
    return current ? end(200, current.user) : end(401, { code: 'session_not_found', msg: 'No session' });
  }
  if (path === '/auth/v1/logout') { sessions.delete(access); return end(204); }
  if (path === '/rest/v1/owners') return end(200, current?.owner ? [{ id: current.user.id }] : []);
  if (path === '/rest/v1/portfolio' && req.method === 'GET') return end(200, [{ data: portfolio }]);
  if (path === '/rest/v1/rpc/publish_portfolio_v5') {
    const { previous, replacement } = json();
    if (!current?.owner) return end(403, { code: '42501', message: 'forbidden' });
    if (!isDeepStrictEqual(previous, portfolio)) return end(200, false);
    portfolio = replacement;
    return end(200, true);
  }
  if (path === '/rest/v1/rpc/submit_inquiry') {
    const input = json();
    if (inquiries.filter(row => row.rate_key === input.p_key).length >= 3) {
      return end(400, { code: 'P0001', message: 'rate limit' });
    }
    inquiries.push({ id: inquiries.length + 1, name: input.p_name, email: input.p_email, message: input.p_message,
      rate_key: input.p_key, created_at: new Date().toISOString() });
    return end(204);
  }
  if (path === '/rest/v1/inquiries') return end(current?.owner ? 200 : 403, current?.owner ? inquiries.slice().reverse() : {});
  if (path === '/rest/v1/visits') {
    if (req.method === 'HEAD' && current?.owner) {
      res.setHeader('content-range', '*/' + visits);
      return end(200);
    }
    if (req.method === 'POST') { visits += 1; return end(204); }
  }
  if (path.startsWith('/storage/v1/object/media/') && req.method === 'POST') {
    if (!current?.owner) return end(403, { error: 'forbidden' });
    uploads += 1;
    return end(200, { Key: path.slice('/storage/v1/object/'.length) });
  }
  return end(404, { message: 'Unimplemented fixture route', path });
}).listen(Number(process.env.FIXTURE_PORT || 45451), '127.0.0.1');
