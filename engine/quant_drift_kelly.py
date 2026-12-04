"""Session-frequency log-return model. All public percentage fields use 0..100 units."""
from dataclasses import dataclass
from datetime import date
from json import loads
from math import erfc, expm1, isfinite, log, log1p, sqrt
from pathlib import Path
from statistics import stdev


@dataclass(frozen=True)
class Settings:
    process_noise: float
    measurement_noise: float
    window: int
    annual_rate: float
    rate_effective_from: str
    rate_source: str
    sessions_per_year: int
    round_trip_fee: float

    def __post_init__(self):
        if not all(isfinite(x) for x in (self.process_noise, self.measurement_noise,
                                         self.annual_rate, self.round_trip_fee)):
            raise ValueError("Non-finite Quant Drift Kelly setting")
        if not (self.process_noise > 0 and self.measurement_noise > 0 and self.window >= 2
                and self.annual_rate > -1 and self.sessions_per_year > 0
                and 0 <= self.round_trip_fee < 1):
            raise ValueError("Invalid Quant Drift Kelly settings")
        date.fromisoformat(self.rate_effective_from)


def load_settings():
    return Settings(**loads(Path(__file__).with_name("config").joinpath(
        "quant_drift_kelly.json").read_text(encoding="utf-8")))


def kalman_step(drift, covariance, observed, settings):
    prediction_variance = covariance + settings.process_noise
    innovation = observed - drift
    # Inflate observation noise for shocks beyond the configured noise floor.
    noise = max(settings.measurement_noise, innovation ** 2)
    gain = prediction_variance / (prediction_variance + noise)
    return drift + gain * innovation, (1 - gain) * prediction_variance, gain


def normal_cdf(z):
    return 0.5 * erfc(-z / sqrt(2))


def quarter_kelly(edge_ratio):
    return min(0.15, max(0.0, 0.25 * edge_ratio))


def continuous_kelly(net_daily_drift, variance):
    return quarter_kelly(net_daily_drift / variance) if variance > 0 else 0.0


def binary_kelly(probability, cost_ratio):
    return quarter_kelly((probability - cost_ratio) / (1 - cost_ratio)) if 0 <= cost_ratio < 1 else 0.0


def calculate(closes, target, stop, horizon, settings):
    prices = [float(price) for price in closes]
    if (len(prices) <= settings.window or horizon <= 0
            or not all(isfinite(x) and x > 0 for x in prices)
            or not 0 < stop < prices[-1] < target or not isfinite(target)):
        return None

    returns = [log(current / previous) for previous, current in zip(prices, prices[1:])]
    drift, covariance = 0.0, settings.measurement_noise
    for observed in returns:
        drift, covariance, _ = kalman_step(drift, covariance, observed, settings)
    sigma = stdev(returns[-settings.window:])
    if sigma <= 1e-10:
        return None

    spot = prices[-1]
    probability = normal_cdf((log(spot / target) + drift * horizon) / (sigma * sqrt(horizon)))
    cash_log = log1p(settings.annual_rate) / settings.sessions_per_year
    fee_log = -log1p(-settings.round_trip_fee)
    net_daily = drift - cash_log - fee_log / horizon
    continuous = continuous_kelly(net_daily, sigma ** 2)
    # Break-even target probability under a two-outcome target/stop payoff,
    # including one fee and the cash opportunity cost over the entire trade.
    cash_hurdle = expm1(cash_log * horizon + fee_log)
    cost_ratio = (1 - stop / spot + cash_hurdle) / ((target - stop) / spot)
    binary = binary_kelly(probability, cost_ratio)
    weight = min(continuous, binary)
    strength = "Neutral"
    if weight > 0:
        strength = "Strong Buy" if weight >= 0.10 else "Buy"
    elif net_daily < 0:
        strength = "Avoid"
    return {
        "filteredDrift": 100 * drift, "winProbability": 100 * probability,
        "recommendedAllocation": 100 * weight, "signalStrength": strength,
        "netExpectedReturn": 100 * expm1((net_daily + 0.5 * sigma ** 2) * horizon),
        "continuousAllocation": 100 * continuous, "binaryAllocation": 100 * binary,
    }


def size_recommendations(ranked, frames, horizon, session):
    """Size one published basket, using only eligible stocks with a current traded bar."""
    settings = load_settings()
    results = {}
    for plan, symbol in ranked:
        frame = frames[symbol]
        latest = frame.iloc[-1]
        metrics = None
        if (str(latest["trade_date"])[:10] == session and latest["volume"] > 0
                and session >= settings.rate_effective_from):
            metrics = calculate(frame["close"], plan.target_price, plan.stop_loss, horizon, settings)
        results[symbol] = metrics

    total = sum(row["recommendedAllocation"] for row in results.values() if row)
    if total > 100:
        for row in results.values():
            if row:
                row["recommendedAllocation"] *= 100 / total
    return results
