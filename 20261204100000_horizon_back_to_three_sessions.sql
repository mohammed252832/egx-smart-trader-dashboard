-- Holding period goes back to 3 EGX sessions.
-- Existing rows keep the horizon they were created with; only the default for new rows changes.
alter table public.recommendations alter column horizon_days set default 3;
