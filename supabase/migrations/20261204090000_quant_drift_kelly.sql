alter table public.recommendations add column if not exists quant_metrics jsonb;

create or replace view public.top_recommendations
  with (security_invoker = true)
as
select
  r.id,
  r.symbol,
  s.name,
  r.as_of,
  r.horizon_days,
  r.entry_price,
  r.target_price,
  r.stop_loss,
  r.upside_pct,
  r.risk_pct,
  r.reward_risk,
  r.score,
  r.probability,
  r.confidence,
  r.signal,
  r.sources,
  o.return_pct,
  o.outcome,
  r.quant_metrics
from public.recommendations as r
join public.stocks as s on s.symbol = r.symbol
left join public.recommendation_outcomes as o
  on o.recommendation_id = r.id
where r.run_id = (
  select id from public.analysis_runs
  where status = 'success'
  order by finished_at desc
  limit 1
)
order by r.score desc
limit 10;

create or replace view public.liquid_rising_picks with (security_invoker = true) as
select r.id, r.symbol, s.name, r.as_of, r.horizon_days, r.entry_price, r.target_price, r.stop_loss,
       r.upside_pct, r.risk_pct, r.reward_risk, r.score, r.probability, r.signal,
       m.liquidity_rank, m.median_daily_value_egp, r.quant_metrics
from public.recommendations r
join public.stocks s on s.symbol = r.symbol
join public.latest_market m on m.symbol = r.symbol
where r.run_id = (select id from public.analysis_runs where status = 'success' order by finished_at desc limit 1)
  and r.signal in ('شراء قوي', 'شراء')
  and m.liquidity_rank <= 60
order by r.score desc
limit 10;
