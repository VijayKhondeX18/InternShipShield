import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import LandingPage from './pages/LandingPage';
import RegisterPage from './pages/RegisterPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import InternshipDetectionPage from './pages/InternshipDetectionPage';
import JobOfferDetectionPage from './pages/JobOfferDetectionPage';
import PredictionResultPage from './pages/PredictionResultPage';
import PredictionHistoryPage from './pages/PredictionHistoryPage';
import ProfilePage from './pages/ProfilePage';
import AboutPage from './pages/AboutPage';
import NotFoundPage from './pages/NotFoundPage';

function App() {
  return (
    <div className="app-layout">
      <Navbar />

      <main className="main-content">
        <Routes>
          {/* Public Pages */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Keep this route available if needed */}
          <Route
            path="/verify-email"
            element={<Navigate to="/dashboard" replace />}
          />

          <Route path="/about" element={<AboutPage />} />

          {/* Dashboard: Login Required */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />

          {/* Profile: Login Required */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />

          {/* History: Login Required */}
          <Route
            path="/history"
            element={
              <ProtectedRoute>
                <PredictionHistoryPage />
              </ProtectedRoute>
            }
          />

          {/* Prediction Results: Login Required */}
          <Route
            path="/predictions/:id"
            element={
              <ProtectedRoute>
                <PredictionResultPage />
              </ProtectedRoute>
            }
          />

          {/* Internship Checking: Login Required, Verification Not Required */}
          <Route
            path="/check/internship"
            element={
              <ProtectedRoute>
                <InternshipDetectionPage />
              </ProtectedRoute>
            }
          />

          {/* Job Offer Checking: Login Required, Verification Not Required */}
          <Route
            path="/check/job-offer"
            element={
              <ProtectedRoute>
                <JobOfferDetectionPage />
              </ProtectedRoute>
            }
          />

          {/* 404 Page */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}

export default App;