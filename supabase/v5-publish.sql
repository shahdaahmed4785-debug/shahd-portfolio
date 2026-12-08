-- Optional for existing projects. Installs atomic publishing without changing stored rows.
begin;
create or replace function public.publish_portfolio_v5(previous jsonb, replacement jsonb)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if not public.is_owner() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if replacement is null or jsonb_typeof(replacement) <> 'object' then
    raise exception 'invalid portfolio';
  end if;
  if previous is null then
    insert into public.portfolio (id, data) values (1, replacement)
    on conflict (id) do nothing;
  else
    update public.portfolio set data = replacement where id = 1 and data = previous;
  end if;
  return found;
end;
$$;
revoke all on function public.publish_portfolio_v5(jsonb, jsonb) from public, anon;
grant execute on function public.publish_portfolio_v5(jsonb, jsonb) to authenticated;
commit;
