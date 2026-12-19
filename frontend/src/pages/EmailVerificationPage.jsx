import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { MailCheck, CheckCircle2, AlertCircle, ArrowRight, RefreshCw, KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const EmailVerificationPage = () => {
  const [searchParams] = useSearchParams();
  const tokenFromUrl = searchParams.get('token');
  const location = useLocation();
  const navigate = useNavigate();
  const { verifyEmail, resendVerification, isVerified } = useAuth();

  const [tokenInput, setTokenInput] = useState(tokenFromUrl || '');
  const [status, setStatus] = useState(tokenFromUrl ? 'verifying' : 'idle');
  const [message, setMessage] = useState('');
  const [resending, setResending] = useState(false);

  // If redirected from registration with simulated token info
  const simulatedLink = location.state?.simulatedLink;
  const simulatedToken = simulatedLink ? new URL(simulatedLink).searchParams.get('token') : null;

  useEffect(() => {
    if (tokenFromUrl) {
      handleAutoVerify(tokenFromUrl);
    }
  }, [tokenFromUrl]);

  const handleAutoVerify = async (token) => {
    setStatus('verifying');
    const res = await verifyEmail(token);
    if (res.success) {
      setStatus('success');
      setMessage('Your email address has been successfully verified! You have unlocked all prediction tools.');
    } else {
      setStatus('error');
      setMessage(res.message || 'Verification link is invalid or has expired.');
    }
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    if (!tokenInput.trim()) return;

    setStatus('verifying');
    const res = await verifyEmail(tokenInput.trim());
    if (res.success) {
      setStatus('success');
      setMessage('Your email address has been successfully verified! You can now access prediction modules.');
    } else {
      setStatus('error');
      setMessage(res.message || 'Invalid or expired token.');
    }
  };

  const handleResend = async () => {
    setResending(true);
    await resendVerification();
    setResending(false);
  };

  return (
    <div className="container" style={{ paddingTop: 40 }}>
      <div className="card" style={{ maxWidth: 540, margin: '0 auto', padding: '36px 32px' }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            backgroundColor: status === 'success' ? '#eaf7f1' : '#e6f6f5',
            color: status === 'success' ? '#239B65' : '#0F9D91',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px',
          }}>
            {status === 'success' ? <CheckCircle2 size={32} /> : <MailCheck size={32} />}
          </div>

          <h2 style={{ fontSize: '1.5rem', marginBottom: 8 }}>
            {status === 'success' ? 'Account Verified!' : 'Email Verification'}
          </h2>
          <p style={{ color: '#718096', fontSize: '0.92rem', lineHeight: 1.5 }}>
            {status === 'success'
              ? 'Thank you for confirming your email.'
              : 'Protecting students from spoofed accounts requires verifying your email address before analyzing offers.'}
          </p>
        </div>

        {status === 'verifying' && (
          <div style={{ textAlign: 'center', padding: '24px 0' }}>
            <div style={{
              width: 36,
              height: 36,
              border: '3px solid #E1E8F0',
              borderTopColor: '#0F9D91',
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite',
              margin: '0 auto 12px',
            }} />
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            <p style={{ color: '#718096', fontSize: '0.9rem' }}>Validating verification token with server...</p>
          </div>
        )}

        {status === 'success' && (
          <div>
            <div className="alert alert-success">
              <CheckCircle2 size={20} style={{ flexShrink: 0 }} />
              <div>{message}</div>
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 24 }}>
              <Link to="/dashboard" className="btn btn-secondary">
                Go to Dashboard
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        )}

        {status === 'error' && (
          <div>
            <div className="alert alert-danger">
              <AlertCircle size={20} style={{ flexShrink: 0 }} />
              <div>{message}</div>
            </div>
          </div>
        )}

        {status !== 'success' && (
          <>
            {/* Quick Testing helper if simulated token is available */}
            {simulatedToken && (
              <div style={{
                backgroundColor: '#f8fafc',
                border: '1px dashed #0F9D91',
                borderRadius: 8,
                padding: 16,
                marginBottom: 20,
              }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#0F9D91', marginBottom: 6 }}>
                  🛠️ Developer / Local Testing Detected:
                </div>
                <p style={{ fontSize: '0.82rem', color: '#718096', marginBottom: 10 }}>
                  A verification token was simulated for local development without external SMTP setup.
                </p>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setTokenInput(simulatedToken);
                    handleAutoVerify(simulatedToken);
                  }}
                >
                  <KeyRound size={14} />
                  Auto-Apply Test Token ({simulatedToken.substring(0, 8)}...)
                </button>
              </div>
            )}

            <form onSubmit={handleManualSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="token">
                  Manual Verification Token
                </label>
                <input
                  id="token"
                  type="text"
                  className="form-control"
                  placeholder="Paste your 64-character token here"
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  disabled={status === 'verifying'}
                />
                <div className="form-help">
                  Paste the token received in your email or generated in your terminal logs.
                </div>
              </div>

              <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
                <button
                  type="submit"
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                  disabled={status === 'verifying' || !tokenInput.trim()}
                >
                  Validate Token
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={handleResend}
                  disabled={resending}
                >
                  <RefreshCw size={15} className={resending ? 'spin' : ''} />
                  {resending ? 'Sending...' : 'Resend Link'}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default EmailVerificationPage;
