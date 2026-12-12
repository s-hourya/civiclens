import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/common/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import SubmitIssue from './pages/SubmitIssue';
import IssueDetail from './pages/IssueDetail';
import CitizenDashboard from './pages/CitizenDashboard';
import AdminDashboard from './pages/AdminDashboard';
import PublicMapPage from './pages/PublicMapPage';
import { useAuth } from './context/AuthContext';

function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="text-center py-12 text-xs text-slate-400">Loading session...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/map" element={<PublicMapPage />} />
          <Route path="/issue/:id" element={<IssueDetail />} />

          {/* Protected Citizen Routes */}
          <Route
            path="/submit"
            element={
              <ProtectedRoute>
                <SubmitIssue />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-reports"
            element={
              <ProtectedRoute>
                <CitizenDashboard />
              </ProtectedRoute>
            }
          />

          {/* Protected Admin Route */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute role="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-slate-900 bg-slate-950 text-center text-xs text-slate-500 space-y-1">
        <div>CivicLens — Report it. Understand it. Prioritize it. Resolve it.</div>
        <div className="text-[10px] text-slate-600">Built for Vision2Web 2-Day Full Stack Hackathon</div>
      </footer>
    </div>
  );
}
