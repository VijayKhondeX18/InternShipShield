# InternShipShield: Fake Internship & Fake Job Offer Detection System Using Machine Learning

> **A Third-Year Engineering Capstone Project**  
> An empirical, multi-tier risk assessment platform engineered to protect students and career entrants from deceptive recruitment listings, predatory fee scams, and dubious corporate postings using structured Machine Learning classification.

---

## 1. Project Introduction & Problem Statement

University students, interns, and recent graduates frequently fall victim to sophisticated employment scams. Deceptive actors impersonate corporate entities, promise lucrative remote positions, and subsequently demand upfront "registration fees," "laptop security deposits," or compulsory "training package fees."

Traditional defenses often rely on Natural Language Processing (NLP) or sentiment analysis on job descriptions. However, scammers frequently copy-paste job descriptions verbatim from Fortune 500 corporations, rendering textual classifiers ineffective. Moreover, naive text classifiers discriminate against small businesses or non-native English speakers who write unpolished text.

**OfferShield** solves this by focusing strictly on **structured, non-linguistic facts**:
- Demanding upfront fees or deposits
- Personal vs. corporate domain emails
- Presence or absence of formal interviews
- Absence of written offer letters and binding employment contracts
- Disproportionate salary-to-experience ratios
- Government registry verification (CIN, MCA, RoC)

---

## 2. Project Objectives

1. **Structured Opportunity Assessment:** Evaluate multi-dimensional risk signals for internships and full-time job offers without language model bias.
2. **Two Isolated Machine Learning Pipelines:** Deploy dedicated Scikit-learn Random Forest models tailored to the distinct economics of internships vs. corporate job offers.
3. **Transparent Advisory Labeling:** Classify opportunities into neutral risk categories (*"Lower Indicated Risk"*, *"Needs Further Verification"*, *"Potentially Suspicious"*) accompanied by itemized red flags and actionable verification checklists.
4. **Secure Multi-Tier Full-Stack Architecture:** Decouple React/Vite frontend, Node.js/Express gateway, and Python/FastAPI microservice with JWT cookie sessions and Nodemailer email verification.

---

## 3. Technology Stack

| Layer | Technologies | Role |
|---|---|---|
| **Frontend** | React 18, Vite, React Router v6, Axios, Lucide React, Recharts, Vanilla CSS | Student-friendly interactive UI, form validation, dynamic dashboards |
| **Backend Gateway** | Node.js, Express.js, JWT (HTTP-Only Cookies), bcryptjs, Nodemailer, express-rate-limit | Authentication, email verification, input validation, DB access, ML dispatch |
| **Database** | MongoDB, Mongoose | Persistent storage for users and user-isolated prediction history |
| **Machine Learning** | Python 3.10+, Scikit-learn, Pandas, NumPy, Joblib, FastAPI, Uvicorn, Pydantic | Pipeline preprocessing (`ColumnTransformer`, `OneHotEncoder`), inference microservice |

---

## 4. System Architecture

```mermaid
graph TD
    subgraph Client Tier
        UI["React 18 + Vite (Port 5173)<br/>Interactive Dashboards & Assessment Forms"]
    end

    subgraph Gateway Tier
        API["Node.js / Express (Port 5000)<br/>Auth, Rate Limiting & Verification Gateway"]
        DB[("MongoDB (Port 27017)<br/>Users & Predictions Records")]
    end

    subgraph Machine Learning Tier
        ML["FastAPI Microservice (Port 8000)<br/>Python / Scikit-learn Inference"]
        M1["Internship Model<br/>(RandomForest Pipeline)"]
        M2["Job Offer Model<br/>(RandomForest Pipeline)"]
    end

    UI -->|"HTTP Requests (Cookies + Credentials)"| API
    API -->|"Mongoose Queries"| DB
    API -->|"Server-to-Server REST Dispatch"| ML
    ML --> M1
    ML --> M2
```

---

## 5. Project Folder Structure

```
InternshipShield Ml Project/
├── frontend/                     # React + Vite User Interface
│   ├── src/
│   │   ├── components/           # Navbar, Footer, ProtectedRoute, RiskBadge, ConfirmationModal
│   │   ├── context/              # AuthContext, ToastContext
│   │   ├── pages/                # 12 Required Application Pages
│   │   │   ├── LandingPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── EmailVerificationPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── InternshipDetectionPage.jsx
│   │   │   ├── JobOfferDetectionPage.jsx
│   │   │   ├── PredictionResultPage.jsx
│   │   │   ├── PredictionHistoryPage.jsx
│   │   │   ├── ProfilePage.jsx
│   │   │   ├── AboutPage.jsx
│   │   │   └── NotFoundPage.jsx
│   │   ├── services/             # Axios API client endpoints
│   │   ├── styles/               # index.css (Unified OfferShield Design System)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── backend/                      # Node.js + Express Gateway Service
│   ├── controllers/              # authController.js, predictionController.js
│   ├── middleware/               # authMiddleware.js, errorMiddleware.js, rateLimitMiddleware.js
│   ├── models/                   # User.js, Prediction.js
│   ├── routes/                   # authRoutes.js, predictionRoutes.js, userRoutes.js
│   ├── services/                 # emailService.js, mlClientService.js
│   ├── validators/               # authValidator.js, predictionValidator.js
│   ├── server.js                 # Express Application Entry Point
│   └── package.json
│
├── ml-service/                   # Python FastAPI Machine Learning Microservice
│   ├── data/                     # Synthesized Demonstration Datasets (CSV)
│   ├── models/                   # Fitted Scikit-learn Pipeline Artifacts (.joblib)
│   ├── app.py                    # FastAPI REST Inference Service
│   ├── schemas.py                # Pydantic Input/Output Schemas
│   ├── train_internship.py       # Internship Pipeline Training & Evaluation
│   ├── train_job_offer.py        # Job Offer Pipeline Training & Evaluation
│   └── requirements.txt
│
├── .env.example                  # Environment Configuration Template
├── .gitignore
└── README.md                     # Comprehensive Academic Documentation
```

