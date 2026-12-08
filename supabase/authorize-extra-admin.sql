-- OPTIONAL: create the additional user in Authentication > Users first.
-- Replace this placeholder with the EXACT intended administrator email.
-- Never authorize an arbitrary registered user.
do $$ declare target_email text := 'REPLACE_WITH_APPROVED_ADMIN_EMAIL'; uid uuid;
begin
 if target_email='REPLACE_WITH_APPROVED_ADMIN_EMAIL' then raise exception 'Set approved email first'; end if;
 select id into uid from auth.users where lower(email)=lower(target_email) and email_confirmed_at is not null;
 if uid is null then raise exception 'Create and confirm the intended account first'; end if;
 insert into public.owners(id) values(uid) on conflict do nothing;
end $$;
