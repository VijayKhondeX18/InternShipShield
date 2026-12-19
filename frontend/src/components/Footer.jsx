import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, AlertCircle, ExternalLink } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-inner">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#FFFFFF', marginBottom: 12 }}>
              <Shield size={20} color="#0F9D91" />
              <strong style={{ fontSize: '1.1rem' }}>InternShipShield</strong>
            </div>
            <p style={{ maxWidth: 440, fontSize: '0.88rem', lineHeight: 1.6, color: '#c4d2e0' }}>
              Academic Engineering Project: <em>"Fake Internship and Fake Job Offer Detection System Using Machine Learning"</em>.
              Empowering students and recent graduates with transparent, structured career opportunity risk evaluation.
            </p>
          </div>

          <div>
            <h4 style={{ color: '#FFFFFF', fontSize: '0.95rem', marginBottom: 12 }}>Quick Navigation</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.88rem' }}>
              <li><Link to="/about">About & Methodology</Link></li>
              <li><Link to="/check/internship">Internship Assessment</Link></li>
              <li><Link to="/check/job-offer">Job Offer Assessment</Link></li>
              <li><Link to="/dashboard">Student Dashboard</Link></li>
            </ul>
          </div>

          <div>
            <h4 style={{ color: '#FFFFFF', fontSize: '0.95rem', marginBottom: 12 }}>Safety Guidelines</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.88rem' }}>
              <li><span style={{ color: '#c4d2e0' }}>Never pay upfront application fees</span></li>
              <li><span style={{ color: '#c4d2e0' }}>Verify corporate domain email headers</span></li>
              <li><span style={{ color: '#c4d2e0' }}>Cross-check corporate registry filings</span></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertCircle size={15} color="#E5A12A" />
            <span>
              <strong>Academic Disclaimer:</strong> OfferShield evaluates risk indicators based on structured categorical and numeric patterns. Predictions are advisory assessments and do not constitute absolute legal or investigative proof of fraud. Legitimate organizations may have unverified details, and low-risk ratings do not eliminate personal due diligence requirements.
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
            <span>&copy; {new Date().getFullYear()} OfferShield • Third-Year Engineering Capstone Project</span>
            <span>Developed for Academic Demonstration</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
