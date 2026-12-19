import React from 'react';
import { Shield, BookOpen, Layers, Cpu, Database, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';

const AboutPage = () => {
  return (
    <div className="container" style={{ paddingTop: 36, maxWidth: 900 }}>
      {/* Title Header */}
      <div style={{ marginBottom: 32, textAlign: 'center' }}>
        <span className="brand-badge" style={{ marginBottom: 12, display: 'inline-block' }}>
          Academic Engineering Capstone
        </span>
        <h1 style={{ fontSize: '2.1rem', color: '#173B57', marginBottom: 12 }}>
          Fake Internship and Fake Job Offer Detection System Using Machine Learning
        </h1>
        <p style={{ color: '#718096', fontSize: '1.05rem', maxWidth: 680, margin: '0 auto' }}>
          An empirical, multi-tier risk classification system engineered to protect university students from predatory recruitment scams and fraudulent opportunity listings.
        </p>
      </div>

      {/* Project Objective Card */}
      <div className="card" style={{ padding: 32, marginBottom: 28 }}>
        <h2 style={{ fontSize: '1.35rem', color: '#173B57', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 10 }}>
          <BookOpen size={22} color="#0F9D91" />
          1. Problem Statement & Motivation
        </h2>
        <p style={{ color: '#263445', lineHeight: 1.6, marginBottom: 14 }}>
          With the proliferation of remote internships and virtual hiring processes, deceptive recruiters increasingly target college students and recent graduates. These fraudulent listings frequently coerce candidates into paying upfront "registration fees," "security deposits," or mandatory "training package fees" before issuing fake certificates.
        </p>
        <p style={{ color: '#263445', lineHeight: 1.6 }}>
          <strong>OfferShield</strong> was engineered as an objective decision-support application. It evaluates structured behavioral, financial, and organizational signals without linguistic bias, providing immediate transparency and recommended verification steps.
        </p>
      </div>

      {/* Technical Architecture */}
      <div className="card" style={{ padding: 32, marginBottom: 28 }}>
        <h2 style={{ fontSize: '1.35rem', color: '#173B57', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 10 }}>
          <Layers size={22} color="#0F9D91" />
          2. Multi-Tier Microservice Architecture
        </h2>
        <p style={{ color: '#263445', lineHeight: 1.6, marginBottom: 18 }}>
          The system strictly decouples the client user interface, the secure backend orchestration gateway, and the Python machine learning service:
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
          <div style={{ backgroundColor: '#F4F7FB', padding: 20, borderRadius: 10, border: '1px solid #E1E8F0' }}>
            <div style={{ fontWeight: 600, color: '#173B57', marginBottom: 6 }}>1. Frontend Tier (React & Vite)</div>
            <p style={{ fontSize: '0.85rem', color: '#718096', lineHeight: 1.5 }}>
              Responsive web application providing form validation, dashboard analytics via Recharts, and accessible risk reports.
            </p>
          </div>

          <div style={{ backgroundColor: '#F4F7FB', padding: 20, borderRadius: 10, border: '1px solid #E1E8F0' }}>
            <div style={{ fontWeight: 600, color: '#173B57', marginBottom: 6 }}>2. Gateway Tier (Node.js & Express)</div>
            <p style={{ fontSize: '0.85rem', color: '#718096', lineHeight: 1.5 }}>
              Manages JWT authentication in secure cookies, rate limiting, MongoDB persistence, Nodemailer email verification, and input sanitation.
            </p>
          </div>

          <div style={{ backgroundColor: '#F4F7FB', padding: 20, borderRadius: 10, border: '1px solid #E1E8F0' }}>
            <div style={{ fontWeight: 600, color: '#173B57', marginBottom: 6 }}>3. ML Microservice (FastAPI & Scikit-learn)</div>
            <p style={{ fontSize: '0.85rem', color: '#718096', lineHeight: 1.5 }}>
              Executes isolated Random Forest preprocessing and classification pipelines, returning class predictions and calibrated risk indicators.
            </p>
          </div>
        </div>
      </div>

      {/* Why No NLP? */}
      <div className="card" style={{ padding: 32, marginBottom: 28 }}>
        <h2 style={{ fontSize: '1.35rem', color: '#173B57', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 10 }}>
          <Cpu size={22} color="#0F9D91" />
          3. Rationale for Structured Attributes vs. NLP Text Models
        </h2>
        <div style={{ color: '#263445', lineHeight: 1.6, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <p>
            Many naive scam detectors attempt to use Natural Language Processing (NLP) or LLM text sentiment analysis on job description paragraphs. In practical engineering, this creates significant vulnerabilities:
          </p>
          <ul style={{ paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.92rem' }}>
            <li>
              <strong>Adversarial Text Copying:</strong> Scammers routinely copy-paste job descriptions verbatim from Fortune 500 corporations like Microsoft or Google, rendering textual classifiers completely ineffective.
            </li>
            <li>
              <strong>Linguistic Discrimination:</strong> Non-native English founders and small legitimate local businesses often write unpolished job descriptions that text models unfairly penalize as "suspicious".
            </li>
            <li>
              <strong>Focus on Unforgeable Signals:</strong> By prioritizing objective behavioral facts (upfront fee demands, lack of interviews, personal vs corporate email domains, missing contracts), OfferShield focuses on factors that fraudulent actors cannot disguise.
            </li>
          </ul>
        </div>
      </div>

      {/* Demonstration Dataset & Ethics */}
      <div className="card" style={{ padding: 32 }}>
        <h2 style={{ fontSize: '1.35rem', color: '#173B57', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 10 }}>
          <Database size={22} color="#0F9D91" />
          4. Dataset Disclosures & Academic Ethics
        </h2>
        <div style={{
          backgroundColor: '#fdf6e9',
          border: '1px solid rgba(229, 161, 42, 0.4)',
          borderRadius: 8,
          padding: 16,
          marginBottom: 16,
          display: 'flex',
          gap: 12,
        }}>
          <AlertTriangle size={20} color="#E5A12A" style={{ flexShrink: 0 }} />
          <div style={{ fontSize: '0.88rem', color: '#925f05', lineHeight: 1.5 }}>
            <strong>Academic Transparency Notice:</strong> The models bundled in this software are trained on synthetically generated demonstration distributions reflecting documented recruitment scam patterns. The data is created strictly for software architecture demonstration, reproducible testing, and academic evaluation.
          </div>
        </div>
        <p style={{ color: '#718096', fontSize: '0.88rem', lineHeight: 1.6 }}>
          As required by responsible engineering practices, OfferShield never claims that a model prediction constitutes absolute legal proof of fraudulent intent. The tool is designed to educate candidates and prompt structured due diligence.
        </p>
      </div>
    </div>
  );
};

export default AboutPage;
