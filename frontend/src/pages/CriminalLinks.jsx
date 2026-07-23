import React, { useState, useEffect, useRef } from 'react';
import { 
  GitFork, 
  MapPin, 
  FileText, 
  UserPlus, 
  AlertTriangle,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Download,
  ShieldCheck
} from 'lucide-react';
import * as d3 from 'd3';
import { useChatStore } from '../store/chatStore';
import { useAuthStore } from '../store/authStore';
import translations from '../utils/i18n';

export default function CriminalLinks() {
  const { language } = useChatStore();
  const { officer } = useAuthStore();
  const t = translations[language];

  const [selectedSuspect, setSelectedSuspect] = useState('Venkatesh Gowda');
  const [suspectDetails, setSuspectDetails] = useState(null);
  const [graphData, setGraphData] = useState(null);
  const [loading, setLoading] = useState(true);

  const [filterDegree, setFilterDegree] = useState('1st');

  const [nodes, setNodes] = useState([]);
  const [links, setLinks] = useState([]);
  const [zoomTransform, setZoomTransform] = useState({ x: 0, y: 0, k: 1 });
  const [simulationTick, setSimulationTick] = useState(0);

  const svgRef = useRef(null);
  const zoomBehaviorRef = useRef(null);

  const width = 800;
  const height = 600;

  useEffect(() => {
    setLoading(true);
    fetch(`/api/criminals/links?name=${encodeURIComponent(selectedSuspect)}`)
      .then(res => res.json())
      .then(data => {
        setSuspectDetails(data.suspect_info);
        setGraphData(data.graph);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [selectedSuspect]);

  const getFilteredData = (rawGraph, degree, centralId) => {
    if (!rawGraph || !rawGraph.nodes || !rawGraph.links) {
      return { nodes: [], links: [] };
    }

    if (degree === '1st') {
      const coreNode = rawGraph.nodes.find(n => n.id === centralId);
      const directCases = rawGraph.nodes.filter(n => n.type === 'case' && 
        rawGraph.links.some(l => 
          (l.source === centralId && l.target === n.id) || 
          (l.target === centralId && l.source === n.id)
        )
      );
      const selectedCases = directCases.slice(0, 5);
      const caseIds = new Set(selectedCases.map(c => c.id));
      
      const associates = rawGraph.nodes.filter(n => n.type === 'suspect' && n.id !== centralId && 
        (
          rawGraph.links.some(l => 
            ((l.source === centralId && l.target === n.id) || (l.target === centralId && l.source === n.id))
          ) ||
          rawGraph.links.some(l => 
            (caseIds.has(l.source) && l.target === n.id) || (caseIds.has(l.target) && l.source === n.id)
          )
        )
      );
      
      const riskPriority = { 'High Risk': 3, 'Medium Risk': 2, 'Low Risk': 1 };
      const sortedAssociates = [...associates].sort((a, b) => {
        const pA = riskPriority[a.risk_level] || 0;
        const pB = riskPriority[b.risk_level] || 0;
        return pB - pA;
      });
      const selectedAssociates = sortedAssociates.slice(0, 6);
      const associateIds = new Set(selectedAssociates.map(a => a.id));
      
      const locations = rawGraph.nodes.filter(n => n.type === 'location' && 
        rawGraph.links.some(l => 
          (caseIds.has(l.source) && l.target === n.id) || 
          (caseIds.has(l.target) && l.source === n.id)
        )
      );
      const selectedLocations = locations.slice(0, 3);
      
      const filteredNodesList = [];
      if (coreNode) filteredNodesList.push(coreNode);
      filteredNodesList.push(...selectedCases);
      filteredNodesList.push(...selectedAssociates);
      filteredNodesList.push(...selectedLocations);
      
      const nodesCopy = filteredNodesList.map(n => ({ ...n }));
      const nodeIds = new Set(nodesCopy.map(n => n.id));
      
      const linksCopy = rawGraph.links
        .filter(l => nodeIds.has(l.source) && nodeIds.has(l.target))
        .map(l => ({ ...l }));
        
      return { nodes: nodesCopy, links: linksCopy };
      
    } else if (degree === '2nd') {
      const adj = {};
      rawGraph.nodes.forEach(n => { adj[n.id] = []; });
      rawGraph.links.forEach(l => {
        if (adj[l.source] && adj[l.target]) {
          adj[l.source].push(l.target);
          adj[l.target].push(l.source);
        }
      });
      
      const dist = {};
      const queue = [centralId];
      dist[centralId] = 0;
      
      while (queue.length > 0) {
        const u = queue.shift();
        const d = dist[u];
        if (adj[u]) {
          adj[u].forEach(v => {
            if (dist[v] === undefined) {
              dist[v] = d + 1;
              queue.push(v);
            }
          });
        }
      }
      
      const filteredNodesList = rawGraph.nodes.filter(n => dist[n.id] !== undefined && dist[n.id] <= 2);
      const nodesCopy = filteredNodesList.map(n => ({ ...n }));
      const nodeIds = new Set(nodesCopy.map(n => n.id));
      const linksCopy = rawGraph.links
        .filter(l => nodeIds.has(l.source) && nodeIds.has(l.target))
        .map(l => ({ ...l }));
        
      return { nodes: nodesCopy, links: linksCopy };
      
    } else {
      const nodesCopy = rawGraph.nodes.map(n => ({ ...n }));
      const linksCopy = rawGraph.links.map(l => ({ ...l }));
      return { nodes: nodesCopy, links: linksCopy };
    }
  };

  useEffect(() => {
    if (!svgRef.current || loading) return;
    const svg = d3.select(svgRef.current);
    
    const zoomBehavior = d3.zoom()
      .scaleExtent([0.05, 5])
      .on("zoom", (event) => {
        setZoomTransform(event.transform);
      });
      
    zoomBehaviorRef.current = zoomBehavior;
    svg.call(zoomBehavior);
    
    const initialTransform = d3.zoomIdentity.translate(0, 0).scale(0.85);
    svg.call(zoomBehavior.transform, initialTransform);
  }, [loading]);

  useEffect(() => {
    if (!graphData || loading) return;

    const filtered = getFilteredData(graphData, filterDegree, selectedSuspect);

    const coreNode = filtered.nodes.find(n => n.id === selectedSuspect || n.category === 'core');
    if (coreNode) {
      coreNode.x = width / 2;
      coreNode.y = height / 2;
      coreNode.fx = width / 2;
      coreNode.fy = height / 2;
    }

    const simulation = d3.forceSimulation(filtered.nodes)
      .force("link", d3.forceLink(filtered.links).id(d => d.id).distance(d => {
        if (d.target.type === 'location' || d.source.type === 'location') {
          return 300;
        }
        return 200;
      }))
      .force("charge", d3.forceManyBody().strength(-400))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collision", d3.forceCollide().radius(d => {
        return d.id === selectedSuspect || d.category === 'core' ? 45 : 25;
      }));

    simulation.on("tick", () => {
      filtered.nodes.forEach(node => {
        if (node.type === 'location') {
          const dx = node.x - width / 2;
          const dy = node.y - height / 2;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 300) {
            const angle = Math.atan2(dy, dx);
            node.x = width / 2 + 300 * Math.cos(angle);
            node.y = height / 2 + 300 * Math.sin(angle);
          }
        }
      });

      const currentCore = filtered.nodes.find(n => n.id === selectedSuspect || n.category === 'core');
      if (currentCore) {
        currentCore.x = width / 2;
        currentCore.y = height / 2;
        currentCore.fx = width / 2;
        currentCore.fy = height / 2;
      }

      setNodes([...filtered.nodes]);
      setLinks([...filtered.links]);
      setSimulationTick(prev => prev + 1);
    });

    const timer = setTimeout(() => {
      zoomToFit(filtered.nodes);
    }, 400);

    return () => {
      simulation.stop();
      clearTimeout(timer);
    };
  }, [graphData, filterDegree, selectedSuspect]);

  const zoomToFit = (nodesToFit = nodes) => {
    if (!svgRef.current || !nodesToFit.length || !zoomBehaviorRef.current) return;
    const svg = d3.select(svgRef.current);
    
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    nodesToFit.forEach(n => {
      const x = n.x || width / 2;
      const y = n.y || height / 2;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    });

    const graphWidth = (maxX - minX) || 1;
    const graphHeight = (maxY - minY) || 1;
    
    const svgWidth = svgRef.current.clientWidth || 500;
    const svgHeight = svgRef.current.clientHeight || 340;

    const scale = Math.min(svgWidth / graphWidth, svgHeight / graphHeight, 1.1);
    const translateX = svgWidth / 2 - scale * (minX + maxX) / 2;
    const translateY = svgHeight / 2 - scale * (minY + maxY) / 2;

    const newTransform = d3.zoomIdentity.translate(translateX, translateY).scale(scale);
    
    svg.transition().duration(750).call(
      zoomBehaviorRef.current.transform,
      newTransform
    );
  };

  const handleZoomIn = () => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current).transition().duration(300).call(
      zoomBehaviorRef.current.scaleBy,
      1.3
    );
  };

  const handleZoomOut = () => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current).transition().duration(300).call(
      zoomBehaviorRef.current.scaleBy,
      0.7
    );
  };

  const handleNodeClick = (node) => {
    if (node.type === 'suspect') {
      setSelectedSuspect(node.id);
    }
  };

  const getInitials = (name) => {
    if (!name) return 'VG';
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const associatedCases = graphData ? graphData.nodes.filter(n => n.type === 'case') : [];

  return (
    <div className="flex-1 bg-[#050A0F] cyber-grid dashboard-grid-pattern p-6 flex flex-col lg:flex-row gap-6 h-screen text-[#E6EDF3] select-none text-left overflow-hidden">
      <div className="flex-1 flex flex-col h-full min-w-0">
        <div className="border-b border-[#30363D]/40 pb-4 mb-4 shrink-0">
          <div className="flex items-center gap-2 font-mono text-[10px] text-ksp-cyan">
            <span>/criminal-links</span>
            <span>&gt;</span>
            <span className="animate-pulse">network</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-glow">
            {t.linkAnalysis}
          </h1>
          <p className="text-xs text-ksp-muted font-mono leading-none">
            {t.linkAnalysisSub}
          </p>
        </div>

        <div className="flex-1 bg-[#0D1117]/85 border border-[#30363D] rounded-lg flex flex-col justify-between glass-card overflow-hidden relative">
          <div className="p-4 border-b border-[#30363D]/60 flex items-center justify-between shrink-0 bg-[#161B22]/30 font-mono text-xs">
            <div className="flex items-center gap-2 text-ksp-text">
              <span className="font-bold">{t.connectionNetwork}</span>
              <span className="text-ksp-muted">/</span>
              <span className="text-[10px] text-ksp-cyan font-bold bg-ksp-cyan/10 px-2 py-0.5 rounded border border-ksp-cyan/20">
                Showing {nodes.length} of {graphData ? graphData.nodes.length : 0} nodes
              </span>
            </div>
            
            <div className="flex items-center gap-2">
              <button 
                onClick={handleZoomIn}
                className="p-1.5 rounded hover:bg-[#161B22] border border-[#30363D] transition-all text-ksp-muted hover:text-ksp-text" 
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button 
                onClick={handleZoomOut}
                className="p-1.5 rounded hover:bg-[#161B22] border border-[#30363D] transition-all text-ksp-muted hover:text-ksp-text" 
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button 
                onClick={() => zoomToFit()}
                className="p-1.5 rounded bg-ksp-cyan/10 text-ksp-cyan border border-ksp-cyan/35 hover:bg-ksp-cyan/20 hover:border-ksp-cyan transition-all font-bold text-[10px] flex items-center gap-1"
                title="Zoom to Fit"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Zoom to Fit</span>
              </button>
            </div>
          </div>

          <div className="px-4 py-2.5 border-b border-[#30363D]/40 bg-[#0D1117]/50 flex items-center gap-3 font-mono text-xs text-ksp-text shrink-0">
            <span className="text-ksp-muted font-bold text-[10px] uppercase tracking-wider">Show connections:</span>
            <div className="flex gap-2">
              <button 
                onClick={() => setFilterDegree('1st')}
                className={`px-2.5 py-1 rounded border text-[10px] font-mono font-bold transition-all ${
                  filterDegree === '1st' 
                    ? 'bg-ksp-cyan/10 text-ksp-cyan border-ksp-cyan/60 shadow-[0_0_8px_rgba(0,188,212,0.2)]' 
                    : 'bg-[#161B22] text-ksp-muted border-[#30363D] hover:text-ksp-text hover:border-[#8B949E]'
                }`}
              >
                1st degree only
              </button>
              <button 
                onClick={() => setFilterDegree('2nd')}
                className={`px-2.5 py-1 rounded border text-[10px] font-mono font-bold transition-all ${
                  filterDegree === '2nd' 
                    ? 'bg-ksp-cyan/10 text-ksp-cyan border-ksp-cyan/60 shadow-[0_0_8px_rgba(0,188,212,0.2)]' 
                    : 'bg-[#161B22] text-ksp-muted border-[#30363D] hover:text-ksp-text hover:border-[#8B949E]'
                }`}
              >
                2nd degree
              </button>
              <button 
                onClick={() => setFilterDegree('all')}
                className={`px-2.5 py-1 rounded border text-[10px] font-mono font-bold transition-all ${
                  filterDegree === 'all' 
                    ? 'bg-ksp-cyan/10 text-ksp-cyan border-ksp-cyan/60 shadow-[0_0_8px_rgba(0,188,212,0.2)]' 
                    : 'bg-[#161B22] text-ksp-muted border-[#30363D] hover:text-ksp-text hover:border-[#8B949E]'
                }`}
              >
                All
              </button>
            </div>
          </div>

          <div className="flex-1 relative flex items-center justify-center bg-[#070C12]/40">
            {loading ? (
              <div className="flex flex-col items-center gap-2 font-mono text-xs text-ksp-cyan">
                <span className="h-6 w-6 border-2 border-ksp-cyan border-t-transparent animate-spin rounded-full"></span>
                <span>Synthesizing Link Matrix...</span>
              </div>
            ) : graphData ? (
              <svg ref={svgRef} className="w-full h-full min-h-[360px] cursor-grab active:cursor-grabbing">
                <g transform={`translate(${zoomTransform.x},${zoomTransform.y}) scale(${zoomTransform.k})`}>
                  
                  {links.map((link, idx) => {
                    const srcNode = typeof link.source === 'object' ? link.source : nodes.find(n => n.id === link.source);
                    const tgtNode = typeof link.target === 'object' ? link.target : nodes.find(n => n.id === link.target);
                    
                    if (!srcNode || !tgtNode) return null;
                    
                    const isSameMO = link.type === 'same_mo';
                    
                    return (
                      <line
                        key={`link-${idx}`}
                        x1={srcNode.x || 0}
                        y1={srcNode.y || 0}
                        x2={tgtNode.x || 0}
                        y2={tgtNode.y || 0}
                        stroke={isSameMO ? '#FF9800' : srcNode.color === 'red' ? '#FF5252' : '#30363D'}
                        strokeWidth={isSameMO ? '1.5' : '2'}
                        strokeDasharray={isSameMO ? '4 4' : undefined}
                        opacity={isSameMO ? '0.45' : '0.75'}
                      />
                    );
                  })}

                  {nodes.map((node, idx) => {
                    const x = node.x || width / 2;
                    const y = node.y || height / 2;
                    const isCore = node.id === selectedSuspect || node.category === 'core';
                    
                    const radius = isCore ? 30 : 15;
                    
                    let colorClass = 'fill-ksp-card stroke-ksp-border';
                    
                    if (node.type === 'suspect') {
                      colorClass = isCore 
                        ? 'fill-ksp-bg stroke-ksp-danger stroke-[2.5px] filter drop-shadow-[0_0_10px_rgba(255,82,82,0.75)]' 
                        : 'fill-ksp-bg stroke-ksp-warning stroke-[1.8px] cursor-pointer';
                    } else if (node.type === 'case') {
                      colorClass = 'fill-[#00BCD4]/10 stroke-ksp-cyan stroke-[1.5px] cursor-pointer';
                    } else if (node.type === 'location') {
                      colorClass = 'fill-[#161B22] stroke-[#8B949E] stroke-[1.2px]';
                    }

                    return (
                      <g 
                        key={`node-${node.id}`} 
                        className="transition-transform duration-250 cursor-pointer"
                        onClick={() => handleNodeClick(node)}
                      >
                        {isCore && (
                          <>
                            <circle cx={x} cy={y} r={radius} fill="none" stroke="#FF5252" strokeWidth="1.5" opacity="0.8">
                              <animate attributeName="r" values={`${radius};${radius * 1.8}`} dur="3s" repeatCount="indefinite" />
                              <animate attributeName="opacity" values="0.8;0" dur="3s" repeatCount="indefinite" />
                            </circle>
                            <circle cx={x} cy={y} r={radius} fill="none" stroke="#FF5252" strokeWidth="1.5" opacity="0.6">
                              <animate attributeName="r" values={`${radius};${radius * 2.6}`} dur="3s" begin="1s" repeatCount="indefinite" />
                              <animate attributeName="opacity" values="0.6;0" dur="3s" begin="1s" repeatCount="indefinite" />
                            </circle>
                            <circle cx={x} cy={y} r={radius} fill="none" stroke="#FF5252" strokeWidth="1.5" opacity="0.4">
                              <animate attributeName="r" values={`${radius};${radius * 3.4}`} dur="3s" begin="2s" repeatCount="indefinite" />
                              <animate attributeName="opacity" values="0.4;0" dur="3s" begin="2s" repeatCount="indefinite" />
                            </circle>
                          </>
                        )}

                        {node.type === 'location' ? (
                          <polygon 
                            points={`${x},${y - 15} ${x + 15},${y} ${x},${y + 15} ${x - 15},${y}`}
                            className={colorClass}
                          />
                        ) : (
                          <circle cx={x} cy={y} r={radius} className={colorClass} />
                        )}
                        
                        {node.type === 'suspect' && (
                          <text 
                            x={x} 
                            y={y + (isCore ? 4.5 : 3.5)} 
                            textAnchor="middle" 
                            fontSize={isCore ? '11' : '8'} 
                            fontWeight="bold" 
                            className="fill-ksp-text font-mono pointer-events-none"
                          >
                            {getInitials(node.label)}
                          </text>
                        )}
                        
                        {node.type !== 'case' && (
                          <text 
                            x={x} 
                            y={y + radius + 14} 
                            textAnchor="middle" 
                            fontSize="8.5" 
                            fontWeight="semibold" 
                            className="fill-ksp-muted font-mono pointer-events-none"
                          >
                            {node.label}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </g>
              </svg>
            ) : null}
          </div>

          <div className="p-3 border-t border-[#30363D]/50 bg-[#050A0F]/50 flex flex-wrap gap-x-4 gap-y-1.5 text-[9px] font-mono text-ksp-muted shrink-0 justify-center">
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-ksp-danger inline-block"></span>High Risk</span>
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-ksp-warning inline-block"></span>Medium Risk</span>
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-ksp-cyan/20 border border-ksp-cyan inline-block"></span>Case File</span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-[#161B22] border border-[#8B949E] inline-block" style={{ clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)' }}></span>
              Location
            </span>
            <span className="h-3 w-[1px] bg-[#30363D]" />
            <span className="flex items-center gap-1"><span className="h-[2px] w-4 bg-ksp-danger inline-block"></span>Direct link</span>
            <span className="flex items-center gap-1"><span className="h-[2px] w-4 border-t border-dashed border-ksp-warning inline-block"></span>Same MO</span>
          </div>

          <div className="p-2 border-t border-[#30363D] bg-ksp-surface/40 flex justify-between items-center text-[9px] font-mono text-ksp-muted px-4 shrink-0">
            <span>&gt; AI Analysis</span>
            <span>Last updated 2 min ago</span>
            <span className="text-ksp-cyan font-bold">94% confidence</span>
          </div>
        </div>
      </div>

      <div className="w-full lg:w-96 bg-[#0D1117]/85 border border-[#30363D] rounded-lg p-5 flex flex-col justify-between glass-card shadow-2xl shrink-0 h-full overflow-y-auto">
        {loading || !suspectDetails ? (
          <div className="flex-1 flex items-center justify-center font-mono text-xs text-ksp-muted">
            Resolving details...
          </div>
        ) : (
          <div className="space-y-5 flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-[#30363D]/60 pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-ksp-danger/10 border border-ksp-danger flex items-center justify-center text-ksp-danger text-sm font-mono font-bold shadow-[0_0_12px_rgba(255,82,82,0.2)]">
                    {getInitials(suspectDetails.name)}
                  </div>
                  <div className="flex flex-col text-left leading-tight">
                    <span className="text-sm font-bold text-ksp-text">{suspectDetails.name}</span>
                    <span className="text-[10px] text-ksp-muted font-mono mt-1">
                      {selectedSuspect === 'Venkatesh Gowda' ? 'वेंकटेश गौड़ा' : suspectDetails.name}
                    </span>
                  </div>
                </div>

                <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded border shadow-[0_0_8px_rgba(255,82,82,0.15)] animate-pulse ${
                  suspectDetails.risk_level === 'High Risk'
                    ? 'bg-ksp-danger/10 text-ksp-danger border-ksp-danger/30'
                    : suspectDetails.risk_level === 'Medium Risk'
                    ? 'bg-ksp-warning/10 text-ksp-warning border-ksp-warning/30'
                    : 'bg-ksp-success/10 text-ksp-success border-ksp-success/30'
                }`}>
                  {suspectDetails.risk_level}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3.5 pt-4 font-mono text-[10px]">
                <div className="space-y-1 text-left">
                  <span className="text-ksp-muted block uppercase">Age / उम्र</span>
                  <span className="text-ksp-text font-bold text-sm">{suspectDetails.age}</span>
                </div>
                <div className="space-y-1 text-left">
                  <span className="text-ksp-muted block uppercase">District / जिला</span>
                  <span className="text-ksp-text font-bold text-xs truncate block">{suspectDetails.district || 'Bengaluru Urban'}</span>
                </div>
                <div className="space-y-1 text-left">
                  <span className="text-ksp-muted block uppercase">Active Cases / मामले</span>
                  <span className="text-ksp-cyan font-bold text-sm block">{suspectDetails.total_cases}</span>
                </div>
                <div className="space-y-1 text-left">
                  <span className="text-ksp-muted block uppercase">Status / स्थिति</span>
                  <span className={`font-bold text-xs flex items-center gap-1 ${
                    suspectDetails.status === 'Wanted' || suspectDetails.status === 'Absconding' ? 'text-ksp-danger' : 'text-ksp-success'
                  }`}>
                    <span className={`h-1.5 w-1.5 rounded-full animate-ping ${
                      suspectDetails.status === 'Wanted' || suspectDetails.status === 'Absconding' ? 'bg-ksp-danger' : 'bg-ksp-success'
                    }`}></span>
                    {suspectDetails.status}
                  </span>
                </div>
              </div>

              <div className="space-y-2 pt-4">
                <span className="text-[9px] font-mono uppercase text-ksp-muted tracking-wider block text-left">
                  Crime MO Categories
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <span className="text-[9px] font-mono font-bold bg-[#161B22] border border-[#30363D] px-2 py-1 rounded text-ksp-text">
                    Vehicle Theft / वाहन चोरी
                  </span>
                  <span className="text-[9px] font-mono font-bold bg-[#161B22] border border-[#30363D] px-2 py-1 rounded text-ksp-text">
                    Chain Snatching / चैन छीनना
                  </span>
                  <span className="text-[9px] font-mono font-bold bg-[#161B22] border border-[#30363D] px-2 py-1 rounded text-ksp-text">
                    Burglary / सेंधमारी
                  </span>
                </div>
              </div>

              <div className="space-y-2 pt-4">
                <div className="flex justify-between items-center text-[10px] font-mono uppercase text-ksp-muted tracking-wider">
                  <span>{t.associatedCases}</span>
                  <span className="h-4.5 w-4.5 rounded-full bg-ksp-cyan/15 text-ksp-cyan flex items-center justify-center font-bold text-[9px] border border-ksp-cyan/35">
                    {associatedCases.length}
                  </span>
                </div>
                <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                  {associatedCases.length > 0 ? (
                    associatedCases.map((c) => {
                      const detailsMatch = c.details ? c.details.match(/^(.*?)\s*\((.*?)\)$/) : null;
                      const crimeType = detailsMatch ? detailsMatch[1] : (c.details || 'Investigation');
                      const status = detailsMatch ? detailsMatch[2] : 'Open';
                      return (
                        <div key={c.id} className="p-2.5 rounded bg-ksp-card/40 border border-[#30363D]/60 hover:border-ksp-cyan/30 transition-all text-left">
                          <div className="flex justify-between items-center font-mono">
                            <span className="text-xs font-bold text-ksp-cyan">{c.id}</span>
                            <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded bg-ksp-danger/10 text-ksp-danger border border-ksp-danger/25`}>{status.toUpperCase()}</span>
                          </div>
                          <span className="text-[10px] text-ksp-text font-bold uppercase block mt-1.5">{crimeType}</span>
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-[10px] text-ksp-muted text-center py-4 font-mono">No cases loaded.</div>
                  )}
                </div>
              </div>

              <div className="space-y-2 pt-4 border-t border-[#30363D]/40">
                <div className="flex justify-between items-center text-[10px] font-mono uppercase text-ksp-muted tracking-wider">
                  <span>{t.linkedCriminals}</span>
                  <span className="text-[9px] text-ksp-warning">Same MO / समान तरीके</span>
                </div>
                <div className="space-y-1.5 text-xs text-left">
                  <div className="flex justify-between items-center p-2 rounded bg-ksp-surface border border-ksp-border hover:border-ksp-warning/30 cursor-pointer transition-colors" onClick={() => setSelectedSuspect('Suresh Naik')}>
                    <span className="font-bold text-ksp-text">Suresh Naik / सुरेश नायक</span>
                    <span className="font-mono text-[9px] text-ksp-muted">Mysuru</span>
                  </div>
                  <div className="flex justify-between items-center p-2 rounded bg-ksp-surface border border-ksp-border hover:border-ksp-warning/30 cursor-pointer transition-colors" onClick={() => setSelectedSuspect('Prakash Honda')}>
                    <span className="font-bold text-ksp-text">Prakash Honda</span>
                    <span className="font-mono text-[9px] text-ksp-muted">Belagavi</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-4 border-t border-[#30363D]/60 shrink-0 font-mono text-[10px]">
              <button className="w-full flex items-center justify-between py-2.5 px-3 border border-[#30363D] hover:border-ksp-cyan bg-[#161B22] rounded text-ksp-text hover:text-ksp-cyan font-bold transition-all">
                <span>View Full Profile</span>
                <span className="text-[9px] opacity-75 font-normal">पूर्ण प्रोफ़ाइल देखें</span>
              </button>
              <button className="w-full flex items-center justify-between py-2.5 px-3 bg-ksp-danger hover:bg-red-600 rounded text-[#050A0F] font-bold transition-all shadow-[0_0_15px_rgba(255,82,82,0.25)]">
                <span>Flag for Arrest</span>
                <span className="text-[9px] text-white opacity-90">गिरफ्तारी के लिए चिह्नित</span>
              </button>
              <button className="w-full flex items-center justify-between py-2.5 px-3 border border-ksp-cyan/30 hover:border-ksp-cyan bg-ksp-cyan/5 rounded text-ksp-cyan font-bold transition-all">
                <span>Generate PDF Report</span>
                <span className="text-[9px] opacity-75 font-normal">PDF रिपोर्ट बनाएं</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
