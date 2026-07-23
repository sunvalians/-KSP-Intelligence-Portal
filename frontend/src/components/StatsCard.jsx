import React from 'react';

export default function StatsCard({ 
  title, 
  titleHi, 
  value, 
  changeText, 
  changeTextHi, 
  icon: Icon,
  sparklineColor = '#00BCD4',
  sparklineData = [30, 45, 35, 60, 40, 75, 50],
  isAlert = false
}) {
  
  // Convert list to SVG path coordinates
  const generateSvgPath = (data, width = 140, height = 45) => {
    const maxVal = Math.max(...data);
    const minVal = Math.min(...data);
    const range = maxVal - minVal || 1;
    
    const points = data.map((val, index) => {
      const x = (index / (data.length - 1)) * width;
      // Invert Y coordinate since SVG (0,0) is top-left
      const y = height - ((val - minVal) / range) * (height - 10) - 5;
      return `${x},${y}`;
    });
    
    return `M ${points.join(' L ')}`;
  };

  const pathD = generateSvgPath(sparklineData);

  const renderChangeText = (text) => {
    if (!text) return null;
    const upArrow = '↑';
    const downArrow = '↓';
    if (text.startsWith(upArrow)) {
      return (
        <span className="inline-flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded bg-[#4CAF50]/15 border border-[#4CAF50]/30 text-[#4CAF50] text-sm font-black drop-shadow-[0_0_8px_rgba(76,175,80,0.65)] text-glow-success inline-flex items-center justify-center animate-pulse">
            ↑
          </span>
          <span>{text.substring(1)}</span>
        </span>
      );
    } else if (text.startsWith(downArrow)) {
      return (
        <span className="inline-flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded bg-[#FF5252]/15 border border-[#FF5252]/30 text-[#FF5252] text-sm font-black drop-shadow-[0_0_8px_rgba(255,82,82,0.65)] text-glow-danger inline-flex items-center justify-center animate-pulse">
            ↓
          </span>
          <span>{text.substring(1)}</span>
        </span>
      );
    }
    return text;
  };

  return (
    <div className={`relative overflow-hidden rounded-lg p-5 flex flex-col justify-between h-40 glass-card transition-all hover:glass-card-glow group ${
      isAlert ? 'border-ksp-danger/30 hover:border-ksp-danger/60' : ''
    }`}>
      {/* Decorative top border glow */}
      <div 
        className="absolute top-0 left-0 w-full h-[2px] opacity-70 group-hover:opacity-100 transition-opacity"
        style={{ backgroundColor: sparklineColor }}
      />
      
      {/* Header Info */}
      <div className="flex justify-between items-start">
        <div className="text-left font-mono">
          <span className="text-[10px] font-bold text-ksp-muted uppercase tracking-wider block">
            <span className="text-ksp-cyan text-glow mr-1">&gt;</span>{title}
          </span>
          <span className="text-[9px] text-ksp-muted opacity-85 uppercase tracking-wide block mt-0.5">
            {titleHi}
          </span>
        </div>
        <div className={`p-2 rounded border shrink-0 ${
          isAlert 
            ? 'bg-ksp-danger/10 border-ksp-danger/25 text-ksp-danger' 
            : 'bg-ksp-cyan/10 border-ksp-cyan/25 text-ksp-cyan shadow-[0_0_8px_rgba(0,188,212,0.15)]'
        }`}>
          {Icon && <Icon className="w-4 h-4" />}
        </div>
      </div>

      {/* Numeric Indicator & Sparkline */}
      <div className="flex items-end justify-between mt-2">
        <div className="text-left">
          {/* Main big metric */}
          <span className="text-3xl font-bold font-mono tracking-tight text-ksp-text font-semibold block">
            {value}
          </span>
          {/* Subtitle changes indicators */}
          <span className={`text-[11px] font-mono flex items-center gap-1 mt-1 ${
            isAlert ? 'text-ksp-danger font-bold' : 'text-ksp-muted'
          }`}>
            {renderChangeText(changeText)}
            {changeTextHi && ` • ${changeTextHi}`}
          </span>
        </div>

        {/* Dynamic Glow Sparkline */}
        <div className="w-32 h-12 flex items-center justify-center shrink-0">
          <svg className="w-full h-full" viewBox="0 0 140 45">
            {/* Filter for glow */}
            <defs>
              <filter id={`glow-${title}`} x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            {/* Background gradient block */}
            <path 
              d={`${pathD} L 140 45 L 0 45 Z`} 
              fill={`url(#grad-${title})`} 
              className="opacity-15 transition-opacity group-hover:opacity-25"
            />
            <linearGradient id={`grad-${title}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={sparklineColor} />
              <stop offset="100%" stopColor="transparent" />
            </linearGradient>
            {/* Line Path */}
            <path
              d={pathD}
              fill="none"
              stroke={sparklineColor}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter={`url(#glow-${title})`}
              className="transition-all duration-300"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
