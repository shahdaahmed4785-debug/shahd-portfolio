-- Run only AFTER creating the user in Authentication > Users.
do $$ declare uid uuid;begin select id into uid from auth.users where lower(email)=lower('shahdaahmed4785@gmail.com');if uid is null then raise exception 'Create the owner in Authentication first';end if;insert into public.owners(id) values(uid) on conflict do nothing;end$$;
