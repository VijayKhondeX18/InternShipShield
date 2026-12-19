import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  AlertTriangle,
  AlertOctagon,
  CheckCircle2,
  Printer,
  ArrowLeft,
  Calendar,
  ShieldCheck,
  RotateCcw,
  Trash2,
  Info,
  HelpCircle,
  BarChart3,
  ListChecks,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';
import { predictionAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import RiskBadge from '../components/RiskBadge';
import ConfirmationModal from '../components/ConfirmationModal';

const PredictionResultPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchPrediction();
  }, [id]);

  const fetchPrediction = async () => {
    try {
      setLoading(true);
      const res = await predictionAPI.getById(id);
      if (res.data.success) {
        setPrediction(res.data.data);
      }
    } catch (err) {
      setError(err.extractedMessage || 'Unable to load assessment record.');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDelete = async () => {
    try {
      setDeleting(true);
      const res = await predictionAPI.deleteById(id);
      if (res.data.success) {
        toast.success('Assessment record deleted permanently.');
        navigate('/history');
      }
    } catch (err) {
      toast.error(err.extractedMessage || 'Failed to delete assessment record.');
    } finally {
      setDeleting(false);
      setIsDeleteOpen(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ paddingTop: 60, textAlign: 'center' }}>
        <div style={{
          width: 44,
          height: 44,
          border: '4px solid #E1E8F0',
          borderTopColor: '#0F9D91',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
          margin: '0 auto 16px',
        }} />
        <p style={{ color: '#718096' }}>Loading assessment record & risk analytics...</p>
      </div>
    );
  }

  if (error || !prediction) {
    return (
      <div className="container" style={{ paddingTop: 60, textAlign: 'center' }}>
        <div className="card" style={{ maxWidth: 500, margin: '0 auto', padding: 36 }}>
          <AlertTriangle size={36} color="#D94B4B" style={{ margin: '0 auto 12px' }} />
          <h3>Record Not Found</h3>
          <p style={{ color: '#718096', margin: '12px 0 20px' }}>
            {error || 'This prediction record does not exist or you do not have permission to view it.'}
          </p>
          <Link to="/history" className="btn btn-secondary">
            Return to Assessment History
          </Link>
        </div>
      </div>
    );
  }

  const {
    opportunityType,
    riskCategory,
    riskScore,
    submittedFeatures,
    supportedModelOutput,
    modelVersion,
    createdAt,
  } = prediction;

  const isInternship = opportunityType === 'internship';

  // Compute normalized score 0 to 100
  const score = typeof riskScore === 'number'
    ? riskScore
    : (typeof supportedModelOutput?.riskScore === 'number'
      ? supportedModelOutput.riskScore
      : Math.round((supportedModelOutput?.confidenceScore || 0) * 100));

  // Determine theme color based on 4-tier risk classification:
  // 0–29: Low Risk, 30–59: Moderate Risk, 60–79: High Risk, 80–100: Very High Risk
  let themeColor = '#239B65';
  let themeBg = '#eaf7f1';
  let classification = 'Low Risk';

  if (score <= 29) {
    themeColor = '#239B65';
    themeBg = '#eaf7f1';
    classification = 'Low Risk';
  } else if (score <= 59) {
    themeColor = '#E5A12A';
    themeBg = '#fdf6e9';
    classification = 'Moderate Risk';
  } else if (score <= 79) {
    themeColor = '#E05A47';
    themeBg = '#fff1ee';
    classification = 'High Risk';
  } else {
    themeColor = '#D94B4B';
    themeBg = '#fceeee';
    classification = 'Very High Risk';
  }

  // Factor breakdown data for chart
  const factorData = (supportedModelOutput?.factorBreakdown && supportedModelOutput.factorBreakdown.length > 0)
    ? supportedModelOutput.factorBreakdown
    : [
        { factor: 'Upfront Fee Demand', score: submittedFeatures?.fee_demanded === 'Yes' || submittedFeatures?.payment_demanded === 'Yes' ? 40 : 0, maxScore: 40, weight: 'Critical' },
        { factor: 'Corporate Email Domain', score: submittedFeatures?.official_email === 'No' ? 20 : 0, maxScore: 20, weight: 'High' },
        { factor: 'Formal Interview Rigor', score: submittedFeatures?.interview_conducted === 'No' ? 18 : 0, maxScore: 18, weight: 'High' },
        { factor: 'Formal Documentation', score: submittedFeatures?.offer_letter_provided === 'No' || submittedFeatures?.employment_contract === 'No' ? 12 : 0, maxScore: 12, weight: 'Medium' },
        { factor: 'Company Website Domain', score: submittedFeatures?.company_website === 'No' ? 15 : 0, maxScore: 15, weight: 'Medium' },
        { factor: 'Physical Office Contacts', score: submittedFeatures?.contact_details_verified !== 'Yes' ? 8 : 0, maxScore: 10, weight: 'Low' },
      ];

  const positiveIndicators = supportedModelOutput?.positiveIndicators || [];
  const riskIndicators = supportedModelOutput?.riskIndicators || [];
  const unverifiedItems = supportedModelOutput?.unverifiedItems || [];
  const assessmentAnswers = supportedModelOutput?.assessmentAnswers || [];
  const recommendedSteps = supportedModelOutput?.recommendedSteps || [];

  return (
    <div className="container" style={{ paddingTop: 32, maxWidth: 960 }}>
      {/* Top Header Actions */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
        flexWrap: 'wrap',
        gap: 12,
      }}>
        <Link to="/history" className="btn btn-outline btn-sm">
          <ArrowLeft size={16} />
          Back to History
        </Link>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <button onClick={handlePrint} className="btn btn-outline btn-sm">
            <Printer size={16} />
            Print / PDF
          </button>

          <button
            onClick={() => setIsDeleteOpen(true)}
            className="btn btn-outline btn-sm"
            style={{ color: '#D94B4B', borderColor: '#feb2b2' }}
            title="Permanently delete this assessment record"
          >
            <Trash2 size={16} />
            Delete Record
          </button>

          <Link
            to={isInternship ? '/check/internship' : '/check/job-offer'}
            className="btn btn-secondary btn-sm"
          >
            <RotateCcw size={16} />
            Check Another Opportunity
          </Link>
        </div>
      </div>

      {/* Main Report Card */}
      <div className="card" style={{ padding: '36px 32px', marginBottom: 28 }}>
        {/* Title & Metadata Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: 16,
          borderBottom: '1px solid #E1E8F0',
          paddingBottom: 20,
          marginBottom: 24,
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <span className="brand-badge">
                {isInternship ? 'Internship Risk Assessment' : 'Job Offer Risk Assessment'}
              </span>
              <span style={{ fontSize: '0.85rem', color: '#718096', display: 'flex', alignItems: 'center', gap: 4 }}>
                <Calendar size={14} />
                {new Date(createdAt).toLocaleString(undefined, { dateStyle: 'long', timeStyle: 'short' })}
              </span>
            </div>
            <h1 style={{ fontSize: '1.85rem', color: '#173B57' }}>
              Comprehensive Risk Analysis Report
            </h1>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ marginBottom: 6 }}>
              <RiskBadge category={classification} score={score} />
            </div>
            <div style={{ fontSize: '0.78rem', color: '#718096' }}>
              Pipeline: {modelVersion}
            </div>
          </div>
        </div>

        {/* 1. Overall Risk Score & Visual Gauge Section */}
        <div style={{
          backgroundColor: themeBg,
          border: `1px solid ${themeColor}`,
          borderRadius: 12,
          padding: '24px 28px',
          marginBottom: 28,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 24,
          alignItems: 'center',
        }}>
          {/* Visual Gauge Representation */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            {/* SVG Circular Meter */}
            <div style={{ position: 'relative', width: 110, height: 110, flexShrink: 0 }}>
              <svg viewBox="0 0 36 36" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth="3.6"
                />
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke={themeColor}
                  strokeWidth="3.6"
                  strokeDasharray={`${score}, 100`}
                  strokeLinecap="round"
                />
              </svg>
              <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                textAlign: 'center',
              }}>
                <div style={{ fontSize: '1.45rem', fontWeight: 800, color: themeColor, lineHeight: 1 }}>
                  {score}
                </div>
                <div style={{ fontSize: '0.68rem', color: '#718096', marginTop: 2 }}>
                  / 100
                </div>
              </div>
            </div>

            {/* Score & Category Information */}
            <div>
              <div style={{ fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: 0.5, color: '#718096', fontWeight: 600 }}>
                Overall Risk Assessment
              </div>
              <h2 style={{ fontSize: '1.45rem', color: themeColor, margin: '4px 0 6px' }}>
                {classification} ({score}/100)
              </h2>
              <p style={{ fontSize: '0.88rem', color: '#2D3748', lineHeight: 1.45 }}>
                {supportedModelOutput?.explanation}
              </p>
            </div>
          </div>

          {/* Configurable Display Thresholds Progress Bar */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#718096', marginBottom: 6 }}>
              <span>Low (0-29)</span>
              <span>Moderate (30-59)</span>
              <span>High (60-79)</span>
              <span>Very High (80-100)</span>
            </div>
            {/* Segmented multi-color progress bar */}
            <div style={{
              position: 'relative',
              height: 12,
              borderRadius: 6,
              overflow: 'hidden',
              display: 'flex',
              backgroundColor: '#E2E8F0',
            }}>
              <div style={{ width: '29%', backgroundColor: '#239B65', opacity: score <= 29 ? 1 : 0.4 }} />
              <div style={{ width: '30%', backgroundColor: '#E5A12A', opacity: score >= 30 && score <= 59 ? 1 : 0.4 }} />
              <div style={{ width: '20%', backgroundColor: '#E05A47', opacity: score >= 60 && score <= 79 ? 1 : 0.4 }} />
              <div style={{ width: '21%', backgroundColor: '#D94B4B', opacity: score >= 80 ? 1 : 0.4 }} />
            </div>
            <div style={{ fontSize: '0.75rem', color: '#718096', marginTop: 8, fontStyle: 'italic' }}>
              Note: Configurable advisory thresholds for candidate guidance; not a standalone legal guarantee.
            </div>
          </div>
        </div>

        {/* 2. Interactive Risk Factor Breakdown Graph */}
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E1E8F0',
          borderRadius: 12,
          padding: '24px 24px 20px',
          marginBottom: 28,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <BarChart3 size={20} color="#0F9D91" />
            <h3 style={{ fontSize: '1.15rem', color: '#173B57' }}>
              Risk Factor Breakdown & Feature Contributions
            </h3>
          </div>
          <p style={{ color: '#718096', fontSize: '0.86rem', marginBottom: 18 }}>
            Evaluates the mathematical risk contribution of each recruitment parameter derived from our ML classification logic.
          </p>

          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={factorData}
                layout="vertical"
                margin={{ top: 10, right: 30, left: 30, bottom: 5 }}
              >
                <XAxis type="number" domain={[0, 45]} tickLine={false} stroke="#718096" fontSize={12} unit=" pts" />
                <YAxis dataKey="factor" type="category" tickLine={false} stroke="#173B57" fontSize={12} width={160} />
                <Tooltip
                  formatter={(value, name, item) => [
                    `${value} / ${item.payload.maxScore} Risk Points (${item.payload.weight} Weight)`,
                    'Risk Contribution',
                  ]}
                  labelFormatter={(label) => `Attribute: ${label}`}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: 8,
                    border: '1px solid #CBD5E0',
                    fontSize: '0.85rem',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                  }}
                />
                <Bar dataKey="score" radius={[0, 6, 6, 0]} barSize={16}>
                  {factorData.map((entry, index) => {
                    const barColor = entry.score > 25
                      ? '#D94B4B'
                      : entry.score > 12
                      ? '#E05A47'
                      : entry.score > 0
                      ? '#E5A12A'
                      : '#239B65';
                    return <Cell key={`factor-bar-${index}`} fill={barColor} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3. Three-Column Cards: Warning Signs, Positive Indicators, Unverified Items */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20, marginBottom: 28 }}>
          {/* Warning Signs */}
          <div style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #feb2b2',
            borderRadius: 12,
            padding: 20,
          }}>
            <h3 style={{ fontSize: '1.05rem', color: '#962323', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <AlertOctagon size={18} color="#D94B4B" />
              Identified Warning Signs ({riskIndicators.length})
            </h3>
            {riskIndicators.length > 0 ? (
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8, padding: 0 }}>
                {riskIndicators.map((indicator, idx) => (
                  <li key={idx} style={{
                    fontSize: '0.85rem',
                    color: '#962323',
                    backgroundColor: '#fceeee',
                    padding: '8px 12px',
                    borderRadius: 6,
                    lineHeight: 1.45,
                  }}>
                    • {indicator}
                  </li>
                ))}
              </ul>
            ) : (
              <p style={{ fontSize: '0.86rem', color: '#239B65', lineHeight: 1.5 }}>
                ✓ No critical structural warning indicators detected from the submitted data.
              </p>
            )}
          </div>

          {/* Positive Indicators */}
          <div style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #bbf7d0',
            borderRadius: 12,
            padding: 20,
          }}>
            <h3 style={{ fontSize: '1.05rem', color: '#15623f', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <CheckCircle2 size={18} color="#239B65" />
              Positive Indicators ({positiveIndicators.length})
            </h3>
            {positiveIndicators.length > 0 ? (
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8, padding: 0 }}>
                {positiveIndicators.map((item, idx) => (
                  <li key={idx} style={{
                    fontSize: '0.85rem',
                    color: '#15623f',
                    backgroundColor: '#eaf7f1',
                    padding: '8px 12px',
                    borderRadius: 6,
                    lineHeight: 1.45,
                  }}>
                    ✓ {item}
                  </li>
                ))}
              </ul>
            ) : (
              <p style={{ fontSize: '0.86rem', color: '#718096', lineHeight: 1.5 }}>
                Standard evaluation completed.
              </p>
            )}
          </div>

          {/* Unverified Information */}
          <div style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #fde68a',
            borderRadius: 12,
            padding: 20,
          }}>
            <h3 style={{ fontSize: '1.05rem', color: '#925f05', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <HelpCircle size={18} color="#E5A12A" />
              Information Unverified ({unverifiedItems.length})
            </h3>
            {unverifiedItems.length > 0 ? (
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8, padding: 0 }}>
                {unverifiedItems.map((item, idx) => (
                  <li key={idx} style={{
                    fontSize: '0.85rem',
                    color: '#925f05',
                    backgroundColor: '#fdf6e9',
                    padding: '8px 12px',
                    borderRadius: 6,
                    lineHeight: 1.45,
                  }}>
                    ? {item}
                  </li>
                ))}
              </ul>
            ) : (
              <p style={{ fontSize: '0.86rem', color: '#718096', lineHeight: 1.5 }}>
                All required verification parameters were marked as known.
              </p>
            )}
          </div>
        </div>

        {/* 4. Detailed Assessment Answers & Associated Risk Indicators Table */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <ListChecks size={20} color="#173B57" />
            <h3 style={{ fontSize: '1.15rem', color: '#173B57' }}>
              Assessment Answers & Associated Risk Indicators
            </h3>
          </div>
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th style={{ width: '30%' }}>Question / Feature</th>
                  <th style={{ width: '20%' }}>Submitted Answer</th>
                  <th style={{ width: '15%' }}>Risk Indicator</th>
                  <th style={{ width: '35%' }}>Detailed Safety Assessment</th>
                </tr>
              </thead>
              <tbody>
                {assessmentAnswers.length > 0 ? (
                  assessmentAnswers.map((item, idx) => (
                    <tr key={idx}>
                      <td style={{ fontWeight: 600, color: '#173B57' }}>
                        {item.question}
                      </td>
                      <td>
                        <span style={{ fontWeight: 500 }}>{item.answer}</span>
                      </td>
                      <td>
                        {item.status === 'Safe' ? (
                          <span className="badge" style={{ backgroundColor: '#eaf7f1', color: '#15623f', fontSize: '0.75rem' }}>
                            ✓ Safe
                          </span>
                        ) : item.status === 'Warning' ? (
                          <span className="badge" style={{ backgroundColor: '#fceeee', color: '#962323', fontSize: '0.75rem' }}>
                            ⚠️ Warning
                          </span>
                        ) : (
                          <span className="badge" style={{ backgroundColor: '#fdf6e9', color: '#925f05', fontSize: '0.75rem' }}>
                            ? Unverified
                          </span>
                        )}
                      </td>
                      <td style={{ fontSize: '0.85rem', color: '#4A5568' }}>
                        {item.note}
                      </td>
                    </tr>
                  ))
                ) : (
                  Object.entries(submittedFeatures || {}).map(([key, val]) => (
                    <tr key={key}>
                      <td style={{ fontWeight: 600, textTransform: 'capitalize' }}>
                        {key.replace(/_/g, ' ')}
                      </td>
                      <td>{String(val)}</td>
                      <td>
                        <span className="badge badge-neutral" style={{ fontSize: '0.75rem' }}>Recorded</span>
                      </td>
                      <td style={{ fontSize: '0.85rem', color: '#718096' }}>
                        Baseline categorical feature evaluated by the pipeline.
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* 5. Practical Recommendations */}
        <div style={{
          backgroundColor: '#f8fafc',
          border: '1px solid #E1E8F0',
          borderRadius: 12,
          padding: 24,
          marginBottom: 28,
        }}>
          <h3 style={{ fontSize: '1.1rem', color: '#173B57', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <ShieldCheck size={20} color="#0F9D91" />
            Practical Recommendations for Safely Verifying this Offer
          </h3>
          <ol style={{ paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.9rem', color: '#263445' }}>
            {recommendedSteps.map((step, idx) => (
              <li key={idx} style={{ lineHeight: 1.5 }}>
                {step}
              </li>
            ))}
          </ol>
        </div>

        {/* 6. Academic & Legal Disclaimer */}
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E1E8F0',
          borderLeft: '4px solid #173B57',
          padding: 18,
          borderRadius: 8,
          fontSize: '0.82rem',
          color: '#718096',
          lineHeight: 1.6,
        }}>
          <strong>Important Advisory Disclaimer:</strong>
          <ul style={{ paddingLeft: 18, marginTop: 6, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <li>A machine learning assessment score is an automated advisory indicator, not conclusive legal evidence of fraud.</li>
            <li>Do not automatically label a company fraudulent based solely on a risk score.</li>
            <li>A "Low Risk" rating indicates standard observable parameters but does not replace candidate due diligence.</li>
            <li>Always independently corroborate offer authenticity through official corporate registries and direct communication with verified personnel.</li>
          </ul>
        </div>
      </div>

      {/* Delete Confirmation Modal (Requirement 2) */}
      <ConfirmationModal
        isOpen={isDeleteOpen}
        title="Delete Assessment Record?"
        message="Are you sure you want to permanently delete this assessment record? This will remove the record from your database and immediately update your dashboard and history statistics."
        confirmText="Delete Record"
        confirmVariant="danger"
        onConfirm={handleDelete}
        onCancel={() => setIsDeleteOpen(false)}
        loading={deleting}
      />
    </div>
  );
};

export default PredictionResultPage;
