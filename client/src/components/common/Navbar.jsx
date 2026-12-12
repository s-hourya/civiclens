import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Eye, Shield, User, PlusCircle, Map, LayoutDashboard, LogOut, Sparkles } from 'lucide-react';

export default function Navbar() {
  const { user, logout, demoLogin } = useAuth();
  const navigate = useNavigate();

  const handleDemoSwitch = async (role) => {
    await demoLogin(role);
    if (role === 'admin') navigate('/admin');
    else navigate('/submit');
  };

  return (
    <nav className="sticky top-0 z-50 glass-panel border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="p-2 bg-gradient-to-tr from-cyan-500 to-blue-600 rounded-xl shadow-lg shadow-cyan-500/20 group-hover:scale-105 transition-transform">
              <Eye className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-cyan-400 bg-clip-text text-transparent">
                CivicLens
              </span>
              <span className="hidden sm:inline-block text-[10px] font-semibold text-cyan-400 ml-2 uppercase tracking-widest px-1.5 py-0.5 bg-cyan-950/60 rounded border border-cyan-800/50">
                AI Vision
              </span>
            </div>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-6 text-sm font-medium">
            <Link to="/map" className="flex items-center space-x-1.5 text-slate-300 hover:text-cyan-400 transition-colors">
              <Map className="w-4 h-4" />
              <span>Public Map</span>
            </Link>
            
            {user?.role === 'citizen' && (
              <>
                <Link to="/my-reports" className="text-slate-300 hover:text-cyan-400 transition-colors">
                  My Reports
                </Link>
                <Link
                  to="/submit"
                  className="flex items-center space-x-1.5 px-3.5 py-1.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white rounded-lg shadow-md shadow-cyan-500/20 font-semibold transition-all"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Report Issue</span>
                </Link>
              </>
            )}

            {user?.role === 'admin' && (
              <Link to="/admin" className="flex items-center space-x-1.5 px-3 py-1.5 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-lg hover:bg-amber-500/30 transition-all font-semibold">
                <LayoutDashboard className="w-4 h-4" />
                <span>Admin Portal</span>
              </Link>
            )}
          </div>

          {/* User Controls & Demo Switcher */}
          <div className="flex items-center space-x-3">
            {/* Demo Switcher Buttons */}
            <div className="hidden sm:flex items-center bg-slate-900/90 p-1 rounded-xl border border-slate-800 text-xs">
              <span className="text-slate-400 px-2 font-medium flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-400" /> Demo:
              </span>
              <button
                onClick={() => handleDemoSwitch('citizen')}
                className={`px-2.5 py-1 rounded-lg transition-all font-medium ${
                  user?.role === 'citizen'
                    ? 'bg-cyan-500 text-white shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                Citizen
              </button>
              <button
                onClick={() => handleDemoSwitch('admin')}
                className={`px-2.5 py-1 rounded-lg transition-all font-medium ${
                  user?.role === 'admin'
                    ? 'bg-amber-500 text-white shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                Admin
              </button>
            </div>

            {user ? (
              <div className="flex items-center space-x-3">
                <div className="text-right hidden lg:block">
                  <div className="text-xs font-semibold text-slate-200">{user.full_name}</div>
                  <div className="text-[10px] text-slate-400 capitalize">{user.role} Account</div>
                </div>
                <button
                  onClick={logout}
                  title="Logout"
                  className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="text-xs font-semibold px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700 transition-colors"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
