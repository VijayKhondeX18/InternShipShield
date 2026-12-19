import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  RotateCcw,
  Eye,
  Info,
  FileCheck2,
} from 'lucide-react';
import { predictionAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import ConfirmationModal from '../components/ConfirmationModal';

const InternshipDetectionPage = () => {
  const navigate = useNavigate();
  const toast = useToast();

  const initialForm = {
    company_website: 'Yes',
    official_email: 'Yes',
    interview_conducted: 'Yes',
    offer_letter_provided: 'Yes',
    fee_demanded: 'No',
    stipend_offered: 'Yes',
    monthly_stipend_amount: 15000,
    duration_months: 3,
    contact_details_verified: 'Not Sure',
    // Kaggle dataset compatible fields
    title: 'Data Analyst Intern',
    contract_type: 'Fixed-term Internship Contract',
    contract_withholding_clause: 0,
  };

  const [formData, setFormData] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [isReviewOpen, setIsReviewOpen] = useState(false);

  const validate = () => {
    const errs = {};
    const stipend = Number(formData.monthly_stipend_amount);
    if (isNaN(stipend) || stipend < 0 || stipend > 500000) {
      errs.monthly_stipend_amount = 'Monthly stipend must be between 0 and 500,000.';
    }

    const duration = Number(formData.duration_months);
    if (isNaN(duration) || duration < 1 || duration > 36) {
      errs.duration_months = 'Duration must be between 1 and 36 months.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleReset = () => {
    setFormData(initialForm);
    setErrors({});
    toast.info('Internship form reset to initial values.');
  };

  const executeAnalysis = async () => {
    if (submitting) return;
    setIsReviewOpen(false);
    setSubmitting(true);

    try {
      const payload = {
        ...formData,
        monthly_stipend_amount: Number(formData.monthly_stipend_amount),
        duration_months: Number(formData.duration_months),
        contract_withholding_clause: Number(formData.contract_withholding_clause),
      };

      const res = await predictionAPI.predictInternship(payload);
      if (res.data.success) {
        toast.success('Internship risk evaluation complete.');
        navigate(`/predictions/${res.data.data._id}`);
      }
    } catch (err) {
      const msg = err.extractedMessage || 'Analysis failed. Please check backend and ML service.';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error('Please resolve validation errors before analyzing.');
      return;
    }
    setIsReviewOpen(true);
  };

  return (
    <div className="container" style={{ paddingTop: 36, maxWidth: 860 }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <div style={{
            width: 38,
            height: 38,
            borderRadius: 8,
            backgroundColor: '#e6f6f5',
            color: '#0F9D91',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <ShieldAlert size={22} />
          </div>
          <h1 style={{ fontSize: '1.75rem' }}>Internship Risk Assessment Form</h1>
        </div>
        <p style={{ color: '#718096', fontSize: '0.95rem', lineHeight: 1.5 }}>
          Enter the objective parameters of the internship offer below. Our machine learning pipeline and Kaggle-trained detection model evaluate these signals against documented recruitment risk patterns.
        </p>
      </div>

      <div className="alert alert-info">
        <Info size={20} style={{ flexShrink: 0 }} />
        <div style={{ fontSize: '0.88rem', lineHeight: 1.5 }}>
          <strong>Safety Notice:</strong> All fields are objective parameters. We do not require sensitive student credentials or private identification.
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card" style={{ padding: 32 }}>
        {/* Section 1: Organization & Identity */}
        <div style={{ marginBottom: 28 }}>
          <h3 style={{ fontSize: '1.15rem', color: '#173B57', marginBottom: 6, borderBottom: '1px solid #E1E8F0', paddingBottom: 8 }}>
            1. Organization & Domain Verification
          </h3>
          <p style={{ color: '#718096', fontSize: '0.85rem', marginBottom: 16 }}>
            Confirm whether the employer operates verifiable web infrastructure and corporate communication channels.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
            <div className="form-group">
              <label className="form-label">
                Company Website Available?
              </label>
              <div className="radio-pill-group">
                {['Yes', 'No'].map((opt) => (
                  <label key={opt} style={{ flex: 1 }}>
                    <input
                      type="radio"
                      name="company_website"
                      className="radio-pill-input"
                      checked={formData.company_website === opt}
                      onChange={() => handleChange('company_website', opt)}
                    />
                    <div className="radio-pill-label">{opt}</div>
                  </label>
                ))}
              </div>
              <div className="form-help">Does the organization maintain an active, functional corporate website?</div>
            </div>

            <div className="form-group">
              <label className="form-label">
                Official Corporate Email Used?
              </label>
              <div className="radio-pill-group">
                {['Yes', 'No'].map((opt) => (
                  <label key={opt} style={{ flex: 1 }}>
                    <input
                      type="radio"
                      name="official_email"
                      className="radio-pill-input"
                      checked={formData.official_email === opt}
                      onChange={() => handleChange('official_email', opt)}
                    />
                    <div className="radio-pill-label">{opt}</div>
                  </label>
                ))}
              </div>
              <div className="form-help">E.g., recruiter@company.com (Yes) vs free Gmail/Yahoo/Hotmail (No).</div>
            </div>

            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">
                Company Contact Details Verified?
              </label>
              <div className="radio-pill-group">
                {['Yes', 'No', 'Not Sure'].map((opt) => (
                  <label key={opt} style={{ flex: 1 }}>
                    <input
                      type="radio"
                      name="contact_details_verified"
                      className="radio-pill-input"
                      checked={formData.contact_details_verified === opt}
                      onChange={() => handleChange('contact_details_verified', opt)}
                    />
                    <div className="radio-pill-label">{opt}</div>
                  </label>
                ))}
              </div>
              <div className="form-help">Confirmed working corporate phone number and physical office address.</div>
            </div>
          </div>
        </div>

        {/* Section 2: Recruitment Process & Formal Documentation */}
        <div style={{ marginBottom: 28 }}>
          <h3 style={{ fontSize: '1.15rem', color: '#173B57', marginBottom: 6, borderBottom: '1px solid #E1E8F0', paddingBottom: 8 }}>
            2. Recruitment Process & Formal Documentation
          </h3>
          <p style={{ color: '#718096', fontSize: '0.85rem', marginBottom: 16 }}>
            Evaluate the legitimacy of the evaluation and onboarding process.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
            <div className="form-group">
              <label className="form-label">
                Formal Interview Conducted?
              </label>
              <div className="radio-pill-group">
                {['Yes', 'No'].map((opt) => (
                  <label key={opt} style={{ flex: 1 }}>
                    <input
                      type="radio"
                      name="interview_conducted"
                      className="radio-pill-input"
                      checked={formData.interview_conducted === opt}
                      onChange={() => handleChange('interview_conducted', opt)}
                    />
                    <div className="radio-pill-label">{opt}</div>
                  </label>
                ))}
              </div>
              <div className="form-help">Did you undergo at least one technical or HR assessment before receiving the offer?</div>
            </div>

            <div className="form-group">
              <label className="form-label">
                Official Offer Letter Provided?
              </label>
              <div className="radio-pill-group">
                {['Yes', 'No'].map((opt) => (
                  <label key={opt} style={{ flex: 1 }}>
                    <input
                      type="radio"
                      name="offer_letter_provided"
                      className="radio-pill-input"
                      checked={formData.offer_letter_provided === opt}
                      onChange={() => handleChange('offer_letter_provided', opt)}
                    />
                    <div className="radio-pill-label">{opt}</div>
                  </label>
                ))}
              </div>
              <div className="form-help">Formal document outlining start date, mentor, stipend, and terms.</div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="contract_type">
                Contract Agreement Type (Kaggle Model Supported)
              </label>
              <select
                id="contract_type"
                className="form-control"
                value={formData.contract_type}
                onChange={(e) => handleChange('contract_type', e.target.value)}
              >
                <option value="Fixed-term Internship Contract">Fixed-term Internship Contract (Standard)</option>
                <option value="Standard At-Will Employment Agreement">Standard At-Will Employment Agreement</option>
                <option value="Part-Time Contractor Agreement (W-2)">Part-Time Contractor Agreement (W-2)</option>
                <option value="International Training Bond Agreement">International Training Bond Agreement (High Risk)</option>
                <option value="Non-disclosure Agreement Only (No standard contract)">Non-disclosure Agreement Only (No standard contract)</option>
                <option value="Urgent Independent Task Contract (1099)">Urgent Independent Task Contract (1099)</option>
              </select>
              <div className="form-help">Type of legal agreement provided for this position.</div>
            </div>

            <div className="form-group">
              <label className="form-label">
                Contract Withholding Clause?
              </label>
              <div className="radio-pill-group">
                {[
                  { label: 'No (Safe)', value: 0 },
                  { label: 'Yes (High Risk)', value: 1 },
                ].map((item) => (
                  <label key={item.value} style={{ flex: 1 }}>
                    <input
                      type="radio"
                      name="contract_withholding_clause"
                      className="radio-pill-input"
                      checked={Number(formData.contract_withholding_clause) === item.value}
                      onChange={() => handleChange('contract_withholding_clause', item.value)}
                    />
                    <div className="radio-pill-label">{item.label}</div>
                  </label>
                ))}
              </div>
              <div className="form-help">Does contract threaten to withhold certificates, stipends, or impose financial penalties?</div>
            </div>
          </div>
        </div>

        {/* Section 3: Financial Transparency & Terms */}
        <div style={{ marginBottom: 28 }}>
          <h3 style={{ fontSize: '1.15rem', color: '#173B57', marginBottom: 6, borderBottom: '1px solid #E1E8F0', paddingBottom: 8 }}>
            3. Financial Transparency & Stipend Terms
          </h3>
          <p style={{ color: '#718096', fontSize: '0.85rem', marginBottom: 16 }}>
            Verify financial compensation legitimacy and check for advance payment requests.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
            <div className="form-group">
              <label className="form-label">
                Training or Registration Fee Demanded?
              </label>
              <div className="radio-pill-group">
                {['Yes', 'No'].map((opt) => (
                  <label key={opt} style={{ flex: 1 }}>
                    <input
                      type="radio"
                      name="fee_demanded"
                      className="radio-pill-input"
                      checked={formData.fee_demanded === opt}
                      onChange={() => handleChange('fee_demanded', opt)}
                    />
                    <div className="radio-pill-label">{opt}</div>
                  </label>
                ))}
              </div>
              <div className="form-help" style={{ color: formData.fee_demanded === 'Yes' ? '#D94B4B' : '#718096' }}>
                ⚠️ Legitimate companies never charge candidates for internships or mandatory training modules.
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">
                Stipend Offered?
              </label>
              <div className="radio-pill-group">
                {['Yes', 'No'].map((opt) => (
                  <label key={opt} style={{ flex: 1 }}>
                    <input
                      type="radio"
                      name="stipend_offered"
                      className="radio-pill-input"
                      checked={formData.stipend_offered === opt}
                      onChange={() => {
                        handleChange('stipend_offered', opt);
                        if (opt === 'No') handleChange('monthly_stipend_amount', 0);
                      }}
                    />
                    <div className="radio-pill-label">{opt}</div>
                  </label>
                ))}
              </div>
              <div className="form-help">Is compensation/allowance promised for the duration of the internship?</div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="monthly_stipend_amount">
                Monthly Stipend Amount (₹ / $)
              </label>
              <input
                id="monthly_stipend_amount"
                type="number"
                min="0"
                max="500000"
                step="500"
                className={`form-control ${errors.monthly_stipend_amount ? 'is-invalid' : ''}`}
                value={formData.monthly_stipend_amount}
                onChange={(e) => handleChange('monthly_stipend_amount', e.target.value)}
                disabled={formData.stipend_offered === 'No'}
              />
              {errors.monthly_stipend_amount && (
                <div className="invalid-feedback">{errors.monthly_stipend_amount}</div>
              )}
              <div className="form-help">Enter 0 if unpaid.</div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="duration_months">
                Internship Duration (Months)
              </label>
              <input
                id="duration_months"
                type="number"
                min="1"
                max="36"
                className={`form-control ${errors.duration_months ? 'is-invalid' : ''}`}
                value={formData.duration_months}
                onChange={(e) => handleChange('duration_months', e.target.value)}
              />
              {errors.duration_months && (
                <div className="invalid-feedback">{errors.duration_months}</div>
              )}
              <div className="form-help">Typical internships span between 1 to 6 months.</div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          borderTop: '1px solid #E1E8F0',
          paddingTop: 24,
        }}>
          <button
            type="button"
            className="btn btn-outline"
            onClick={handleReset}
            disabled={submitting}
          >
            <RotateCcw size={16} />
            Reset Form
          </button>

          <div style={{ display: 'flex', gap: 12 }}>
            <button
              type="submit"
              className="btn btn-secondary"
              disabled={submitting}
            >
              <Eye size={16} />
              Review Details & Analyze
            </button>
          </div>
        </div>
      </form>

      {/* Confirmation & Review Modal */}
      <ConfirmationModal
        isOpen={isReviewOpen}
        title="Review Internship Details Before Analysis"
        message={
          <div>
            <p style={{ marginBottom: 12, color: '#263445' }}>
              Please confirm the structured parameters you are about to submit to the ML inference model:
            </p>
            <ul style={{ listStyle: 'none', padding: 0, fontSize: '0.88rem', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <li>• <strong>Website:</strong> {formData.company_website}</li>
              <li>• <strong>Official Domain Email:</strong> {formData.official_email}</li>
              <li>• <strong>Interview Conducted:</strong> {formData.interview_conducted}</li>
              <li>• <strong>Offer Letter Provided:</strong> {formData.offer_letter_provided}</li>
              <li>• <strong>Contract Agreement Type:</strong> {formData.contract_type}</li>
              <li>• <strong>Contract Withholding Clause:</strong> {Number(formData.contract_withholding_clause) === 1 ? 'Yes (Penalty Clause)' : 'No'}</li>
              <li>• <strong>Fee Demanded:</strong> <span style={{ color: formData.fee_demanded === 'Yes' ? '#D94B4B' : 'inherit' }}>{formData.fee_demanded}</span></li>
              <li>• <strong>Monthly Stipend:</strong> {formData.stipend_offered === 'Yes' ? `$${Number(formData.monthly_stipend_amount).toLocaleString()}` : 'Unpaid (0)'}</li>
              <li>• <strong>Duration:</strong> {formData.duration_months} Months</li>
              <li>• <strong>Contact Details:</strong> {formData.contact_details_verified}</li>
            </ul>
          </div>
        }
        confirmText="Confirm & Run Analysis"
        confirmVariant="secondary"
        onConfirm={executeAnalysis}
        onCancel={() => setIsReviewOpen(false)}
        loading={submitting}
      />
    </div>
  );
};

export default InternshipDetectionPage;
