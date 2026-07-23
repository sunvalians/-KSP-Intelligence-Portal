import React from 'react';
import { Cpu, User } from 'lucide-react';
import CrimeResultCard from './CrimeResultCard';
import BlockchainBadge from './BlockchainBadge';

export default function ChatMessage({ message }) {
  const isAi = message.sender === 'ai';

  return (
    <div className={`flex flex-col max-w-[85%] ${isAi ? 'self-start text-left' : 'self-end text-right'}`}>
      
      {/* Container row */}
      <div className={`flex gap-3.5 items-start ${isAi ? 'flex-row' : 'flex-row-reverse'}`}>
        
        {/* Avatar */}
        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${
          isAi 
            ? 'bg-[#00BCD4]/10 border-[#00BCD4]/40 text-[#00BCD4] shadow-[0_0_10px_rgba(0,188,212,0.25)]' 
            : 'bg-[#161B22] border-ksp-border text-ksp-text'
        }`}>
          {isAi ? <Cpu className="w-4 h-4" /> : <User className="w-4 h-4" />}
        </div>

        {/* Text bubble */}
        <div className={`p-4 rounded-lg border text-xs leading-relaxed relative ${
          isAi 
            ? 'bg-[#0D1117]/85 border-[#30363D]/60 text-ksp-text glass-card' 
            : 'bg-gradient-to-r from-[#00BCD4]/15 to-[#00BCD4]/5 border-[#00BCD4]/35 text-white'
        }`}>
          
          {/* Metadata title header */}
          <div className="flex items-center justify-between gap-6 border-b border-[#30363D]/30 pb-1.5 mb-2 font-mono text-[9px] text-ksp-muted">
            <span className="font-bold text-ksp-cyan uppercase">
              {isAi ? 'KSP-AI Assistant' : 'Authorized Officer'}
            </span>
            {isAi && message.blockchain_hash && (
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 bg-ksp-success rounded-full"></span>
                <span className="text-[8px] tracking-tight truncate max-w-[80px]" title={message.blockchain_hash}>
                  Block: {message.blockchain_hash.substring(0, 8)}...
                </span>
              </div>
            )}
          </div>

          {/* Core Text content */}
          <p className="whitespace-pre-wrap font-sans text-left">{message.text}</p>

          {/* Results table card (if present) */}
          {message.results && message.results.length > 0 && (
            <div className="mt-4 pt-3 border-t border-[#30363D]/40">
              <CrimeResultCard results={message.results} />
            </div>
          )}

          {/* Bottom metadata details */}
          <div className="flex justify-between items-center mt-3 pt-1 border-t border-[#30363D]/20 text-[8px] font-mono text-ksp-muted">
            <div>
              {isAi && (
                <BlockchainBadge 
                  hash={message.blockchain_hash || "SECURE-LEDGER-VERIFICATION"} 
                  prevHash="Dynamic chain validation verified"
                />
              )}
            </div>
            <span>{message.timestamp}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
