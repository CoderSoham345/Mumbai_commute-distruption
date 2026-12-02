/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  ArrowRightLeft, 
  Clock, 
  MapPin, 
  ShieldAlert, 
  RefreshCw, 
  Sparkles,
  Train,
  Bus
} from 'lucide-react';
import { CORRIDOR_STATIONS, QUICK_PRESETS, SUNDAY_MEGA_BLOCK_PACK, WEEKDAY_PEAK_PACK } from '../services/commuteAnalyzer';
import { AnalysisResult, CommuteModeFilter, ScheduleRow } from '../types/commute';

interface OverviewWorkbenchProps {
  origin: string;
  setOrigin: (s: string) => void;
  destination: string;
  setDestination: (s: string) => void;
  travelTime: string;
  setTravelTime: (t: string) => void;
  bufferMinutes: number;
  setBufferMinutes: (b: number) => void;
  modeFilter: CommuteModeFilter;
  setModeFilter: (m: CommuteModeFilter) => void;
  rawAdvisoriesText: string;
  setRawAdvisoriesText: (t: string) => void;
  analysisResult: AnalysisResult | null;
  isLoading: boolean;
  onAnalyze: () => void;
  onJumpView: (viewId: number) => void;
}

export const OverviewWorkbench: React.FC<OverviewWorkbenchProps> = ({
  origin,
  setOrigin,
  destination,
  setDestination,
  travelTime,
  setTravelTime,
  bufferMinutes,
  setBufferMinutes,
  modeFilter,
  setModeFilter,
  rawAdvisoriesText,
  setRawAdvisoriesText,
  analysisResult,
  isLoading,
  onAnalyze,
  onJumpView,
}) => {
  const handleApplyPreset = (preset: typeof QUICK_PRESETS[0]) => {
    setOrigin(preset.origin);
    setDestination(preset.destination);
    setTravelTime(preset.time);
    setRawAdvisoriesText(preset.packet);
    onAnalyze();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-12">
      
      {/* COLUMN 1: INTELLIGENT ADVISORY HUB (col-span-4) */}
      <section className="lg:col-span-4 space-y-6">
        <div className="text-xs font-black text-slate-700 uppercase tracking-wider mb-1">INTELLIGENT ADVISORY HUB</div>

        {/* Route & Mode Picker Card */}
        <div className="bg-white/90 backdrop-blur-md rounded-3xl p-5 border border-slate-200/80 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-sky-500 to-indigo-600" />
          
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">ROUTE & MODE PICKER</h2>
          <h3 className="text-sm font-black text-slate-900 mb-4">A. Route & Mode Picker</h3>

          <div className="space-y-3.5">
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
                  <button onClick={() => { const temp = origin; setOrigin(destination); setDestination(temp); }} className="text-sky-600" title="Swap">
                    <ArrowRightLeft className="w-3 h-3" />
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

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Mode</label>
              <select
                value={modeFilter}
                onChange={(e) => setModeFilter(e.target.value as CommuteModeFilter)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none"
              >
                <option value="All">All Transit</option>
                <option value="Train">Suburban Local Only</option>
                <option value="BEST">BEST Bus Only</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Departure</label>
                <input
                  type="text"
                  value={travelTime}
                  onChange={(e) => setTravelTime(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-800"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Buffer</label>
                <select
                  value={bufferMinutes}
                  onChange={(e) => setBufferMinutes(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-800"
                >
                  <option value={15}>+/- 15m</option>
                  <option value={30}>+/- 30m</option>
                  <option value={60}>+/- 60m</option>
                </select>
              </div>
            </div>

            {/* Preset chips */}
            <div className="flex flex-wrap gap-1 pt-1">
              {QUICK_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  onClick={() => handleApplyPreset(preset)}
                  className="text-[10px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-sky-100 text-slate-700 font-bold border"
                >
                  {preset.label.split(':')[0]}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Raw Advisory Input Card */}
        <div className="bg-white/90 backdrop-blur-md rounded-3xl p-5 border border-slate-200/80 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 to-purple-600" />
          
          <h3 className="text-sm font-black text-slate-900 mb-3">B. Raw Advisory Input</h3>

          <textarea
            rows={5}
            value={rawAdvisoriesText}
            onChange={(e) => setRawAdvisoriesText(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-mono text-slate-800 focus:outline-none mb-3 leading-relaxed shadow-inner"
          />

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={onAnalyze}
              disabled={isLoading}
              className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs border text-center transition-all"
            >
              {isLoading ? 'Analyzing...' : 'Analyze Disruption'}
            </button>
            <button
              onClick={() => { setRawAdvisoriesText(SUNDAY_MEGA_BLOCK_PACK); onAnalyze(); }}
              className="py-2.5 px-3 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 font-bold text-xs border border-sky-200 text-center transition-all"
            >
              Load Historical Delay
            </button>
          </div>
        </div>

      </section>

      {/* COLUMN 2: INTEGRATED TRANSIT LOG (col-span-5) */}
      <section className="lg:col-span-5 space-y-6">
        <div className="text-xs font-black text-slate-700 uppercase tracking-wider mb-1">INTEGRATED TRANSIT LOG</div>

        <div className="bg-white/90 backdrop-blur-md rounded-3xl p-5 border border-slate-200/80 shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-bold bg-slate-50">
                  <th className="p-3">Route/Service</th>
                  <th className="p-3">Corridor Stops</th>
                  <th className="p-3">Frequency</th>
                  <th className="p-3">Scheduled</th>
                  <th className="p-3">Adjusted ETA</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {analysisResult?.schedules.map((sch) => (
                  <tr key={sch.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3 font-bold text-slate-900">
                      {sch.lineOrRoute}
                    </td>
                    <td className="p-3 text-slate-600">{origin} → {destination}</td>
                    <td className="p-3 text-slate-500">{sch.platformOrFrequency}</td>
                    <td className="p-3 font-mono text-slate-700">{sch.scheduledDeparture}</td>
                    <td className="p-3 font-mono font-bold text-slate-900">{sch.adjustedDeparture}</td>
                    <td className="p-3">
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                        sch.status === 'Available' ? 'bg-emerald-100 text-emerald-800' :
                        sch.status === 'Delayed' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {sch.status === 'Available' ? 'On Time' : sch.status === 'Cancelled' ? 'Mega-Block' : sch.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* COLUMN 3: DISRUPTION DIFF & SIMULATOR (col-span-3) */}
      <section className="lg:col-span-3 space-y-6">
        <div className="text-xs font-black text-slate-700 uppercase tracking-wider mb-1">DISRUPTION DIFF & SIMULATOR</div>

        {/* Time-Shift Comparison Matrix */}
        <div className="bg-white/90 backdrop-blur-md rounded-3xl p-5 border border-sky-200 shadow-xl space-y-3">
          <h3 className="text-xs font-bold text-slate-900 uppercase">Time-Shift Comparison Matrix</h3>
          
          <div className="grid grid-cols-2 gap-2 text-xs">
            {analysisResult?.timeShifts.map((shift, idx) => (
              <div key={idx} className={`p-3 rounded-2xl border flex flex-col justify-between space-y-1 ${shift.isBestWindow ? 'bg-emerald-50 border-emerald-300 ring-1 ring-emerald-400' : 'bg-slate-50 border-slate-200'}`}>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{shift.departureTime}</span>
                  {shift.isBestWindow && <span className="text-[9px] bg-emerald-600 text-white px-1.5 py-0.5 rounded font-black">BEST WINDOW</span>}
                </div>
                <span className={`text-[11px] font-bold ${shift.status === 'Avoids Block' ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {shift.status} ({shift.delayMins === 0 ? '+0m' : `-${shift.delayMins}m`})
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Route vs Reroute Diff */}
        <div className="bg-white/90 backdrop-blur-md rounded-3xl p-5 border border-slate-200 shadow-xl space-y-3">
          <h3 className="text-xs font-bold text-slate-900 uppercase">Route vs. Reroute Diff</h3>
          <div className="space-y-2 text-xs">
            <div className="p-3 rounded-2xl bg-slate-50 border space-y-1">
              <span className="font-bold text-slate-900 block">Current (Central Slow)</span>
              <p className="text-rose-600 font-bold">+25m Delay • Matunga-Mulund mega-block</p>
            </div>
            <div className="p-3 rounded-2xl bg-sky-50/80 border border-sky-200 space-y-1">
              <span className="font-bold text-sky-900 block">Reroute (Central Fast + BEST)</span>
              <p className="text-emerald-700 font-bold">Saves 15 mins • Uses express corridor & feeder buses</p>
            </div>
          </div>
        </div>

        {/* One-Tap Status Ping */}
        <div className="bg-white/90 backdrop-blur-md rounded-3xl p-5 border border-slate-200 shadow-xl space-y-3">
          <h3 className="text-xs font-bold text-slate-900 uppercase">One-Tap Status Ping</h3>
          <textarea
            rows={3}
            defaultValue={`Route ${origin} → ${destination} is heavily delayed via Central Slow. Switching to Fast/BEST. +20m added.`}
            className="w-full bg-slate-50 border rounded-xl p-2.5 text-[11px] font-mono text-slate-700 focus:outline-none"
          />
          <button
            onClick={() => navigator.clipboard.writeText(`Route ${origin} → ${destination} is heavily delayed via Central Slow. Switching to Fast/BEST.`)}
            className="w-full py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition-all text-center"
          >
            Copy Status Ping
          </button>
        </div>

      </section>

    </div>
  );
};
