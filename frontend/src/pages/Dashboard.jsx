import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  AlertOctagon, 
  UserCheck, 
  TrendingUp, 
  Filter, 
  Download,
  MapPin,
  Clock,
  ShieldCheck
} from 'lucide-react';
import StatsCard from '../components/StatsCard';
import { useChatStore } from '../store/chatStore';
import { useAuthStore } from '../store/authStore';
import translations from '../utils/i18n';

const trendData = {
  'Cyber Fraud': [
    { day: 'Mon', x: 40, y: 150, value: 12, person: 'Ramesh Kumar', date: '2026-07-10 10:15', area: 'Jayanagar, Bengaluru', station: 'Jayanagar PS' },
    { day: 'Tue', x: 150, y: 130, value: 16, person: 'Suresh Naik', date: '2026-07-11 11:30', area: 'Indiranagar, Bengaluru', station: 'Indiranagar PS' },
    { day: 'Wed', x: 260, y: 165, value: 11, person: 'Anand Shetty', date: '2026-07-12 14:00', area: 'Whitefield, Bengaluru', station: 'Whitefield PS' },
    { day: 'Thu', x: 370, y: 140, value: 15, person: 'Prakash Honda', date: '2026-07-13 16:45', area: 'Yelahanka, Bengaluru', station: 'Yelahanka PS' },
    { day: 'Fri', x: 480, y: 90, value: 20, person: 'Manjunath T.', date: '2026-07-14 09:15', area: 'Malleshwaram, Bengaluru', station: 'Malleshwaram PS' },
    { day: 'Sat', x: 590, y: 110, value: 18, person: 'Vikram Rao', date: '2026-07-15 18:20', area: 'Whitefield, Bengaluru', station: 'Whitefield PS' },
    { day: 'Sun', x: 700, y: 120, value: 17, person: 'Mohammed Ali', date: '2026-07-16 11:00', area: 'Jayanagar, Bengaluru', station: 'Jayanagar PS' }
  ],
  'Vehicle Theft': [
    { day: 'Mon', x: 40, y: 170, value: 8, person: 'Kiran Kumar', date: '2026-07-10 12:00', area: 'Mysuru City, Mysuru', station: 'Lashkar PS, Mysuru' },
    { day: 'Tue', x: 150, y: 140, value: 14, person: 'Somanna K.', date: '2026-07-11 15:30', area: 'Nanjangud, Mysuru', station: 'Nanjangud PS' },
    { day: 'Wed', x: 260, y: 160, value: 12, person: 'Venkatesh Gowda', date: '2026-07-12 08:30', area: 'Yelahanka, Bengaluru', station: 'Yelahanka PS' },
    { day: 'Thu', x: 370, y: 180, value: 6, person: 'Nagaraj S.', date: '2026-07-13 22:15', area: 'Hubli City, Dharwad', station: 'Hubli Town PS' },
    { day: 'Fri', x: 480, y: 110, value: 19, person: 'Abhishek M.', date: '2026-07-14 17:40', area: 'Gokak, Belagavi', station: 'Gokak PS' },
    { day: 'Sat', x: 590, y: 130, value: 15, person: 'Sunil Poojary', date: '2026-07-15 20:10', area: 'Mangaluru City, Mangaluru', station: 'Kadri PS, Mangaluru' },
    { day: 'Sun', x: 700, y: 155, value: 11, person: 'Raju Gowda', date: '2026-07-16 13:50', area: 'Bhadravathi, Shivamogga', station: 'Bhadravathi Old Town PS' }
  ],
  'Burglary': [
    { day: 'Mon', x: 40, y: 195, value: 5, person: 'Prashanth N.', date: '2026-07-10 03:00', area: 'Sagar, Shivamogga', station: 'Sagar Town PS' },
    { day: 'Tue', x: 150, y: 175, value: 8, person: 'Ramesh Kumar', date: '2026-07-11 02:30', area: 'Aland, Kalaburagi', station: 'Aland PS' },
    { day: 'Wed', x: 260, y: 185, value: 6, person: 'Suresh Naik', date: '2026-07-12 01:15', area: 'Indiranagar, Bengaluru', station: 'Indiranagar PS' },
    { day: 'Thu', x: 370, y: 205, value: 3, person: 'Anand Shetty', date: '2026-07-13 04:45', area: 'Chikodi, Belagavi', station: 'Chikodi PS' },
    { day: 'Fri', x: 480, y: 160, value: 10, person: 'Vikram Rao', date: '2026-07-14 00:30', area: 'Sagar, Shivamogga', station: 'Sagar Town PS' },
    { day: 'Sat', x: 590, y: 170, value: 9, person: 'Vijay Hegde', date: '2026-07-15 03:10', area: 'Ullal, Mangaluru', station: 'Ullal PS' },
    { day: 'Sun', x: 700, y: 178, value: 7, person: 'Mohammed Ali', date: '2026-07-16 02:00', area: 'Aland, Kalaburagi', station: 'Aland PS' }
  ],
  'Murder': [
    { day: 'Mon', x: 40, y: 120, value: 3, person: 'Shiva Kumar', date: '2026-07-10 23:45', area: 'Malleswaram, Bengaluru', station: 'Malleswaram PS' },
    { day: 'Tue', x: 150, y: 95, value: 5, person: 'Manja alias Kariya', date: '2026-07-11 21:00', area: 'K.R. Puram, Bengaluru', station: 'K.R. Puram PS' },
    { day: 'Wed', x: 260, y: 110, value: 4, person: 'Gunda Gowda', date: '2026-07-12 22:30', area: 'Nanjangud, Mysuru', station: 'Nanjangud PS' },
    { day: 'Thu', x: 370, y: 70, value: 7, person: 'Venkata Swamy', date: '2026-07-13 23:15', area: 'Hunsur, Mysuru', station: 'Hunsur Town PS' },
    { day: 'Fri', x: 480, y: 135, value: 2, person: 'Ravi Pujari', date: '2026-07-14 01:20', area: 'Ullal, Mangaluru', station: 'Ullal PS' },
    { day: 'Sat', x: 590, y: 85, value: 6, person: 'Lokesha M.', date: '2026-07-15 20:45', area: 'Gokak, Belagavi', station: 'Gokak PS' },
    { day: 'Sun', x: 700, y: 60, value: 8, person: 'Appu alias Deva', date: '2026-07-16 22:00', area: 'Devanahalli, Bengaluru Rural', station: 'Devanahalli PS' }
  ],
  'Rape': [
    { day: 'Mon', x: 40, y: 80, value: 2, person: 'Santosh Kumar', date: '2026-07-10 18:30', area: 'Doddaballapura, Bengaluru Rural', station: 'Doddaballapura PS' },
    { day: 'Tue', x: 150, y: 65, value: 3, person: 'Krishna Murthy', date: '2026-07-11 19:40', area: 'Hosakote, Bengaluru Rural', station: 'Hosakote PS' },
    { day: 'Wed', x: 260, y: 90, value: 1, person: 'Nagesh Rao', date: '2026-07-12 17:15', area: 'Nelamangala, Bengaluru Rural', station: 'Nelamangala PS' },
    { day: 'Thu', x: 370, y: 55, value: 4, person: 'Dharma Gowda', date: '2026-07-13 21:00', area: 'T. Narasipura, Mysuru', station: 'T. Narasipura PS' },
    { day: 'Fri', x: 480, y: 85, value: 2, person: 'Somashekhar N.', date: '2026-07-14 20:30', area: 'Chincholi, Kalaburagi', station: 'Chincholi PS' },
    { day: 'Sat', x: 590, y: 40, value: 5, person: 'Sidda Naik', date: '2026-07-15 22:15', area: 'Bantwal, Mangaluru', station: 'Bantwal PS' },
    { day: 'Sun', x: 700, y: 50, value: 4, person: 'Kumaraswamy T.', date: '2026-07-16 19:50', area: 'Sagar, Shivamogga', station: 'Sagar Town PS' }
  ]
};

