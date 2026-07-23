import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AIChat from './pages/AIChat';
import CriminalLinks from './pages/CriminalLinks';
import FIRManagement from './pages/FIRManagement';
import SuspectDatabase from './pages/SuspectDatabase';
import { useAuthStore } from './store/authStore';
import { Lock, ShieldAlert, KeyRound } from 'lucide-react';

// Guard for authorized pages
function PrivateRoute({ children }) {
  const { isAuthenticated, loading } = useAuthStore();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050A0F] flex items-center justify-center font-mono text-ksp-cyan text-xs">
        <span className="h-6 w-6 border-2 border-ksp-cyan border-t-transparent animate-spin rounded-full inline-block mr-2" />
        Authenticating Secure Channel...
      </div>
    );
  }

  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

// Protected layout wrapping components
function LayoutShell() {
  return (
    <div className="flex min-h-screen bg-[#050A0F] text-[#E6EDF3] overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        <Navbar />
        <main className="flex-1 min-h-0 overflow-hidden flex flex-col">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/fir" element={<FIRManagement />} />
            <Route path="/suspects" element={<SuspectDatabase />} />
            <Route path="/chat" element={<AIChat />} />
            <Route path="/links" element={<CriminalLinks />} />
            {/* Fallbacks */}
            <Route path="/analytics" element={<Dashboard />} />
            <Route path="/alerts" element={<Dashboard />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

// Secure Lock screen page
function SessionLockScreen() {
  const { officer, token, initialize } = useAuthStore();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [unlocking, setUnlocking] = useState(false);
  const navigate = useNavigate();

  const handleUnlock = async (e) => {
    e.preventDefault();
    setUnlocking(true);
    setError('');
    
    try {
      // Simulate verifying key with static passcode
      if (password === 'password123' || password === 'KSP@2026') {
        navigate('/');
      } else {
        setError('Passcode signature invalid (गलत पासकोड)');
      }
    } catch (err) {
      setError('System verification failed');
    } finally {
      setUnlocking(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050A0F] cyber-grid flex items-center justify-center p-6 text-[#E6EDF3] select-none">
      <div className="w-full max-w-sm bg-[#0D1117]/90 border border-ksp-danger/35 rounded-lg p-6 glass-card shadow-[0_0_40px_rgba(255,82,82,0.15)] text-center space-y-5">
        <div className="inline-flex p-3 rounded-full bg-ksp-danger/10 border border-ksp-danger/30 text-ksp-danger animate-pulse">
          <Lock className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-ksp-danger">
            Session Locked
          </h2>
          <span className="text-[10px] text-ksp-muted font-mono uppercase">
            सुरक्षित लॉक • Badge ID: {officer?.badgeId || 'KA-BLR-2847'}
          </span>
        </div>

        {error && (
          <div className="p-2.5 rounded bg-ksp-danger/15 border border-ksp-danger/30 text-ksp-danger font-mono text-[10px]">
            {error}
          </div>
        )}

        <form onSubmit={handleUnlock} className="space-y-4">
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-ksp-danger">
              <KeyRound className="w-4 h-4" />
            </span>
            <input
              type="password"
              required
              placeholder="Enter passcode to unlock..."
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-[#050A0F] border border-[#30363D] focus:border-ksp-danger rounded-md text-xs placeholder-ksp-muted text-ksp-text focus:outline-none focus:ring-1 focus:ring-ksp-danger/30 transition-all font-mono"
            />
          </div>
          <button
            type="submit"
            disabled={unlocking}
            className="w-full py-2 bg-ksp-danger hover:bg-red-600 text-white font-mono font-bold text-xs uppercase tracking-wider rounded transition-all shadow-[0_0_10px_rgba(255,82,82,0.2)]"
          >
            {unlocking ? 'Authenticating...' : 'Unlock Console'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function App() {
  const { initialize } = useAuthStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/lock" element={<SessionLockScreen />} />
      <Route 
        path="/*" 
        element={
          <PrivateRoute>
            <LayoutShell />
          </PrivateRoute>
        } 
      />
    </Routes>
  );
}
