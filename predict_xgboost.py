# -*- coding: utf-8 -*-
import sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

"""
predict_xgboost.py
------------------
Predict player positions using the trained XGBoost model.
Data is fetched directly from the `input_model` table in the MySQL database.

DB column  --> model feature name mapping:
  Work_Rate       -> Work Rate
  G_plus_A        -> G+A
  G_minus_PK      -> G-PK
  Tkl_plus_Int    -> Tkl+Int
  (all others match directly)

Usage:
  python predict_xgboost.py
"""

import os
import warnings
import numpy as np
import pandas as pd
import joblib
import pymysql
from dotenv import load_dotenv

# ── Load .env ────────────────────────────────────────────────────────────────
load_dotenv()

# ── Paths ────────────────────────────────────────────────────────────────────
BASE_DIR   = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.path.join(BASE_DIR, "src", "models")

MODEL_PATH   = os.path.join(MODELS_DIR, "xgboost_model_tuned.pkl")
SCALER_PATH  = os.path.join(MODELS_DIR, "scaler_tuned.pkl")
ENCODER_PATH = os.path.join(MODELS_DIR, "label_encoder_tuned.pkl")

# ── DB → Model feature name mapping ─────────────────────────────────────────
#   key   = DB column name
#   value = feature name the model was trained with
DB_TO_MODEL_FEATURE = {
    "Player":            "Player",
    "Stamina":           "Stamina",
    "Pace":              "Pace",
    "Acceleration":      "Acceleration",
    "Work_Rate":         "Work Rate",
    "Gls":               "Gls",
    "Ast":               "Ast",
    "G_plus_A":          "G+A",
    "xG":                "xG",
    "xAG":               "xAG",
    "npxG":              "npxG",
    "G_minus_PK":        "G-PK",
    "Tkl":               "Tkl",
    "TklW":              "TklW",
    "Int":               "Int",
    "Tkl_plus_Int":      "Tkl+Int",
    "Clr":               "Clr",
    "Err":               "Err",
    "PrgP":              "PrgP",
    "PrgC":              "PrgC",
    "KP":                "KP",
    "Ast_stats_passing": "Ast_stats_passing",
    "xA":                "xA",
    "PPA":               "PPA",
    "Touches":           "Touches",
    "Carries":           "Carries",
    "PrgR":              "PrgR",
    "Mis":               "Mis",
    "Dis":               "Dis",
    "CrdY":              "CrdY",
    "CrdR":              "CrdR",
    "PKwon":             "PKwon",
    "PKcon":             "PKcon",
    "Recov":             "Recov",
}

FEATURE_COLUMNS = [v for v in DB_TO_MODEL_FEATURE.values() if v != "Player"]

# ── Load artifacts ────────────────────────────────────────────────────────────
def load_artifacts():
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        model   = joblib.load(MODEL_PATH)
        scaler  = joblib.load(SCALER_PATH)
        encoder = joblib.load(ENCODER_PATH)
    return model, scaler, encoder

# ── Fetch records from DB ────────────────────────────────────────────────────
def fetch_input_model():
    db_url = os.getenv("DATABASE_URL", "mysql://root:ZoPrem_16@localhost:3306/football_ai")
    # Parse mysql://user:pass@host:port/dbname
    import re
    m = re.match(r"mysql://([^:]+):([^@]+)@([^:]+):(\d+)/(.+)", db_url)
    if not m:
        raise ValueError(f"Cannot parse DATABASE_URL: {db_url}")
    user, password, host, port, database = m.groups()

    conn = pymysql.connect(
        host=host, port=int(port),
        user=user, password=password,
        database=database,
        cursorclass=pymysql.cursors.DictCursor
    )
    try:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM input_model")
            rows = cur.fetchall()
    finally:
        conn.close()

    return rows

