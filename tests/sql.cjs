const assert = require('node:assert/strict');
const fs = require('node:fs');
const { PGlite } = require(process.env.PGLITE_PACKAGE || '@electric-sql/pglite');

async function main() {
  const db = new PGlite();
  const setup = fs.readFileSync('supabase/setup.sql', 'utf8');
  const migration = fs.readFileSync('supabase/v5-publish.sql', 'utf8');
  const owner = '11111111-1111-1111-1111-111111111111';
  const visitor = '33333333-3333-3333-3333-333333333333';
  try {
    await db.exec(`
      create role authenticated;
      create role anon;
      create role service_role bypassrls;
      create schema auth;
      create schema storage;
      create table auth.users (id uuid primary key);
      create function auth.uid() returns uuid language sql stable as
        'select nullif(current_setting(''request.jwt.claim.sub'', true), '''')::uuid';
      grant usage on schema auth to authenticated;
      create table storage.buckets (id text primary key, name text, public boolean, file_size_limit integer, allowed_mime_types text[]);
      create table storage.objects (id integer generated always as identity, bucket_id text);
      alter table storage.objects enable row level security;
      grant usage on schema storage to authenticated;
      grant insert, select on storage.objects to authenticated;
      insert into auth.users values ('${owner}'), ('${visitor}');
    `);
    await db.exec(setup);
    await db.exec(`
      insert into public.owners values ('${owner}');
      insert into public.portfolio values (1, '{"legacy":true}');
      insert into public.inquiries (name,email,message,rate_key) values ('Fixture','one@example.test','Control row','control');
      insert into public.visits default values;

    `);
    await db.exec(migration);
    await db.exec(migration);
    await db.exec('set role anon');
    assert.equal((await db.query('select data from public.portfolio')).rows[0].data.legacy, true);
    await assert.rejects(db.query('select id from public.inquiries'), /permission denied/);
    await assert.rejects(db.query('select public.publish_portfolio_v5(null, \'{}\')'), /permission denied/);
    await db.exec(`reset role; select set_config('request.jwt.claim.sub','${visitor}', false); set role authenticated;`);
    assert.equal((await db.query('select id from public.inquiries')).rows.length, 0);
    await assert.rejects(db.query('select public.publish_portfolio_v5(null, \'{}\')'), /forbidden/);
    await assert.rejects(db.query("insert into storage.objects (bucket_id) values ('media')"), /row-level security/);
    await db.exec(`reset role; select set_config('request.jwt.claim.sub','${owner}', false); set role authenticated;`);
    assert.equal((await db.query('select id from public.inquiries')).rows.length, 1);
    assert.equal((await db.query('select id from public.visits')).rows.length, 1);
    assert.equal((await db.query("select public.publish_portfolio_v5(null, '{}') as saved")).rows[0].saved, false);
    assert.equal((await db.query("select public.publish_portfolio_v5('{\"legacy\":true}', '{\"legacy\":true,\"edit\":1}') as saved")).rows[0].saved, true);
    assert.equal((await db.query("select public.publish_portfolio_v5('{\"legacy\":true}', '{}') as saved")).rows[0].saved, false);
    await assert.rejects(db.query("select public.publish_portfolio_v5(null, '[]')"), /invalid portfolio/);
    await db.exec("insert into storage.objects (bucket_id) values ('media')");
    await assert.rejects(db.query("insert into storage.objects (bucket_id) values ('other')"), /row-level security/);
    await assert.rejects(db.query("select public.submit_inquiry('x', 'x', 'x', 'x')"), /permission denied/);
    await db.exec("reset role; delete from public.portfolio; set role authenticated");
    assert.equal((await db.query("select public.publish_portfolio_v5(null, '{}') as saved")).rows[0].saved, true);
    await db.exec('reset role; set role service_role');
    for (let index = 0; index < 3; index++) await db.query("select public.submit_inquiry('x', 'x', 'x', 'rate-fixture')");
    await assert.rejects(db.query("select public.submit_inquiry('x', 'x', 'x', 'rate-fixture')"), /rate limit/);
    console.log('PASS PostgreSQL/PGlite: idempotency, existing data, anon/owner grants and RLS, CAS insert/update/stale, storage bucket isolation, service-only contact rate limit');
  } finally {
    await db.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
