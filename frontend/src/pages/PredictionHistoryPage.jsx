import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  History,
  Search,
  Filter,
  Trash2,
  ExternalLink,
  ShieldAlert,
  Briefcase,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';
import { predictionAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import RiskBadge from '../components/RiskBadge';
import ConfirmationModal from '../components/ConfirmationModal';

const PredictionHistoryPage = () => {
  const toast = useToast();
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [selectedRisk, setSelectedRisk] = useState('');

  // Delete modal state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, [selectedType, selectedRisk]);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const params = {};
      if (selectedType) params.opportunityType = selectedType;
      if (selectedRisk) params.riskCategory = selectedRisk;
      if (searchTerm) params.search = searchTerm;

      const res = await predictionAPI.getHistory(params);
      if (res.data.success) {
        setPredictions(res.data.data);
      }
    } catch (err) {
      toast.error(err.extractedMessage || 'Failed to fetch history records.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchHistory();
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedType('');
    setSelectedRisk('');
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await predictionAPI.deleteById(deleteTarget._id);
      if (res.data.success) {
        toast.success('Assessment record deleted permanently.');
        setPredictions((prev) => prev.filter((p) => p._id !== deleteTarget._id));
        setDeleteTarget(null);
      }
    } catch (err) {
      toast.error(err.extractedMessage || 'Failed to delete record.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="container" style={{ paddingTop: 32 }}>
      <div style={{ marginBottom: 28, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <div style={{
              width: 36,
              height: 36,
              borderRadius: 8,
              backgroundColor: '#173B57',
              color: '#0F9D91',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <History size={20} />
            </div>
            <h1 style={{ fontSize: '1.75rem', color: '#173B57' }}>Prediction History</h1>
          </div>
          <p style={{ color: '#718096', fontSize: '0.92rem' }}>
            Browse and review your past career safety assessments and risk breakdowns.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <Link to="/check/internship" className="btn btn-secondary btn-sm">
            + Check Internship
          </Link>
          <Link to="/check/job-offer" className="btn btn-primary btn-sm">
            + Check Job Offer
          </Link>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="card" style={{ padding: 20, marginBottom: 24 }}>
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ flex: '1 1 240px', position: 'relative' }}>
            <input
              type="text"
              className="form-control"
              placeholder="Search by keywords or flags..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ paddingLeft: 36 }}
            />
            <Search size={16} color="#718096" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
          </div>

          <div style={{ width: 180 }}>
            <select
              className="form-control"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
            >
              <option value="">All Types</option>
              <option value="internship">Internship</option>
              <option value="job_offer">Job Offer</option>
            </select>
          </div>

          <div style={{ width: 230 }}>
            <select
              className="form-control"
              value={selectedRisk}
              onChange={(e) => setSelectedRisk(e.target.value)}
            >
              <option value="">All Risk Categories</option>
              <option value="Low Risk">Low Risk (0–29)</option>
              <option value="Moderate Risk">Moderate Risk (30–59)</option>
              <option value="High Risk">High Risk (60–79)</option>
              <option value="Very High Risk">Very High Risk (80–100)</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary btn-sm">
            <Filter size={15} />
            Filter
          </button>

          {(searchTerm || selectedType || selectedRisk) && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={handleClearFilters}
            >
              <RotateCcw size={14} />
              Reset
            </button>
          )}
        </form>
      </div>

      {/* History Records Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 48, textAlign: 'center' }}>
            <div style={{
              width: 36,
              height: 36,
              border: '3px solid #E1E8F0',
              borderTopColor: '#0F9D91',
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite',
              margin: '0 auto 12px',
            }} />
            <p style={{ color: '#718096' }}>Loading assessment history...</p>
          </div>
        ) : predictions.length > 0 ? (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Date & Time</th>
                  <th>Opportunity Type</th>
                  <th>Risk Classification & Score</th>
                  <th>Primary Warning Signals</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {predictions.map((p) => {
                  const itemScore = typeof p.riskScore === 'number'
                    ? p.riskScore
                    : (typeof p.supportedModelOutput?.riskScore === 'number'
                      ? p.supportedModelOutput.riskScore
                      : Math.round((p.supportedModelOutput?.confidenceScore || 0) * 100));

                  return (
                    <tr key={p._id}>
                      <td>
                        {new Date(p.createdAt).toLocaleString(undefined, {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </td>
                      <td>
                        {p.opportunityType === 'internship' ? (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 500 }}>
                            <ShieldAlert size={16} color="#0F9D91" />
                            Internship
                          </span>
                        ) : (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 500 }}>
                            <Briefcase size={16} color="#173B57" />
                            Job Offer
                          </span>
                        )}
                      </td>
                      <td>
                        <RiskBadge category={p.riskCategory} score={itemScore} />
                      </td>
                      <td style={{ maxWidth: 320, color: '#718096', fontSize: '0.85rem' }}>
                        {p.supportedModelOutput?.riskIndicators?.[0] || 'Standard baseline parameters evaluated.'}
                      </td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <Link
                          to={`/predictions/${p._id}`}
                          className="btn btn-outline btn-sm"
                          style={{ marginRight: 8 }}
                        >
                          <ExternalLink size={14} />
                          View
                        </Link>
                        <button
                          onClick={() => setDeleteTarget(p)}
                          className="btn btn-outline btn-sm"
                          style={{ color: '#D94B4B', borderColor: '#feb2b2' }}
                          aria-label="Delete prediction"
                          title="Delete assessment"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <AlertTriangle size={36} color="#718096" style={{ margin: '0 auto 12px' }} />
            <h3 style={{ fontSize: '1.15rem', color: '#173B57', marginBottom: 6 }}>No Records Found</h3>
            <p style={{ color: '#718096', fontSize: '0.9rem', maxWidth: 420, margin: '0 auto 20px' }}>
              No evaluations match your current search and filter criteria.
            </p>
            <button onClick={handleClearFilters} className="btn btn-outline btn-sm">
              Clear All Filters
            </button>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal (Requirement 2) */}
      <ConfirmationModal
        isOpen={!!deleteTarget}
        title="Delete Assessment Record?"
        message="Are you sure you want to permanently delete this assessment record? This action will permanently remove it from your history and dashboard statistics."
        confirmText="Delete Record"
        confirmVariant="danger"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  );
};

export default PredictionHistoryPage;
