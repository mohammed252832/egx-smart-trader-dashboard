create table public.intraday_rankings (
  market_date date primary key,
  calculated_at timestamptz not null,
  universe_size integer not null,
  picks jsonb not null check (jsonb_typeof(picks) = 'array')
);
alter table public.intraday_rankings enable row level security;
revoke all on public.intraday_rankings from public, anon, authenticated;
grant select on public.intraday_rankings to authenticated;
grant select, insert, update on public.intraday_rankings to service_role;
create policy "Approved accounts can read intraday rankings"
  on public.intraday_rankings for select to authenticated
  using ((select private.is_allowed_authenticated()));
