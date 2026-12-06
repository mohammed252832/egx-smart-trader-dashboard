-- Recomputations for the same market date replace each other instead of piling up.
-- Keep the newest published recommendation per (as_of, symbol).

delete from public.recommendations r
using public.recommendations newer
where r.as_of = newer.as_of
  and r.symbol = newer.symbol
  and r.created_at < newer.created_at;

create unique index if not exists recommendations_as_of_symbol_uidx
  on public.recommendations (as_of, symbol);
