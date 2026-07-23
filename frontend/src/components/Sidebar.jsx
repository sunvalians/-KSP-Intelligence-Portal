import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FileText, 
  Users, 
  MessageSquare, 
  GitFork, 
  BarChart3, 
  Bell, 
  Lock, 
  LogOut,
  ShieldAlert
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useChatStore } from '../store/chatStore';
import translations from '../utils/i18n';

export default function Sidebar() {
  const { language } = useChatStore();
  const { logout, officer } = useAuthStore();
  const navigate = useNavigate();
  const t = translations[language];

  const handleSignOut = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/', label: t.dashboard, icon: LayoutDashboard },
    { path: '/fir', label: t.firManagement, icon: FileText },
    { path: '/suspects', label: t.suspectDatabase, icon: Users },
    { path: '/chat', label: t.aiChat, icon: MessageSquare },
    { path: '/links', label: t.criminalLinks, icon: GitFork },
    { path: '/analytics', label: t.analytics, icon: BarChart3 },
  ];

  return (
    <aside className="w-72 bg-[#050A0F] border-r border-[#30363D] flex flex-col justify-between h-screen sticky top-0 text-[#E6EDF3] select-none z-30">
      <div className="flex flex-col">
        {/* Header Branding */}
        <div className="p-6 border-b border-[#30363D] flex flex-col items-center text-center">
          <div className="relative mb-3 flex items-center justify-center">
            {/* Pulsing Outer Ring */}
            <div className="absolute w-16 h-16 rounded-full border border-ksp-cyan/30 animate-ping opacity-75"></div>
            {/* Scanner lines */}
            <div className="absolute w-14 h-14 rounded-full border-2 border-ksp-cyan/50 border-t-transparent animate-spin"></div>
            {/* Core Shield */}
            <div className="w-12 h-12 rounded-full bg-ksp-surface border border-ksp-cyan flex items-center justify-center shadow-[0_0_15px_rgba(0,188,212,0.4)]">
              <ShieldAlert className="w-6 h-6 text-ksp-cyan" />
            </div>
          </div>
          <h1 className="text-sm font-bold tracking-widest text-ksp-cyan uppercase font-mono">
            &gt; KARNATAKA SP-AI
          </h1>
          <p className="text-[10px] text-ksp-cyan/80 font-mono mt-1">v2.4</p>
          <p className="text-[10px] text-ksp-muted mt-2">
            {language === 'en' 
              ? 'Karnataka State Police — AI Crime Database' 
              : 'कर्नाटक राज्य पुलिस — AI अपराध डेटाबेस'}
          </p>
        </div>

        {/* Navigation Section */}
        <div className="p-4">
          <span className="text-[11px] font-semibold text-ksp-muted tracking-wider uppercase block px-3 mb-3">
            {t.navTitle}
          </span>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) => 
                    `flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium transition-all duration-250 ${
                      isActive 
                        ? 'bg-ksp-cyan/10 border-l-2 border-ksp-cyan text-ksp-cyan shadow-[inset_4px_0_15px_rgba(0,188,212,0.05)]' 
                        : 'text-ksp-muted hover:text-ksp-text hover:bg-[#161B22]/50'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <div className="flex flex-col items-start leading-tight">
                    <span>{item.label}</span>
                    <span className="text-[9px] opacity-70">
                      {language === 'en' 
                        ? translations.hi[Object.keys(translations.en).find(key => translations.en[key] === item.label) || ''] 
                        : translations.en[Object.keys(translations.hi).find(key => translations.hi[key] === item.label) || '']}
                    </span>
                  </div>
                </NavLink>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Footer controls */}
      <div className="p-4 border-t border-[#30363D] space-y-1">
        {/* Secure Lock Status */}
        <div className="flex items-center justify-between px-4 py-2.5 rounded-md text-xs text-ksp-success bg-ksp-success/5 border border-ksp-success/20 mb-2 font-mono">
          <div className="flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 animate-pulse" />
            <span>SECURE SYSTEM</span>
          </div>
          <span className="h-1.5 w-1.5 rounded-full bg-ksp-success animate-ping"></span>
        </div>

        {/* Lock Session */}
        <button 
          onClick={() => navigate('/lock')}
          className="w-full flex items-center gap-3 px-4 py-2 text-xs text-ksp-muted hover:text-ksp-text rounded-md hover:bg-[#161B22]/50 transition-all font-medium text-left"
        >
          <Lock className="w-4 h-4" />
          <div className="flex flex-col leading-none">
            <span>{t.secureLock}</span>
            <span className="text-[8px] opacity-60">सुरक्षित लॉक</span>
          </div>
        </button>

        {/* Sign Out */}
        <button 
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 px-4 py-2 text-xs text-ksp-danger/80 hover:text-ksp-danger rounded-md hover:bg-ksp-danger/5 transition-all font-medium text-left"
        >
          <LogOut className="w-4 h-4" />
          <div className="flex flex-col leading-none">
            <span>{t.signOut}</span>
            <span className="text-[8px] opacity-60">साइन आउट</span>
          </div>
        </button>
      </div>
    </aside>
  );
}
