import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  Lock,
  Eye,
  EyeOff,
  ChevronRight,
  ShieldCheck,
  Cpu,
  Mic,
  AlertTriangle
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export default function Login() {
  const { login, error: authError } = useAuthStore();
  const [badgeId, setBadgeId] = useState('KA-BLR-2847');
  const [password, setPassword] = useState('KSP@2026');
  const [role, setRole] = useState('DCP');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const success = await login(badgeId, password, role);
    setLoading(false);
    if (success) {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-[#050A0F] cyber-grid flex flex-col justify-between text-[#E6EDF3] relative select-none">

      {/* Background radial glow */}
      <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] rounded-full bg-ksp-cyan/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] rounded-full bg-ksp-cyan/5 blur-[100px] pointer-events-none" />

      {/* Main Container */}
      <div className="flex-1 flex flex-col lg:flex-row items-center justify-center gap-12 lg:gap-24 px-6 py-12 max-w-7xl mx-auto w-full">

        {/* Left Side: System Information */}
        <div className="flex-1 text-left space-y-8 max-w-xl">
          {/* Telemetry Header */}
          <div className="flex items-center gap-2.5 font-mono text-xs">
            <span className="text-ksp-muted tracking-wider uppercase">SYSTEM STATUS</span>
            <span className="flex items-center gap-1 bg-ksp-success/15 border border-ksp-success/20 px-2 py-0.5 rounded text-ksp-success font-bold">
              <span className="h-1.5 w-1.5 rounded-full bg-ksp-success animate-ping" />
              OPERATIONAL
            </span>
          </div>

          {/* Logo Outline Circle */}
          <div className="relative w-28 h-28 flex items-center justify-center">
            {/* Pulsing Radar Ring */}
            <div className="absolute inset-0 rounded-full border border-ksp-cyan/25 animate-ping opacity-60"></div>
            {/* Rotating border */}
            <div className="absolute inset-2 rounded-full border-2 border-dashed border-ksp-cyan/40 animate-spin"></div>
            {/* Core Shield */}
            <div className="w-18 h-18 rounded-full bg-ksp-surface border border-ksp-cyan/70 flex items-center justify-center shadow-[0_0_25px_rgba(0,188,212,0.3)]">
              <ShieldAlert className="w-9 h-9 text-ksp-cyan" />
            </div>
          </div>

          {/* Titles */}
          <div className="space-y-3">
            <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight text-glow">
              KSP Intelligence Portal
            </h1>
            <h2 className="text-xl text-ksp-cyan tracking-wider font-medium">
              केएसपी इंटेलिजेंस पोर्टल
            </h2>
          </div>

          {/* Console CLI simulator */}
          <div className="bg-ksp-surface/60 border border-ksp-border rounded px-4 py-3 font-mono text-xs text-ksp-cyan w-fit shadow-[inset_0_0_15px_rgba(0,188,212,0.05)]">
            &gt; Intelligent Crime Database AI System_
          </div>

          {/* Highlight features list */}
          <div className="space-y-4 pt-4">
            <div className="flex items-center gap-3.5 group">
              <div className="p-2.5 rounded bg-ksp-cyan/5 border border-ksp-cyan/20 group-hover:border-ksp-cyan/40 text-ksp-cyan transition-colors">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-ksp-text">Secure Encrypted Access</span>
                <span className="text-[11px] text-ksp-muted">सुरक्षित एन्क्रिप्टेड एक्सेस</span>
              </div>
            </div>
            <div className="flex items-center gap-3.5 group">
              <div className="p-2.5 rounded bg-ksp-cyan/5 border border-ksp-cyan/20 group-hover:border-ksp-cyan/40 text-ksp-cyan transition-colors">
                <Cpu className="w-4 h-4" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-ksp-text">AI-Powered Crime Queries</span>
                <span className="text-[11px] text-ksp-muted">एआई-संचालित अपराध प्रश्न</span>
              </div>
            </div>
            <div className="flex items-center gap-3.5 group">
              <div className="p-2.5 rounded bg-ksp-cyan/5 border border-ksp-cyan/20 group-hover:border-ksp-cyan/40 text-ksp-cyan transition-colors">
                <Mic className="w-4 h-4" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-ksp-text">Voice Commands English & Hindi</span>
                <span className="text-[11px] text-ksp-muted">वॉइस कमांड: अंग्रेजी और हिंदी</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Login Glassmorphism Card */}
        <div className="w-full max-w-md bg-[#0D1117]/80 border border-[#30363D] hover:border-ksp-cyan/50 rounded-lg shadow-2xl glass-card transition-all p-8 flex flex-col relative overflow-hidden group">
          {/* Top warning light */}
          <div className="flex justify-center items-center gap-2 mb-8 select-none">
            <span className="h-1.5 w-1.5 rounded-full bg-ksp-danger animate-ping"></span>
            <span className="text-[10px] font-mono tracking-widest text-ksp-danger uppercase font-bold">
              • ACCESS RESTRICTED
            </span>
          </div>

          {/* Form Header */}
          <div className="text-center mb-6">
            <div className="inline-flex p-3 rounded-full bg-[#161B22] border border-[#30363D] text-ksp-cyan mb-3 shadow-[0_0_12px_rgba(0,188,212,0.15)]">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-ksp-text">Officer Login</h3>
            <span className="text-xs text-ksp-muted block mt-1">अधिकारी लॉगिन</span>
          </div>

          {authError && (
            <div className="mb-5 p-3 rounded bg-ksp-danger/10 border border-ksp-danger/25 text-ksp-danger text-xs text-center font-mono font-medium">
              {authError}
            </div>
          )}

          {/* Form Fields */}
          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Badge ID Input */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[10px] font-mono uppercase tracking-wider text-ksp-muted">
                <label htmlFor="badgeId">Badge ID / Employee Number</label>
                <span>बैज आईडी</span>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-ksp-cyan">
                  <ShieldCheck className="w-4 h-4" />
                </span>
                <input
                  id="badgeId"
                  type="text"
                  required
                  placeholder="e.g. KA-BLR-2847"
                  value={badgeId}
                  onChange={(e) => setBadgeId(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-[#050A0F] border border-[#30363D] rounded-md text-xs placeholder-ksp-muted text-ksp-text focus:outline-none focus:border-ksp-cyan focus:ring-1 focus:ring-ksp-cyan/35 transition-all font-mono"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[10px] font-mono uppercase tracking-wider text-ksp-muted">
                <label htmlFor="password">Password</label>
                <span>पासवर्ड</span>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-ksp-cyan">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-10 py-2.5 bg-[#050A0F] border border-[#30363D] rounded-md text-xs placeholder-ksp-muted text-ksp-text focus:outline-none focus:border-ksp-cyan focus:ring-1 focus:ring-ksp-cyan/35 transition-all font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-ksp-muted hover:text-ksp-text transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                </button>
              </div>
            </div>

            {/* Role/Rank dropdown selector */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[10px] font-mono uppercase tracking-wider text-ksp-muted">
                <label htmlFor="role">Select Role</label>
                <span>भूमिका चुनें</span>
              </div>
              <select
                id="role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-3 py-2.5 bg-[#050A0F] border border-[#30363D] rounded-md text-xs text-ksp-text focus:outline-none focus:border-ksp-cyan focus:ring-1 focus:ring-ksp-cyan/35 transition-all font-mono appearance-none"
                style={{
                  backgroundImage: `url("data:image/svg+xml;utf8,<svg fill='%238B949E' height='20' viewBox='0 0 24 24' width='20' xmlns='http://www.w3.org/2000/svg'><path d='M7 10l5 5 5-5z'/></svg>")`,
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'right 8px center'
                }}
              >
                <option value="DCP">Select Rank / Role (DCP)</option>
                <option value="ACP">Select Rank / Role (ACP)</option>
                <option value="Inspector">Select Rank / Role (Inspector)</option>
              </select>
            </div>

            {/* Submit Authorization */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 bg-ksp-cyan hover:bg-ksp-cyan-dark text-[#050A0F] font-mono font-bold text-xs uppercase tracking-wider rounded-md transition-all duration-150 mt-8 shadow-[0_0_15px_rgba(0,188,212,0.3)] disabled:opacity-50"
            >
              <span>{loading ? 'Validating credentials...' : 'Sign In Securely'}</span>
              {!loading && <ChevronRight className="w-4.5 h-4.5" />}
            </button>
          </form>

          {/* Footer Card info */}
          <div className="mt-8 border-t border-[#30363D]/60 pt-4 text-center space-y-2">
            <span className="text-[10px] text-ksp-muted font-mono tracking-wide uppercase flex items-center justify-center gap-1">
              <Lock className="w-3.5 h-3.5 text-ksp-success" />
              256-bit TLS - End-to-end encrypted
            </span>
            <a
              href="#helpdesk"
              className="text-[10px] text-ksp-cyan hover:text-ksp-cyan-dark font-mono block transition-colors select-none font-bold text-glow"
            >
              Forgot credentials? Contact IT Helpdesk
              <span className="block mt-0.5 font-normal text-ksp-muted">साख भूल गए? IT हेल्पडेस्क से संपर्क करें</span>
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Warning Alert bar */}
      <footer className="border-t border-[#30363D]/70 bg-[#0D1117] h-10 px-6 flex items-center justify-between font-mono text-[9px] z-10 select-none">
        <div className="flex items-center gap-2 text-ksp-danger font-bold tracking-wide">
          <AlertTriangle className="w-3.5 h-3.5 animate-pulse" />
          <span>RESTRICTED SYSTEM — UNAUTHORIZED ACCESS WILL BE PROSECUTED</span>
        </div>
        <div className="text-ksp-muted">
          Karnataka State Police - All sessions monitored
        </div>
      </footer>
    </div>
  );
}
