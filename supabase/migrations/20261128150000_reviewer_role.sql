-- Applied to the live project on 2026-11-28.
-- A reviewer can approve pending accounts but cannot block, reject or unblock anyone.

alter table public.profiles add column if not exists can_approve boolean not null default false;

create or replace function private.is_reviewer()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.profiles p
    join auth.users u on u.id = p.id
    where p.id = (select auth.uid())
      and (p.is_admin or p.can_approve)
      and p.status = 'approved'
      and u.email_confirmed_at is not null
      and u.deleted_at is null
      and (u.banned_until is null or u.banned_until <= now())
  );
$$;

-- Admins read every profile; reviewers read only accounts still waiting for approval.
drop policy if exists "Reviewers read pending profiles" on public.profiles;
create policy "Reviewers read pending profiles" on public.profiles
  for select to authenticated
  using (status = 'pending' and (select private.is_reviewer()));

create or replace function public.review_account(target_id uuid, new_status text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_reviewer() then
    raise exception 'Not allowed to review accounts' using errcode = '42501';
  end if;
  if new_status not in ('approved', 'blocked') then
    raise exception 'Invalid status' using errcode = '22023';
  end if;

  if private.is_admin() then
    update public.profiles set status = new_status
     where id = target_id and is_admin = false;
  else
    if new_status <> 'approved' then
      raise exception 'Only admins can block accounts' using errcode = '42501';
    end if;
    update public.profiles set status = 'approved'
     where id = target_id and is_admin = false and status = 'pending';
  end if;
end;
$$;

revoke execute on function public.review_account(uuid, text) from public, anon;
grant execute on function public.review_account(uuid, text) to authenticated;

-- To give someone the reviewer role:
--   update public.profiles set can_approve = true where email = 'person@example.com';