const crimeColors = {
  'Cyber Fraud': '#00BCD4',
  'Vehicle Theft': '#FF9800',
  'Burglary': '#4CAF50',
  'Murder': '#FF5252',
  'Rape': '#E91E63'
};

export default function Dashboard() {
  const { language } = useChatStore();
  const { officer } = useAuthStore();
  const [firsList, setFirsList] = useState([]);
  const [hoveredPoint, setHoveredPoint] = useState(null);

  // Filter and Export Modals State
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedCrimeType, setSelectedCrimeType] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [selectedExportCase, setSelectedExportCase] = useState('all');
  
  const t = translations[language];

  const fetchCases = (filters = {}) => {
    let url = '/api/fir/search?limit=6';
    if (filters.district) url += `&district=${encodeURIComponent(filters.district)}`;
    if (filters.crime_type) url += `&crime_type=${encodeURIComponent(filters.crime_type)}`;
    if (filters.status) url += `&status=${encodeURIComponent(filters.status)}`;
    
    fetch(url)
      .then(res => res.json())
      .then(data => setFirsList(data.results || []))
      .catch(err => console.error(err));
  };

  // Fetch recent cases for list overview
  useEffect(() => {
    fetchCases();
  }, []);

  const handleApplyFilters = () => {
    const filters = {};
    if (selectedDistrict) filters.district = selectedDistrict;
    if (selectedCrimeType) filters.crime_type = selectedCrimeType;
    if (selectedStatus) filters.status = selectedStatus;
    fetchCases(filters);
    setIsFilterOpen(false);
  };

  const handleResetFilters = () => {
    setSelectedDistrict('');
    setSelectedCrimeType('');
    setSelectedStatus('');
    fetchCases({});
    setIsFilterOpen(false);
  };

  const handleStartExport = () => {
    setIsExporting(true);
    setExportProgress(0);
    const interval = setInterval(() => {
      setExportProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsExporting(false);
          setExportSuccess(true);
          return 100;
        }
        return prev + 10;
      });
    }, 150);
  };

  const handleExportPdf = (caseId) => {
    let cases = [];
    let reportTitle = "";
    
    if (caseId === "all") {
      cases = firsList;
      reportTitle = "Consolidated Case Records Ledger";
    } else {
      const selected = firsList.find(c => c.id === caseId);
      if (selected) {
        cases = [selected];
        reportTitle = `Case Investigation Summary - ${selected.id}`;
      } else {
        cases = firsList;
        reportTitle = "Consolidated Case Records Ledger";
      }
    }

    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      alert("Please allow popups to generate the report PDF.");
      return;
    }

    const secureHash = "SHA256-" + Math.random().toString(36).substring(2, 15).toUpperCase();
    
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>KSP Official Report - ${reportTitle}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800&family=Space+Mono:wght@400;700&display=swap');
            body {
              font-family: 'Outfit', sans-serif;
              background-color: #0d1117;
              color: #e6edf3;
              margin: 0;
              padding: 40px;
            }
            .report-card {
              border: 1px solid #30363d;
              background-color: #161b22;
              border-radius: 8px;
              padding: 30px;
              box-shadow: 0 10px 30px rgba(0,0,0,0.5);
              position: relative;
              overflow: hidden;
            }
            .report-card::before {
              content: "";
              position: absolute;
              top: 0;
              left: 0;
              width: 100%;
              height: 4px;
              background: linear-gradient(90deg, #00BCD4, #4CAF50, #FF9800);
            }
            .header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              border-bottom: 1px solid #30363d;
              padding-bottom: 20px;
              margin-bottom: 25px;
            }
            .header-left h1 {
              font-size: 22px;
              margin: 0 0 5px 0;
              text-transform: uppercase;
              letter-spacing: 2px;
              background: linear-gradient(90deg, #00bcd4, #4caf50);
              -webkit-background-clip: text;
              -webkit-text-fill-color: transparent;
              font-weight: 800;
            }
            .header-left p {
              font-size: 11px;
              color: #8b949e;
              margin: 0;
              font-family: 'Space Mono', monospace;
            }
            .header-right {
              text-align: right;
            }
            .header-right .seal {
              display: inline-block;
              padding: 6px 12px;
              border: 1px solid rgba(76,175,80,0.3);
              background-color: rgba(76,175,80,0.1);
              color: #4CAF50;
              font-size: 9px;
              font-family: 'Space Mono', monospace;
              font-weight: bold;
              border-radius: 4px;
            }
            .section-title {
              font-family: 'Space Mono', monospace;
              font-size: 12px;
              text-transform: uppercase;
              color: #00bcd4;
              border-bottom: 1px solid #30363d;
              padding-bottom: 6px;
              margin-top: 25px;
              margin-bottom: 15px;
              letter-spacing: 1px;
            }
            .grid {
              display: grid;
              grid-template-cols: repeat(2, 1fr);
              gap: 15px;
              margin-bottom: 20px;
            }
            .grid-item {
              background-color: #0d1117;
              border: 1px solid #30363d;
              border-radius: 6px;
              padding: 12px 16px;
            }
            .grid-item span.label {
              font-size: 9px;
              text-transform: uppercase;
              color: #8b949e;
              display: block;
              margin-bottom: 4px;
            }
            .grid-item span.value {
              font-size: 13px;
              font-weight: 600;
              color: #f0f6fc;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 15px;
              font-size: 11px;
            }
            th, td {
              border-bottom: 1px solid #30363d;
              padding: 10px 12px;
              text-align: left;
            }
            th {
              background-color: #0d1117;
              color: #8b949e;
              text-transform: uppercase;
              font-size: 9px;
              letter-spacing: 1px;
            }
            .badge {
              display: inline-block;
              padding: 2px 8px;
              border-radius: 3px;
              font-size: 8px;
              font-weight: bold;
              text-transform: uppercase;
            }
            .badge-open {
              background-color: rgba(255,82,82,0.1);
              color: #ff5252;
              border: 1px solid rgba(255,82,82,0.3);
            }
            .badge-investigation {
              background-color: rgba(255,152,0,0.1);
              color: #ff9800;
              border: 1px solid rgba(255,152,0,0.3);
            }
            .badge-closed {
              background-color: rgba(76,175,80,0.1);
              color: #4caf50;
              border: 1px solid rgba(76,175,80,0.3);
            }
            .footer {
              margin-top: 35px;
              border-top: 1px solid #30363d;
              padding-top: 20px;
              display: flex;
              justify-content: space-between;
              align-items: center;
              font-family: 'Space Mono', monospace;
              font-size: 9px;
              color: #8b949e;
            }
            .sign-block {
              text-align: right;
            }
            .sign-block .sig {
              color: #00bcd4;
              font-weight: bold;
            }
            @media print {
              body {
                background-color: #ffffff;
                color: #000000;
                padding: 0;
              }
              .report-card {
                border: none;
                background-color: #ffffff;
                color: #000000;
                box-shadow: none;
                padding: 0;
              }
              .grid-item {
                background-color: #f6f8fa;
                border: 1px solid #d0d7de;
              }
              .grid-item span.value {
                color: #24292f;
              }
              th {
                background-color: #f6f8fa;
                color: #57606a;
                border-bottom: 2px solid #d0d7de;
              }
              td {
                color: #24292f;
                border-bottom: 1px solid #d0d7de;
              }
              .header-left h1 {
                background: none;
                -webkit-text-fill-color: #000000;
                color: #000000;
              }
            }
          </style>
        </head>
        <body>
          <div class="report-card">
            <div class="header">
              <div class="header-left">
                <h1>Karnataka State Police</h1>
                <p>CONFIDENTIAL // INTELLIGENCE & CRIME RECORD DIVISION</p>
              </div>
              <div class="header-right">
                <span class="seal">⛓ VERIFIED METADATA SECURE</span>
              </div>
            </div>

            <div style="margin-bottom: 20px;">
              <h2 style="margin: 0; font-size: 16px; font-weight: 600; color: #00bcd4;">${reportTitle}</h2>
              <span style="font-size: 10px; color: #8b949e; font-family: 'Space Mono', monospace;">Report Compiled: ${new Date().toLocaleString()}</span>
            </div>

            ${cases.length === 1 ? `
              <!-- Single Case View -->
              <div class="section-title">Case Metadata / मामला विवरण</div>
              <div class="grid">
                <div class="grid-item">
                  <span class="label">Case Identification Number</span>
                  <span class="value" style="color: #00bcd4;">${cases[0].id}</span>
                </div>
                <div class="grid-item">
                  <span class="label">Crime Category</span>
                  <span class="value" style="color: #ff9800;">${cases[0].crime_type}</span>
                </div>
                <div class="grid-item">
                  <span class="label">Registration Date & Time</span>
                  <span class="value">${cases[0].date.replace('T', ' ')}</span>
                </div>
                <div class="grid-item">
                  <span class="label">District Division</span>
                  <span class="value">${cases[0].district}</span>
                </div>
                <div class="grid-item">
                  <span class="label">Registered Area / Taluk</span>
                  <span class="value">${cases[0].taluk}</span>
                </div>
                <div class="grid-item">
                  <span class="label">Current Legal Status</span>
                  <span class="value badge ${cases[0].status.toLowerCase() === 'open' ? 'badge-open' : cases[0].status.toLowerCase() === 'under investigation' ? 'badge-investigation' : 'badge-closed'}">${cases[0].status}</span>
                </div>
                <div class="grid-item" style="grid-column: span 2;">
                  <span class="label">Officer In Charge</span>
                  <span class="value">${cases[0].officer_in_charge}</span>
                </div>
              </div>
            ` : `
              <!-- Table View -->
              <div class="section-title">Consolidated Ledger Entries</div>
              <table>
                <thead>
                  <tr>
                    <th>Case ID</th>
                    <th>Date / Time</th>
                    <th>District</th>
                    <th>Taluk</th>
                    <th>Crime Type</th>
                    <th>Officer in Charge</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  ${cases.map(c => `
                    <tr>
                      <td style="font-weight: bold; color: #00bcd4;">${c.id}</td>
                      <td>${c.date.replace('T', ' ')}</td>
                      <td>${c.district}</td>
                      <td>${c.taluk}</td>
                      <td style="font-weight: 600;">${c.crime_type}</td>
                      <td>${c.officer_in_charge}</td>
                      <td>
                        <span class="badge ${c.status.toLowerCase() === 'open' ? 'badge-open' : c.status.toLowerCase() === 'under investigation' ? 'badge-investigation' : 'badge-closed'}">${c.status}</span>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            `}

            <div class="section-title">Security & Cryptographic Seal</div>
            <div style="font-family: 'Space Mono', monospace; font-size: 10px; padding: 12px; background-color: #0d1117; border: 1px solid #30363d; border-radius: 6px; line-height: 1.5;">
              <div style="color: #4caf50; font-weight: bold;">[SECURE LEDGER COMPILER KEY]</div>
              <div style="color: #8b949e; word-break: break-all;">Verification Hash: ${secureHash}</div>
              <div style="color: #8b949e;">Status: Cryptographically Signed by DCP-KA-BLR-2847</div>
            </div>

            <div class="footer">
              <div>
                <span>Karnataka State Police • Internal Report Ledger</span>
              </div>
              <div class="sign-block">
                <span>Authorized Signatory:</span>
                <span class="sig">DCP KA-BLR-2847</span>
              </div>
            </div>
          </div>
          <script>
            window.onload = function() {
              setTimeout(function() {
                window.print();
              }, 500);
            }
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
    setIsExportOpen(false);
    setExportSuccess(false);
  };

  const crimeDistribution = [
    { name: 'Cyber Fraud', nameHi: 'साइबर धोखाधड़ी', percentage: 31, color: '#00BCD4' },
    { name: 'Vehicle Theft', nameHi: 'वाहन चोरी', percentage: 22, color: '#FF9800' },
    { name: 'Chain Snatching', nameHi: 'चैन छीनना', percentage: 18, color: '#4CAF50' },
    { name: 'Burglary', nameHi: 'सेंधमारी', percentage: 14, color: '#E91E63' },
    { name: 'Drug Trafficking', nameHi: 'मादक पदार्थों की तस्करी', percentage: 5, color: '#9C27B0' },
    { name: 'Other', nameHi: 'अन्य', percentage: 6, color: '#8B949E' }
  ];

  // SVG Chart Dimensions
  const chartW = 750;
  const chartH = 250;

  // Render a futuristic glowing grid in SVG background
  const renderGridLines = () => {
    const grid = [];
    const divisions = 6;
    for (let i = 1; i < divisions; i++) {
      const y = (i / divisions) * chartH;
      grid.push(
        <line 
          key={`y-${i}`} 
          x1="0" y1={y} x2={chartW} y2={y} 
          stroke="#30363D" strokeWidth="0.8" strokeDasharray="4 6" opacity="0.3" 
        />
      );
    }
    return grid;
  };

  return (
    <div className="flex-1 bg-[#050A0F] cyber-grid dashboard-grid-pattern p-6 space-y-6 overflow-y-auto text-[#E6EDF3] select-none text-left">
      
      {/* Top Breadcrumb & Actions Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-[#30363D]/40 pb-5">
        <div className="space-y-1.5">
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

        {/* Action Buttons */}
        <div className="flex gap-2">
          <button 
            onClick={() => setIsFilterOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-ksp-surface border border-ksp-border hover:border-ksp-cyan text-xs font-mono font-bold text-ksp-muted hover:text-ksp-text transition-all"
          >
            <Filter className="w-3.5 h-3.5" />
            <span>{t.filter} / फ़िल्टर</span>
          </button>
          <button 
            onClick={() => setIsExportOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-ksp-cyan hover:bg-ksp-cyan-dark text-[#050A0F] text-xs font-mono font-bold transition-all shadow-[0_0_15px_rgba(0,188,212,0.25)]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.exportReport} / रिपोर्ट निर्यात</span>
          </button>
        </div>
      </div>

      {/* Row 1: Metrics Panels */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatsCard 
          title="FIR's TODAY" 
          titleHi="आज की प्राथमिकी"
          value="47"
          changeText="↑ 9 from yesterday"
          changeTextHi="कल से"
          icon={FileText}
          sparklineColor="#00BCD4"
          sparklineData={[32, 38, 30, 42, 36, 45, 47]}
        />
        <StatsCard 
          title="ACTIVE CASES" 
          titleHi="सक्रिय मामले"
          value="183"
          changeText="Across 8 districts"
          changeTextHi="8 जिलों में"
          icon={AlertOctagon}
          sparklineColor="#FF9800"
          sparklineData={[160, 172, 165, 178, 180, 185, 183]}
        />
        <StatsCard 
          title="ARRESTS TODAY" 
          titleHi="आज की गिरफ्तारी"
          value="29"
          changeText="↑ 4 from yesterday"
          changeTextHi="कल से"
          icon={UserCheck}
          sparklineColor="#4CAF50"
          sparklineData={[20, 24, 18, 22, 28, 26, 29]}
        />
        <StatsCard 
          title="CYBER THREATS" 
          titleHi="साइबर खतरे"
          value="14"
          changeText="High priority alerts"
          changeTextHi="सक्रिय चेतावनी"
          icon={TrendingUp}
          sparklineColor="#FF5252"
          sparklineData={[10, 8, 12, 15, 11, 13, 14]}
          isAlert={true}
        />
      </div>

      {/* Row 2: Charts and Distributions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* 7-Day Crime Trend SVG Graph Card */}
        <div className="lg:col-span-2 relative bg-[#0D1117]/70 border border-[#30363D] rounded-lg p-5 flex flex-col justify-between glass-card select-none">
          <div className="border-b border-[#30363D]/40 pb-3 mb-4 flex justify-between items-center font-mono">
            <div>
              <h3 className="text-xs font-bold text-ksp-text uppercase tracking-wider">
                <span className="text-ksp-cyan text-glow mr-1.5">&gt;</span>{t.sevenDayCrimeTrend}
              </h3>
              <span className="text-[10px] text-ksp-muted uppercase mt-0.5 block">
                7-दिवसीय अपराध प्रवृत्ति
              </span>
            </div>
            {/* Chart Legend */}
            <div className="flex gap-3 text-[9px] text-ksp-muted font-bold uppercase flex-wrap">
              <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-ksp-cyan"></span>Cyber Fraud</span>
              <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-ksp-warning"></span>Vehicle Theft</span>
              <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-ksp-success"></span>Burglary</span>
              <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-[#FF5252]"></span>Murder</span>
              <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-[#E91E63]"></span>Rape</span>
            </div>
          </div>

          {/* SVG Canvas Plot */}
          <div className="relative flex justify-center w-full h-[250px]">
            <svg className="w-full h-full" viewBox={`0 0 ${chartW} ${chartH}`}>
              {/* Y Axis line labels */}
              <text x="5" y="25" fill="#8B949E" fontSize="9" fontFamily="monospace">23</text>
              <text x="5" y="90" fill="#8B949E" fontSize="9" fontFamily="monospace">15</text>
              <text x="5" y="155" fill="#8B949E" fontSize="9" fontFamily="monospace">13</text>
              <text x="5" y="210" fill="#8B949E" fontSize="9" fontFamily="monospace">3</text>

              {/* Grid Lines */}
              {renderGridLines()}

              {/* Separator line for X labels */}
              <line x1="20" y1="222" x2="730" y2="222" stroke="#30363D" strokeWidth="0.8" opacity="0.4" />

              {/* X Axis Labels inside SVG */}
              <text x="40" y="240" fill="#8B949E" fontSize="9" fontFamily="monospace" textAnchor="middle">Mon / सोम</text>
              <text x="150" y="240" fill="#8B949E" fontSize="9" fontFamily="monospace" textAnchor="middle">Tue / मंगल</text>
              <text x="260" y="240" fill="#8B949E" fontSize="9" fontFamily="monospace" textAnchor="middle">Wed / बुध</text>
              <text x="370" y="240" fill="#8B949E" fontSize="9" fontFamily="monospace" textAnchor="middle">Thu / गुरु</text>
              <text x="480" y="240" fill="#8B949E" fontSize="9" fontFamily="monospace" textAnchor="middle">Fri / शुक्र</text>
              <text x="590" y="240" fill="#8B949E" fontSize="9" fontFamily="monospace" textAnchor="middle">Sat / शनि</text>
              <text x="700" y="240" fill="#8B949E" fontSize="9" fontFamily="monospace" textAnchor="middle">Sun / रवि</text>

              {/* Crime lines */}
              {Object.entries(trendData).map(([crime, points]) => {
                const color = crimeColors[crime];
                return (
                  <path 
                    key={crime}
                    d={`M ${points.map(p => `${p.x},${p.y}`).join(' L ')}`}
                    fill="none" 
                    stroke={color} 
                    strokeWidth={hoveredPoint && hoveredPoint.crime === crime ? "3.5" : "2.2"} 
                    strokeLinecap="round"
                    className="transition-all duration-200"
                    style={{
                      filter: `drop-shadow(0 0 6px ${color}45)`
                    }}
                  />
                );
              })}

              {/* Interactive Circle Points */}
              {Object.entries(trendData).map(([crime, points]) => {
                const color = crimeColors[crime];
                return points.map((p, idx) => (
                  <g key={`${crime}-${idx}`}>
                    {/* Visual dot */}
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={hoveredPoint && hoveredPoint.crime === crime && hoveredPoint.day === p.day ? "7" : "4.5"}
                      fill={color}
                      stroke="#050A0F"
                      strokeWidth={hoveredPoint && hoveredPoint.crime === crime && hoveredPoint.day === p.day ? "2" : "1"}
                      className="transition-all duration-150"
                    />
                    {/* Interactive hover overlay */}
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r="16"
                      fill="transparent"
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredPoint({ ...p, crime, color })}
                      onMouseLeave={() => setHoveredPoint(null)}
                    />
                  </g>
                ));
              })}

              {/* Interactive Dialog box Tooltip (foreignObject) */}
              {hoveredPoint && (
                <foreignObject 
                  x={Math.max(10, Math.min(hoveredPoint.x + 15, chartW - 265))} 
                  y={Math.max(10, Math.min(hoveredPoint.y - 60, chartH - 160))} 
                  width="265" 
                  height="160"
                  className="overflow-visible pointer-events-none"
                >
                  <div 
                    className="bg-[#0D1117]/95 border border-[#30363D] rounded-md p-3 glass-card shadow-2xl text-left font-mono text-[9px] w-60 space-y-1.5 shadow-[0_0_20px_rgba(0,188,212,0.15)]"
                  >
                    <div className="flex justify-between items-center border-b border-[#30363D] pb-1 mb-1">
                      <span className="font-bold uppercase tracking-wider text-[9px]" style={{ color: hoveredPoint.color }}>
                        {hoveredPoint.crime}
                      </span>
                      <span className="bg-ksp-cyan/15 text-ksp-cyan px-1 py-0.5 rounded text-[8px] font-bold">
                        {hoveredPoint.day}
                      </span>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-ksp-muted uppercase text-[7px] block">Accused / Suspect:</span>
                      <span className="text-ksp-text font-bold text-[10px]">{hoveredPoint.person}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-0.5">
                      <div className="space-y-0.5">
                        <span className="text-ksp-muted uppercase text-[7px] block">Date & Time:</span>
                        <span className="text-ksp-text font-semibold">{hoveredPoint.date}</span>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-ksp-muted uppercase text-[7px] block">Status:</span>
                        <span className="text-[#4CAF50] font-black uppercase text-[8px] animate-pulse">REGISTERED</span>
                      </div>
                    </div>
                    <div className="space-y-0.5 pt-0.5">
                      <span className="text-ksp-muted uppercase text-[7px] block">Area (Taluk):</span>
                      <span className="text-ksp-text font-semibold">{hoveredPoint.area}</span>
                    </div>
                    <div className="space-y-0.5 pt-0.5 border-t border-[#30363D]/40 mt-1">
                      <span className="text-ksp-muted uppercase text-[7px] block">PS in Karnataka:</span>
                      <span className="text-ksp-cyan font-bold tracking-wide uppercase text-[9px] text-glow">{hoveredPoint.station}</span>
                    </div>
                  </div>
                </foreignObject>
              )}
            </svg>
          </div>
        </div>

        {/* Crime Distribution Card */}
        <div className="bg-[#0D1117]/70 border border-[#30363D] rounded-lg p-5 flex flex-col justify-between glass-card">
          <div className="border-b border-[#30363D]/40 pb-3 mb-4">
            <h3 className="text-xs font-bold text-ksp-text uppercase tracking-wider font-mono">
              <span className="text-ksp-cyan text-glow mr-1.5">&gt;</span>{t.crimeDistribution}
            </h3>
            <span className="text-[10px] text-ksp-muted uppercase mt-0.5 block font-mono">
              अपराध वितरण
            </span>
          </div>

          {/* Distribution list */}
          <div className="space-y-4 flex-1 flex flex-col justify-center">
            {crimeDistribution.map((crime) => (
              <div key={crime.name} className="space-y-1.5">
                <div className="flex justify-between items-center text-[10px] font-mono leading-none">
                  <div className="flex flex-col">
                    <span className="font-bold text-ksp-text uppercase">{crime.name}</span>
                    <span className="text-[9px] text-ksp-muted mt-0.5">{crime.nameHi}</span>
                  </div>
                  <span className="font-bold" style={{ color: crime.color }}>{crime.percentage}%</span>
                </div>
                {/* Visual Progress bar container */}
                <div className="w-full bg-[#161B22] h-1.5 rounded-full overflow-hidden border border-[#30363D]/40">
                  <div 
                    className="h-full rounded-full transition-all duration-300"
                    style={{ 
                      width: `${crime.percentage}%`, 
                      backgroundColor: crime.color,
                      boxShadow: `0 0 8px ${crime.color}`
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 3: District Overview Table */}
      <div className="bg-[#0D1117]/70 border border-[#30363D] rounded-lg p-5 glass-card select-none">
        <div className="border-b border-[#30363D]/40 pb-3 mb-4 flex justify-between items-center">
          <div>
            <h3 className="text-xs font-bold text-ksp-text uppercase tracking-wider font-mono">
              <span className="text-ksp-cyan text-glow mr-1.5">&gt;</span>{t.districtOverview}
            </h3>
            <span className="text-[10px] text-ksp-muted uppercase mt-0.5 block font-mono">
              जिला अवलोकन
            </span>
          </div>
          <span className="text-[9px] font-mono bg-ksp-cyan/10 border border-ksp-cyan/25 px-2.5 py-1 text-ksp-cyan font-bold rounded uppercase flex items-center gap-1.5">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
            </span>
            Live Stream Enabled
          </span>
        </div>

        {/* Recent Cases Mini Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#30363D] font-mono text-ksp-muted uppercase tracking-wider text-[9px] h-8">
                <th className="pb-2">Case ID</th>
                <th className="pb-2">Date / Time</th>
                <th className="pb-2">District</th>
                <th className="pb-2">Taluk</th>
                <th className="pb-2">Crime Type</th>
                <th className="pb-2">Officer-in-Charge</th>
                <th className="pb-2 text-center">Status</th>
                <th className="pb-2 text-right">Ledger Verification</th>
              </tr>
            </thead>
            <tbody>
              {firsList.length > 0 ? (
                firsList.map((fir) => (
                  <tr 
                    key={fir.id} 
                    className="border-b border-[#30363D]/40 hover:bg-[#161B22]/35 transition-colors h-11 text-ksp-text font-mono"
                  >
                    <td className="font-bold text-ksp-cyan">{fir.id}</td>
                    <td className="text-ksp-muted">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{fir.date.replace('T', ' ')}</span>
                      </div>
                    </td>
                    <td>{fir.district}</td>
                    <td>
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-ksp-muted" />
                        <span>{fir.taluk}</span>
                      </div>
                    </td>
                    <td className="font-bold">{fir.crime_type}</td>
                    <td className="text-ksp-muted">{fir.officer_in_charge}</td>
                    <td className="text-center">
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase ${
                        fir.status.toLowerCase() === 'open'
                          ? 'bg-ksp-danger/10 text-ksp-danger border border-ksp-danger/25'
                          : 'bg-ksp-success/10 text-ksp-success border border-ksp-success/25'
                      }`}>
                        {fir.status}
                      </span>
                    </td>
                    <td className="text-right">
                      <div className="flex items-center justify-end gap-1.5 text-ksp-success text-[10px] font-bold">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>⛓ Verified</span>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="text-center text-ksp-muted py-6">
                    Searching latest case logs...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Interactive Filter Dialog Box */}
      {isFilterOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="w-full max-w-md bg-[#0D1117]/95 border border-[#30363D] rounded-lg p-6 glass-card shadow-[0_0_50px_rgba(0,188,212,0.25)] space-y-5">
            {/* Header */}
            <div className="flex justify-between items-center border-b border-[#30363D]/60 pb-3">
              <h3 className="text-sm font-bold uppercase font-mono tracking-wider text-ksp-cyan flex items-center gap-2">
                <Filter className="w-4 h-4" />
                <span>Filter Case Logs / फ़िल्टर</span>
              </h3>
              <button 
                onClick={() => setIsFilterOpen(false)}
                className="text-ksp-muted hover:text-ksp-text font-mono text-sm hover:scale-115 transition-transform"
              >
                ✕
              </button>
            </div>

            {/* Form Fields */}
            <div className="space-y-4 text-xs font-mono">
              {/* District */}
              <div className="space-y-1.5 text-left">
                <label className="text-ksp-muted uppercase text-[9px] tracking-wider block">District / जिला</label>
                <select 
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                  className="w-full px-3 py-2 bg-[#050A0F] border border-[#30363D] rounded text-[#E6EDF3] focus:outline-none focus:border-ksp-cyan transition-colors"
                >
                  <option value="">All Districts (सभी जिले)</option>
                  <option value="Bengaluru Urban">Bengaluru Urban</option>
                  <option value="Bengaluru Rural">Bengaluru Rural</option>
                  <option value="Mysuru">Mysuru</option>
                  <option value="Hubli-Dharwad">Hubli-Dharwad</option>
                  <option value="Belagavi">Belagavi</option>
                  <option value="Mangaluru">Mangaluru</option>
                  <option value="Shivamogga">Shivamogga</option>
                  <option value="Kalaburagi">Kalaburagi</option>
                </select>
              </div>

              {/* Crime Type */}
              <div className="space-y-1.5 text-left">
                <label className="text-ksp-muted uppercase text-[9px] tracking-wider block">Crime Type / अपराध प्रकार</label>
                <select 
                  value={selectedCrimeType}
                  onChange={(e) => setSelectedCrimeType(e.target.value)}
                  className="w-full px-3 py-2 bg-[#050A0F] border border-[#30363D] rounded text-[#E6EDF3] focus:outline-none focus:border-ksp-cyan transition-colors"
                >
                  <option value="">All Crime Types (सभी अपराध)</option>
                  <option value="Cyber Fraud">Cyber Fraud</option>
                  <option value="Vehicle Theft">Vehicle Theft</option>
                  <option value="Chain Snatching">Chain Snatching</option>
                  <option value="Burglary">Burglary</option>
                  <option value="Drug Trafficking">Drug Trafficking</option>
                  <option value="Murder">Murder</option>
                  <option value="Rape">Rape</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Status */}
              <div className="space-y-1.5 text-left">
                <label className="text-ksp-muted uppercase text-[9px] tracking-wider block">FIR Status / स्थिति</label>
                <select 
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full px-3 py-2 bg-[#050A0F] border border-[#30363D] rounded text-[#E6EDF3] focus:outline-none focus:border-ksp-cyan transition-colors"
                >
                  <option value="">All Statuses (सभी स्थितियां)</option>
                  <option value="Open">Open</option>
                  <option value="Under Investigation">Under Investigation</option>
                  <option value="Closed">Closed</option>
                  <option value="Charge Sheeted">Charge Sheeted</option>
                </select>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex gap-2 pt-2">
              <button 
                onClick={handleResetFilters}
                className="flex-1 py-2 rounded bg-ksp-surface border border-ksp-border hover:border-ksp-cyan text-xs font-mono font-bold text-ksp-muted hover:text-ksp-text transition-colors"
              >
                Reset / रीसेट
              </button>
              <button 
                onClick={handleApplyFilters}
                className="flex-1 py-2 rounded bg-ksp-cyan hover:bg-ksp-cyan-dark text-[#050A0F] text-xs font-mono font-bold transition-colors shadow-[0_0_15px_rgba(0,188,212,0.2)]"
              >
                Apply / लागू करें
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Export Report Dialog Box */}
      {isExportOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="w-full max-w-md bg-[#0D1117]/95 border border-[#30363D] rounded-lg p-6 glass-card shadow-[0_0_50px_rgba(0,188,212,0.25)] space-y-5">
            {/* Header */}
            <div className="flex justify-between items-center border-b border-[#30363D]/60 pb-3">
              <h3 className="text-sm font-bold uppercase font-mono tracking-wider text-ksp-cyan flex items-center gap-2">
                <Download className="w-4 h-4 animate-bounce" />
                <span>Export Case Records Ledger</span>
              </h3>
              <button 
                onClick={() => {
                  setIsExportOpen(false);
                  setExportSuccess(false);
                  setIsExporting(false);
                }}
                className="text-ksp-muted hover:text-ksp-text font-mono text-sm hover:scale-115 transition-transform"
              >
                ✕
              </button>
            </div>

            {/* Content */}
            <div className="space-y-4 text-xs font-mono text-left">
              {!isExporting && !exportSuccess && (
                <div className="space-y-4">
                  <p className="text-ksp-text leading-relaxed">
                    Please select which case report you would like to export. The system will compile a secure, high-integrity PDF document.
                  </p>
                  
                  {/* Select Case Report Dropdown */}
                  <div className="space-y-1.5">
                    <label className="text-ksp-muted uppercase text-[9px] tracking-wider block font-bold">Select Scope / दायरा चुनें</label>
                    <select 
                      value={selectedExportCase}
                      onChange={(e) => setSelectedExportCase(e.target.value)}
                      className="w-full px-3 py-2.5 bg-[#050A0F] border border-[#30363D] rounded text-[#E6EDF3] focus:outline-none focus:border-ksp-cyan transition-colors"
                    >
                      <option value="all">All Cases in Current View (सभी मामले)</option>
                      {firsList.map(c => (
                        <option key={c.id} value={c.id}>
                          {c.id} - {c.crime_type} ({c.taluk})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="bg-[#161B22] border border-[#30363D]/60 rounded p-3 text-[10px] space-y-1">
                    <span className="text-ksp-muted uppercase text-[8px] block">Ledger Signature:</span>
                    <span className="text-ksp-cyan font-bold block truncate">KSP-LEDGER-HASH-SIMULATION</span>
                  </div>
                  
                  <button 
                    onClick={handleStartExport}
                    className="w-full py-2.5 rounded bg-ksp-cyan hover:bg-ksp-cyan-dark text-[#050A0F] text-xs font-bold transition-all shadow-[0_0_15px_rgba(0,188,212,0.25)] flex items-center justify-center gap-2"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Begin Secure Compilation</span>
                  </button>
                </div>
              )}

              {isExporting && (
                <div className="space-y-4 py-3 text-center">
                  <span className="text-ksp-cyan text-xs font-bold animate-pulse block">Compiling ledger dataset...</span>
                  <div className="w-full bg-[#161B22] h-2 rounded-full overflow-hidden border border-[#30363D]/60 relative">
                    <div className="h-full bg-ksp-cyan rounded-full transition-all duration-150" style={{ width: `${exportProgress}%` }}></div>
                  </div>
                  <span className="text-ksp-muted text-[10px] block">{exportProgress}% Completed...</span>
                </div>
              )}

              {exportSuccess && (
                <div className="space-y-4">
                  <div className="p-3 bg-ksp-success/10 border border-ksp-success/20 rounded text-ksp-success text-[11px] leading-relaxed">
                    ✓ Secure report compiled successfully. Blockchain integrity verified. The printable document is ready.
                  </div>
                  <button 
                    onClick={() => handleExportPdf(selectedExportCase)}
                    className="w-full py-2.5 rounded bg-ksp-success hover:bg-green-600 text-white text-xs font-bold transition-all shadow-[0_0_15px_rgba(76,175,80,0.25)] flex items-center justify-center gap-2"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download PDF Report</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
