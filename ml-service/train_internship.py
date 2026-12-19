import os
import sys

# Ensure UTF-8 output encoding for non-ASCII directory paths
if sys.stdout.encoding != 'utf-8':
    try:
        sys.stdout.reconfigure(encoding='utf-8')
        sys.stderr.reconfigure(encoding='utf-8')
    except Exception:
        pass

import numpy as np
import pandas as pd
import joblib
from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score, precision_score, recall_score, f1_score

def generate_internship_demo_dataset(num_samples=700, random_state=42):
    """
    Synthesizes a realistic demonstration dataset for educational ML evaluation.
    DISCLAIMER: This dataset is synthetically generated for software testing and pipeline demonstration.
    It does NOT represent a real-world verified corpus of fraud cases.
    NOTE: 'company_registration_verified' is completely removed per system specifications.
    """
    np.random.seed(random_state)
    records = []

    for _ in range(num_samples):
        # 35% probability of opportunity being suspicious/fraudulent
        is_fraud = 1 if np.random.rand() < 0.35 else 0

        if is_fraud:
            company_website = np.random.choice(['Yes', 'No'], p=[0.25, 0.75])
            official_email = np.random.choice(['Yes', 'No'], p=[0.15, 0.85])
            interview_conducted = np.random.choice(['Yes', 'No'], p=[0.20, 0.80])
            offer_letter_provided = np.random.choice(['Yes', 'No'], p=[0.50, 0.50])
            fee_demanded = np.random.choice(['Yes', 'No'], p=[0.85, 0.15])  # Major red flag
            stipend_offered = np.random.choice(['Yes', 'No'], p=[0.60, 0.40])
            
            if stipend_offered == 'Yes':
                monthly_stipend = float(np.random.choice([0, 15000, 45000, 75000]))
            else:
                monthly_stipend = 0.0
                
            duration_months = int(np.random.choice([1, 2, 3, 6]))
            contact_details_verified = np.random.choice(['Yes', 'No', 'Not Sure'], p=[0.10, 0.50, 0.40])

        else:
            company_website = np.random.choice(['Yes', 'No'], p=[0.95, 0.05])
            official_email = np.random.choice(['Yes', 'No'], p=[0.90, 0.10])
            interview_conducted = np.random.choice(['Yes', 'No'], p=[0.95, 0.05])
            offer_letter_provided = np.random.choice(['Yes', 'No'], p=[0.95, 0.05])
            fee_demanded = 'No'
            stipend_offered = np.random.choice(['Yes', 'No'], p=[0.80, 0.20])
            
            if stipend_offered == 'Yes':
                monthly_stipend = float(np.random.choice([8000, 15000, 25000, 35000]))
            else:
                monthly_stipend = 0.0
                
            duration_months = int(np.random.choice([2, 3, 6, 12]))
            contact_details_verified = np.random.choice(['Yes', 'No', 'Not Sure'], p=[0.85, 0.05, 0.10])

        records.append({
            'company_website': company_website,
            'official_email': official_email,
            'interview_conducted': interview_conducted,
            'offer_letter_provided': offer_letter_provided,
            'fee_demanded': fee_demanded,
            'stipend_offered': stipend_offered,
            'monthly_stipend_amount': monthly_stipend,
            'duration_months': duration_months,
            'contact_details_verified': contact_details_verified,
            'is_fraudulent': is_fraud
        })

    return pd.DataFrame(records)

def train_internship_model():
    print("=" * 65)
    print("[OfferShield] Training Internship Risk Classification Pipeline")
    print("=" * 65)

    base_dir = os.path.dirname(os.path.abspath(__file__))
    data_dir = os.path.join(base_dir, 'data')
    models_dir = os.path.join(base_dir, 'models')
    os.makedirs(data_dir, exist_ok=True)
    os.makedirs(models_dir, exist_ok=True)

    # 1. Synthesize and export demonstration dataset
    csv_path = os.path.join(data_dir, 'internship_demo_dataset.csv')
    df = generate_internship_demo_dataset(num_samples=800, random_state=42)
    df.to_csv(csv_path, index=False)
    print(f"[Dataset] Saved demonstration dataset to: {csv_path}")
    print(f"[Dataset] Shape: {df.shape}")
    print(f"[Dataset] Class Distribution:\n{df['is_fraudulent'].value_counts(normalize=True)}")

    # 2. Features and Target separation
    X = df.drop(columns=['is_fraudulent'])
    y = df['is_fraudulent']

    categorical_features = [
        'company_website',
        'official_email',
        'interview_conducted',
        'offer_letter_provided',
        'fee_demanded',
        'stipend_offered',
        'contact_details_verified'
    ]

    numeric_features = [
        'monthly_stipend_amount',
        'duration_months'
    ]

    # 3. Preprocessing Transformers
    categorical_transformer = Pipeline(steps=[
        ('imputer', SimpleImputer(strategy='constant', fill_value='Not Sure')),
        ('onehot', OneHotEncoder(handle_unknown='ignore', sparse_output=False))
    ])

    numeric_transformer = Pipeline(steps=[
        ('imputer', SimpleImputer(strategy='median')),
        ('scaler', StandardScaler())
    ])

    preprocessor = ColumnTransformer(
        transformers=[
            ('cat', categorical_transformer, categorical_features),
            ('num', numeric_transformer, numeric_features)
        ]
    )

    # 4. Pipeline with Classifier
    model_pipeline = Pipeline(steps=[
        ('preprocessor', preprocessor),
        ('classifier', RandomForestClassifier(n_estimators=100, max_depth=6, random_state=42))
    ])

    # 5. Reproducible Train / Test Split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.25, random_state=42, stratify=y
    )

    # 6. Fit Pipeline
    print("\n[Training] Fitting RandomForest pipeline on training set...")
    model_pipeline.fit(X_train, y_train)

    # 7. Evaluate on Unseen Test Set
    y_pred = model_pipeline.predict(X_test)
    y_prob = model_pipeline.predict_proba(X_test)[:, 1]

    acc = accuracy_score(y_test, y_pred)
    prec = precision_score(y_test, y_pred)
    rec = recall_score(y_test, y_pred)
    f1 = f1_score(y_test, y_pred)
    cm = confusion_matrix(y_test, y_pred)

    print("\n[Evaluation] Results on Unseen Test Split (Demonstration Data):")
    print(f"Accuracy:  {acc:.4f}")
    print(f"Precision: {prec:.4f}")
    print(f"Recall:    {rec:.4f}")
    print(f"F1-Score:  {f1:.4f}")
    print("\nConfusion Matrix:")
    print(cm)
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred, target_names=['Lower Risk (0)', 'Suspicious (1)']))

    # 8. Serialize Complete Fitted Pipeline
    model_save_path = os.path.join(models_dir, 'internship_model.joblib')
    joblib.dump(model_pipeline, model_save_path)
    print(f"[Export] Fitted Pipeline successfully exported to: {model_save_path}\n")

if __name__ == '__main__':
    train_internship_model()
