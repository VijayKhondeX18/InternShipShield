import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldAlert,
  Briefcase,
  AlertOctagon,
  FileText,
  ArrowRight,
  TrendingUp,
  Lightbulb,
  ShieldCheck,
  Calendar,
  Trash2,
  ExternalLink,
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { predictionAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import RiskBadge from '../components/RiskBadge';
import ConfirmationModal from '../components/ConfirmationModal';

const DashboardPage = () => {
  const { user } = useAuth();
  const toast = useToast();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Delete modal state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const tips = [
    'Always verify if the recruiter email matches the registered website domain (e.g. name@company.com rather than name@gmail.com).',
    'Legitimate companies never demand an upfront registration fee or security deposit for interviews or joining.',
    'Confirm company incorporation records with Ministry of Corporate Affairs or state business registers before signing agreements.',
    'Be skeptical if an offer arrives without any preliminary phone or video interview.',
  ];
  const [dailyTip] = useState(() => tips[Math.floor(Math.random() * tips.length)]);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await predictionAPI.getDashboardStats();
      if (res.data.success) {
        setStats(res.data.data);
      }
    } catch (err) {
      setError(err.extractedMessage || 'Failed to load dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await predictionAPI.deleteById(deleteTarget._id);
      if (res.data.success) {
        toast.success('Assessment record deleted permanently.');
        setDeleteTarget(null);
        // Refresh dashboard stats and recent predictions immediately
        fetchStats();
      }
    } catch (err) {
      toast.error(err.extractedMessage || 'Failed to delete record.');
    } finally {
      setDeleting(false);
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
        <p style={{ color: '#718096' }}>Loading your security statistics...</p>
      </div>
    );
  }

  const hasData = stats && stats.totalCount > 0;
  const elevatedRiskTotal = (stats?.highRiskCount || 0) + (stats?.veryHighRiskCount || 0);

  return (
    <div className="container" style={{ paddingTop: 32 }}>
      {/* Welcome Header */}
      <div style={{ marginBottom: 28, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontSize: '1.85rem', color: '#173B57' }}>Welcome, {user?.name}</h1>
          <p style={{ color: '#718096', fontSize: '0.95rem', marginTop: 4 }}>
            Monitor your evaluated opportunities and stay protected from predatory postings.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <Link to="/check/internship" className="btn btn-secondary btn-sm">
            <ShieldAlert size={16} />
            Check Internship
          </Link>
          <Link to="/check/job-offer" className="btn btn-primary btn-sm">
            <Briefcase size={16} />
            Check Job Offer
          </Link>
        </div>
      </div>

      {/* Safety Tip Banner */}
      <div style={{
        backgroundColor: '#ebf5fb',
        border: '1px solid #c0dff4',
        borderRadius: 12,
        padding: '14px 20px',
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        marginBottom: 28,
      }}>
        <div style={{
          width: 36,
          height: 36,
          borderRadius: '50%',
          backgroundColor: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}>
          <Lightbulb size={20} color="#0F9D91" />
        </div>
        <div style={{ fontSize: '0.9rem', color: '#173B57', lineHeight: 1.4 }}>
          <strong>Career Safety Insight:</strong> {dailyTip}
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#ebf5fb', color: '#173B57' }}>
            <FileText size={22} />
          </div>
          <div>
            <div className="stat-val">{stats?.totalCount || 0}</div>
            <div className="stat-lbl">Total Opportunities Analyzed</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#e6f6f5', color: '#0F9D91' }}>
            <ShieldAlert size={22} />
          </div>
          <div>
            <div className="stat-val">{stats?.internshipCount || 0}</div>
            <div className="stat-lbl">Internships Inspected</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#f0f4f8', color: '#263445' }}>
            <Briefcase size={22} />
          </div>
          <div>
            <div className="stat-val">{stats?.jobOfferCount || 0}</div>
            <div className="stat-lbl">Job Offers Inspected</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#fceeee', color: '#D94B4B' }}>
            <AlertOctagon size={22} />
          </div>
          <div>
            <div className="stat-val" style={{ color: elevatedRiskTotal > 0 ? '#D94B4B' : '#173B57' }}>
              {elevatedRiskTotal}
            </div>
            <div className="stat-lbl">High & Very High Risk Items</div>
          </div>
        </div>
      </div>

      {/* Action Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24, marginBottom: 32 }}>
        {/* Quick Action Card 1: Internship */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <div style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              backgroundColor: '#e6f6f5',
              color: '#0F9D91',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <ShieldAlert size={22} />
            </div>
            <h3 style={{ fontSize: '1.15rem' }}>Assess an Internship Posting</h3>
          </div>
          <p style={{ color: '#718096', fontSize: '0.9rem', lineHeight: 1.5, flex: 1, marginBottom: 16 }}>
            Input verified contact details, fee expectations, and interview steps to detect red flags in college internships.
          </p>
          <Link to="/check/internship" className="btn btn-secondary" style={{ width: '100%' }}>
            Start Internship Analysis
            <ArrowRight size={16} />
          </Link>
        </div>

        {/* Quick Action Card 2: Job Offer */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <div style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              backgroundColor: '#ebf5fb',
              color: '#173B57',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Briefcase size={22} />
            </div>
            <h3 style={{ fontSize: '1.15rem' }}>Assess a Full-Time Job Offer</h3>
          </div>
          <p style={{ color: '#718096', fontSize: '0.9rem', lineHeight: 1.5, flex: 1, marginBottom: 16 }}>
            Analyze employment contracts, pre-joining security deposits, and salary discrepancies for corporate job postings.
          </p>
          <Link to="/check/job-offer" className="btn btn-primary" style={{ width: '100%' }}>
            Start Job Offer Analysis
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      {/* Dashboard Risk Distribution Chart (Requirement 4) */}
      {hasData ? (
        <div className="card" style={{ marginBottom: 32 }}>
          <div className="card-header">
            <h3 className="card-title">
              <TrendingUp size={20} color="#0F9D91" />
              Risk Distribution of Your Assessed Records
            </h3>
            <p className="card-subtitle">
              Calculated using actual saved prediction records across Low, Moderate, High, and Very High risk tiers
            </p>
          </div>

          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.chartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <XAxis dataKey="name" stroke="#718096" fontSize={12} tickLine={false} />
                <YAxis allowDecimals={false} stroke="#718096" fontSize={12} tickLine={false} />
                <Tooltip
                  formatter={(val) => [`${val} assessment(s)`, 'Count']}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: 8,
                    border: '1px solid #E1E8F0',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={52}>
                  {stats.chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : (
        <div className="card" style={{ marginBottom: 32, textAlign: 'center', padding: '40px 20px' }}>
          <TrendingUp size={36} color="#718096" style={{ margin: '0 auto 12px' }} />
          <h4 style={{ fontSize: '1.1rem', color: '#173B57', marginBottom: 6 }}>
            No Risk Distribution Data Yet
          </h4>
          <p style={{ color: '#718096', fontSize: '0.9rem', maxWidth: 440, margin: '0 auto' }}>
            Assess your first internship or job offer above to populate real-time risk charts.
          </p>
        </div>
      )}

      {/* Recent Predictions Table / Empty State */}
      <div className="card">
        <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h3 className="card-title">
              <Calendar size={19} color="#173B57" />
              Recent Predictions
            </h3>
            <p className="card-subtitle">Latest opportunities submitted to the detection models</p>
          </div>
          {hasData && (
            <Link to="/history" className="btn btn-outline btn-sm">
              View Full History ({stats.totalCount})
            </Link>
          )}
        </div>

        {hasData && stats.recentPredictions && stats.recentPredictions.length > 0 ? (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Date & Time</th>
                  <th>Type</th>
                  <th>Assessment Category & Score</th>
                  <th>Key Indicators</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentPredictions.map((pred) => {
                  const predScore = typeof pred.riskScore === 'number'
                    ? pred.riskScore
                    : (typeof pred.supportedModelOutput?.riskScore === 'number'
                      ? pred.supportedModelOutput.riskScore
                      : Math.round((pred.supportedModelOutput?.confidenceScore || 0) * 100));

                  return (
                    <tr key={pred._id}>
                      <td>{new Date(pred.createdAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</td>
                      <td style={{ textTransform: 'capitalize' }}>
                        {pred.opportunityType === 'internship' ? '🎓 Internship' : '💼 Job Offer'}
                      </td>
                      <td>
                        <RiskBadge category={pred.riskCategory} score={predScore} />
                      </td>
                      <td style={{ maxWidth: 300, color: '#718096', fontSize: '0.85rem' }}>
                        {pred.supportedModelOutput?.riskIndicators?.[0] || 'Standard baseline parameters evaluated.'}
                      </td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <Link to={`/predictions/${pred._id}`} className="btn btn-outline btn-sm" style={{ marginRight: 8 }}>
                          <ExternalLink size={14} />
                          Report
                        </Link>
                        <button
                          onClick={() => setDeleteTarget(pred)}
                          className="btn btn-outline btn-sm"
                          style={{ color: '#D94B4B', borderColor: '#feb2b2' }}
                          title="Delete assessment"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '48px 20px' }}>
            <div style={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              backgroundColor: '#f8fafc',
              border: '1px solid #E1E8F0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
            }}>
              <ShieldCheck size={28} color="#0F9D91" />
            </div>
            <h4 style={{ fontSize: '1.15rem', color: '#173B57', marginBottom: 8 }}>No Predictions Recorded Yet</h4>
            <p style={{ color: '#718096', maxWidth: 460, margin: '0 auto 20px', fontSize: '0.9rem' }}>
              You haven't evaluated any opportunities yet. Choose an assessment form above to check your first internship or job offer.
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              <Link to="/check/internship" className="btn btn-secondary btn-sm">
                Check First Internship
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal (Requirement 2) */}
      <ConfirmationModal
        isOpen={!!deleteTarget}
        title="Delete Assessment Record?"
        message="Are you sure you want to permanently delete this assessment record? This will remove the record from your database and immediately update your dashboard statistics."
        confirmText="Delete Record"
        confirmVariant="danger"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  );
};

export default DashboardPage;
