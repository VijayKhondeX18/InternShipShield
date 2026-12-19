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
import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from schemas import (
    InternshipFeatures,
    JobOfferFeatures,
    KaggleFeatures,
    PredictionResponse,
    FactorContribution
)

from contextlib import asynccontextmanager
from fastapi import FastAPI

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: load the existing ML models
    print("InternShipShield ML Service starting...")
    load_models()

    yield

    # Shutdown
    print("InternShipShield ML Service stopped.")


app = FastAPI(
    title="OfferShield ML Microservice",
    description=(
        "Machine Learning inference service for Fake Internship "
        "and Fake Job Offer Detection with Kaggle Dataset Integration"
    ),
    version="2.0.0",
    lifespan=lifespan
)

# Allow local connections
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.path.join(BASE_DIR, 'models')
INTERNSHIP_MODEL_PATH = os.path.join(MODELS_DIR, 'internship_model.joblib')
JOB_OFFER_MODEL_PATH = os.path.join(MODELS_DIR, 'job_offer_model.joblib')
KAGGLE_MODEL_PATH = os.path.join(MODELS_DIR, 'kaggle_internship_model.joblib')
KAGGLE_METRICS_PATH = os.path.join(MODELS_DIR, 'kaggle_model_metrics.json')

internship_pipeline = None
job_offer_pipeline = None
kaggle_pipeline = None
kaggle_metrics = None

def load_models():
    """Attempts to load trained scikit-learn model pipelines and evaluation metrics."""
    global internship_pipeline, job_offer_pipeline, kaggle_pipeline, kaggle_metrics

    if os.path.exists(INTERNSHIP_MODEL_PATH):
        try:
            internship_pipeline = joblib.load(INTERNSHIP_MODEL_PATH)
            print(f"[OK] Loaded Clean Internship Model (No Company Registration) from {INTERNSHIP_MODEL_PATH}")
        except Exception as e:
            print(f"[ERROR] Failed to load Internship Model: {e}")
            internship_pipeline = None
    else:
        print(f"[WARN] Internship model file not found at {INTERNSHIP_MODEL_PATH}")

    if os.path.exists(JOB_OFFER_MODEL_PATH):
        try:
            job_offer_pipeline = joblib.load(JOB_OFFER_MODEL_PATH)
            print(f"[OK] Loaded Job Offer Model from {JOB_OFFER_MODEL_PATH}")
        except Exception as e:
            print(f"[ERROR] Failed to load Job Offer Model: {e}")
            job_offer_pipeline = None
    else:
        print(f"[WARN] Job Offer model file not found at {JOB_OFFER_MODEL_PATH}")

    if os.path.exists(KAGGLE_MODEL_PATH):
        try:
            kaggle_pipeline = joblib.load(KAGGLE_MODEL_PATH)
            print(f"[OK] Loaded Kaggle Dataset Model from {KAGGLE_MODEL_PATH}")
        except Exception as e:
            print(f"[ERROR] Failed to load Kaggle Model: {e}")
            kaggle_pipeline = None
    else:
        print(f"[WARN] Kaggle model file not found at {KAGGLE_MODEL_PATH}")

    if os.path.exists(KAGGLE_METRICS_PATH):
        try:
            with open(KAGGLE_METRICS_PATH, 'r', encoding='utf-8') as f:
                kaggle_metrics = json.load(f)
            print(f"[OK] Loaded Kaggle Evaluation Metrics from {KAGGLE_METRICS_PATH}")
        except Exception as e:
            print(f"[ERROR] Failed to load Kaggle Metrics: {e}")
            kaggle_metrics = None

# @app.on_event("startup")
# async def startup_event():
#     load_models()
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: load your existing ML models here
    print("InternShipShield ML Service starting...")

    yield

    # Shutdown: release resources if necessary
    print("InternShipShield ML Service stopped.")

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "OfferShield ML Inference Microservice",
        "models_loaded": {
            "internship_model": internship_pipeline is not None,
            "job_offer_model": job_offer_pipeline is not None,
            "kaggle_internship_model": kaggle_pipeline is not None
        },
        "kaggle_evaluation": {
            "trained": kaggle_metrics is not None,
            "accuracy": kaggle_metrics.get("accuracy") if kaggle_metrics else None,
            "f1_score": kaggle_metrics.get("f1_score") if kaggle_metrics else None,
            "roc_auc": kaggle_metrics.get("roc_auc") if kaggle_metrics else None
        },
        "is_demonstration_mode": True
    }

