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

def generate_job_offer_demo_dataset(num_samples=800, random_state=42):
    """
    Synthesizes a realistic demonstration dataset for job offer risk evaluation.
    DISCLAIMER: This dataset is synthetically generated for academic demonstration and software workflow testing.
    It does NOT represent a real-world verified corpus of fraud cases.
    """
    np.random.seed(random_state)
    records = []

    for _ in range(num_samples):
        # 30% probability of elevated risk / suspicious offer
        is_fraud = 1 if np.random.rand() < 0.30 else 0

        if is_fraud:
            company_website = np.random.choice(['Yes', 'No'], p=[0.30, 0.70])
            official_email = np.random.choice(['Yes', 'No'], p=[0.15, 0.85])
            company_registration = np.random.choice(['Yes', 'No', 'Not Sure'], p=[0.10, 0.55, 0.35])
            interview_conducted = np.random.choice(['Yes', 'No'], p=[0.15, 0.85])
            official_offer_letter = np.random.choice(['Yes', 'No'], p=[0.60, 0.40])
            payment_demanded = np.random.choice(['Yes', 'No'], p=[0.90, 0.10])  # Extreme red flag
            background_verification = np.random.choice(['Yes', 'No', 'Not Sure'], p=[0.10, 0.60, 0.30])
            experience_required = np.random.choice(['Yes', 'No'], p=[0.20, 0.80])
            
            typical_salary = float(np.random.choice([400000, 600000, 800000, 1200000]))
            multiplier = np.random.uniform(1.8, 3.5)
            offered_salary = round(typical_salary * multiplier, -3)

            contact_details_verified = np.random.choice(['Yes', 'No', 'Not Sure'], p=[0.10, 0.50, 0.40])
            employment_contract = np.random.choice(['Yes', 'No'], p=[0.30, 0.70])

        else:
            company_website = np.random.choice(['Yes', 'No'], p=[0.96, 0.04])
            official_email = np.random.choice(['Yes', 'No'], p=[0.92, 0.08])
            company_registration = np.random.choice(['Yes', 'No', 'Not Sure'], p=[0.85, 0.05, 0.10])
            interview_conducted = np.random.choice(['Yes', 'No'], p=[0.98, 0.02])
            official_offer_letter = 'Yes'
            payment_demanded = 'No'
            background_verification = np.random.choice(['Yes', 'No', 'Not Sure'], p=[0.85, 0.05, 0.10])
            experience_required = np.random.choice(['Yes', 'No'], p=[0.75, 0.25])

            typical_salary = float(np.random.choice([400000, 650000, 900000, 1500000]))
            multiplier = np.random.uniform(0.85, 1.25)
            offered_salary = round(typical_salary * multiplier, -3)

            contact_details_verified = np.random.choice(['Yes', 'No', 'Not Sure'], p=[0.90, 0.03, 0.07])
            employment_contract = 'Yes'

        records.append({
            'company_website': company_website,
            'official_email': official_email,
            'company_registration_verified': company_registration,
            'interview_conducted': interview_conducted,
            'official_offer_letter': official_offer_letter,
            'payment_demanded': payment_demanded,
            'background_verification': background_verification,
            'experience_required': experience_required,
            'offered_annual_salary': offered_salary,
            'typical_annual_salary': typical_salary,
            'contact_details_verified': contact_details_verified,
            'employment_contract': employment_contract,
            'is_fraudulent': is_fraud
        })

    return pd.DataFrame(records)

def train_job_offer_model():
    print("=" * 65)
    print("[OfferShield] Training Job Offer Risk Classification Pipeline")
    print("=" * 65)

    base_dir = os.path.dirname(os.path.abspath(__file__))
    data_dir = os.path.join(base_dir, 'data')
    models_dir = os.path.join(base_dir, 'models')
    os.makedirs(data_dir, exist_ok=True)
    os.makedirs(models_dir, exist_ok=True)

    # 1. Synthesize and export demonstration dataset
    csv_path = os.path.join(data_dir, 'job_offer_demo_dataset.csv')
    df = generate_job_offer_demo_dataset(num_samples=900, random_state=42)
    df.to_csv(csv_path, index=False)
    print(f"[Dataset] Saved demonstration dataset to: {csv_path}")
    print(f"[Dataset] Shape: {df.shape}")
    print(f"[Dataset] Class Distribution:\n{df['is_fraudulent'].value_counts(normalize=True)}")

    # 2. Features and Target
    X = df.drop(columns=['is_fraudulent'])
    y = df['is_fraudulent']

    categorical_features = [
        'company_website',
        'official_email',
        'company_registration_verified',
        'interview_conducted',
        'official_offer_letter',
        'payment_demanded',
        'background_verification',
        'experience_required',
        'contact_details_verified',
        'employment_contract'
    ]

    numeric_features = [
        'offered_annual_salary',
        'typical_annual_salary'
    ]

    # 3. Transformers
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

    # 4. Model Pipeline
    model_pipeline = Pipeline(steps=[
        ('preprocessor', preprocessor),
        ('classifier', RandomForestClassifier(n_estimators=100, max_depth=6, random_state=42))
    ])

    # 5. Split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.25, random_state=42, stratify=y
    )

    # 6. Fit
    print("\n[Training] Fitting RandomForest pipeline on training set...")
    model_pipeline.fit(X_train, y_train)

    # 7. Evaluate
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

    # 8. Serialize
    model_save_path = os.path.join(models_dir, 'job_offer_model.joblib')
    joblib.dump(model_pipeline, model_save_path)
    print(f"[Export] Fitted Pipeline successfully exported to: {model_save_path}\n")

if __name__ == '__main__':
    train_job_offer_model()
