"""Compare forecasts with and without data available only after prediction."""

import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error


HOURS_PER_WEEK = 7 * 24
TRAINING_HOURS = 7 * HOURS_PER_WEEK
FIRST_TRAINING_HOUR = 2  # Keep the same training rows for both lag settings.
PREVIOUS_COUNT_LAG = 1  # Change to 2 to represent a one-hour reporting delay.


def make_hourly_data():
    rng = np.random.default_rng(2026)
    hour_index = np.arange(8 * HOURS_PER_WEEK)
    hour = hour_index % 24
    weekend = (hour_index // 24 % 7) >= 5
    phase = 2 * np.pi * hour / 24
    morning_commute = np.exp(-((hour - 8) / 2) ** 2)
    evening_commute = np.exp(-((hour - 17) / 2) ** 2)
    casual_rate = 4 + 17 * np.exp(-((hour - 15) / 5) ** 2) + 7 * weekend
    registered_rate = 13 + (~weekend) * (29 * morning_commute + 34 * evening_commute)

    data = pd.DataFrame({
        "hour_index": hour_index,
        "hour_sin": np.sin(phase),
        "hour_cos": np.cos(phase),
        "weekend": weekend.astype(int),
        "casual": rng.poisson(casual_rate),
        "registered": rng.poisson(registered_rate),
    })
    data["count"] = data["casual"] + data["registered"]
    data["previous_count"] = data["count"].shift(PREVIOUS_COUNT_LAG)
    return data


def model_error(train, test, features):
    model = LinearRegression().fit(train[features], train["count"])
    return mean_absolute_error(test["count"], model.predict(test[features]))


def main():
    data = make_hourly_data()
    training_window = data["hour_index"].between(FIRST_TRAINING_HOUR, TRAINING_HOURS - 1)
    train = data[training_window]
    test = data[data["hour_index"] >= TRAINING_HOURS]
    available_features = ["hour_sin", "hour_cos", "weekend", "previous_count"]
    all_features = available_features + ["casual", "registered"]

    baseline = mean_absolute_error(test["count"], test["previous_count"])
    all_feature_error = model_error(train, test, all_features)
    available_feature_error = model_error(train, test, available_features)

    print(f"Training hours: {len(train)} | Holdout hours: {len(test)}")
    print("Mean absolute error in rentals per hour")
    print(f"Baseline using count from {PREVIOUS_COUNT_LAG} hour(s) earlier: {baseline:.2f}")
    print(f"Linear regression with all candidate features: {all_feature_error:.2f}")
    print(f"Linear regression with available features: {available_feature_error:.2f}")


if __name__ == "__main__":
    main()