@app.post("/predict/internship", response_model=PredictionResponse)
def predict_internship(features: InternshipFeatures):
    global internship_pipeline, kaggle_pipeline
    if internship_pipeline is None or (os.path.exists(KAGGLE_MODEL_PATH) and kaggle_pipeline is None):
        load_models()

    if internship_pipeline is None and kaggle_pipeline is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Internship ML Models have not been trained or exported yet. Please run train_internship.py and train_kaggle_dataset.py."
        )

    # 1. Evaluate with Clean Internship Pipeline (Without Company Registration)
    core_features = {
        'company_website': features.company_website,
        'official_email': features.official_email,
        'interview_conducted': features.interview_conducted,
        'offer_letter_provided': features.offer_letter_provided,
        'fee_demanded': features.fee_demanded,
        'stipend_offered': features.stipend_offered,
        'monthly_stipend_amount': features.monthly_stipend_amount,
        'duration_months': features.duration_months,
        'contact_details_verified': features.contact_details_verified
    }
    df_core = pd.DataFrame([core_features])

    core_prob = 0.5
    if internship_pipeline is not None and hasattr(internship_pipeline, "predict_proba"):
        try:
            core_prob = float(internship_pipeline.predict_proba(df_core)[0][1])
        except Exception as e:
            print(f"[WARN] Error in core internship pipeline: {e}")

    # 2. Integrate Kaggle-Trained Pipeline
    # Translate / Adapt input attributes to compatible Kaggle features
    has_official_email = 1 if features.official_email == 'Yes' else 0
    withholding = features.contract_withholding_clause if features.contract_withholding_clause is not None else (1 if features.fee_demanded == 'Yes' else 0)
    contract_type = features.contract_type or ('Standard At-Will Employment Agreement' if features.fee_demanded == 'No' else 'International Training Bond Agreement')
    title = features.title or 'Data Analyst Intern'
    company_name = features.company_name or ('Meridian Health' if features.official_email == 'Yes' else 'Global Fast Growth Ltd')

    if features.experience_letter_terms:
        exp_terms = features.experience_letter_terms
    elif features.fee_demanded == 'Yes':
        exp_terms = "Immediate globally recognized experience letter provided right after payment of the processing fee."
    elif features.offer_letter_provided == 'No':
        exp_terms = "Experience certificate issued automatically without tracking actual project milestones."
    else:
        exp_terms = "Official experience letter issued via HR portal upon successful completion of the 3-month term."

    if features.package_benefits_detail:
        pkg_detail = features.package_benefits_detail
    elif features.fee_demanded == 'Yes':
        pkg_detail = "Guaranteed $1,500 weekly payout + free MacBook Pro and iPhone shipped to your home immediately."
    elif features.stipend_offered == 'No':
        pkg_detail = "Unpaid for academic credit; includes a $500 monthly travel/stipend allowance."
    elif features.monthly_stipend_amount > 50000:
        pkg_detail = "Earn up to $10,000 a month commissions with zero baseline targets or prior training."
    else:
        pkg_detail = "$4,000/month salary + medical/dental insurance options for entry-level roles."

    df_kaggle = pd.DataFrame([{
        'title': title,
        'company_name': company_name,
        'contract_type': contract_type,
        'experience_letter_terms': exp_terms,
        'package_benefits_detail': pkg_detail,
        'contract_withholding_clause': withholding,
        'has_official_email': has_official_email
    }])

    kaggle_prob = None
    if kaggle_pipeline is not None and hasattr(kaggle_pipeline, "predict_proba"):
        try:
            kaggle_prob = float(kaggle_pipeline.predict_proba(df_kaggle)[0][1])
        except Exception as e:
            print(f"[WARN] Error in Kaggle pipeline inference: {e}")

    # Combine probabilities with primary weight on the Kaggle-trained model when available
    if kaggle_prob is not None:
        risk_prob = float(round(0.65 * kaggle_prob + 0.35 * core_prob, 4))
        active_version = "Kaggle-RandomForest-Ensemble-v2.0"
    else:
        risk_prob = float(round(core_prob, 4))
        active_version = "RandomForest-Pipeline-v2.0-NoReg"

    # Strict rule override: upfront fee is #1 scam marker
    if features.fee_demanded == 'Yes' and risk_prob < 0.80:
        risk_prob = 0.85

    overall_score = int(round(risk_prob * 100))
    predicted_class = 1 if overall_score >= 50 else 0

    # Map standardized risk categories:
    # 0-29: Low Risk, 30-59: Moderate Risk, 60-79: High Risk, 80-100: Very High Risk
    if overall_score <= 29:
        risk_level = "Low Risk"
        explanation = "Opportunity indicators align closely with standard legitimate internships and show low overall risk."
    elif overall_score <= 59:
        risk_level = "Moderate Risk"
        explanation = "Opportunity exhibits moderate risk flags or unverified credentials requiring candidate due diligence."
    elif overall_score <= 79:
        risk_level = "High Risk"
        explanation = "Opportunity demonstrates elevated risk patterns frequently associated with predatory or dubious recruitment."
    else:
        risk_level = "Very High Risk"
        explanation = "Critical scam indicators detected (e.g. upfront fee demand or unverified corporate channels)."

    return PredictionResponse(
        opportunity_type="internship",
        predicted_class=predicted_class,
        risk_score=risk_prob,
        overall_risk_score=overall_score,
        risk_level=risk_level,
        model_version=active_version,
        is_demonstration_mode=True,
        explanation=explanation
    )

