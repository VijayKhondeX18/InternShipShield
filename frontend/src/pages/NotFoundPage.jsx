import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div className="container" style={{ paddingTop: 80, textAlign: 'center' }}>
      <div className="card" style={{ maxWidth: 520, margin: '0 auto', padding: '48px 32px' }}>
        <div style={{
          width: 64,
          height: 64,
          borderRadius: '50%',
          backgroundColor: '#fceeee',
          color: '#D94B4B',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 16px',
        }}>
          <ShieldAlert size={36} />
        </div>
        <h1 style={{ fontSize: '2.5rem', color: '#173B57', marginBottom: 6 }}>404</h1>
        <h2 style={{ fontSize: '1.25rem', color: '#263445', marginBottom: 12 }}>Page Not Found</h2>
        <p style={{ color: '#718096', fontSize: '0.92rem', lineHeight: 1.5, marginBottom: 28 }}>
          The page or assessment route you requested could not be located.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <Link to="/" className="btn btn-secondary">
            <ArrowLeft size={16} />
            Return to Homepage
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
