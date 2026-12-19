import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase,
  HelpCircle,
  RotateCcw,
  Eye,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  Info,
} from 'lucide-react';
import { predictionAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import ConfirmationModal from '../components/ConfirmationModal';

const JobOfferDetectionPage = () => {
  const navigate = useNavigate();
  const toast = useToast();

  const initialForm = {
    company_website: 'Yes',
    official_email: 'Yes',
    company_registration_verified: 'Not Sure',
    interview_conducted: 'Yes',
    official_offer_letter: 'Yes',
    payment_demanded: 'No',
    background_verification: 'Not Sure',
    experience_required: 'Yes',
    offered_annual_salary: 750000,
    typical_annual_salary: 700000,
    contact_details_verified: 'Not Sure',
    employment_contract: 'Yes',
  };

  const [formData, setFormData] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [isReviewOpen, setIsReviewOpen] = useState(false);

  const validate = () => {
    const errs = {};
    const offered = Number(formData.offered_annual_salary);
    if (isNaN(offered) || offered < 0 || offered > 100000000) {
      errs.offered_annual_salary = 'Offered annual salary must be a valid non-negative number.';
    }

    const typical = Number(formData.typical_annual_salary);
    if (isNaN(typical) || typical < 0 || typical > 100000000) {
      errs.typical_annual_salary = 'Estimated typical salary must be a valid non-negative number.';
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
    toast.info('Job offer form reset to initial values.');
  };

  const executeAnalysis = async () => {
    if (submitting) return;
    setIsReviewOpen(false);
    setSubmitting(true);

    try {
      const payload = {
        ...formData,
        offered_annual_salary: Number(formData.offered_annual_salary),
        typical_annual_salary: Number(formData.typical_annual_salary),
      };

      const res = await predictionAPI.predictJobOffer(payload);
      if (res.data.success) {
        toast.success('Job offer risk evaluation complete.');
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
            backgroundColor: '#ebf5fb',
            color: '#173B57',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <Briefcase size={22} />
          </div>
          <h1 style={{ fontSize: '1.75rem' }}>Job Offer Risk Assessment Form</h1>
        </div>
        <p style={{ color: '#718096', fontSize: '0.95rem', lineHeight: 1.5 }}>
          Assess the authenticity and potential risk factors in employment offers and corporate appointments using trained machine learning classification.
        </p>
      </div>

      <div className="alert alert-info">
        <Info size={20} style={{ flexShrink: 0 }} />
        <div style={{ fontSize: '0.88rem', lineHeight: 1.5 }}>
          <strong>Analytical Notice:</strong> A single irregular answer (such as high salary or missed interview) is not treated as conclusive proof of fraud. The model evaluates multi-dimensional signals in aggregate.
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card" style={{ padding: 32 }}>
        {/* Section 1: Employer Identity & Registration */}
        <div style={{ marginBottom: 28 }}>
          <h3 style={{ fontSize: '1.15rem', color: '#173B57', marginBottom: 6, borderBottom: '1px solid #E1E8F0', paddingBottom: 8 }}>
            1. Employer Identity & Channel Verification
          </h3>
          <p style={{ color: '#718096', fontSize: '0.85rem', marginBottom: 16 }}>
            Confirm whether communication and registration originate from legitimate corporate origins.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
            <div className="form-group">
              <label className="form-label">Company Website Available?</label>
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
              <div className="form-help">Does the employer have a functional company website with active SSL?</div>
            </div>

            <div className="form-group">
              <label className="form-label">Official Corporate Email Provided?</label>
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
              <div className="form-help">Emails sent from @company.com instead of generic webmail providers.</div>
            </div>

            <div className="form-group">
              <label className="form-label">Company Registration Verified?</label>
              <div className="radio-pill-group">
                {['Yes', 'No', 'Not Sure'].map((opt) => (
                  <label key={opt} style={{ flex: 1 }}>
                    <input
                      type="radio"
                      name="company_registration_verified"
                      className="radio-pill-input"
                      checked={formData.company_registration_verified === opt}
                      onChange={() => handleChange('company_registration_verified', opt)}
                    />
                    <div className="radio-pill-label">{opt}</div>
                  </label>
                ))}
              </div>
              <div className="form-help">Checked national business registries or Corporate Identification Number (CIN).</div>
            </div>

            <div className="form-group">
              <label className="form-label">Company Contact Details Verified?</label>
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
              <div className="form-help">Verifiable physical office address and operational phone lines.</div>
            </div>
          </div>
        </div>

        {/* Section 2: Recruitment & Contract Protocol */}
        <div style={{ marginBottom: 28 }}>
          <h3 style={{ fontSize: '1.15rem', color: '#173B57', marginBottom: 6, borderBottom: '1px solid #E1E8F0', paddingBottom: 8 }}>
            2. Recruitment Rigor & Legal Agreements
          </h3>
          <p style={{ color: '#718096', fontSize: '0.85rem', marginBottom: 16 }}>
            Professional hiring processes follow strict interview stages and bilateral contracts.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
            <div className="form-group">
              <label className="form-label">Interview Conducted?</label>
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
              <div className="form-help">Did you undergo formal interview rounds with hiring managers?</div>
            </div>

            <div className="form-group">
              <label className="form-label">Official Offer Letter Provided?</label>
              <div className="radio-pill-group">
                {['Yes', 'No'].map((opt) => (
                  <label key={opt} style={{ flex: 1 }}>
                    <input
                      type="radio"
                      name="official_offer_letter"
                      className="radio-pill-input"
                      checked={formData.official_offer_letter === opt}
                      onChange={() => handleChange('official_offer_letter', opt)}
                    />
                    <div className="radio-pill-label">{opt}</div>
                  </label>
                ))}
              </div>
              <div className="form-help">Formal letter signed on corporate stationery detailing designation and CTC.</div>
            </div>

            <div className="form-group">
              <label className="form-label">Employment Contract Provided?</label>
              <div className="radio-pill-group">
                {['Yes', 'No'].map((opt) => (
                  <label key={opt} style={{ flex: 1 }}>
                    <input
                      type="radio"
                      name="employment_contract"
                      className="radio-pill-input"
                      checked={formData.employment_contract === opt}
                      onChange={() => handleChange('employment_contract', opt)}
                    />
                    <div className="radio-pill-label">{opt}</div>
                  </label>
                ))}
              </div>
              <div className="form-help">Detailed legal employment agreement outlining terms, notice period, and benefits.</div>
            </div>

            <div className="form-group">
              <label className="form-label">Background Verification Conducted?</label>
              <div className="radio-pill-group">
                {['Yes', 'No', 'Not Sure'].map((opt) => (
                  <label key={opt} style={{ flex: 1 }}>
                    <input
                      type="radio"
                      name="background_verification"
                      className="radio-pill-input"
                      checked={formData.background_verification === opt}
                      onChange={() => handleChange('background_verification', opt)}
                    />
                    <div className="radio-pill-label">{opt}</div>
                  </label>
                ))}
              </div>
              <div className="form-help">Legitimate corporate hires involve education and prior employment verification.</div>
            </div>
          </div>
        </div>

        {/* Section 3: Financial Demands & Salary Discrepancies */}
        <div style={{ marginBottom: 28 }}>
          <h3 style={{ fontSize: '1.15rem', color: '#173B57', marginBottom: 6, borderBottom: '1px solid #E1E8F0', paddingBottom: 8 }}>
            3. Financial Conditions & Compensation Realism
          </h3>
          <p style={{ color: '#718096', fontSize: '0.85rem', marginBottom: 16 }}>
            Scam offers often involve upfront deposits or unrealistic compensation packages.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
            <div className="form-group">
              <label className="form-label" style={{ color: formData.payment_demanded === 'Yes' ? '#D94B4B' : 'inherit' }}>
                Payment Demanded Before Joining?
              </label>
              <div className="radio-pill-group">
                {['Yes', 'No'].map((opt) => (
                  <label key={opt} style={{ flex: 1 }}>
                    <input
                      type="radio"
                      name="payment_demanded"
                      className="radio-pill-input"
                      checked={formData.payment_demanded === opt}
                      onChange={() => handleChange('payment_demanded', opt)}
                    />
                    <div className="radio-pill-label">{opt}</div>
                  </label>
                ))}
              </div>
              <div className="form-help" style={{ color: formData.payment_demanded === 'Yes' ? '#D94B4B' : '#718096' }}>
                ⚠️ Major Red Flag: Asking for laptop security deposits, onboarding fees, or background check costs.
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Work Experience Required for Role?</label>
              <div className="radio-pill-group">
                {['Yes', 'No'].map((opt) => (
                  <label key={opt} style={{ flex: 1 }}>
                    <input
                      type="radio"
                      name="experience_required"
                      className="radio-pill-input"
                      checked={formData.experience_required === opt}
                      onChange={() => handleChange('experience_required', opt)}
                    />
                    <div className="radio-pill-label">{opt}</div>
                  </label>
                ))}
              </div>
              <div className="form-help">Does high compensation require matching prior experience?</div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="offered_annual_salary">
                Offered Annual Salary / CTC (₹ / $)
              </label>
              <input
                id="offered_annual_salary"
                type="number"
                min="0"
                step="10000"
                className={`form-control ${errors.offered_annual_salary ? 'is-invalid' : ''}`}
                value={formData.offered_annual_salary}
                onChange={(e) => handleChange('offered_annual_salary', e.target.value)}
              />
              {errors.offered_annual_salary && (
                <div className="invalid-feedback">{errors.offered_annual_salary}</div>
              )}
              <div className="form-help">The promised compensation stated in the offer letter.</div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="typical_annual_salary">
                Estimated Typical Benchmark Salary (₹ / $)
              </label>
              <input
                id="typical_annual_salary"
                type="number"
                min="0"
                step="10000"
                className={`form-control ${errors.typical_annual_salary ? 'is-invalid' : ''}`}
                value={formData.typical_annual_salary}
                onChange={(e) => handleChange('typical_annual_salary', e.target.value)}
              />
              {errors.typical_annual_salary && (
                <div className="invalid-feedback">{errors.typical_annual_salary}</div>
              )}
              <div className="form-help">Typical industry average for this role according to Glassdoor or AmbitionBox.</div>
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
              className="btn btn-primary"
              disabled={submitting}
            >
              <Eye size={16} />
              Review Details & Analyze Job Offer
            </button>
          </div>
        </div>
      </form>

      {/* Confirmation & Review Modal */}
      <ConfirmationModal
        isOpen={isReviewOpen}
        title="Review Job Offer Details Before Analysis"
        message={
          <div>
            <p style={{ marginBottom: 12, color: '#263445' }}>
              Confirm your submitted job offer fields:
            </p>
            <ul style={{ listStyle: 'none', padding: 0, fontSize: '0.88rem', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <li>• <strong>Website:</strong> {formData.company_website}</li>
              <li>• <strong>Corporate Email:</strong> {formData.official_email}</li>
              <li>• <strong>Interview Conducted:</strong> {formData.interview_conducted}</li>
              <li>• <strong>Payment Demanded:</strong> <span style={{ color: formData.payment_demanded === 'Yes' ? '#D94B4B' : 'inherit' }}>{formData.payment_demanded}</span></li>
              <li>• <strong>Offered Annual Salary:</strong> {Number(formData.offered_annual_salary).toLocaleString()}</li>
              <li>• <strong>Benchmark Salary:</strong> {Number(formData.typical_annual_salary).toLocaleString()}</li>
              <li>• <strong>Employment Contract:</strong> {formData.employment_contract}</li>
            </ul>
          </div>
        }
        confirmText="Confirm & Run Analysis"
        confirmVariant="primary"
        onConfirm={executeAnalysis}
        onCancel={() => setIsReviewOpen(false)}
        loading={submitting}
      />
    </div>
  );
};

export default JobOfferDetectionPage;
