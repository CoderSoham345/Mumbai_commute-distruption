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
  travelTime,
}) => {
  const [serviceFilter, setServiceFilter] = useState<'All' | 'Train' | 'BEST'>('All');
  const [selectedRow, setSelectedRow] = useState<ScheduleRow | null>(null);

  const distinctTrains = [
    { id: 't-1', name: '90412 Fast Local', corridor: 'Central Down', sched: '12:20 PM', eta: '12:20 PM', status: 'On Time', note: 'Platform 4 • Operates via Fast Corridor' },
    { id: 't-2', name: '90418 Slow Local', corridor: 'Central Down', sched: '12:35 PM', eta: 'Cancelled', status: 'Mega-Block', note: 'Blocked • Diverted to Fast Line Mulund-Matunga' },
    { id: 't-3', name: '90424 AC Local', corridor: 'Central Down', sched: '12:45 PM', eta: '01:00 PM', status: '+15m Delay', note: 'Platform 3 • Delayed due to bunching' },
    { id: 't-4', name: '90430 Fast Local', corridor: 'Central Down', sched: '01:05 PM', eta: '01:05 PM', status: 'On Time', note: 'Platform 1 • Express service' },
  ];

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white backdrop-blur-md rounded-2xl p-4 border border-[#E2E8F0] shadow-md">
        <div>
          <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider">INTELLIGENT SCHEDULE WORKBENCH</h2>
          <p className="text-xs text-slate-500">Suburban railway & BEST bus live operational timetable</p>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1.5 bg-slate-100 p-1 rounded-xl text-xs font-bold">
            <button onClick={() => setServiceFilter('All')} className={`px-3 py-1.5 rounded-lg ${serviceFilter === 'All' ? 'bg-[#2563EB] text-white' : 'text-slate-600'}`}>All Services</button>
            <button onClick={() => setServiceFilter('Train')} className={`px-3 py-1.5 rounded-lg ${serviceFilter === 'Train' ? 'bg-[#2563EB] text-white' : 'text-slate-600'}`}>Suburban Trains</button>
            <button onClick={() => setServiceFilter('BEST')} className={`px-3 py-1.5 rounded-lg ${serviceFilter === 'BEST' ? 'bg-[#2563EB] text-white' : 'text-slate-600'}`}>BEST Buses</button>
          </div>

          <div className="flex items-center space-x-2 text-xs font-semibold text-slate-700 bg-slate-50 border px-3 py-1.5 rounded-xl">
            <span>Departure Time:</span>
            <strong className="text-slate-900">{travelTime}</strong>
          </div>
        </div>
      </div>

      {/* Section A — Suburban Railway Timetable */}
      {(serviceFilter === 'All' || serviceFilter === 'Train') && (
        <div className="bg-white backdrop-blur-md rounded-3xl p-6 border border-[#E2E8F0] shadow-xl space-y-4">
          <h3 className="text-sm font-black text-slate-900">Suburban Railway Timetable (Central Line Down)</h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs whitespace-nowrap">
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
                {distinctTrains.map((tr) => (
                  <tr key={tr.id} onClick={() => setSelectedRow({ id: tr.id, mode: 'Train', lineOrRoute: tr.name, scheduledDeparture: tr.sched, adjustedDeparture: tr.eta, durationMins: 45, adjustedDurationMins: 45, status: 'Available', statusNote: tr.note, platformOrFrequency: tr.corridor })} className="hover:bg-blue-50/50 transition-colors cursor-pointer">
                    <td className="p-3 font-bold text-slate-900">{tr.name}</td>
                    <td className="p-3 text-slate-600">{tr.corridor}</td>
                    <td className="p-3 font-mono text-slate-700">{tr.sched}</td>
                    <td className="p-3 font-mono font-bold text-slate-900">{tr.eta}</td>
                    <td className="p-3 text-slate-600">{tr.note}</td>
                    <td className="p-3">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-black ${
                        tr.status === 'On Time' ? 'bg-emerald-100 text-emerald-800' :
                        tr.status === '+15m Delay' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {tr.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Section B — BEST Bus Routes & Timetable with real BEST routes */}
      {(serviceFilter === 'All' || serviceFilter === 'BEST') && (
        <div className="bg-white backdrop-blur-md rounded-3xl p-6 border border-[#E2E8F0] shadow-xl space-y-4">
          <h3 className="text-sm font-black text-slate-900">BEST Bus Routes & Timetable</h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs whitespace-nowrap">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-bold bg-slate-50">
                  <th className="p-3">Bus No. & Type</th>
                  <th className="p-3">Stop Pair & Corridor</th>
                  <th className="p-3">Frequency</th>
                  <th className="p-3">Scheduled</th>
                  <th className="p-3">Adjusted ETA</th>
                  <th className="p-3">Live Disruption Note & Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {BEST_BUS_ROUTES.map((bus, idx) => (
                  <tr key={bus.routeNo} onClick={() => setSelectedRow({ id: bus.routeNo, mode: 'BEST', lineOrRoute: `${bus.routeNo} (${bus.name})`, scheduledDeparture: '12:30 PM', adjustedDeparture: idx === 0 ? '12:50 PM' : '12:30 PM', durationMins: bus.durationMins, adjustedDurationMins: bus.durationMins, status: 'Available', statusNote: bus.frequency, platformOrFrequency: bus.frequency })} className="hover:bg-amber-50/50 transition-colors cursor-pointer">
                    <td className="p-3 font-bold text-slate-900">{bus.routeNo} ({idx % 2 === 0 ? 'Express' : 'Standard'})</td>
                    <td className="p-3 text-slate-600">{bus.stops[0]} → {bus.stops[bus.stops.length - 1]}</td>
                    <td className="p-3 text-slate-500">{bus.frequency}</td>
                    <td className="p-3 font-mono text-slate-700">12:30 PM</td>
                    <td className="p-3 font-mono font-bold text-slate-900">{idx === 0 ? '12:50 PM' : '12:30 PM'}</td>
                    <td className="p-3">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-black ${idx === 0 ? 'bg-indigo-100 text-indigo-800' : 'bg-emerald-100 text-emerald-800'}`}>
                        {idx === 0 ? 'Diverted via JVLR (+20m)' : 'Normal Service'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Selected Row Stop-by-Stop Progress Strip */}
      <div className="bg-white backdrop-blur-md rounded-2xl p-4 border border-[#E2E8F0] shadow-xl space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-700">Selected service details: <strong className="text-slate-900">{selectedRow ? selectedRow.lineOrRoute : '398 Ltd (Bhandup Station W to Powai IIT)'}</strong></span>
          <span className="text-[10px] text-slate-400 uppercase font-bold">Detailed Stop-by-Stop Progress Strip</span>
        </div>
        <div className="p-3 rounded-xl bg-slate-900 text-sky-200 font-mono text-xs flex items-center justify-between overflow-x-auto whitespace-nowrap">
          <span>Mulund Depot (12:30 PM) --✓-- Bhandup Stn (12:42 PM) --[Diverted via JVLR]-- Gandhinagar (12:55 PM) -- Vikhroli (01:05 PM) -- CSMT (01:25 PM)</span>
        </div>
      </div>

    </div>
  );
};
