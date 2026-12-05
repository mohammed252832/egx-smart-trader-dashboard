from __future__ import annotations

import os
import unittest
from unittest.mock import patch

import numpy as np
import pandas as pd

from engine.config import Config
from engine.features import build_features
from engine.model import build_training_frame, train_model


def test_config() -> Config:
    with patch.dict(os.environ, {}, clear=True):
        return Config.from_env()


class ModelTests(unittest.TestCase):
    def test_next_session_close_defines_the_one_percent_label(self) -> None:
        config = test_config()
        self.assertEqual((config.horizon_days, config.target_pct), (1, 1.0))
        from engine.features import FEATURE_COLUMNS
        frame = pd.DataFrame(0.0, index=range(4), columns=FEATURE_COLUMNS)
        frame["trade_date"] = pd.to_datetime(["2026-12-03", "2026-12-06", "2026-12-07", "2026-12-08"])
        frame["close"] = [100, 101, 101.5, 103]
        labels = build_training_frame({"TEST": frame}, config.horizon_days, config.target_pct)
        self.assertEqual(labels["label"].tolist(), [1, 0, 1])

    def test_training_uses_purged_chronological_split(self) -> None:
        config = test_config()
        dates = pd.bdate_range("2024-01-01", periods=400)
        index = np.arange(len(dates))
        close = 10 + np.sin(index / 3.0) * 0.6 + index * 0.01
        frame = pd.DataFrame(
            {
                "trade_date": dates,
                "open": close,
                "high": close * 1.01,
                "low": close * 0.99,
                "close": close,
                "volume": 100_000,
            }
        )
        model = train_model({"TEST": build_features(frame)}, config)

        self.assertIsNotNone(model.metrics)
        assert model.metrics is not None
        self.assertGreater(model.metrics["train_rows"], 0)
        self.assertGreater(model.metrics["validation_rows"], 0)
        self.assertGreaterEqual(model.metrics["purge_sessions"], 1)
        self.assertIn("signals", model.metrics)
        self.assertLess(model.metrics["train_rows"], len(dates))


if __name__ == "__main__":
    unittest.main()
