import React, { useState } from 'react';
import { ShieldCheck, Info } from 'lucide-react';

export default function BlockchainBadge({ hash, prevHash, isTampered = false }) {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div className="relative inline-block select-none text-left">
      <div 
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        onClick={() => setShowTooltip(!showTooltip)}
        className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-[10px] font-mono font-bold uppercase tracking-wider cursor-pointer transition-all border ${
          isTampered
            ? 'bg-ksp-danger/10 text-ksp-danger border-ksp-danger/30 hover:bg-ksp-danger/20'
            : 'bg-ksp-success/15 text-ksp-success border-ksp-success/30 hover:bg-ksp-success/25 hover:shadow-[0_0_8px_rgba(76,175,80,0.25)]'
        }`}
      >
        <ShieldCheck className="w-3.5 h-3.5" />
        <span>{isTampered ? 'Chain Mismatch' : '⛓ Verified'}</span>
      </div>

      {showTooltip && hash && (
        <div className="absolute bottom-6 left-0 w-80 p-3 bg-ksp-surface border border-ksp-border rounded shadow-2xl glass-card z-50 text-[10px] space-y-2">
          <div className="flex items-center justify-between border-b border-[#30363D] pb-1">
            <span className="font-bold text-ksp-cyan uppercase font-mono tracking-wider">
              Cryptographic Audit Proof
            </span>
            <Info className="w-3 h-3 text-ksp-cyan" />
          </div>
          <div className="space-y-1.5 font-mono text-ksp-text leading-tight">
            <div>
              <span className="text-ksp-muted block">BLOCK HASH:</span>
              <span className="break-all block text-ksp-cyan">{hash}</span>
            </div>
            {prevHash && (
              <div>
                <span className="text-ksp-muted block">PREVIOUS HASH:</span>
                <span className="break-all block text-[#E6EDF3]">{prevHash}</span>
              </div>
            )}
            <div className="text-[9px] text-ksp-muted italic pt-1 border-t border-[#30363D]/40">
              {isTampered 
                ? '⚠️ Security Check Failed: Hashes do not align. Chain integrity violated.' 
                : '✓ Ledger Immutable: Sequentially chained hash verified.'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
