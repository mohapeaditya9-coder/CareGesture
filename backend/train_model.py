"""
CareGesture — ML Classification Workflow (scikit-learn)
--------------------------------------------------------------------------
Trains and compares three lightweight classifiers on normalized 63-feature
MediaPipe hand landmarks from `backend/data/gesture_samples.csv`:
  1. K-Nearest Neighbors (KNN)
  2. Support Vector Machine (SVM with RBF kernel + probability output)
  3. Random Forest Classifier

Saves:
  - Best model pipeline -> `backend/models/gesture_classifier.joblib`
  - Evaluation metrics  -> `backend/models/metrics.json`

Usage:
  python backend/train_model.py
"""

import argparse
import csv
import json
import sys
from pathlib import Path
from typing import Dict, List, Tuple

from features import FEATURE_COLUMNS
from gesture_mapping import DISCLAIMER

DEFAULT_CSV = Path(__file__).parent / "data" / "gesture_samples.csv"
MODELS_DIR = Path(__file__).parent / "models"
MODEL_PATH = MODELS_DIR / "gesture_classifier.joblib"
METRICS_PATH = MODELS_DIR / "metrics.json"


def _require_ml_deps():
    try:
        import joblib
        import numpy as np
        from sklearn.ensemble import RandomForestClassifier
        from sklearn.metrics import (
            accuracy_score,
            classification_report,
            confusion_matrix,
            precision_recall_fscore_support,
        )
        from sklearn.model_selection import train_test_split
        from sklearn.neighbors import KNeighborsClassifier
        from sklearn.pipeline import Pipeline
        from sklearn.preprocessing import StandardScaler
        from sklearn.svm import SVC

        return {
            "joblib": joblib,
            "np": np,
            "RandomForestClassifier": RandomForestClassifier,
            "accuracy_score": accuracy_score,
            "classification_report": classification_report,
            "confusion_matrix": confusion_matrix,
            "precision_recall_fscore_support": precision_recall_fscore_support,
            "train_test_split": train_test_split,
            "KNeighborsClassifier": KNeighborsClassifier,
            "Pipeline": Pipeline,
            "StandardScaler": StandardScaler,
            "SVC": SVC,
        }
    except ImportError as exc:
        print(
            f"[Error] Missing ML dependency ({exc.name}).\n"
            "Install backend dependencies first:\n"
            "  pip install -r backend/requirements.txt",
            file=sys.stderr,
        )
        sys.exit(1)


def load_dataset(csv_path: Path, np) -> Tuple[object, object, List[str]]:
    if not csv_path.exists():
        print(
            f"[Error] Dataset not found: {csv_path}\n"
            "First collect consented demo samples using:\n"
            "  python backend/collect_samples.py",
            file=sys.stderr,
        )
        sys.exit(1)

    rows_x: List[List[float]] = []
    rows_y: List[str] = []
    with csv_path.open("r", encoding="utf-8", newline="") as f:
        reader = csv.DictReader(f)
        for row in reader:
            label = (row.get("label") or "").strip()
            if not label:
                continue
            try:
                vec = [float(row[col]) for col in FEATURE_COLUMNS]
            except (KeyError, TypeError, ValueError):
                continue
            rows_x.append(vec)
            rows_y.append(label)

    if len(rows_x) < 12:
        print(
            f"[Error] Need at least 12 labeled samples to train (found {len(rows_x)}).\n"
            "Collect more examples across all 5 gestures + neutral pose.",
            file=sys.stderr,
        )
        sys.exit(1)

    labels = sorted(set(rows_y))
    return np.asarray(rows_x, dtype=np.float32), np.asarray(rows_y), labels


def train_and_evaluate(csv_path: Path, model_out: Path, metrics_out: Path) -> None:
    ml = _require_ml_deps()
    X, y, labels = load_dataset(csv_path, ml["np"])

    print(f"Loaded {len(y)} samples across {len(labels)} classes: {', '.join(labels)}")
    X_train, X_test, y_train, y_test = ml["train_test_split"](
        X,
        y,
        test_size=0.25,
        random_state=42,
        stratify=y if len(y) >= len(labels) * 4 else None,
    )

    candidates: Dict[str, object] = {
        "KNN": ml["Pipeline"]([
            ("scaler", ml["StandardScaler"]()),
            ("clf", ml["KNeighborsClassifier"](n_neighbors=min(5, len(X_train)))),
        ]),
        "SVM": ml["Pipeline"]([
            ("scaler", ml["StandardScaler"]()),
            ("clf", ml["SVC"](kernel="rbf", C=3.0, gamma="scale", probability=True, random_state=42)),
        ]),
        "Random Forest": ml["RandomForestClassifier"](
            n_estimators=180,
            random_state=42,
        ),
    }

    best_name = None
    best_model = None
    best_f1 = -1.0
    comparison = []
    best_preds = None

    for name, pipeline in candidates.items():
        pipeline.fit(X_train, y_train)
        preds = pipeline.predict(X_test)
        acc = float(ml["accuracy_score"](y_test, preds))
        prec, rec, f1, _ = ml["precision_recall_fscore_support"](
            y_test, preds, average="macro", zero_division=0
        )
        comparison.append({
            "name": name,
            "accuracy": round(acc * 100, 2),
            "precision": round(float(prec) * 100, 2),
            "recall": round(float(rec) * 100, 2),
            "f1": round(float(f1) * 100, 2),
        })
        print(f"  {name:<14} | Acc: {acc*100:5.1f}% | P: {prec*100:5.1f}% | R: {rec*100:5.1f}% | F1: {f1*100:5.1f}%")
        if float(f1) > best_f1:
            best_f1 = float(f1)
            best_name = name
            best_model = pipeline
            best_preds = preds

    cm = ml["confusion_matrix"](y_test, best_preds, labels=labels).tolist()
    report_text = ml["classification_report"](y_test, best_preds, labels=labels, zero_division=0)
    print(f"\nBest model: {best_name} (macro F1 = {best_f1*100:.1f}%)")
    print(report_text)

    model_out.parent.mkdir(parents=True, exist_ok=True)
    ml["joblib"].dump(
        {"model": best_model, "model_name": best_name, "labels": labels},
        model_out,
    )

    metrics_payload = {
        "disclaimer": DISCLAIMER,
        "selectedModel": best_name,
        "sampleCount": int(len(y)),
        "trainCount": int(len(y_train)),
        "testCount": int(len(y_test)),
        "labels": labels,
        "modelComparison": comparison,
        "confusionMatrix": cm,
    }
    metrics_out.write_text(json.dumps(metrics_payload, indent=2), encoding="utf-8")

    print(f"Saved model   -> {model_out}")
    print(f"Saved metrics -> {metrics_out}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Train CareGesture ML gesture classifiers.")
    parser.add_argument("--data", type=Path, default=DEFAULT_CSV, help="Path to gesture_samples.csv")
    parser.add_argument("--model-out", type=Path, default=MODEL_PATH, help="Output joblib path")
    parser.add_argument("--metrics-out", type=Path, default=METRICS_PATH, help="Output metrics JSON path")
    args = parser.parse_args()
    train_and_evaluate(args.data, args.model_out, args.metrics_out)


if __name__ == "__main__":
    main()