---

## 6. Prerequisites

Ensure you have the following installed on your machine:
- **Node.js**: v18.0.0 or later (v20+ recommended)
- **npm**: v9.0.0 or later
- **Python**: v3.10 to v3.14
- **MongoDB**: Community Server running locally on `localhost:27017` (or MongoDB Atlas URI)

---

## 7. Installation & Setup Guide

### Step 1: Clone or Navigate to the Project Root

```bash
cd "c:\Users\khond\OneDrive\Desktop\InternshipShield Ml Project"
```

### Step 2: Configure Environment Variables

Create `.env` in the root folder based on `.env.example`:

```bash
cp .env.example .env
```

Default contents:
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
ML_SERVICE_URL=http://127.0.0.1:8000
MONGODB_URI=mongodb://127.0.0.1:27017/offershield_db
JWT_SECRET=super_secret_offershield_jwt_key_replace_in_production
JWT_EXPIRES_IN=7d
DEV_EMAIL_SIMULATION=true
```

---

## 8. Training the Machine Learning Models

Before starting the microservice, train the two Scikit-learn pipelines:

```bash
cd ml-service
python -m pip install -r requirements.txt
python train_internship.py
python train_job_offer.py
```

Outputs:
- Generates `data/internship_demo_dataset.csv` and `data/job_offer_demo_dataset.csv`
- Fits and exports `models/internship_model.joblib` and `models/job_offer_model.joblib`
- Displays full classification report, precision, recall, and confusion matrix.

---

## 9. Running the Services

OfferShield runs across three dedicated terminals:

### Terminal 1: Python ML Microservice (FastAPI)
```bash
cd ml-service
python -m uvicorn app:app --host 127.0.0.1 --port 8000 --reload
```
*Health Check:* `http://127.0.0.1:8000/health`

### Terminal 2: Node.js Express Gateway Backend
```bash
cd backend
npm install
npm start
```
*Health Check:* `http://localhost:5000/api/health`

### Terminal 3: React Frontend (Vite)
```bash
cd frontend
npm install
npm run dev
```
*Application URL:* `http://localhost:5173`

---

## 10. Manual Testing Checklist

| Test Case | Steps | Expected Result |
|---|---|---|
| **1. Registration** | Navigate to `/register`, enter valid credentials. | Account created, unverified state initialized, simulation token printed to console. |
| **2. Unverified Restriction** | Attempt navigating to `/check/internship`. | Redirected / blocked with requirement to verify email. |
| **3. Email Verification** | Visit `/verify-email` with token or click test helper. | Account state set to verified, prediction access unlocked. |
| **4. Login / Session** | Log in with registered email/password. | JWT cookie set; redirected to `/dashboard`. |
| **5. Internship Assessment** | Fill internship form with `fee_demanded = "Yes"`. | Report flags fee demand as critical red flag; outputs *"Potentially Suspicious"*. |
| **6. Job Offer Assessment** | Fill job offer form with standard corporate parameters. | Outputs *"Lower Indicated Risk"* with recommended verification checklist. |
| **7. History & Deletion** | Check `/history`, filter by type, delete one record. | Record dynamically removed; stats in `/dashboard` updated. |
| **8. ML Service Offline** | Stop FastAPI server; submit an assessment. | Friendly toast error: "Machine Learning service is currently offline...". |

---

## 11. Academic Limitations & Future Scope

### Limitations
- **Demonstration Dataset:** The current models are trained on synthetically generated distributions modeled after real-world scam case studies. Real-world corporate deployments require continuous ingestion of labeled regional fraud reports.
- **Advisory Only:** Predictions are heuristic probabilities and do not represent legal findings.

### Future Scope
- **Real-Time Corporate Registry Integration:** Integrate live REST APIs for Ministry of Corporate Affairs (MCA) / SEC / Companies House.
- **Email Header Analyzer:** Integrate DKIM/SPF domain reputation scanners for uploaded `.eml` headers.
- **Community Reporting Consortium:** Allow verified students to flag unlisted recruiting entities.

---

## 12. Viva Defense / Student Presentation Tips

When presenting this project to your examiner or supervisor:
1. **Explain the Architecture First:** Show how Express guards the database and authentication, while FastAPI handles ML inference independently.
2. **Justify Why No NLP Was Used:** Emphasize that text classifiers fail against scammers who copy-paste Fortune 500 job descriptions, whereas structured behavioral facts (upfront fees, no interviews, personal emails) cannot be spoofed.
3. **Highlight Security Best Practices:** Mention HTTP-Only cookies (protecting against XSS), bcrypt hashing, server-side authorization checks, and rate limiting.
#   I n t e r n S h i p S h i e l d  
 