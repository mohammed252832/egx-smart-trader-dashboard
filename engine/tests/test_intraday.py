from dataclasses import replace
from datetime import datetime, timedelta
from unittest import TestCase
from unittest.mock import Mock

from engine.config import Config
from engine.intraday import publish
from engine.market_time import CAIRO_TZ


class IntradayTests(TestCase):
    def test_two_updates_can_reverse_ranking_in_one_session(self):
        now = datetime(2026, 12, 2, 12, tzinfo=CAIRO_TZ)
        config = Config.from_env()
        config = replace(config, top_n=2, universe=replace(config.universe,
                         minimum_universe_size=2, min_history_bars=30))
        history = []
        quotes = []
        for symbol in ("AAA", "BBB"):
            for i in range(65, 0, -1):
                history.append(dict(symbol=symbol, trade_date=str(now.date() - timedelta(days=i)),
                                    open=100, high=101, low=99, close=100, volume=200000))
            quotes.append(dict(symbol=symbol, source_timestamp=now.isoformat(), price=100,
                               open=100, high=107, low=94, volume=200000))
        tables = dict(market_daily_bars=history, live_quotes=quotes, stocks=[])
        repo = Mock()
        repo.select.side_effect = lambda table, *args, **kwargs: tables[table]
        orders = []
        for prices in [(105, 95), (95, 105)]:
            for q, price in zip(quotes, prices):
                q["price"] = price
            publish(repo, config, now)
            rows = repo.upsert.call_args.args[1][0]["picks"]
            orders.append([r["symbol"] for r in rows])
        self.assertEqual(orders[0], list(reversed(orders[1])))
        self.assertEqual(repo.upsert.call_count, 2)
