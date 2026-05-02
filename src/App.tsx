import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/AuthContext';
import Login from './pages/Login';
import Onboarding from './pages/Onboarding';
import PatientDashboard from './pages/PatientDashboard';
import PatientUpload from './pages/PatientUpload';
import PatientTimeline from './pages/PatientTimeline';
import DoctorDashboard from './pages/DoctorDashboard';
import DoctorPatientView from './pages/DoctorPatientView';
import Navbar from './components/Navbar';
import HealthuChatbot from './components/HealthuChatbot';

function PrivateRoute({ children, role }: { children: React.ReactNode, role?: 'patient' | 'doctor' }) {
  const { user, profile, loading } = useAuth();

  if (loading) return <div className="flex items-center justify-center h-screen">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (!profile) return <Navigate to="/onboarding" />;
  if (role && profile.role !== role) return <Navigate to={profile.role === 'patient' ? '/patient/dashboard' : '/doctor/dashboard'} />;

  return <>{children}</>;
}

function AppContent() {
  const { user, profile } = useAuth();

  return (
    <Router>
      <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
        {user && profile && <Navbar />}
        <main className="container mx-auto px-4 py-6 pb-24 md:pb-6">
          <Routes>
            <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
            <Route path="/onboarding" element={user && !profile ? <Onboarding /> : <Navigate to="/" />} />
            
            <Route path="/patient/dashboard" element={<PrivateRoute role="patient"><PatientDashboard /></PrivateRoute>} />
            <Route path="/patient/upload" element={<PrivateRoute role="patient"><PatientUpload /></PrivateRoute>} />
            <Route path="/patient/timeline" element={<PrivateRoute role="patient"><PatientTimeline /></PrivateRoute>} />
            
            <Route path="/doctor/dashboard" element={<PrivateRoute role="doctor"><DoctorDashboard /></PrivateRoute>} />
            <Route path="/doctor/patient/:id" element={<PrivateRoute role="doctor"><DoctorPatientView /></PrivateRoute>} />
            
            <Route path="/" element={
              user ? (
                profile ? (
                  profile.role === 'patient' ? <Navigate to="/patient/dashboard" /> : <Navigate to="/doctor/dashboard" />
                ) : <Navigate to="/onboarding" />
              ) : <Navigate to="/login" />
            } />
          </Routes>
        </main>
        {user && profile && <HealthuChatbot />}
      </div>
    </Router>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
