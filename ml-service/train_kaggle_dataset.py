import os
import sys

# Ensure UTF-8 output encoding for non-ASCII directory paths
if sys.stdout.encoding != 'utf-8':
    try:
        sys.stdout.reconfigure(encoding='utf-8')
        sys.stderr.reconfigure(encoding='utf-8')
    except Exception:
        pass

import json
import numpy as np
import pandas as pd
import joblib
from sklearn.model_selection import train_test_split, StratifiedKFold, cross_val_score
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.pipeline import Pipeline
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    classification_report,
    confusion_matrix,
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    average_precision_score,
    precision_recall_curve,
    roc_curve
)

def train_and_evaluate_kaggle_model():
    print("=" * 70)
    print("[OfferShield] Kaggle Fake Internship & Job Offer Model Training")
    print("=" * 70)

    base_dir = os.path.dirname(os.path.abspath(__file__))
    data_path = os.path.join(base_dir, 'data', 'kaggle_internship_dataset.csv')
    models_dir = os.path.join(base_dir, 'models')
    os.makedirs(models_dir, exist_ok=True)

    if not os.path.exists(data_path):
        raise FileNotFoundError(f"Kaggle dataset not found at: {data_path}")

    # 1. Load Dataset
    print(f"\n[1/7] Loading dataset from: {data_path}")
    df = pd.read_csv(data_path)
    print(f"      Rows: {df.shape[0]}, Columns: {df.shape[1]}")
    print(f"      Columns: {list(df.columns)}")

    # 2. Inspect missing values & duplicates
    print("\n[2/7] Checking data quality & missing values:")
    missing = df.isnull().sum()
    print(missing[missing > 0] if missing.sum() > 0 else "      No missing values found.")

    # Drop posting_id to prevent data leakage
    df_cleaned = df.drop(columns=['posting_id']).copy()
    duplicates = df_cleaned.duplicated().sum()
    print(f"      Duplicate feature configurations (excluding ID): {duplicates}")

    # 3. Class Imbalance Analysis
    print("\n[3/7] Analyzing class distribution (Target: 'is_fraudulent'):")
    counts = df_cleaned['is_fraudulent'].value_counts()
    percentages = df_cleaned['is_fraudulent'].value_counts(normalize=True) * 100
    for cls, cnt in counts.items():
        label = "Legitimate" if cls == 0 else "Fraudulent"
        print(f"      Class {cls} ({label}): {cnt} samples ({percentages[cls]:.2f}%)")

    # 4. Features & Target Separation
    X = df_cleaned.drop(columns=['is_fraudulent'])
    y = df_cleaned['is_fraudulent']

    cat_cols = ['title', 'company_name', 'contract_type']
    text_cols = ['experience_letter_terms', 'package_benefits_detail']
    num_cols = ['contract_withholding_clause', 'has_official_email']

    # 5. Preprocessing & Model Pipeline
    print("\n[4/7] Building Scikit-Learn Preprocessing & Classification Pipeline:")
    preprocessor = ColumnTransformer(
        transformers=[
            ('cat', OneHotEncoder(handle_unknown='ignore', sparse_output=False), cat_cols),
            ('exp_terms_tfidf', TfidfVectorizer(max_features=40, stop_words='english'), 'experience_letter_terms'),
            ('pkg_tfidf', TfidfVectorizer(max_features=40, stop_words='english'), 'package_benefits_detail'),
            ('num', StandardScaler(), num_cols)
        ],
        remainder='drop'
    )

    clf = RandomForestClassifier(
        n_estimators=100,
        max_depth=8,
        min_samples_split=4,
        class_weight='balanced',
        random_state=42
    )

    pipeline = Pipeline(steps=[
        ('preprocessor', preprocessor),
        ('classifier', clf)
    ])

    # 6. Stratified Split (80% Train, 20% Unseen Test)
    print("\n[5/7] Performing Stratified Train-Test Split (80/20):")
    X_train, X_test, y_train, y_test = train_test_split(
        X, y,
        test_size=0.20,
        random_state=42,
        stratify=y
    )
    print(f"      Train Set: {X_train.shape[0]} samples (Fraud: {y_train.sum()})")
    print(f"      Test Set:  {X_test.shape[0]} samples (Fraud: {y_test.sum()})")

    # Fit pipeline
    print("\n[6/7] Training RandomForest pipeline...")
    pipeline.fit(X_train, y_train)

    # 7. Comprehensive Model Evaluation
    print("\n[7/7] Evaluating Model Performance on Unseen Test Split:")
    y_pred = pipeline.predict(X_test)
    y_prob = pipeline.predict_proba(X_test)[:, 1]

    acc = accuracy_score(y_test, y_pred)
    prec = precision_score(y_test, y_pred, zero_division=0)
    rec = recall_score(y_test, y_pred, zero_division=0)
    f1 = f1_score(y_test, y_pred, zero_division=0)
    cm = confusion_matrix(y_test, y_pred)
    roc_auc = roc_auc_score(y_test, y_prob)
    pr_auc = average_precision_score(y_test, y_prob)

    print(f"      Accuracy:               {acc:.4f} ({acc*100:.2f}%)")
    print(f"      Precision (Fraud):      {prec:.4f}")
    print(f"      Recall (Fraud):         {rec:.4f}")
    print(f"      F1-Score (Fraud):       {f1:.4f}")
    print(f"      ROC-AUC Score:          {roc_auc:.4f}")
    print(f"      PR-AUC (Avg Precision): {pr_auc:.4f}")
    print("\n      Confusion Matrix:")
    print(f"      [TN={cm[0,0]:3d}  FP={cm[0,1]:3d}]")
    print(f"      [FN={cm[1,0]:3d}  TP={cm[1,1]:3d}]")

    print("\n      Detailed Classification Report:")
    report_dict = classification_report(y_test, y_pred, output_dict=True, target_names=['Legitimate (0)', 'Fraudulent (1)'])
    print(classification_report(y_test, y_pred, target_names=['Legitimate (0)', 'Fraudulent (1)']))

    # Extract Feature Importances
    try:
        classifier_step = pipeline.named_steps['classifier']
        preprocessor_step = pipeline.named_steps['preprocessor']
        feature_names = preprocessor_step.get_feature_names_out()
        importances = classifier_step.feature_importances_
        sorted_idx = np.argsort(importances)[::-1][:15]
        top_features = [
            {"feature": str(feature_names[i]), "importance": float(round(importances[i], 4))}
            for i in sorted_idx
        ]
        print("      Top 10 Feature Importances:")
        for rank, tf in enumerate(top_features[:10], 1):
            print(f"        {rank}. {tf['feature']}: {tf['importance']:.4f}")
    except Exception as e:
        print(f"      Warning extracting feature names: {e}")
        top_features = []

    # Cross-Validation Score
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    cv_scores = cross_val_score(pipeline, X, y, cv=cv, scoring='f1')
    print(f"\n      5-Fold Stratified CV F1 Mean: {cv_scores.mean():.4f} (+/- {cv_scores.std():.4f})")

    # 8. Save Model & Metrics
    model_save_path = os.path.join(models_dir, 'kaggle_internship_model.joblib')
    metrics_save_path = os.path.join(models_dir, 'kaggle_model_metrics.json')

    joblib.dump(pipeline, model_save_path)
    print(f"\n[OK] Trained Kaggle Model Pipeline saved to: {model_save_path}")

    metrics_payload = {
        "dataset_name": "kaggle_internship_dataset.csv",
        "dataset_samples": int(df.shape[0]),
        "legitimate_samples": int(counts.get(0, 0)),
        "fraudulent_samples": int(counts.get(1, 0)),
        "class_imbalance_ratio": f"{percentages[1]:.2f}% fraudulent",
        "test_size": 0.20,
        "accuracy": float(round(acc, 4)),
        "precision": float(round(prec, 4)),
        "recall": float(round(rec, 4)),
        "f1_score": float(round(f1, 4)),
        "roc_auc": float(round(roc_auc, 4)),
        "pr_auc": float(round(pr_auc, 4)),
        "confusion_matrix": {
            "true_negatives": int(cm[0, 0]),
            "false_positives": int(cm[0, 1]),
            "false_negatives": int(cm[1, 0]),
            "true_positives": int(cm[1, 1])
        },
        "cv_f1_mean": float(round(cv_scores.mean(), 4)),
        "cv_f1_std": float(round(cv_scores.std(), 4)),
        "top_features": top_features,
        "classification_report": report_dict
    }

    with open(metrics_save_path, 'w', encoding='utf-8') as f:
        json.dump(metrics_payload, f, indent=2)
    print(f"[OK] Evaluation Metrics saved to: {metrics_save_path}")

    return metrics_payload

if __name__ == '__main__':
    train_and_evaluate_kaggle_model()
