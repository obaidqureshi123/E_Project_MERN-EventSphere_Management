import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import ExposPage from './pages/ExposPage';
import ExpoDetailPage from './pages/ExpoDetailPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import AdminDashboard from './pages/AdminDashboard';
import ExhibitorDashboard from './pages/ExhibitorDashboard';
import AttendeeDashboard from './pages/AttendeeDashboard';

export default function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <BrowserRouter>
          <a href="#main-content" className="skip-link">
            Skip to main content
          </a>
          <Navbar />
          <main id="main-content" style={{ minHeight: 'calc(100vh - 130px)' }}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/expos" element={<ExposPage />} />
              <Route path="/expos/:id" element={<ExpoDetailPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />

              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/exhibitor"
                element={
                  <ProtectedRoute allowedRoles={['exhibitor']}>
                    <ExhibitorDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/attendee"
                element={
                  <ProtectedRoute allowedRoles={['attendee']}>
                    <AttendeeDashboard />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <footer
            style={{
              borderTop: '1px solid var(--border-color)',
              background: '#FFFFFF',
              padding: '20px 0',
              fontSize: '0.84rem',
              color: 'var(--text-muted)',
            }}
          >
            <div className="container" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
              <span>EventSphere Management System — Enterprise Expo & Trade Show Platform</span>
              <span>MERN Stack • Real-Time Socket.io • Role-Based Access Control</span>
            </div>
          </footer>
        </BrowserRouter>
      </SocketProvider>
    </AuthProvider>
  );
}
