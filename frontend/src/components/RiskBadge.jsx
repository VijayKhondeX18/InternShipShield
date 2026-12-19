import React from 'react';
import { ShieldCheck, AlertTriangle, AlertOctagon, ShieldAlert } from 'lucide-react';

const RiskBadge = ({ category, score }) => {
  const cat = String(category || '').trim();

  // Low Risk: 0-29
  if (cat === 'Low Risk' || cat === 'Low' || cat === 'Lower Indicated Risk') {
    return (
      <span
        className="badge"
        style={{
          backgroundColor: '#eaf7f1',
          color: '#15623f',
          border: '1px solid rgba(35, 155, 101, 0.4)',
          fontWeight: 600,
        }}
      >
        <ShieldCheck size={14} color="#239B65" />
        Low Risk {score !== undefined && score !== null ? `(${score})` : ''}
      </span>
    );
  }

  // Moderate Risk: 30-59
  if (cat === 'Moderate Risk' || cat === 'Moderate' || cat === 'Needs Further Verification') {
    return (
      <span
        className="badge"
        style={{
          backgroundColor: '#fdf6e9',
          color: '#925f05',
          border: '1px solid rgba(229, 161, 42, 0.4)',
          fontWeight: 600,
        }}
      >
        <AlertTriangle size={14} color="#E5A12A" />
        Moderate Risk {score !== undefined && score !== null ? `(${score})` : ''}
      </span>
    );
  }

  // High Risk: 60-79
  if (cat === 'High Risk' || cat === 'High') {
    return (
      <span
        className="badge"
        style={{
          backgroundColor: '#fff1ee',
          color: '#c2410c',
          border: '1px solid rgba(224, 90, 71, 0.4)',
          fontWeight: 600,
        }}
      >
        <ShieldAlert size={14} color="#E05A47" />
        High Risk {score !== undefined && score !== null ? `(${score})` : ''}
      </span>
    );
  }

  // Very High Risk: 80-100
  if (cat === 'Very High Risk' || cat === 'Very High' || cat === 'Potentially Suspicious') {
    return (
      <span
        className="badge"
        style={{
          backgroundColor: '#fceeee',
          color: '#962323',
          border: '1px solid rgba(217, 75, 75, 0.45)',
          fontWeight: 600,
        }}
      >
        <AlertOctagon size={14} color="#D94B4B" />
        Very High Risk {score !== undefined && score !== null ? `(${score})` : ''}
      </span>
    );
  }

  return <span className="badge badge-neutral">{category || 'Unknown'}</span>;
};

export default RiskBadge;
