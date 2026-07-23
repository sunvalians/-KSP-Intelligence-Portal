import React, { useState, useEffect } from 'react';
import { Search, Bell, Globe, Sparkles } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useChatStore } from '../store/chatStore';
import translations from '../utils/i18n';

export default function Navbar() {
  const { officer } = useAuthStore();
  const { language, toggleLanguage } = useChatStore();
  const [time, setTime] = useState(new Date());
  const [showNotifications, setShowNotifications] = useState(false);
  
  const t = translations[language];

  // Dynamic Clock
  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatClock = () => {
    // Return format like "16:17:33 / 14 Jul 2026"
    const hours = String(time.getHours()).padStart(2, '0');
    const minutes = String(time.getMinutes()).padStart(2, '0');
    const seconds = String(time.getSeconds()).padStart(2, '0');
    
    const day = time.getDate();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = months[time.getMonth()];
    const year = time.getFullYear();
    
    return `${hours}:${minutes}:${seconds} / ${day} ${month} ${year}`;
  };

  // Get initials for profile avatar
  const getInitials = (name) => {
    if (!name) return 'DK';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const dummyNotifications = [
    { id: 1, title: 'Blockchain Verification Completed', text: 'Audit trail secure and verified.', time: '2m ago' },
    { id: 2, title: 'High Priority Suspect Spotted', text: 'Venkatesh Gowda logged in taluk boundary.', time: '1h ago' },
    { id: 3, title: 'AI Assistant Core Update', text: 'Gemini 2.5 Flash model operational.', time: '2h ago' }
  ];

  return (
    <header className="h-16 border-b border-[#30363D] bg-[#0D1117]/85 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-20 text-[#E6EDF3] select-none">
      {/* Left Search Component */}
      <div className="w-96 relative">
        <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-ksp-muted">
          <Search className="w-4 h-4" />
        </span>
        <input 
          type="text" 
          placeholder={t.searchPlaceholder}
          className="w-full pl-9 pr-4 py-1.5 bg-[#050A0F] border border-[#30363D] rounded-full text-xs placeholder-ksp-muted text-ksp-text focus:outline-none focus:border-ksp-cyan focus:ring-1 focus:ring-ksp-cyan/30 transition-all font-mono"
        />
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-6">
        {/* Dynamic Digital Clock */}
        <div className="font-mono text-xs text-ksp-cyan text-glow font-semibold tracking-wider bg-ksp-cyan/5 px-3 py-1.5 rounded border border-ksp-cyan/20">
          {formatClock()}
        </div>

        {/* System telemetry status */}
        <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-ksp-success/5 border border-ksp-success/30">
          <span className="h-1.5 w-1.5 rounded-full bg-ksp-success animate-ping"></span>
          <span className="text-[10px] font-mono text-ksp-success font-bold uppercase tracking-wider">
            {t.onlineStatus}
          </span>
        </div>

        {/* i18n Language Selector */}
        <button 
          onClick={toggleLanguage}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#161B22] border border-[#30363D] hover:border-ksp-cyan hover:text-ksp-cyan text-xs font-mono font-medium transition-all"
          title="Toggle Language / भाषा बदलें"
        >
          <Globe className="w-3.5 h-3.5" />
          <span>{language === 'en' ? 'EN' : 'HI'}</span>
        </button>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-1.5 rounded-full hover:bg-[#161B22] relative border border-transparent hover:border-[#30363D] transition-all"
          >
            <Bell className="w-4.5 h-4.5 text-ksp-muted hover:text-ksp-text" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-ksp-danger shadow-[0_0_8px_rgba(255,82,82,0.8)]"></span>
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 bg-ksp-surface border border-[#30363D] rounded-md shadow-2xl p-4 z-50 glass-card">
              <div className="flex items-center justify-between border-b border-[#30363D] pb-2 mb-2">
                <h4 className="text-xs font-bold uppercase font-mono tracking-wider text-ksp-cyan">
                  {t.notificationTitle}
                </h4>
                <span className="text-[10px] font-mono text-ksp-muted">3 Alerts</span>
              </div>
              <div className="space-y-2.5 max-h-60 overflow-y-auto">
                {dummyNotifications.map(n => (
                  <div key={n.id} className="p-2 rounded bg-ksp-card/40 border border-transparent hover:border-ksp-border transition-all">
                    <div className="flex justify-between items-start">
                      <span className="text-[11px] font-bold text-ksp-text">{n.title}</span>
                      <span className="text-[9px] text-ksp-muted font-mono">{n.time}</span>
                    </div>
                    <p className="text-[10px] text-ksp-muted mt-1 leading-tight">{n.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Officer Profile Badge */}
        <div className="flex items-center gap-3 pl-4 border-l border-[#30363D]">
          <div className="w-8 h-8 rounded-full bg-ksp-cyan/10 border border-ksp-cyan flex items-center justify-center text-xs font-mono font-bold text-ksp-cyan shadow-[0_0_10px_rgba(0,188,212,0.2)]">
            {getInitials(officer?.name)}
          </div>
          <div className="flex flex-col text-left leading-none">
            <span className="text-xs font-bold text-ksp-text font-sans">
              {officer?.name || 'DCP Dikshit K.'}
            </span>
            <span className="text-[10px] text-ksp-muted font-mono mt-1">
              {officer?.role || 'DCP'} • {officer?.district || 'Bengaluru Urban'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
