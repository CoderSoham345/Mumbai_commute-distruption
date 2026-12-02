/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  ArrowRightLeft, 
  Settings2,
  Wifi,
  WifiOff,
  RefreshCw
} from 'lucide-react';
import { 
  CORRIDOR_STATIONS, 
  QUICK_PRESETS, 
  SUNDAY_MEGA_BLOCK_PACK, 
  WEEKDAY_PEAK_PACK,
  analyzeCommute, 
  testBackendConnection 
} from './services/commuteAnalyzer';
import { AnalysisResult, CommuteModeFilter, ScheduleRow, TimeShiftOption } from './types/commute';
import { TransitMapCard } from './components/TransitMapCard';
import { SimulatorVerdictPanel } from './components/SimulatorVerdictPanel';

export default function App() {
  // Input states
  const [origin, setOrigin] = useState('Bhandup');
  const [destination, setDestination] = useState('CSMT');
  const [corridorLine, setCorridorLine] = useState('Central Line (Blue)');
  const [travelTime, setTravelTime] = useState('08:45');
  const [bufferMinutes, setBufferMinutes] = useState<number>(30);
  const [mapModeFilter, setMapModeFilter] = useState<'All' | 'Railway' | 'BEST'>('All');
  const [rawAdvisoriesText, setRawAdvisoriesText] = useState(SUNDAY_MEGA_BLOCK_PACK);

  // Backend API states
  const [useBackend, setUseBackend] = useState(true);
  const [backendBaseUrl, setBackendBaseUrl] = useState('http://localhost:8000');
  const [showApiSettings, setShowApiSettings] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'checking' | 'connected' | 'offline'>('connected');

  // Analysis result & UI states
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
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
        tone: 'casual',
        useBackend,
        backendBaseUrl,
      });
      setAnalysisResult(res);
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
    if (preset.presetType.includes('Sunday') || preset.label.includes('08:45') || preset.label.includes('12:30')) {
      setRawAdvisoriesText(SUNDAY_MEGA_BLOCK_PACK);
    } else {
      setRawAdvisoriesText(WEEKDAY_PEAK_PACK);
    }
    handleAnalyze();
  };

  const handleUseBestTimeShiftInPing = () => {
    if (!selectedTimeShift) return;
    setTravelTime(selectedTimeShift.departureTime);
    handleAnalyze();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50/50 to-indigo-50/60 text-slate-800 antialiased font-sans pb-24">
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

      {/* Main 3-Column Grid with generous bottom padding */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Commute Configurator & Raw Advisories (32% -> col-span-4) */}
        <section className="lg:col-span-4 space-y-5 pb-8">
          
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

          {/* Card B: Raw Advisories with full bottom padding */}
          <div className="bg-white/90 backdrop-blur-md rounded-3xl p-5 border border-slate-200/80 shadow-xl shadow-slate-200/40 relative overflow-hidden mb-8">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 to-purple-600" />

            <h2 className="text-sm font-bold text-slate-900 mb-3">Card B (Raw Advisories)</h2>

            <textarea
              rows={5}
              value={rawAdvisoriesText}
              onChange={(e) => setRawAdvisoriesText(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-mono text-slate-800 focus:outline-none mb-3 leading-relaxed"
            />

            <div className="space-y-2.5 pb-2">
              <button
                onClick={() => { setRawAdvisoriesText(SUNDAY_MEGA_BLOCK_PACK); handleAnalyze(); }}
                className="w-full py-2.5 px-3 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 font-semibold text-xs border border-sky-200 transition-colors text-center"
              >
                Load Sunday Mega-Block Pack
              </button>
              <button
                onClick={() => { setRawAdvisoriesText(WEEKDAY_PEAK_PACK); handleAnalyze(); }}
                className="w-full py-2.5 px-3 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 font-semibold text-xs border border-sky-200 transition-colors text-center"
              >
                Load Weekday Peak Pack
              </button>
              <button
                onClick={handleAnalyze}
                disabled={isLoading}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 text-white font-bold text-xs shadow-md transition-all text-center"
              >
                {isLoading ? 'Analyzing...' : 'Analyze & Plot Route'}
              </button>
            </div>
          </div>

        </section>

        {/* CENTER COLUMN: Interactive Map & Schedule (38% -> col-span-5) */}
        <section className="lg:col-span-5 space-y-5 pb-8">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Interactive Map & Schedule</div>
          <TransitMapCard
            origin={origin}
            destination={destination}
            travelTime={travelTime}
            mapModeFilter={mapModeFilter}
            setMapModeFilter={setMapModeFilter}
            schedules={analysisResult?.schedules || []}
            mapAlerts={analysisResult?.mapAlerts || []}
          />
        </section>

        {/* RIGHT COLUMN: Simulator & Verdict (30% -> col-span-3) */}
        <section className="lg:col-span-3 space-y-5 pb-8">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Simulator & Verdict</div>
          {analysisResult ? (
            <SimulatorVerdictPanel
              analysisResult={analysisResult}
              selectedTimeShift={selectedTimeShift}
              onSelectTimeShift={(shift) => setSelectedTimeShift(shift)}
              onUseBestTimeShiftInPing={handleUseBestTimeShiftInPing}
            />
          ) : (
            <div className="bg-white/90 backdrop-blur-md rounded-3xl p-8 text-center border">
              <RefreshCw className="w-6 h-6 animate-spin text-sky-600 mx-auto mb-2" />
              <p className="text-xs text-slate-600">Loading analysis...</p>
            </div>
          )}
        </section>

      </main>
    </div>
  );
}
