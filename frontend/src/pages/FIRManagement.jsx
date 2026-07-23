import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  FileText, 
  Search, 
  ShieldAlert, 
  CheckCircle, 
  MapPin, 
  Tag, 
  Calendar,
  Lock,
  RefreshCw
} from 'lucide-react';
import { useChatStore } from '../store/chatStore';
import { useAuthStore } from '../store/authStore';
import { useAuditStore } from '../store/auditStore';
import BlockchainBadge from '../components/BlockchainBadge';
import translations from '../utils/i18n';
import { DISTRICTS, CRIME_TYPES } from '../utils/constants';

export default function FIRManagement() {
  const { language } = useChatStore();
  const { officer } = useAuthStore();
  const { verifyChain, verificationStatus, tamperedRecords, loading: verifying } = useAuditStore();
  const t = translations[language];

  const [searchParams] = useSearchParams();
  const [q, setQ] = useState(searchParams.get('q') || '');
  const [district, setDistrict] = useState('');
  const [crimeType, setCrimeType] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedFir, setSelectedFir] = useState(null);

  // Trigger search on inputs change
  useEffect(() => {
    setLoading(true);
    const queryParams = new URLSearchParams();
    if (q) queryParams.append('q', q);
    if (district) queryParams.append('district', district);
    if (crimeType) queryParams.append('crime_type', crimeType);
    if (status) queryParams.append('status', status);
    queryParams.append('page', String(page));
    queryParams.append('limit', '12');

    fetch(`/api/fir/search?${queryParams.toString()}`)
      .then(res => res.json())
      .then(data => {
        setResults(data.results || []);
        setTotal(data.total || 0);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [q, district, crimeType, status, page]);

  const handleVerify = async () => {
    await verifyChain(officer?.name);
  };

  return (
    <div className="flex-1 bg-[#050A0F] cyber-grid dashboard-grid-pattern p-6 space-y-6 overflow-y-auto text-[#E6EDF3] select-none text-left">
      
      {/* Top Header */}
      <div className="border-b border-[#30363D]/40 pb-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shrink-0">
        <div className="space-y-1">
          <div className="flex items-center gap-2 font-mono text-[10px] text-ksp-cyan">
            <span>/explorer</span>
            <span>&gt;</span>
            <span className="animate-pulse">records</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-glow">
            {t.firSearchTitle}
          </h1>
          <p className="text-xs text-ksp-muted font-mono leading-none">
            Verifiably secure crime cataloging powered by SHA-256 Ledger
          </p>
        </div>

        {/* Blockchain Verify Trigger */}
        <div className="flex items-center gap-3">
          {verificationStatus !== 'UNCHECKED' && (
            <div className={`text-[10px] font-mono font-bold px-3 py-1.5 rounded border ${
              verificationStatus === 'VERIFIED_SECURE'
                ? 'bg-ksp-success/15 border-ksp-success/35 text-ksp-success shadow-[0_0_10px_rgba(76,175,80,0.15)]'
                : 'bg-ksp-danger/15 border-ksp-danger/35 text-ksp-danger shadow-[0_0_10px_rgba(255,82,82,0.15)] animate-pulse'
            }`}>
              {verificationStatus === 'VERIFIED_SECURE' 
                ? '✓ LEDGER INTEGRITY VALID' 
                : '⚠️ TAMPERING DETECTED'}
            </div>
          )}
          
          <button 
            onClick={handleVerify}
            disabled={verifying}
            className="flex items-center gap-1.5 px-4 py-2 bg-ksp-cyan hover:bg-ksp-cyan-dark text-[#050A0F] text-xs font-mono font-bold uppercase rounded tracking-wider transition-all disabled:opacity-50 shadow-[0_0_15px_rgba(0,188,212,0.3)]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${verifying ? 'animate-spin' : ''}`} />
            <span>{verifying ? 'Auditing...' : 'Run Ledger Audit'}</span>
          </button>
        </div>
      </div>

      {/* Filter panel */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 p-4 bg-[#0D1117]/80 border border-[#30363D] rounded-md glass-card font-mono text-[10px]">
        {/* Search text box */}
        <div className="space-y-1 text-left col-span-1 sm:col-span-1">
          <span className="text-ksp-muted uppercase">Search / खोज</span>
          <div className="relative">
            <input 
              type="text"
              placeholder="ID, suspect..."
              value={q}
              onChange={(e) => { setQ(e.target.value); setPage(1); }}
              className="w-full pl-7 pr-3 py-2 bg-[#050A0F] border border-[#30363D] rounded text-[11px] placeholder-ksp-muted text-ksp-text focus:outline-none focus:border-ksp-cyan"
            />
            <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-ksp-muted" />
          </div>
        </div>

        {/* District selection */}
        <div className="space-y-1 text-left">
          <span className="text-ksp-muted uppercase">District / जिला</span>
          <select 
            value={district}
            onChange={(e) => { setDistrict(e.target.value); setPage(1); }}
            className="w-full px-2.5 py-2 bg-[#050A0F] border border-[#30363D] rounded text-[11px] text-ksp-text focus:outline-none focus:border-ksp-cyan"
          >
            <option value="">All Districts</option>
            {DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>

        {/* Crime Type selection */}
        <div className="space-y-1 text-left">
          <span className="text-ksp-muted uppercase">Crime MO / प्रकार</span>
          <select 
            value={crimeType}
            onChange={(e) => { setCrimeType(e.target.value); setPage(1); }}
            className="w-full px-2.5 py-2 bg-[#050A0F] border border-[#30363D] rounded text-[11px] text-ksp-text focus:outline-none focus:border-ksp-cyan"
          >
            <option value="">All Crimes</option>
            {CRIME_TYPES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {/* Status Selection */}
        <div className="space-y-1 text-left">
          <span className="text-ksp-muted uppercase">Status / स्थिति</span>
          <select 
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            className="w-full px-2.5 py-2 bg-[#050A0F] border border-[#30363D] rounded text-[11px] text-ksp-text focus:outline-none focus:border-ksp-cyan"
          >
            <option value="">All Statuses</option>
            <option value="Open">Open</option>
            <option value="Under Investigation">Under Investigation</option>
            <option value="Closed">Closed</option>
            <option value="Charge Sheeted">Charge Sheeted</option>
          </select>
        </div>
      </div>

      {/* Main Grid View */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {loading ? (
          <div className="col-span-full text-center text-ksp-cyan py-12 font-mono text-xs">
            <span className="h-6 w-6 border-2 border-ksp-cyan border-t-transparent animate-spin rounded-full inline-block mr-2" />
            Querying security ledger...
          </div>
        ) : results.length > 0 ? (
          results.map((fir) => {
            const isTampered = tamperedRecords.some(r => r.record_id === fir.id);
            return (
              <div 
                key={fir.id} 
                onClick={() => setSelectedFir(fir)}
                className={`bg-[#0D1117]/85 border rounded-md p-4.5 flex flex-col justify-between h-44 glass-card hover:glass-card-glow cursor-pointer transition-all duration-200 ${
                  isTampered ? 'border-ksp-danger/40 hover:border-ksp-danger/60' : 'border-[#30363D]'
                }`}
              >
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-mono font-bold text-ksp-cyan">{fir.id}</span>
                    <BlockchainBadge 
                      hash={fir.blockchain_hash} 
                      prevHash={fir.previous_hash}
                      isTampered={isTampered}
                    />
                  </div>
                  
                  <h4 className="text-[11px] font-bold text-ksp-text uppercase mb-2 truncate">
                    {language === 'en' ? fir.crime_type : translations.hi.firManagement}
                  </h4>
                  
                  <p className="text-[10px] text-ksp-muted font-sans leading-relaxed line-clamp-2 text-left mb-3">
                    {language === 'en' ? fir.description_en : fir.description_hi}
                  </p>
                </div>

                <div className="flex justify-between items-center text-[9px] font-mono text-ksp-muted border-t border-[#30363D]/40 pt-2 shrink-0">
                  <span className="truncate max-w-[120px]">{fir.taluk}, {fir.district}</span>
                  <span className={`font-bold px-1.5 py-0.5 rounded uppercase ${
                    fir.status.toLowerCase() === 'open'
                      ? 'bg-ksp-danger/10 text-ksp-danger'
                      : 'bg-ksp-success/10 text-ksp-success'
                  }`}>
                    {fir.status}
                  </span>
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full text-center text-ksp-muted py-12 font-mono text-xs">
            No matching case records found.
          </div>
        )}
      </div>

      {/* Pagination Footer */}
      {total > 12 && (
        <div className="flex justify-center items-center gap-4 pt-4 font-mono text-xs shrink-0 select-none">
          <button 
            disabled={page === 1}
            onClick={() => setPage(p => Math.max(p - 1, 1))}
            className="px-3 py-1.5 bg-[#161B22] border border-[#30363D] rounded text-ksp-muted hover:text-ksp-text transition-colors disabled:opacity-40"
          >
            &lt; Prev
          </button>
          <span className="text-ksp-muted">
            Page <span className="text-ksp-cyan font-bold">{page}</span> of {Math.ceil(total / 12)}
          </span>
          <button 
            disabled={page >= Math.ceil(total / 12)}
            onClick={() => setPage(p => p + 1)}
            className="px-3 py-1.5 bg-[#161B22] border border-[#30363D] rounded text-ksp-muted hover:text-ksp-text transition-colors disabled:opacity-40"
          >
            Next &gt;
          </button>
        </div>
      )}

      {/* Detailed View Dialog Modal overlay */}
      {selectedFir && (
        <div className="fixed inset-0 bg-[#050A0F]/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-2xl bg-[#0D1117] border border-[#30363D] rounded-lg p-6 glass-card shadow-2xl space-y-4">
            
            <div className="flex justify-between items-start border-b border-[#30363D] pb-3">
              <div>
                <span className="text-xs font-mono font-bold text-ksp-cyan">{selectedFir.id}</span>
                <h3 className="text-sm font-bold text-ksp-text uppercase block mt-1">{selectedFir.crime_type}</h3>
              </div>
              <button 
                onClick={() => setSelectedFir(null)}
                className="px-2.5 py-1 bg-[#161B22] border border-[#30363D] text-[10px] font-mono text-ksp-muted hover:text-ksp-text rounded uppercase"
              >
                Close
              </button>
            </div>

            {/* Content Details */}
            <div className="space-y-4 text-xs">
              
              {/* Descriptions bilingual */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1 p-3 bg-[#161B22]/30 rounded border border-[#30363D]/40">
                  <span className="text-[9px] font-mono text-ksp-cyan font-bold uppercase tracking-wider block">[English Description]</span>
                  <p className="leading-relaxed text-ksp-text">{selectedFir.description_en}</p>
                </div>
                <div className="space-y-1 p-3 bg-[#161B22]/30 rounded border border-[#30363D]/40 text-right">
                  <span className="text-[9px] font-mono text-ksp-cyan font-bold uppercase tracking-wider block">[हिंदी विवरण]</span>
                  <p className="leading-relaxed text-ksp-text">{selectedFir.description_hi}</p>
                </div>
              </div>

              {/* District parameters details */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 font-mono text-[9px] bg-ksp-surface border border-ksp-border rounded p-3">
                <div>
                  <span className="text-ksp-muted block">DATE / दिनांक</span>
                  <span className="text-ksp-text font-bold block mt-1">{selectedFir.date.replace('T', ' ')}</span>
                </div>
                <div>
                  <span className="text-ksp-muted block">LOCATION / स्थान</span>
                  <span className="text-ksp-text font-bold block mt-1">{selectedFir.taluk}, {selectedFir.district}</span>
                </div>
                <div>
                  <span className="text-ksp-muted block">OFFICER IN CHARGE</span>
                  <span className="text-ksp-text font-bold block mt-1">{selectedFir.officer_in_charge}</span>
                </div>
                <div>
                  <span className="text-ksp-muted block">STATUS / स्थिति</span>
                  <span className="text-ksp-cyan font-bold block mt-1 uppercase">{selectedFir.status}</span>
                </div>
              </div>

              {/* Suspect list info */}
              <div className="space-y-2">
                <span className="text-[10px] font-mono uppercase text-ksp-muted tracking-wider block">Accused / Suspects Profile list</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {selectedFir.suspects.length > 0 ? (
                    selectedFir.suspects.map((s, idx) => (
                      <div key={idx} className="p-2.5 rounded bg-[#161B22] border border-[#30363D] flex justify-between items-center">
                        <div className="flex flex-col">
                          <span className="font-bold text-ksp-text">{s.name}</span>
                          <span className="text-[9px] text-ksp-muted font-mono mt-0.5">Age: {s.age}</span>
                        </div>
                        <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded uppercase ${
                          s.status === 'Wanted' || s.status === 'Absconding'
                            ? 'bg-ksp-danger/10 text-ksp-danger border border-ksp-danger/20'
                            : 'bg-ksp-success/10 text-ksp-success border border-ksp-success/20'
                        }`}>
                          {s.status}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-2 text-center text-ksp-muted font-mono italic p-2">
                      No suspects documented in initial report.
                    </div>
                  )}
                </div>
              </div>

              {/* Cryptographic block verification signatures */}
              <div className="p-3 bg-[#050A0F] border border-[#30363D]/70 rounded font-mono text-[9px] space-y-1.5">
                <span className="text-ksp-cyan font-bold block">CRYPTOGRAPHIC LEDGER INTEGRITY BLOCK</span>
                <div className="break-all">
                  <span className="text-ksp-muted">SHA-256 BLOCK HASH: </span>
                  <span className="text-[#E6EDF3]">{selectedFir.blockchain_hash}</span>
                </div>
                <div className="break-all">
                  <span className="text-ksp-muted">PREVIOUS LINK HASH: </span>
                  <span className="text-ksp-muted">{selectedFir.previous_hash}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
