import React, { useState, useRef, useEffect } from 'react';
import { 
  Mic, 
  Send, 
  Trash2, 
  Download, 
  Sparkles,
  RefreshCw,
  Cpu
} from 'lucide-react';
import { useGeminiChat } from '../hooks/useGeminiChat';
import { useAuthStore } from '../store/authStore';
import { useChatStore } from '../store/chatStore';
import ChatMessage from '../components/ChatMessage';
import VoiceModal from '../components/VoiceModal';
import translations from '../utils/i18n';

export default function AIChat() {
  const { language, setLanguage, toggleLanguage } = useChatStore();
  const { officer } = useAuthStore();
  
  // Use custom Gemini API hook
  const { history, isLoading, error, sendMessage, clearChat } = useGeminiChat('default_console_session');
  
  const [inputText, setInputText] = useState('');
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const chatEndRef = useRef(null);
  
  const t = translations[language];

  // Auto-scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history, isLoading]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    
    // Auto-detect language
    const hasHindi = anyHindiChars(inputText);
    const lang = hasHindi ? 'hi' : 'en';
    setLanguage(lang);

    sendMessage(inputText, lang);
    setInputText('');
  };

  const handleVoiceTranscript = (transcriptText) => {
    const hasHindi = anyHindiChars(transcriptText);
    const lang = hasHindi ? 'hi' : 'en';
    setLanguage(lang);
    sendMessage(transcriptText, lang);
  };

  const anyHindiChars = (str) => {
    return any(c => c >= '\u0900' && c <= '\u097f', str);
  };

  // Helper utility to mimic array 'any'
  function any(fn, str) {
    for (let i = 0; i < str.length; i++) {
      if (fn(str[i])) return true;
    }
    return false;
  }

  const suggestionChips = [
    { text: 'Who is Venkatesh Gowda?', label_en: 'Who is Venkatesh Gowda?', label_hi: 'वेंकटेश गौड़ा कौन है?' },
    { text: 'Search vehicle theft cases in Yelahanka', label_en: 'Search vehicle theft cases in Yelahanka', label_hi: 'येलाहंका में वाहन चोरी के मामले खोजें' },
    { text: 'Repeat offenders Mysuru 2026', label_en: 'Repeat offenders Mysuru 2026', label_hi: 'मैसूर 2026 के आदती अपराधी' },
    { text: 'Unsolved cases Belagavi', label_en: 'Unsolved cases Belagavi', label_hi: 'बेलगावी के अनसुलझे मामले' }
  ];

  return (
    <div className="flex-1 bg-[#050A0F] cyber-grid dashboard-grid-pattern p-6 flex flex-col h-screen text-[#E6EDF3] select-none text-left overflow-hidden">
      
      {/* Top Header */}
      <div className="border-b border-[#30363D]/40 pb-4 mb-4 shrink-0">
        <div className="flex items-center gap-2 font-mono text-[10px] text-ksp-cyan">
          <span>/dashboard</span>
          <span>&gt;</span>
          <span className="animate-pulse">live</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-glow">
          {t.opsDashboard}
        </h1>
        <p className="text-xs text-ksp-muted font-mono leading-none">
          {t.opsDashboard} — {t.karnatakaPolice}
        </p>
      </div>

      {/* Main Chat box */}
      <div className="flex-1 min-h-0 bg-[#0D1117]/85 border border-[#30363D] rounded-lg flex flex-col justify-between glass-card relative overflow-hidden shadow-[0_0_20px_rgba(0,188,212,0.05)]">
        
        {/* Panel Header */}
        <div className="p-4 border-b border-[#30363D] flex items-center justify-between shrink-0 bg-[#161B22]/30">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-ksp-cyan/15 border border-ksp-cyan/35 flex items-center justify-center text-ksp-cyan shadow-[0_0_8px_rgba(0,188,212,0.2)]">
              <Cpu className="w-4.5 h-4.5" />
            </div>
            <div className="flex flex-col items-start leading-none">
              <span className="text-xs font-bold text-ksp-text uppercase tracking-wider font-mono">
                {t.chatTitle} (Gemini 2.5)
              </span>
              <div className="flex items-center gap-1.5 mt-1">
                <span className="h-1.5 w-1.5 rounded-full bg-ksp-success animate-ping"></span>
                <span className="text-[9px] font-mono text-ksp-success font-bold uppercase tracking-wider">
                  {t.onlineStatus}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={clearChat}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#161B22] border border-[#30363D] hover:border-ksp-danger/40 hover:text-ksp-danger text-[10px] font-mono font-bold text-ksp-muted rounded uppercase transition-all"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t.clearChat}</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-ksp-danger/10 border-b border-ksp-danger/25 p-3 text-xs text-center text-ksp-danger font-mono">
            ⚠️ {error}. Gemini temporarily unavailable, utilizing database lookup fallback.
          </div>
        )}

        {/* Message Log stream */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {history.map((message) => (
            <ChatMessage key={message.id} message={message} />
          ))}
          {isLoading && (
            <div className="flex gap-4 p-4 rounded-lg bg-[#161B22]/15 border border-[#30363D]/25 self-start">
              <div className="w-8 h-8 rounded-full bg-ksp-cyan/5 border border-ksp-cyan/20 flex items-center justify-center text-ksp-cyan shrink-0 animate-pulse">
                <Cpu className="w-4.5 h-4.5" />
              </div>
              <div className="flex-1 space-y-2">
                <div className="text-[10px] text-ksp-muted font-mono font-bold uppercase">KSP-AI is thinking...</div>
                <div className="flex items-center gap-1.5 py-1">
                  <span className="h-2 w-2 rounded-full bg-ksp-cyan animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="h-2 w-2 rounded-full bg-ksp-cyan animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="h-2 w-2 rounded-full bg-ksp-cyan animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Dialogue input bar */}
        <div className="p-4 border-t border-[#30363D] shrink-0 space-y-3 bg-[#161B22]/10">
          
          <form onSubmit={handleSend} className="flex gap-3 items-center">
            <button
              type="button"
              onClick={toggleLanguage}
              className="flex items-center gap-1 px-3 py-2 bg-[#161B22] border border-[#30363D] hover:border-ksp-cyan text-xs font-mono font-bold rounded-md transition-all h-[42px]"
            >
              <span className={language === 'en' ? 'text-ksp-cyan' : 'text-ksp-muted'}>EN</span>
              <span className="text-[#30363D]">/</span>
              <span className={language === 'hi' ? 'text-ksp-cyan' : 'text-ksp-muted'}>HI</span>
            </button>

            <div className="flex-1 relative">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={t.chatPlaceholder}
                className="w-full pl-4 pr-12 py-3 bg-[#050A0F] border border-[#30363D] rounded-full text-xs placeholder-ksp-muted text-ksp-text focus:outline-none focus:border-ksp-cyan focus:ring-1 focus:ring-ksp-cyan/35 transition-all font-mono h-[42px]"
              />
              <button
                type="button"
                onClick={() => setIsVoiceOpen(true)}
                className="absolute inset-y-0 right-1.5 my-auto h-8 w-8 flex items-center justify-center text-ksp-cyan hover:text-ksp-cyan-dark bg-ksp-cyan/5 border border-ksp-cyan/25 hover:border-ksp-cyan/55 rounded-full transition-all"
              >
                <Mic className="w-4.5 h-4.5 animate-pulse" />
              </button>
            </div>

            <button
              type="submit"
              disabled={!inputText.trim() || isLoading}
              className="h-[42px] w-[42px] flex items-center justify-center bg-ksp-cyan hover:bg-ksp-cyan-dark text-[#050A0F] rounded-full transition-all shadow-[0_0_15px_rgba(0,188,212,0.3)] disabled:opacity-50"
            >
              <Send className="w-4.5 h-4.5 rotate-45" />
            </button>
          </form>

          {/* Quick Suggestions Chips */}
          <div className="flex flex-wrap gap-2 pt-1 font-mono text-[9px]">
            {suggestionChips.map((chip, idx) => (
              <button
                key={idx}
                onClick={() => setInputText(chip.text)}
                className="px-3 py-1.5 bg-[#050A0F] hover:bg-[#161B22] border border-[#30363D]/80 hover:border-ksp-cyan/50 text-ksp-muted hover:text-ksp-cyan rounded-full transition-all"
              >
                {language === 'en' ? chip.label_en : chip.label_hi}
              </button>
            ))}
          </div>
        </div>
      </div>

      <VoiceModal 
        isOpen={isVoiceOpen} 
        onClose={() => setIsVoiceOpen(false)} 
        onSendTranscript={handleVoiceTranscript}
      />
    </div>
  );
}
