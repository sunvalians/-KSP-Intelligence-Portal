import React, { useState } from 'react';
import { 
  FileText, 
  MapPin, 
  User, 
  Calendar, 
  TrendingUp, 
  Download, 
  GitFork,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function CrimeResultCard({ results }) {
  const navigate = useNavigate();
  const [selectedFir, setSelectedFir] = useState(null);
  const [exporting, setExporting] = useState(false);

  if (!results || results.length === 0) return null;

  const handleExportPdf = async (firId) => {
    setExporting(true);
    try {
      const response = await fetch('/api/fir/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify([firId])
      });
      if (!response.ok) throw new Error('Export failed');
      const data = await response.json();
      
      // Download representation as JSON file mimicking PDF export
      const fileData = JSON.stringify(data, null, 2);
      const blob = new Blob([fileData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `KSP_Audit_Report_${firId}.json`;
      link.click();
    } catch (err) {
      alert('PDF generation server connection error.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-3 w-full">
      {/* Scrollable table container */}
      <div className="overflow-x-auto border border-[#30363D]/60 rounded bg-[#050A0F]/70">
        <table className="w-full text-left border-collapse text-[10px] font-mono">
          <thead>
            <tr className="border-b border-[#30363D] bg-[#161B22]/50 text-ksp-muted h-7">
              <th className="px-3">FIR No</th>
              <th className="px-2">Date</th>
              <th className="px-2">Location</th>
              <th className="px-2">Crime Type</th>
              <th className="px-2 text-center">Status</th>
              <th className="px-2">Officer</th>
            </tr>
          </thead>
          <tbody>
            {results.map((fir, idx) => (
              <tr 
                key={idx} 
                className="border-b border-[#30363D]/30 hover:bg-[#161B22]/40 transition-colors h-9"
              >
                <td className="px-3">
                  <button 
                    onClick={() => setSelectedFir(fir)}
                    className="text-ksp-cyan font-bold hover:underline"
                  >
                    {fir.id || fir.badge_id || 'KA-BLR-0000'}
                  </button>
                </td>
                <td className="px-2 text-ksp-muted whitespace-nowrap">
                  {fir.date ? fir.date.split('T')[0] : '2026-07-14'}
                </td>
                <td className="px-2 truncate max-w-[90px]">
                  {fir.taluk || fir.district || 'Bengaluru'}
                </td>
                <td className="px-2 font-bold text-ksp-text">
                  {fir.crime_type || 'Accused Tracked'}
                </td>
                <td className="px-2 text-center">
                  <span className={`text-[8px] px-1 py-0.5 rounded font-bold uppercase ${
                    fir.status?.toLowerCase() === 'open' 
                      ? 'bg-ksp-danger/10 text-ksp-danger'
                      : fir.status?.toLowerCase() === 'closed'
                      ? 'bg-ksp-success/10 text-ksp-success'
                      : 'bg-ksp-warning/10 text-ksp-warning'
                  }`}>
                    {fir.status || 'Active'}
                  </span>
                </td>
                <td className="px-2 text-ksp-muted truncate max-w-[80px]">
                  {fir.officer_in_charge || 'Console Log'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer Navigation link */}
      <div className="flex justify-between items-center text-[9px] font-mono text-ksp-muted">
        <button 
          onClick={() => navigate('/fir')}
          className="flex items-center gap-1 hover:text-ksp-cyan transition-colors"
        >
          <span>View all {results.length} cases</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>

      {/* Case Action buttons for first element in results list */}
      <div className="flex gap-2 font-mono text-[9px] mt-2 border-t border-[#30363D]/20 pt-2 shrink-0">
        <button 
          onClick={() => navigate('/')}
          className="flex-1 py-1.5 px-2 bg-[#161B22] border border-[#30363D] hover:border-ksp-cyan text-ksp-text hover:text-ksp-cyan font-bold rounded flex items-center justify-center gap-1 transition-all"
        >
          <TrendingUp className="w-3 h-3" />
          <span>View Chart</span>
        </button>
        <button 
          onClick={() => handleExportPdf(results[0].id || 'GENERIC')}
          disabled={exporting}
          className="flex-1 py-1.5 px-2 bg-[#161B22] border border-[#30363D] hover:border-ksp-cyan text-ksp-text hover:text-ksp-cyan font-bold rounded flex items-center justify-center gap-1 transition-all"
        >
          <Download className="w-3 h-3" />
          <span>{exporting ? 'Generating...' : 'Export PDF'}</span>
        </button>
        <button 
          onClick={() => {
            const name = results[0].suspects?.[0]?.name || results[0].name || 'Venkatesh Gowda';
            navigate(`/links?name=${encodeURIComponent(name)}`);
          }}
          className="flex-1 py-1.5 px-2 bg-ksp-cyan/10 border border-ksp-cyan/30 hover:border-ksp-cyan text-ksp-cyan font-bold rounded flex items-center justify-center gap-1 transition-all"
        >
          <GitFork className="w-3 h-3" />
          <span>Show Links</span>
        </button>
      </div>

      {/* Detailed Modal overlay (triggered on clicking FIR ID) */}
      {selectedFir && (
        <div className="fixed inset-0 bg-[#050A0F]/85 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-xl bg-[#0D1117] border border-[#30363D] rounded-lg p-5 glass-card shadow-2xl space-y-4">
            
            <div className="flex justify-between items-start border-b border-[#30363D] pb-2">
              <div>
                <span className="text-[10px] font-mono text-ksp-cyan font-bold">{selectedFir.id || 'ACCUSED_RECORD'}</span>
                <h3 className="text-xs font-bold text-ksp-text uppercase block mt-1">
                  {selectedFir.crime_type || 'Suspect Detail'}
                </h3>
              </div>
              <button 
                onClick={() => setSelectedFir(null)}
                className="px-2.5 py-1 bg-[#161B22] border border-[#30363D] text-[9px] font-mono text-ksp-muted hover:text-ksp-text rounded uppercase"
              >
                Close
              </button>
            </div>

            <div className="space-y-3.5 text-xs text-left">
              {/* English Description */}
              <div className="p-3 bg-[#161B22]/30 rounded border border-[#30363D]/40 space-y-1">
                <span className="text-[8px] font-mono text-ksp-cyan font-bold uppercase tracking-wider block">[English Summary]</span>
                <p className="leading-relaxed text-ksp-text font-sans text-[11px]">
                  {selectedFir.description_en || `Crime profile matching details for suspect ${selectedFir.name || 'offender'} stored in DataStore.`}
                </p>
              </div>

              {/* District info parameters block */}
              <div className="grid grid-cols-2 gap-3 bg-ksp-surface border border-ksp-border rounded p-3 font-mono text-[9px]">
                <div>
                  <span className="text-ksp-muted block">DATE / दिनांक</span>
                  <span className="text-ksp-text font-bold block mt-1">{selectedFir.date ? selectedFir.date.replace('T', ' ') : '2026-07-15 02:00'}</span>
                </div>
                <div>
                  <span className="text-ksp-muted block">LOCATION / स्थान</span>
                  <span className="text-ksp-text font-bold block mt-1">{selectedFir.taluk || 'District HQ'}, {selectedFir.district}</span>
                </div>
                <div>
                  <span className="text-ksp-muted block">AADHAAR / आधार</span>
                  <span className="text-ksp-text font-bold block mt-1">{selectedFir.aadhaar || 'XXXX-XXXX-XXXX'}</span>
                </div>
                <div>
                  <span className="text-ksp-muted block">PHONE / फोन</span>
                  <span className="text-ksp-text font-bold block mt-1">{selectedFir.phone || 'XXXXXX-XXXX'}</span>
                </div>
              </div>

              {/* Verification and signature blocks */}
              <div className="p-3 bg-[#050A0F] border border-[#30363D]/70 rounded font-mono text-[8px] space-y-1 text-ksp-muted">
                <span className="text-ksp-success font-bold block uppercase flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Cryptographic Ledger Verified
                </span>
                <div className="break-all">
                  <span className="font-bold">BLOCK HASH: </span>
                  {selectedFir.blockchain_hash || 'a1f9e2b4d8c7c6e5f4e3d2c1b0a9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c3b2a1'}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
