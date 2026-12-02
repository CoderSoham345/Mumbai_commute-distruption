/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { BEST_BUS_ROUTES } from '../data/mumbaiTransitData';
import { ScheduleRow } from '../types/commute';

interface SchedulesViewProps {
  schedules: ScheduleRow[];
  origin: string;
  destination: string;
  travelTime: string;
}

export const SchedulesView: React.FC<SchedulesViewProps> = ({
  schedules,
  travelTime,
}) => {
  const [serviceFilter, setServiceFilter] = useState<'All' | 'Train' | 'BEST'>('All');
  const [selectedRow, setSelectedRow] = useState<ScheduleRow | null>(schedules[0] || null);

  const trainRows = schedules.filter(s => s.mode === 'Train');

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header bar matching image 3 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/90 backdrop-blur-md rounded-2xl p-4 border border-slate-200 shadow-md">
        <div>
          <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider">INTELLIGENT SCHEDULE WORKBENCH</h2>
          <p className="text-xs text-slate-500">Suburban railway & BEST bus live operational timetable</p>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1.5 bg-slate-100 p-1 rounded-xl text-xs font-bold">
            <button onClick={() => setServiceFilter('All')} className={`px-3 py-1.5 rounded-lg ${serviceFilter === 'All' ? 'bg-sky-600 text-white' : 'text-slate-600'}`}>All Services</button>
            <button onClick={() => setServiceFilter('Train')} className={`px-3 py-1.5 rounded-lg ${serviceFilter === 'Train' ? 'bg-sky-600 text-white' : 'text-slate-600'}`}>Suburban Trains</button>
            <button onClick={() => setServiceFilter('BEST')} className={`px-3 py-1.5 rounded-lg ${serviceFilter === 'BEST' ? 'bg-sky-600 text-white' : 'text-slate-600'}`}>BEST Buses</button>
          </div>

          <div className="flex items-center space-x-2 text-xs font-semibold text-slate-700 bg-slate-50 border px-3 py-1.5 rounded-xl">
            <span>Departure Time:</span>
            <strong className="text-slate-900">{travelTime}</strong>
          </div>
        </div>
      </div>

      {/* Section A — Suburban Railway Timetable */}
      {(serviceFilter === 'All' || serviceFilter === 'Train') && (
        <div className="bg-white/95 backdrop-blur-md rounded-3xl p-6 border border-slate-200/80 shadow-xl space-y-4">
          <h3 className="text-sm font-black text-slate-900">Suburban Railway Timetable (Central Line Down)</h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-bold bg-slate-50">
                  <th className="p-3">Train No. & Type</th>
                  <th className="p-3">Corridor</th>
                  <th className="p-3">Scheduled</th>
                  <th className="p-3">Adjusted ETA</th>
                  <th className="p-3">Platform / Line Note</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {trainRows.map((sch) => (
                  <tr
                    key={sch.id}
                    onClick={() => setSelectedRow(sch)}
                    className="hover:bg-sky-50/50 transition-colors cursor-pointer"
                  >
                    <td className="p-3 font-bold text-slate-900">
                      {sch.id.includes('0') ? '90412 Fast Local' : sch.id.includes('1') ? '90418 Slow Local' : '90424 AC Local'}
                    </td>
                    <td className="p-3 text-slate-600">Central Down</td>
                    <td className="p-3 font-mono text-slate-700">{sch.scheduledDeparture}</td>
                    <td className="p-3 font-mono font-bold text-slate-900">{sch.adjustedDeparture}</td>
                    <td className="p-3 text-slate-600">{sch.platformOrFrequency} • {sch.statusNote}</td>
                    <td className="p-3">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-black ${
                        sch.status === 'Available' ? 'bg-emerald-100 text-emerald-800' :
                        sch.status === 'Delayed' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {sch.status === 'Available' ? 'On Time' : sch.status === 'Cancelled' ? 'Mega-Block' : '+15m Delay'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Section B — BEST Bus Routes & Timetable */}
      {(serviceFilter === 'All' || serviceFilter === 'BEST') && (
        <div className="bg-white/95 backdrop-blur-md rounded-3xl p-6 border border-slate-200/80 shadow-xl space-y-4">
          <h3 className="text-sm font-black text-slate-900">BEST Bus Routes & Timetable</h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-bold bg-slate-50">
                  <th className="p-3">Bus No. & Type</th>
                  <th className="p-3">Stop Pair</th>
                  <th className="p-3">Frequency</th>
                  <th className="p-3">Scheduled</th>
                  <th className="p-3">Adjusted ETA</th>
                  <th className="p-3">Live Disruption Note & Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {BEST_BUS_ROUTES.map((bus, idx) => (
                  <tr key={bus.routeNo} className="hover:bg-amber-50/50 transition-colors">
                    <td className="p-3 font-bold text-slate-900">{bus.routeNo} ({idx % 2 === 0 ? 'Express' : 'Standard'})</td>
                    <td className="p-3 text-slate-600">{bus.stops[0]} → {bus.stops[bus.stops.length - 1]}</td>
                    <td className="p-3 text-slate-500">{bus.frequency}</td>
                    <td className="p-3 font-mono text-slate-700">12:30 PM</td>
                    <td className="p-3 font-mono font-bold text-slate-900">12:50 PM</td>
                    <td className="p-3">
                      <span className="inline-block px-2.5 py-1 rounded-full text-[10px] font-black bg-indigo-100 text-indigo-800">
                        {idx === 0 ? 'Diverted via JVLR' : 'Normal Service'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Selected Row Stop-by-Stop Progress Strip matching image 3 */}
      {selectedRow && (
        <div className="bg-white/95 backdrop-blur-md rounded-2xl p-4 border border-slate-200 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-700">Selected row protected details: <strong className="text-slate-900">{selectedRow.lineOrRoute}</strong></span>
            <span className="text-[10px] text-slate-400 uppercase font-bold">Detailed Stop-by-Stop Progress Strip</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-900 text-sky-200 font-mono text-xs flex items-center justify-between overflow-x-auto">
            <span>Mulund Depot (12:30 PM) --✓-- Bhandup Stn (12:42 PM) --[Diverted via JVLR]-- Gandhinagar (12:55 PM) -- Vikhroli (01:05 PM) -- CSMT (01:25 PM)</span>
          </div>
        </div>
      )}

    </div>
  );
};
