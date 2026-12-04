begin;
alter table public.recommendations add column if not exists quant_metrics jsonb;

-- Extend each installed view without changing its existing types or selection rules.
do $$
declare
  v text;
  definition text;
begin
  foreach v in array array['top_recommendations','liquid_rising_picks'] loop
    if not exists (select 1 from information_schema.columns where table_schema='public' and table_name=v and column_name='quant_metrics') then
      definition := rtrim(pg_get_viewdef(format('public.%I', v)::regclass, true), E'; \n\r\t');
      execute format('create or replace view public.%I with (security_invoker=true) as select base.*, r.quant_metrics from (%s) base left join public.recommendations r on r.id=base.id order by base.score desc', v, definition);
    end if;
  end loop;
end $$;
commit;
