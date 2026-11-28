-- Applied to the live project on 2026-11-28.
-- Lets an admin see all profiles and approve or block accounts from the dashboard.

create or replace function private.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.profiles p
    join auth.users u on u.id = p.id
    where p.id = (select auth.uid())
      and p.is_admin
      and p.status = 'approved'
      and u.email_confirmed_at is not null
      and u.deleted_at is null
      and (u.banned_until is null or u.banned_until <= now())
  );
$$;

drop policy if exists "Admins read all profiles" on public.profiles;
create policy "Admins read all profiles" on public.profiles
  for select to authenticated
  using ((select private.is_admin()));

-- Approve or block an account. Only admins can call it; admin accounts cannot be changed.
create or replace function public.review_account(target_id uuid, new_status text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then
    raise exception 'Only admins can review accounts' using errcode = '42501';
  end if;
  if new_status not in ('approved', 'blocked') then
    raise exception 'Invalid status' using errcode = '22023';
  end if;
  update public.profiles
     set status = new_status
   where id = target_id and is_admin = false;
end;
$$;

revoke execute on function public.review_account(uuid, text) from public, anon;
grant execute on function public.review_account(uuid, text) to authenticated;
