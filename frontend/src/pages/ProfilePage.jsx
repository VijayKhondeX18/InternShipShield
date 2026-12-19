import React from 'react';
import { User, Mail, ShieldCheck, ShieldAlert, Calendar, Lock, CheckCircle2, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ProfilePage = () => {
  const { user, isVerified, resendVerification } = useAuth();
  const [resending, setResending] = React.useState(false);

  const handleResend = async () => {
    setResending(true);
    await resendVerification();
    setResending(false);
  };

  return (
    <div className="container" style={{ paddingTop: 36, maxWidth: 760 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: '1.75rem', color: '#173B57', marginBottom: 6 }}>User Profile & Settings</h1>
        <p style={{ color: '#718096', fontSize: '0.92rem' }}>
          Manage your student account details and security verification state.
        </p>
      </div>

      {/* Profile Details Card */}
      <div className="card" style={{ padding: 32, marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 28, borderBottom: '1px solid #E1E8F0', paddingBottom: 24 }}>
          <div style={{
            width: 64,
            height: 64,
            borderRadius: '50%',
            backgroundColor: '#173B57',
            color: '#FFFFFF',
            fontSize: '1.6rem',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>

          <div>
            <h2 style={{ fontSize: '1.35rem', color: '#173B57', marginBottom: 4 }}>{user?.name}</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#718096', fontSize: '0.9rem' }}>
              <Mail size={15} />
              {user?.email}
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20 }}>
          <div style={{ backgroundColor: '#F4F7FB', padding: 18, borderRadius: 10, border: '1px solid #E1E8F0' }}>
            <div style={{ fontSize: '0.8rem', color: '#718096', marginBottom: 6 }}>Email Verification Status</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {isVerified ? (
                <span className="badge badge-low-risk" style={{ fontSize: '0.88rem' }}>
                  <ShieldCheck size={16} />
                  Verified Account
                </span>
              ) : (
                <span className="badge badge-high-risk" style={{ fontSize: '0.88rem' }}>
                  <ShieldAlert size={16} />
                  Unverified
                </span>
              )}
            </div>
          </div>

          <div style={{ backgroundColor: '#F4F7FB', padding: 18, borderRadius: 10, border: '1px solid #E1E8F0' }}>
            <div style={{ fontSize: '0.8rem', color: '#718096', marginBottom: 6 }}>Account Created</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 500, color: '#173B57' }}>
              <Calendar size={16} color="#0F9D91" />
              {user?.createdAt ? new Date(user.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' }) : 'Recently'}
            </div>
          </div>
        </div>

        {!isVerified && (
          <div style={{
            marginTop: 24,
            padding: 18,
            backgroundColor: '#fdf6e9',
            border: '1px solid rgba(229, 161, 42, 0.4)',
            borderRadius: 10,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
          }}>
            <div>
              <strong style={{ color: '#925f05', display: 'block', marginBottom: 2 }}>Action Required</strong>
              <span style={{ fontSize: '0.85rem', color: '#718096' }}>
                Your email is unverified. Verification is mandatory to run prediction assessments.
              </span>
            </div>
            <button
              onClick={handleResend}
              className="btn btn-secondary btn-sm"
              disabled={resending}
            >
              <RefreshCw size={14} className={resending ? 'spin' : ''} />
              {resending ? 'Sending...' : 'Resend Verification'}
            </button>
          </div>
        )}
      </div>

      {/* Security & Privacy Notice */}
      <div className="card" style={{ padding: 28 }}>
        <h3 style={{ fontSize: '1.1rem', color: '#173B57', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Lock size={18} color="#0F9D91" />
          Security Architecture & Data Privacy
        </h3>
        <p style={{ color: '#718096', fontSize: '0.88rem', lineHeight: 1.6, marginBottom: 16 }}>
          OfferShield is built adhering to academic security guidelines:
        </p>
        <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.85rem', color: '#263445' }}>
          <li style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <CheckCircle2 size={16} color="#239B65" />
            <span>Passwords are salted and securely hashed using bcrypt prior to database storage.</span>
          </li>
          <li style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <CheckCircle2 size={16} color="#239B65" />
            <span>Sessions are managed using secure HTTP-only cookies to prevent client-side XSS attacks.</span>
          </li>
          <li style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <CheckCircle2 size={16} color="#239B65" />
            <span>Prediction records are isolated strictly to your authenticated database identifier.</span>
          </li>
          <li style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <CheckCircle2 size={16} color="#239B65" />
            <span>We never store or scrape candidate resume documents or sensitive bank details.</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default ProfilePage;
