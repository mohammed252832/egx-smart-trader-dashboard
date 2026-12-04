"""Recalculate the November 25 ranking using today's delayed session bar."""
from collections import defaultdict
from dataclasses import asdict
from datetime import date, datetime, timedelta
from math import isfinite

from .aggregator import aggregate_bars
from .config import Config
from .features import build_features
from .market_time import CAIRO_TZ, is_quote_market_time
from .model import train_model
from .providers import Bar
from .quality import apply_universe_filters, filter_bars
from .quant_drift_kelly import size_recommendations
from .repository import SupabaseRepository
from .run import rank_recommendations


def as_bar(row, session, close_key):
    try:
        prices = [float(row[key]) for key in ("open", "high", "low", close_key)]
        volume = float(row["volume"])
        if not all(isfinite(x) and x > 0 for x in prices) or not isfinite(volume) or volume < 0:
            return None
        return Bar(session, *prices, int(volume))
    except (KeyError, ValueError, TypeError, OverflowError):
        return None


def publish(repo, config, now):
    if not is_quote_market_time(now):
        return
    session = now.date()
    quotes = repo.select("live_quotes", params={"market_date": f"eq.{session}"})
    live = {}
    for quote in quotes:
        if not quote.get("source_timestamp"):
            continue
        stamp = datetime.fromisoformat(quote["source_timestamp"])
        if stamp.tzinfo is None or not 0 <= (now - stamp).total_seconds() <= 3600:
            continue
        bar = as_bar(quote, session, "price")
        if bar and bar.volume > 0:
            live[quote["symbol"]] = bar
    if not live:
        print("No fresh traded quotes for the session")
        return

    bars = defaultdict(list)
    offset = 0
    start = session - timedelta(days=config.history_days)
    while True:
        page = repo.select("market_daily_bars", params={
            "and": f"(trade_date.gte.{start},trade_date.lt.{session})",
            "order": "symbol,trade_date", "limit": 1000, "offset": offset,
        })
        for row in page:
            symbol = row["symbol"]
            if symbol in live:
                bar = as_bar(row, date.fromisoformat(row["trade_date"]), "close")
                if bar:
                    bars[symbol].append(bar)
        if len(page) < 1000:
            break
        offset += len(page)
    for symbol, history in bars.items():
        history.append(live[symbol])
    cleaned, _ = filter_bars({"merged": bars}, config.universe)
    eligible, _, _ = apply_universe_filters(aggregate_bars(cleaned), config.universe)
    frames = {s: build_features(frame) for s, frame in eligible.items()
              if frame.iloc[-1]["trade_date"].date() == session}
    if len(frames) < max(config.top_n, config.universe.minimum_universe_size):
        raise RuntimeError(f"Insufficient fresh coverage: {len(frames)} eligible symbols")
    model = train_model(frames, config)
    ranked = rank_recommendations(frames, model.estimator, config)[:config.top_n]
    names = {r["symbol"]: r["name"] for r in repo.select("stocks", "symbol,name")}
    quant = size_recommendations(ranked, frames, config.horizon_days, str(session))
    picks = [dict(**asdict(plan), quant_metrics=quant[s], symbol=s, name=names.get(s) or s, as_of=str(session),
                  horizon_days=config.horizon_days, id=f"{session}-{s}", outcome=None,
                  return_pct=None, sources=["market_daily_bars", "live_quotes"]) for plan, s in ranked]
    repo.upsert("intraday_rankings", [dict(market_date=str(session), calculated_at=now.isoformat(),
                universe_size=len(frames), picks=picks)], "market_date")


if __name__ == "__main__":
    settings = Config.from_env()
    publish(SupabaseRepository(settings.supabase_url, settings.supabase_secret_key),
            settings, datetime.now(CAIRO_TZ))
