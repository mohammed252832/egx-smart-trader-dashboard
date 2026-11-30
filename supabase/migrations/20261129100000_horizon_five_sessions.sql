-- Holding period is now 5 EGX sessions (Sunday 09:00 to Thursday 14:30, Cairo time).
-- Existing rows keep the horizon they were created with; only the default for new rows changes.
alter table public.recommendations alter column horizon_days set default 5;
