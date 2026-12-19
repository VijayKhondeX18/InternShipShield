import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, AlertTriangle, FileText, Search, ArrowRight, CheckCircle, ShieldAlert, Briefcase, HelpCircle, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LandingPage = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div>
      {/* Hero Section */}
      <section style={{
        background: 'linear-gradient(180deg, #FFFFFF 0%, #F4F7FB 100%)',
        padding: '64px 0 56px',
        borderBottom: '1px solid #E1E8F0',
      }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            backgroundColor: '#e6f6f5',
            color: '#0F9D91',
            padding: '6px 16px',
            borderRadius: 9999,
            fontSize: '0.85rem',
            fontWeight: 600,
            marginBottom: 20,
          }}>
            <ShieldCheck size={16} />
            Academic Career Safety & Risk Assessment Tool
          </div>

          <h1 style={{
            fontSize: 'clamp(2rem, 4vw, 3.25rem)',
            maxWidth: 820,
            margin: '0 auto 20px',
            color: '#173B57',
            letterSpacing: '-0.02em',
          }}>
            Your Next Opportunity Should Be a Safe One.
          </h1>

          <p style={{
            fontSize: '1.15rem',
            color: '#718096',
            maxWidth: 680,
            margin: '0 auto 32px',
            lineHeight: 1.6,
          }}>
            OfferShield evaluates structured indicators from internship postings and job offers to highlight predatory fees, unverified credentials, and deceptive recruitment practices using machine learning.
          </p>

          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to={isAuthenticated ? '/dashboard' : '/register'} className="btn btn-secondary btn-lg">
              Get Started
              <ArrowRight size={18} />
            </Link>
            <a href="#how-it-works" className="btn btn-outline btn-lg">
              How It Works
            </a>
          </div>

          {/* Academic Note */}
          <div style={{
            marginTop: 36,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            fontSize: '0.82rem',
            color: '#718096',
            backgroundColor: '#FFFFFF',
            padding: '8px 18px',
            borderRadius: 8,
            border: '1px solid #E1E8F0',
          }}>
            <Lock size={14} color="#0F9D91" />
            No resume text scraping • Structured verification criteria • Privacy focused
          </div>
        </div>
      </section>

      {/* 3 Core Feature Cards */}
      <section style={{ padding: '64px 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 44 }}>
            <h2 style={{ fontSize: '1.85rem', marginBottom: 10 }}>Specialized Assessment Modules</h2>
            <p style={{ color: '#718096', maxWidth: 580, margin: '0 auto' }}>
              Distinct models tailored to the unique economic red flags of internships versus full-time employment offers.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 28 }}>
            <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                backgroundColor: '#e6f6f5',
                color: '#0F9D91',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 20,
              }}>
                <ShieldAlert size={26} />
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: 12 }}>Internship Checks</h3>
              <p style={{ color: '#718096', fontSize: '0.92rem', lineHeight: 1.6, flex: 1 }}>
                Evaluate registration fee demands, unpaid stipends, lack of interview processes, and dubious corporate registration often targeted at students seeking semester credits.
              </p>
              <div style={{ marginTop: 20 }}>
                <Link to="/check/internship" className="btn btn-outline btn-sm" style={{ width: '100%' }}>
                  Inspect Internship
                </Link>
              </div>
            </div>

            <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                backgroundColor: '#ebf5fb',
                color: '#173B57',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 20,
              }}>
                <Briefcase size={26} />
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: 12 }}>Job Offer Checks</h3>
              <p style={{ color: '#718096', fontSize: '0.92rem', lineHeight: 1.6, flex: 1 }}>
                Examine abnormal salary multipliers, pre-joining security deposits, absence of employment contracts, and unverified telephone directories across corporate positions.
              </p>
              <div style={{ marginTop: 20 }}>
                <Link to="/check/job-offer" className="btn btn-outline btn-sm" style={{ width: '100%' }}>
                  Inspect Job Offer
                </Link>
              </div>
            </div>

            <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                backgroundColor: '#fdf6e9',
                color: '#E5A12A',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 20,
              }}>
                <FileText size={26} />
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: 12 }}>Actionable Risk Summaries</h3>
              <p style={{ color: '#718096', fontSize: '0.92rem', lineHeight: 1.6, flex: 1 }}>
                Receive clear breakdowns classifying opportunities into Lower Indicated Risk, Needs Further Verification, or Potentially Suspicious with step-by-step verification checklists.
              </p>
              <div style={{ marginTop: 20 }}>
                <Link to="/history" className="btn btn-outline btn-sm" style={{ width: '100%' }}>
                  View Past Reports
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Step Explanation Section */}
      <section id="how-it-works" style={{ backgroundColor: '#FFFFFF', padding: '64px 0', borderTop: '1px solid #E1E8F0', borderBottom: '1px solid #E1E8F0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <h2 style={{ fontSize: '1.85rem', marginBottom: 10 }}>How OfferShield Works</h2>
            <p style={{ color: '#718096', maxWidth: 620, margin: '0 auto' }}>
              A four-step structured evaluation process designed to help you verify career offers before sharing sensitive identity documents or bank details.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 24 }}>
            <div style={{ textAlign: 'center', padding: 16 }}>
              <div style={{
                width: 52,
                height: 52,
                borderRadius: '50%',
                backgroundColor: '#173B57',
                color: '#FFFFFF',
                fontSize: '1.25rem',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px',
              }}>
                1
              </div>
              <h4 style={{ fontSize: '1.1rem', marginBottom: 8 }}>Enter Details</h4>
              <p style={{ color: '#718096', fontSize: '0.88rem', lineHeight: 1.5 }}>
                Fill in structured, non-linguistic facts such as email domain type, interview completion, stipend/salary, and deposit requests.
              </p>
            </div>

            <div style={{ textAlign: 'center', padding: 16 }}>
              <div style={{
                width: 52,
                height: 52,
                borderRadius: '50%',
                backgroundColor: '#0F9D91',
                color: '#FFFFFF',
                fontSize: '1.25rem',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px',
              }}>
                2
              </div>
              <h4 style={{ fontSize: '1.1rem', marginBottom: 8 }}>Analyze Information</h4>
              <p style={{ color: '#718096', fontSize: '0.88rem', lineHeight: 1.5 }}>
                Our Scikit-learn Random Forest classification pipeline evaluates patterns against demonstrated baseline parameters.
              </p>
            </div>

            <div style={{ textAlign: 'center', padding: 16 }}>
              <div style={{
                width: 52,
                height: 52,
                borderRadius: '50%',
                backgroundColor: '#E5A12A',
                color: '#FFFFFF',
                fontSize: '1.25rem',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px',
              }}>
                3
              </div>
              <h4 style={{ fontSize: '1.1rem', marginBottom: 8 }}>Review Risk Indicators</h4>
              <p style={{ color: '#718096', fontSize: '0.88rem', lineHeight: 1.5 }}>
                Examine identified anomalies such as fee demands, missing websites, or disproportionate salary claims.
              </p>
            </div>

            <div style={{ textAlign: 'center', padding: 16 }}>
              <div style={{
                width: 52,
                height: 52,
                borderRadius: '50%',
                backgroundColor: '#239B65',
                color: '#FFFFFF',
                fontSize: '1.25rem',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px',
              }}>
                4
              </div>
              <h4 style={{ fontSize: '1.1rem', marginBottom: 8 }}>Make Informed Decision</h4>
              <p style={{ color: '#718096', fontSize: '0.88rem', lineHeight: 1.5 }}>
                Follow recommended verification actions (corporate registry lookups, WHOIS checks, LinkedIn cross-referencing) before committing.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* About Project Preview */}
      <section style={{ padding: '64px 0' }}>
        <div className="container">
          <div className="card" style={{ padding: 40, backgroundColor: '#FFFFFF' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 36, alignItems: 'center' }}>
              <div>
                <span className="brand-badge" style={{ marginBottom: 12, display: 'inline-block' }}>Academic Scope</span>
                <h3 style={{ fontSize: '1.65rem', marginBottom: 16 }}>Why Structured Fields Instead of Natural Language?</h3>
                <p style={{ color: '#718096', lineHeight: 1.6, marginBottom: 16 }}>
                  Scammers often copy legitimate job descriptions verbatim from Fortune 500 companies. Relying on Natural Language Processing (NLP) or sentiment analysis can be easily deceived by sophisticated wording.
                </p>
                <p style={{ color: '#718096', lineHeight: 1.6, marginBottom: 24 }}>
                  OfferShield focuses strictly on <strong>operational, behavioral, and financial anomalies</strong>—such as paying upfront fees, lack of legitimate interviews, and personal email domains—which scammers cannot easily disguise.
                </p>
                <Link to="/about" className="btn btn-secondary">
                  Read Full Project Documentation
                </Link>
              </div>

              <div style={{
                backgroundColor: '#F4F7FB',
                padding: 24,
                borderRadius: 12,
                border: '1px solid #E1E8F0',
              }}>
                <h4 style={{ fontSize: '1rem', marginBottom: 14, color: '#173B57' }}>Key Engineering Attributes</h4>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 12, fontSize: '0.9rem' }}>
                  <li style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <CheckCircle size={16} color="#239B65" />
                    <span>Two isolated Scikit-learn Random Forest models</span>
                  </li>
                  <li style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <CheckCircle size={16} color="#239B65" />
                    <span>Microservice architecture with Express & FastAPI</span>
                  </li>
                  <li style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <CheckCircle size={16} color="#239B65" />
                    <span>JWT cookie auth with email token verification</span>
                  </li>
                  <li style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <CheckCircle size={16} color="#239B65" />
                    <span>Transparent risk categories with neutral labeling</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
