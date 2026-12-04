from dataclasses import replace
from math import exp, log, log1p, sqrt
from statistics import NormalDist, stdev
from unittest import TestCase

from engine.quant_drift_kelly import (
    binary_kelly, calculate, continuous_kelly, kalman_step, load_settings, normal_cdf,
)


class QuantKellyTests(TestCase):
    def test_shock_reduces_gain(self):
        settings = load_settings()
        drift, covariance, gain = kalman_step(0, 0.001, 0.01, settings)
        self.assertAlmostEqual(gain, 0.00101 / 0.00201)
        self.assertAlmostEqual(drift, gain * 0.01)
        self.assertAlmostEqual(covariance, (1 - gain) * 0.00101)
        self.assertLess(kalman_step(0, 0.001, 0.2, settings)[2], gain)

    def test_fractional_sizing(self):
        self.assertAlmostEqual(binary_kelly(0.6, 0.5), 0.05)
        self.assertEqual(binary_kelly(0.4, 0.5), 0)
        self.assertEqual(continuous_kelly(0.001, 0.0004), 0.15)
        self.assertEqual(continuous_kelly(-0.001, 0.0004), 0)
        self.assertAlmostEqual(normal_cdf(0), 0.5)

    def test_horizon_cost_and_terminal_probability(self):
        prices = [100.0]
        changes = [0.040, 0.015] * 20
        for change in changes:
            prices.append(prices[-1] * exp(change))
        cfg = load_settings()
        target, stop = prices[-1] * 1.04, prices[-1] * 0.985
        result = calculate(prices, target, stop, 3, cfg)
        drift = result["filteredDrift"] / 100
        sigma = stdev(changes[-cfg.window:])
        z = (log(prices[-1] / target) + drift * 3) / (sigma * sqrt(3))
        self.assertAlmostEqual(result["winProbability"], 100 * NormalDist().cdf(z))
        excess = 3 * (drift + sigma**2 / 2 - log1p(cfg.annual_rate) / cfg.sessions_per_year)
        self.assertAlmostEqual(result["netExpectedReturn"], 100 * (exp(excess) * (1 - cfg.round_trip_fee) - 1))
        self.assertGreater(result["recommendedAllocation"], 0)
        costly = calculate(prices, target, stop, 3, replace(cfg, round_trip_fee=0.15))
        self.assertEqual(costly["recommendedAllocation"], 0)

    def test_missing_history_and_zero_variance(self):
        for prices in ([100], [100] * 30, [100] * 29 + [float("nan")]):
            self.assertIsNone(calculate(prices, 105, 95, 3, load_settings()))

    def test_basket_budget_and_fresh_session_gate(self):
        from types import SimpleNamespace
        import pandas as pd
        from engine.quant_drift_kelly import size_recommendations

        prices = [100.0]
        for change in [0.040, 0.015] * 20:
            prices.append(prices[-1] * exp(change))
        frames = {}
        ranked = []
        session = "2026-12-03"
        for i in range(11):
            symbol = str(i)
            day = session if i < 10 else "2026-12-02"
            frames[symbol] = pd.DataFrame(dict(close=prices, volume=1000, trade_date=day))
            ranked.append((SimpleNamespace(target_price=prices[-1] * 1.04,
                                           stop_loss=prices[-1] * 0.985), symbol))
        outputs = size_recommendations(ranked, frames, 3, session)
        self.assertIsNone(outputs["10"])
        weights = [row["recommendedAllocation"] for row in outputs.values() if row]
        self.assertAlmostEqual(sum(weights), 100)
        self.assertTrue(all(0 < weight <= 15 for weight in weights))