@app.post("/predict/kaggle", response_model=PredictionResponse)
def predict_kaggle_direct(features: KaggleFeatures):
    """Direct inference using the Kaggle dataset trained pipeline."""
    global kaggle_pipeline
    if kaggle_pipeline is None:
        load_models()
    if kaggle_pipeline is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Kaggle Dataset Model has not been trained yet. Please run train_kaggle_dataset.py first."
        )

    df = pd.DataFrame([features.dict()])
    try:
        predicted_class = int(kaggle_pipeline.predict(df)[0])
        prob = float(kaggle_pipeline.predict_proba(df)[0][1])
        overall_score = int(round(prob * 100))

        if overall_score <= 29:
            risk_level = "Low Risk"
        elif overall_score <= 59:
            risk_level = "Moderate Risk"
        elif overall_score <= 79:
            risk_level = "High Risk"
        else:
            risk_level = "Very High Risk"

        explanation = (
            "Listing features align with legitimate employment agreements in the Kaggle dataset."
            if predicted_class == 0
            else "Listing features match deceptive hiring anomalies identified in the Kaggle dataset."
        )

        return PredictionResponse(
            opportunity_type="kaggle_internship",
            predicted_class=predicted_class,
            risk_score=float(round(prob, 4)),
            overall_risk_score=overall_score,
            risk_level=risk_level,
            model_version="Kaggle-RandomForest-v2.0",
            is_demonstration_mode=True,
            explanation=explanation
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Inference error during Kaggle model prediction: {str(e)}"
        )

@app.post("/predict/job-offer", response_model=PredictionResponse)
def predict_job_offer(features: JobOfferFeatures):
    global job_offer_pipeline
    if job_offer_pipeline is None:
        load_models()
    if job_offer_pipeline is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Job Offer ML Model has not been trained or exported yet. Please run train_job_offer.py first."
        )

    input_dict = features.dict()
    df = pd.DataFrame([input_dict])

    try:
        predicted_class = int(job_offer_pipeline.predict(df)[0])
        risk_score = 0.5
        if hasattr(job_offer_pipeline, "predict_proba"):
            probs = job_offer_pipeline.predict_proba(df)[0]
            risk_score = float(round(probs[1], 4))

        # Rule check: payment demanded before joining
        if features.payment_demanded == 'Yes' and risk_score < 0.80:
            risk_score = 0.85

        overall_score = int(round(risk_score * 100))

        if overall_score <= 29:
            risk_level = "Low Risk"
            explanation = "Parameters align with standard corporate hiring characteristics."
        elif overall_score <= 59:
            risk_level = "Moderate Risk"
            explanation = "Parameters display moderate warning flags or unverified attributes."
        elif overall_score <= 79:
            risk_level = "High Risk"
            explanation = "Parameters align with documented high-risk recruitment anomalies."
        else:
            risk_level = "Very High Risk"
            explanation = "Critical payment demand or severe recruitment red flags detected."

        return PredictionResponse(
            opportunity_type="job_offer",
            predicted_class=predicted_class,
            risk_score=risk_score,
            overall_risk_score=overall_score,
            risk_level=risk_level,
            model_version="RandomForest-Pipeline-v1.0",
            is_demonstration_mode=True,
            explanation=explanation
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Inference error during job offer model prediction: {str(e)}"
        )
