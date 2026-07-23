import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  Search, 
  UserX, 
  GitFork, 
  MapPin, 
  Activity,
  AlertTriangle,
  UserCheck
} from 'lucide-react';
import { useChatStore } from '../store/chatStore';
import translations from '../utils/i18n';
import { DISTRICTS } from '../utils/constants';

export default function SuspectDatabase() {
  const { language } = useChatStore();
  const navigate = useNavigate();
  const t = translations[language];

  const [q, setQ] = useState('');
  const [district, setDistrict] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [suspects, setSuspects] = useState([]);

  useEffect(() => {
    setLoading(true);
    const queryParams = new URLSearchParams();
    if (q) queryParams.append('q', q);
    if (district) queryParams.append('district', district);
    if (status) queryParams.append('status', status);

    fetch(`/api/criminals/search?${queryParams.toString()}`)
      .then(res => res.json())
      .then(data => {
        setSuspects(data || []);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [q, district, status]);

  const handleVisualise = (name) => {
    navigate(`/links?name=${encodeURIComponent(name)}`);
  };

  return (
    <div className="flex-1 bg-[#050A0F] cyber-grid dashboard-grid-pattern p-6 space-y-6 overflow-y-auto text-[#E6EDF3] select-none text-left">
      
      {/* Page Header */}
      <div className="border-b border-[#30363D]/40 pb-4 shrink-0">
        <div className="flex items-center gap-2 font-mono text-[10px] text-ksp-cyan">
          <span>/suspects</span>
          <span>&gt;</span>
          <span className="animate-pulse">tracking</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-glow">
          {t.suspectDatabase}
        </h1>
        <p className="text-xs text-ksp-muted font-mono leading-none">
          Tracking offenders and MO categories across Karnataka State districts
        </p>
      </div>

      {/* Filter panel */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-[#0D1117]/80 border border-[#30363D] rounded-md glass-card font-mono text-[10px]">
        {/* Name Search */}
        <div className="space-y-1 text-left">
          <span className="text-ksp-muted uppercase">Offender Name / नाम</span>
          <div className="relative">
            <input 
              type="text"
              placeholder="Search suspect name..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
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
            onChange={(e) => setDistrict(e.target.value)}
            className="w-full px-2.5 py-2 bg-[#050A0F] border border-[#30363D] rounded text-[11px] text-ksp-text focus:outline-none focus:border-ksp-cyan"
          >
            <option value="">All Districts</option>
            {DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>

        {/* Status selection */}
        <div className="space-y-1 text-left">
          <span className="text-ksp-muted uppercase">Tracking Status / स्थिति</span>
          <select 
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full px-2.5 py-2 bg-[#050A0F] border border-[#30363D] rounded text-[11px] text-ksp-text focus:outline-none focus:border-ksp-cyan"
          >
            <option value="">All Statuses</option>
            <option value="Wanted">Wanted</option>
            <option value="Detained">Detained</option>
            <option value="Absconding">Absconding</option>
            <option value="Released">Released</option>
          </select>
        </div>
      </div>

      {/* Grid of Suspect Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {loading ? (
          <div className="col-span-full text-center text-ksp-cyan py-12 font-mono text-xs">
            <span className="h-6 w-6 border-2 border-ksp-cyan border-t-transparent animate-spin rounded-full inline-block mr-2" />
            Querying suspect logs...
          </div>
        ) : suspects.length > 0 ? (
          suspects.map((s, idx) => {
            const isHigh = s.risk_level === 'High Risk';
            const isWanted = s.status === 'Wanted' || s.status === 'Absconding';
            return (
              <div 
                key={idx}
                className={`bg-[#0D1117]/85 border rounded-md p-4 flex flex-col justify-between glass-card hover:glass-card-glow transition-all duration-200 ${
                  isHigh ? 'border-ksp-danger/25 hover:border-ksp-danger/45' : 'border-[#30363D]'
                }`}
              >
                <div>
                  {/* Header info */}
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex flex-col items-start">
                      <h4 className="text-xs font-bold text-ksp-text uppercase tracking-wide">
                        {s.name}
                      </h4>
                      <span className="text-[9px] text-ksp-muted font-mono mt-0.5">
                        Age: {s.age}
                      </span>
                    </div>
                    {/* Status Badge */}
                    <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded uppercase ${
                      isWanted
                        ? 'bg-ksp-danger/10 text-ksp-danger border border-ksp-danger/20 animate-pulse'
                        : 'bg-ksp-success/10 text-ksp-success border border-ksp-success/20'
                    }`}>
                      {s.status}
                    </span>
                  </div>

                  {/* Param list */}
                  <div className="space-y-1.5 text-[9px] font-mono text-ksp-muted pb-3 border-b border-[#30363D]/40 mb-3">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{s.district}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Activity className="w-3.5 h-3.5" />
                      <span>Active Cases: <strong className="text-ksp-cyan">{s.active_cases}</strong></span>
                    </div>
                  </div>

                  {/* Crime tag categories */}
                  <div className="space-y-1.5 text-left mb-4">
                    <span className="text-[8px] font-mono uppercase text-ksp-muted tracking-wider block">
                      MO Classes
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {s.crime_categories.map((c, i) => (
                        <span key={i} className="text-[8px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#161B22] border border-[#30363D] text-ksp-text truncate max-w-[120px]">
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Visualise Graph Button trigger */}
                <button
                  onClick={() => handleVisualise(s.name)}
                  className="w-full py-2 flex items-center justify-center gap-1.5 bg-ksp-cyan/5 hover:bg-ksp-cyan/15 border border-ksp-cyan/25 hover:border-ksp-cyan/55 text-[9px] font-mono font-bold text-ksp-cyan rounded uppercase transition-all"
                >
                  <GitFork className="w-3.5 h-3.5" />
                  <span>Map Connections</span>
                </button>
              </div>
            );
          })
        ) : (
          <div className="col-span-full text-center text-ksp-muted py-12 font-mono text-xs">
            No suspects matching criteria found in district indices.
          </div>
        )}
      </div>
    </div>
  );
}