# ── Main ──────────────────────────────────────────────────────────────────────
def main():
    print("=" * 60)
    print("  NextStarAI - XGBoost Position Predictor")
    print("  Source: input_model table")
    print("=" * 60)

    # Load model artifacts
    model, scaler, encoder = load_artifacts()
    print(f"[OK] Model loaded   : {MODEL_PATH}")
    print(f"[OK] Scaler loaded  : {SCALER_PATH}")
    print(f"[OK] Encoder loaded : {ENCODER_PATH}")
    print()

    # Fetch from DB
    rows = fetch_input_model()
    print(f"[OK] Fetched {len(rows)} record(s) from `input_model`\n")

    if not rows:
        print("[!] No records found in input_model table. Exiting.")
        return

    # Build DataFrame using model feature names
    records = []
    for row in rows:
        record = {DB_TO_MODEL_FEATURE[k]: float(v) if k != "Player" else v
                  for k, v in row.items()
                  if k in DB_TO_MODEL_FEATURE}
        records.append(record)

    df = pd.DataFrame(records)

    # Extract player names then drop before scaling
    player_names = df["Player"].tolist()
    X = df[FEATURE_COLUMNS].astype(float).values

    # Scale
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        X_scaled = scaler.transform(X)

    # Predict
    y_pred_encoded = model.predict(X_scaled)

    # Decode labels
    y_pred_labels = encoder.inverse_transform(y_pred_encoded)

    # Print results table
    print(f"{'#':<4} {'Player':<25} {'Predicted Position':<20}")
    print("-" * 52)
    for i, (name, label) in enumerate(zip(player_names, y_pred_labels), start=1):
        print(f"{i:<4} {name:<25} {label:<20}")

    # Probability breakdown and Save to DB
    proba = None
    classes = None
    if hasattr(model, "predict_proba"):
        proba = model.predict_proba(X_scaled)
        classes = encoder.classes_
        print("-- Probability Breakdown --")
        for name, p in zip(player_names, proba):
            top3_idx = np.argsort(p)[::-1][:3]
            top3_str = ", ".join(f"{classes[j]} ({p[j]*100:.1f}%)" for j in top3_idx)
            print(f"  {name}: {top3_str}")

    print()
    print("-- Saving Results to DB --")
    save_results_to_db(player_names, y_pred_labels, proba, classes)
    
    print()
    print("[Done]")


def save_results_to_db(player_names, predictions, probas, classes):
    db_url = os.getenv("DATABASE_URL", "mysql://root:ZoPrem_16@localhost:3306/football_ai")
    import re
    m = re.match(r"mysql://([^:]+):([^@]+)@([^:]+):(\d+)/(.+)", db_url)
    if not m:
        print(f"[!] Cannot parse DATABASE_URL for saving: {db_url}")
        return
    user, password, host, port, database = m.groups()

    try:
        conn = pymysql.connect(
            host=host, port=int(port),
            user=user, password=password,
            database=database
        )
        with conn.cursor() as cur:
            # 1. Create table if not exists
            cur.execute("""
                CREATE TABLE IF NOT EXISTS output_model (
                    player VARCHAR(255),
                    xgboost_position VARCHAR(255),
                    top_probabilities TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """)
            
            # 2. Check if columns exist (for pre-existing tables)
            cur.execute("SHOW COLUMNS FROM output_model")
            existing_cols = [row[0] for row in cur.fetchall()]
            
            if "top_probabilities" not in existing_cols:
                cur.execute("ALTER TABLE output_model ADD COLUMN top_probabilities TEXT")
            if "created_at" not in existing_cols:
                cur.execute("ALTER TABLE output_model ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP")
            
            # 3. Insert records
            insert_query = """
                INSERT INTO output_model (player, xgboost_position, top_probabilities)
                VALUES (%s, %s, %s)
            """
            
            data_to_insert = []
            for i, (name, label) in enumerate(zip(player_names, predictions)):
                top3_str = ""
                if probas is not None and classes is not None:
                    p = probas[i]
                    top3_idx = np.argsort(p)[::-1][:3]
                    top3_str = ", ".join(f"{classes[j]} ({p[j]*100:.1f}%)" for j in top3_idx)
                
                data_to_insert.append((name, label, top3_str))
            
            cur.executemany(insert_query, data_to_insert)
            conn.commit()
            print(f"[OK] Saved {len(data_to_insert)} result(s) to `output_model` table.")

    except Exception as e:
        print(f"[!] Error saving to DB: {e}")
    finally:
        if 'conn' in locals() and conn:
            conn.close()


if __name__ == "__main__":
    main()
