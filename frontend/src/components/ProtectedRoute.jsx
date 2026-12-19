import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, MailCheck, ArrowRight } from 'lucide-react';

const ProtectedRoute = ({ children, requireVerified = false }) => {
  const { user, isAuthenticated, loading, isVerified, resendVerification } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: 44,
            height: 44,
            border: '4px solid #E1E8F0',
            borderTopColor: '#0F9D91',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
            margin: '0 auto 16px',
          }} />
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          <p style={{ color: '#718096', fontSize: '0.95rem' }}>Verifying your session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireVerified && !isVerified) {
    return (
      <div className="container" style={{ paddingTop: 40 }}>
        <div className="card" style={{ maxWidth: 640, margin: '0 auto', textAlign: 'center', padding: '40px 32px' }}>
          <div style={{
            width: 64,
            height: 64,
            borderRadius: '50%',
            backgroundColor: '#fdf6e9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px',
          }}>
            <ShieldAlert size={36} color="#E5A12A" />
          </div>
          <h2 style={{ fontSize: '1.5rem', marginBottom: 12 }}>Account Verification Required</h2>
          <p style={{ color: '#718096', lineHeight: 1.6, marginBottom: 24 }}>
            For safety and to prevent abusive automated queries, you must verify your email address (<strong>{user?.email}</strong>) before running machine learning predictions.
          </p>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/verify-email" className="btn btn-secondary">
              <MailCheck size={18} />
              Enter Verification Code / Token
            </Link>
            <button
              onClick={() => resendVerification()}
              className="btn btn-outline"
            >
              Resend Verification Link
            </button>
          </div>

          <div style={{ marginTop: 24, fontSize: '0.85rem', color: '#718096', borderTop: '1px solid #E1E8F0', paddingTop: 16 }}>
            Testing locally? Check your backend terminal console for the simulated verification link!
          </div>
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
