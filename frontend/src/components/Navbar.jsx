import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Shield, ShieldAlert, Briefcase, FileSearch, History, User, LogOut, LogIn, UserPlus, Menu, X, Info } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="navbar" role="navigation" aria-label="Main Navigation">
      <div className="container">
        <div className="navbar-inner">
          <Link to="/" className="brand-logo" onClick={() => setMobileOpen(false)}>
            <div style={{
              width: 38,
              height: 38,
              borderRadius: 8,
              backgroundColor: '#173B57',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#0F9D91'
            }}>
              <Shield size={22} />
            </div>
            <span style={{ marginRight: 12 }}>InternShipShield</span>
           
          </Link>

          <button
            className="mobile-menu-btn"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle Navigation Menu"
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          <ul className={`nav-links ${mobileOpen ? 'mobile-open' : ''}`}>
            {isAuthenticated ? (
              <>
                <li>
                  <NavLink to="/dashboard" className="nav-link" onClick={() => setMobileOpen(false)}>
                    Dashboard
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/check/internship" className="nav-link" onClick={() => setMobileOpen(false)}>
                    <ShieldAlert size={16} />
                    Check Internship
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/check/job-offer" className="nav-link" onClick={() => setMobileOpen(false)}>
                    <Briefcase size={16} />
                    Check Job Offer
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/history" className="nav-link" onClick={() => setMobileOpen(false)}>
                    <History size={16} />
                    History
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/about" className="nav-link" onClick={() => setMobileOpen(false)}>
                    <Info size={16} />
                    About Project
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/profile" className="nav-link" onClick={() => setMobileOpen(false)}>
                    <User size={16} />
                    Profile
                  </NavLink>
                </li>
                <li>
                  <button
                    onClick={() => {
                      setMobileOpen(false);
                      handleLogout();
                    }}
                    className="btn btn-outline btn-sm"
                    style={{ marginLeft: 8 }}
                  >
                    <LogOut size={15} />
                    Logout
                  </button>
                </li>
              </>
            ) : (
              <>
                <li>
                  <NavLink to="/" className="nav-link" onClick={() => setMobileOpen(false)}>
                    Home
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/about" className="nav-link" onClick={() => setMobileOpen(false)}>
                    <Info size={16} />
                    About Project
                  </NavLink>
                </li>
                <li>
                  <Link to="/login" className="btn btn-outline btn-sm" onClick={() => setMobileOpen(false)}>
                    <LogIn size={15} />
                    Login
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="btn btn-secondary btn-sm" onClick={() => setMobileOpen(false)}>
                    <UserPlus size={15} />
                    Register
                  </Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
