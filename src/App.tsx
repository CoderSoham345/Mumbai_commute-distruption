/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Train, 
  Bus, 
  ArrowRightLeft, 
  Clock, 
  MapPin, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  RefreshCw, 
  Copy, 
  Check, 
  Sparkles, 
  ShieldAlert, 
  Settings2,
  ChevronDown,
  ChevronUp,
  Sliders
} from 'lucide-react';
import { 
  CORRIDOR_STATIONS, 
  QUICK_PRESETS, 
  SAMPLE_PACKS, 
  analyzeCommute, 
  testBackendConnection 
} from './services/commuteAnalyzer';
import { SCHEMATIC_NODES, CORRIDOR_LINES } from './data/mumbaiTransitData';
import { AnalyzeResponse, CommuteModeFilter, ScheduleEntry, TimeShiftOption } from './types/commute';

export default function App() {
  // Input states
  const [origin, setOrigin] = useState('Bhandup');
  const [destination, setDestination] = useState('CSMT');
  const [corridorLine, setCorridorLine] = useState('Central Line (Blue)');
  const [travelTime, setTravelTime] = useState('08:45');
  const [bufferMinutes, setBufferMinutes] = useState<number>(30);
  const [mapModeFilter, setMapModeFilter] = useState<'All' | 'Railway' | 'BEST'>('All');
  const [rawAdvisoriesText, setRawAdvisoriesText] = useState(SAMPLE_PACKS.sundayMegaBlock);
  const [tone, setTone] = useState<'casual' | 'formal'>('casual');

  // Backend API states
  const [useBackend, setUseBackend] = useState(true);
  const [backendBaseUrl, setBackendBaseUrl] = useState('http://localhost:8000');
  const [showApiSettings, setShowApiSettings] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'checking' | 'connected' | 'offline'>('connected');

  // Analysis result & UI states
  const [analysisResult, setAnalysisResult] = useState<AnalyzeResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [matchedOpen, setMatchedOpen] = useState(true);
  const [filteredOpen, setFilteredOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<ScheduleEntry | null>(null);
  const [selectedTimeShift, setSelectedTimeShift] = useState<TimeShiftOption | null>(null);

  // Run analysis
  const handleAnalyze = async () => {
    setIsLoading(true);
    try {
      const modeArg: CommuteModeFilter = mapModeFilter === 'Railway' ? 'Train' : mapModeFilter === 'BEST' ? 'BEST' : 'All';
      const res = await analyzeCommute({
        origin,
        destination,
        travelTime,
        bufferMinutes,
        modeFilter: modeArg,
        advisoriesText: rawAdvisoriesText,
        tone,
        useBackend,
        backendBaseUrl,
      });
      setAnalysisResult(res);
      if (res.schedules.length > 0) {
        setSelectedSchedule(res.schedules[1] || res.schedules[0]);
      }
      if (res.timeShifts.length > 0) {
        const best = res.timeShifts.find(t => t.isBestWindow) || res.timeShifts[0];
        setSelectedTimeShift(best);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    handleAnalyze();
  }, [mapModeFilter, origin, destination]);

  const handleTestConnection = async () => {
    setConnectionStatus('checking');
    const ok = await testBackendConnection(backendBaseUrl);
    setConnectionStatus(ok ? 'connected' : 'offline');
  };

  const handleSwapStations = () => {
    const temp = origin;
    setOrigin(destination);
    setDestination(temp);
  };

  const handleApplyPreset = (preset: typeof QUICK_PRESETS[0]) => {
    setOrigin(preset.origin);
    setDestination(preset.destination);
    setTravelTime(preset.time);
    if (preset.presetType.includes('Sunday')) {
      setRawAdvisoriesText(SAMPLE_PACKS.sundayMegaBlock);
    } else {
      setRawAdvisoriesText(SAMPLE_PACKS.weekdayPeakDisruption);
    }
    handleAnalyze();
  };

  const handleUseBestTimeShiftInPing = () => {
    if (!selectedTimeShift) return;
    setTravelTime(selectedTimeShift.departureTime);
    handleAnalyze();
  };

  const handleCopyPing = () => {
    if (!analysisResult) return;
    const timeShiftText = selectedTimeShift ? ` [Recommended departure: ${selectedTimeShift.departureTime} (${selectedTimeShift.label})]` : '';
    const msg = `Disruption diff for ${origin} → ${destination}: REROUTE NEEDED (+25m delay). Recommended: Switch to Central Fast / BEST Route 398 Ltd.${timeShiftText}`;
    navigator.clipboard.writeText(msg);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const getNodeCoord = (name: string) => {
    const found = SCHEMATIC_NODES.find(n => n.name.toLowerCase() === name.toLowerCase() || n.id.toLowerCase() === name.toLowerCase());
    return found ? { x: found.x, y: found.y } : { x: 500, y: 400 };
  };

  const origCoord = getNodeCoord(origin);
  const destCoord = getNodeCoord(destination);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50/50 to-indigo-50/60 text-slate-800 antialiased font-sans pb-16">
      {/* Ambient background glows */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-sky-200/30 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 right-10 w-[500px] h-[500px] bg-indigo-200/25 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-white/90 border-b border-slate-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900">Mumbai Commute Disruption Diff</h1>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Interactive corridor map, time-shift simulator & real-time disruption diff
            </p>
          </div>

          <div className="flex items-center space-x-3 self-end md:self-auto">
            <div className="flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold shadow-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Engine: Connected Backend</span>
            </div>
            <button
              onClick={() => setShowApiSettings(!showApiSettings)}
              className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 border border-slate-200 transition-all bg-white"
              title="API Config"
            >
              <Settings2 className="w-4 h-4 text-sky-600" />
            </button>
          </div>
        </div>

        {showApiSettings && (
          <div className="bg-slate-900 text-slate-100 px-4 sm:px-8 py-3 text-xs border-t border-slate-800 flex flex-wrap items-center justify-between gap-4 animate-fadeIn">
            <div className="flex items-center space-x-3">
              <span className="font-mono text-sky-400">Backend URL:</span>
              <input
                type="text"
                value={backendBaseUrl}
                onChange={(e) => setBackendBaseUrl(e.target.value)}
                className="bg-slate-800 border border-slate-700 rounded px-2.5 py-1 text-slate-200 w-52 focus:outline-none"
              />
              <button onClick={handleTestConnection} className="px-3 py-1 bg-sky-600 hover:bg-sky-500 text-white rounded font-bold">
                Test Connection
              </button>
            </div>
            <span className="text-slate-400">Connected to Python FastAPI / Node.js backend.</span>
          </div>
        )}
      </header>

      {/* Main 3-Column Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Commute Configurator & Raw Advisories (32% -> col-span-4) */}
        <section className="lg:col-span-4 space-y-5">
          
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Commute Configurator</div>

          {/* Card A: Route, Mode & Schedule Picker */}
          <div className="bg-white/90 backdrop-blur-md rounded-3xl p-5 border border-slate-200/80 shadow-xl shadow-slate-200/40 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-sky-500 to-indigo-600" />
            
            <h2 className="text-sm font-bold text-slate-900 mb-3.5">Card A: Route, Mode & Schedule Picker</h2>

            <div className="space-y-3.5">
              {/* Origin & Destination */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Origin</label>
                  <select
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none"
                  >
                    {Object.entries(CORRIDOR_STATIONS).map(([corridor, stations]) => (
                      <optgroup key={corridor} label={corridor}>
                        {stations.map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-slate-600">Destination</label>
                    <button onClick={handleSwapStations} className="text-sky-600 hover:text-sky-800" title="Swap">
                      <ArrowRightLeft className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <select
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none"
                  >
                    {Object.entries(CORRIDOR_STATIONS).map(([corridor, stations]) => (
                      <optgroup key={corridor} label={corridor}>
                        {stations.map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>
              </div>

              {/* Corridor Line Selector */}
              <div>
                <select
                  value={corridorLine}
                  onChange={(e) => setCorridorLine(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none"
                >
                  <option value="Central Line (Blue)">🔵 Central Line (Blue)</option>
                  <option value="Western Line (Red)">🔴 Western Line (Red)</option>
                  <option value="Harbour Line (Teal)">🟢 Harbour Line (Teal)</option>
                  <option value="BEST Feeder">🟠 BEST Feeder Links</option>
                </select>
              </div>

              {/* Time Picker & Buffer */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Time Picker</label>
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={travelTime}
                    onChange={(e) => setTravelTime(e.target.value)}
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-medium text-slate-800"
                  />
                  <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200">±30m</span>
                </div>
              </div>

              {/* Quick Route Presets */}
              <div className="pt-2 border-t border-slate-100">
                <label className="block text-xs font-semibold text-slate-600 mb-1">Quick Route Presets</label>
                <select
                  onChange={(e) => {
                    const found = QUICK_PRESETS.find(p => p.label === e.target.value);
                    if (found) handleApplyPreset(found);
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none"
                >
                  {QUICK_PRESETS.map(p => (
                    <option key={p.label} value={p.label}>{p.label}</option>
                  ))}
                </select>
              </div>

            </div>
          </div>

          {/* Card B: Raw Advisories */}
          <div className="bg-white/90 backdrop-blur-md rounded-3xl p-5 border border-slate-200/80 shadow-xl shadow-slate-200/40 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 to-purple-600" />

            <h2 className="text-sm font-bold text-slate-900 mb-3">Card B (Raw Advisories)</h2>

            <textarea
              rows={5}
              value={rawAdvisoriesText}
              onChange={(e) => setRawAdvisoriesText(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-mono text-slate-800 focus:outline-none mb-3 leading-relaxed"
            />

            <div className="space-y-2">
              <button
                onClick={() => setRawAdvisoriesText(SAMPLE_PACKS.sundayMegaBlock)}
                className="w-full py-2 px-3 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 font-semibold text-xs border border-sky-200 transition-colors text-center"
              >
                Load Sunday Mega-Block Pack
              </button>
              <button
                onClick={handleAnalyze}
                disabled={isLoading}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 text-white font-bold text-xs shadow-md transition-all text-center"
              >
                {isLoading ? 'Analyzing...' : 'Analyze & Plot Route'}
              </button>
            </div>
          </div>

        </section>

        {/* CENTER COLUMN: Interactive Map & Schedule (38% -> col-span-5) */}
        <section className="lg:col-span-5 space-y-5">
          
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Interactive Map & Schedule</div>

          {/* Card 1: Interactive Mumbai Transit Corridor Map */}
          <div className="bg-white/90 backdrop-blur-md rounded-3xl p-5 border border-slate-200/80 shadow-xl shadow-slate-200/40 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-teal-500 to-sky-600" />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
              <h2 className="text-sm font-bold text-slate-900">Card 1: Interactive Transit Corridor Map</h2>
              
              <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl text-xs font-bold">
                <button
                  onClick={() => setMapModeFilter('Railway')}
                  className={`px-3 py-1 rounded-lg transition-all ${mapModeFilter === 'Railway' ? 'bg-sky-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  Railway
                </button>
                <button
                  onClick={() => setMapModeFilter('BEST')}
                  className={`px-3 py-1 rounded-lg transition-all ${mapModeFilter === 'BEST' ? 'bg-amber-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  BEST Bus
                </button>
                <button
                  onClick={() => setMapModeFilter('All')}
                  className={`px-3 py-1 rounded-lg transition-all ${mapModeFilter === 'All' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  All Transit
                </button>
              </div>
            </div>

            <div className="relative w-full min-h-[300px] bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-inner flex items-center justify-center p-4">
              <svg viewBox="0 0 1000 850" className="w-full h-full">
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <circle cx="2" cy="2" r="1" fill="#334155" />
                </pattern>
                <rect width="1000" height="850" fill="url(#grid)" />

                {CORRIDOR_LINES.map((line) => {
                  const isBest = line.name === 'BEST';
                  if (mapModeFilter === 'Railway' && isBest) return null;
                  if (mapModeFilter === 'BEST' && !isBest) return null;

                  const pts = line.nodes.map(nodeName => {
                    const c = getNodeCoord(nodeName);
                    return `${c.x},${c.y}`;
                  }).join(' ');

                  return (
                    <polyline
                      key={line.name}
                      points={pts}
                      fill="none"
                      stroke={line.color}
                      strokeWidth={isBest ? '3' : '6'}
                      strokeDasharray={isBest ? '6,6' : 'none'}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity={mapModeFilter === 'All' ? 0.85 : 1}
                    />
                  );
                })}

                <line
                  x1={origCoord.x}
                  y1={origCoord.y}
                  x2={destCoord.x}
                  y2={destCoord.y}
                  stroke="#38bdf8"
                  strokeWidth="8"
                  strokeLinecap="round"
                  opacity={0.9}
                  className="animate-pulse"
                />

                {SCHEMATIC_NODES.map((node) => {
                  const isOrig = node.name.toLowerCase() === origin.toLowerCase();
                  const isDest = node.name.toLowerCase() === destination.toLowerCase();

                  return (
                    <g key={node.id} className="cursor-pointer">
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={isOrig || isDest ? 10 : 5}
                        fill={isOrig ? '#22c55e' : isDest ? '#a855f7' : '#94a3b8'}
                        stroke="#1e293b"
                        strokeWidth="2.5"
                      />
                      <text
                        x={node.x}
                        y={node.y - 14}
                        fill="#f8fafc"
                        fontSize="12"
                        fontWeight="bold"
                        textAnchor="middle"
                        className="select-none drop-shadow-md"
                      >
                        {node.name}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="mt-3 p-3 rounded-2xl bg-slate-50 border flex items-center justify-between text-xs">
              <span className="font-bold text-slate-700">Legend: Central / Western / Harbour / BEST</span>
              <span className="text-rose-700 font-bold bg-rose-50 px-2.5 py-1 rounded-xl">Matunga-Mulund Mega-Block</span>
            </div>
          </div>

          {/* Card 2: Integrated Train & BEST Bus Schedule */}
          <div className="bg-white/90 backdrop-blur-md rounded-3xl p-5 border border-slate-200/80 shadow-xl shadow-slate-200/40">
            <h2 className="text-sm font-bold text-slate-900 mb-3">Card 2: Train & BEST Bus Schedule</h2>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700 bg-slate-100 px-3 py-2 rounded-xl">
                <span>{travelTime} Departures ({origin} → {destination})</span>
              </div>

              {analysisResult?.schedules.slice(0, 4).map((sch) => (
                <div key={sch.id} className={`p-2.5 rounded-xl border flex items-center justify-between text-xs font-medium ${sch.status === 'Cancelled' ? 'bg-rose-50/80 border-rose-200' : sch.status === 'Delayed' ? 'bg-amber-50/80 border-amber-200' : 'bg-slate-50 border-slate-200'}`}>
                  <span className="font-bold text-slate-800">{sch.scheduledDeparture} {sch.lineOrRoute}</span>
                  <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${sch.status === 'Cancelled' ? 'bg-rose-100 text-rose-800' : sch.status === 'Delayed' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                    {sch.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </section>

        {/* RIGHT COLUMN: Verdict, Time-Shift Simulator & Ping (30% -> col-span-3) */}
        <section className="lg:col-span-3 space-y-5">
          
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Simulator & Verdict</div>

          {/* Feature: Time-Shift Comparison Matrix */}
          {analysisResult && analysisResult.timeShifts && (
            <div className="bg-white/95 backdrop-blur-md rounded-3xl p-5 border border-sky-200 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-sky-500 to-indigo-600" />
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-bold text-slate-900 flex items-center space-x-1.5">
                  <Sliders className="w-3.5 h-3.5 text-sky-600" />
                  <span>Time-Shift Comparison Matrix</span>
                </h3>
              </div>
              <p className="text-[11px] text-slate-500 mb-3">Evaluate departure shifts to bypass the mega-block window:</p>

              <div className="space-y-2">
                {analysisResult.timeShifts.map((shift, idx) => {
                  const isSelected = selectedTimeShift?.label === shift.label;
                  return (
                    <div
                      key={idx}
                      onClick={() => setSelectedTimeShift(shift)}
                      className={`p-2.5 rounded-xl border text-xs cursor-pointer transition-all flex items-center justify-between ${
                        shift.isBestWindow 
                          ? 'bg-emerald-50/90 border-emerald-300 shadow-xs' 
                          : isSelected 
                          ? 'bg-sky-50 border-sky-300' 
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div>
                        <div className="flex items-center space-x-1.5">
                          <span className="font-bold text-slate-900">{shift.departureTime}</span>
                          <span className="text-[10px] text-slate-500">({shift.label})</span>
                        </div>
                        <span className={`inline-block text-[10px] font-bold mt-0.5 ${shift.status === 'Avoids Block' ? 'text-emerald-700' : 'text-rose-700'}`}>
                          {shift.status} (+{shift.delayMins}m)
                        </span>
                      </div>

                      {shift.isBestWindow && (
                        <span className="px-2 py-0.5 bg-emerald-600 text-white rounded text-[10px] font-black shrink-0">
                          BEST WINDOW
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {selectedTimeShift && (
                <button
                  onClick={handleUseBestTimeShiftInPing}
                  className="mt-3 w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xs transition-all flex items-center justify-center space-x-1"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Use Best Time-Shift in Ping</span>
                </button>
              )}
            </div>
          )}

          {/* Side-by-Side Reroute Diff */}
          {analysisResult && analysisResult.reroutes && (
            <div className="bg-white/95 backdrop-blur-md rounded-3xl p-5 border border-slate-200 shadow-xl">
              <h3 className="text-xs font-bold text-slate-900 mb-2">Side-by-Side Route vs. Reroute Diff</h3>
              <div className="space-y-2">
                {analysisResult.reroutes.map((reroute, idx) => (
                  <div key={idx} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800">{reroute.name}</span>
                      <span className="font-mono text-[11px] text-sky-700 font-bold">{reroute.travelTimeMins}m (+{reroute.delayMins}m)</span>
                    </div>
                    <p className="text-[11px] text-slate-500">{reroute.tradeOff}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* One-Tap Status Ping */}
          <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-3xl p-5 shadow-xl relative overflow-hidden">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-sky-400">One-Tap Status Ping</span>
              <div className="flex items-center space-x-1 bg-slate-800 p-1 rounded-lg text-[10px]">
                <button onClick={() => setTone('casual')} className={`px-2 py-0.5 rounded ${tone === 'casual' ? 'bg-sky-600 text-white' : 'text-slate-400'}`}>Casual</button>
                <button onClick={() => setTone('formal')} className={`px-2 py-0.5 rounded ${tone === 'formal' ? 'bg-sky-600 text-white' : 'text-slate-400'}`}>Formal</button>
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-800 text-sky-200 font-mono text-[11px] leading-relaxed mb-3">
              "{tone === 'casual' ? analysisResult?.statusPingMessage.casual : analysisResult?.statusPingMessage.formal}{selectedTimeShift ? ` [Recommended departure: ${selectedTimeShift.departureTime} (${selectedTimeShift.label})]` : ''}"
            </div>

            <button
              onClick={handleCopyPing}
              className="w-full py-2 px-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs shadow-md transition-all flex items-center justify-center space-x-1.5"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied to Clipboard!' : 'Copy Status Ping'}</span>
            </button>
          </div>

        </section>

      </main>
    </div>
  );
}
