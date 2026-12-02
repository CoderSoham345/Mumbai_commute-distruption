/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Settings2 } from 'lucide-react';
import { AnalysisResult } from '../types/commute';

interface NavbarProps {
  activeView: number;
  setActiveView: (view: number) => void;
  analysisResult: AnalysisResult | null;
  origin: string;
  destination: string;
  travelTime: string;
  onOpenSettings: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  setActiveView,
  analysisResult,
  origin,
  destination,
  travelTime,
  onOpenSettings,
}) => {
  const views = [
    { id: 1, label: 'ROUTE WORKBENCH' },
    { id: 2, label: 'INTERACTIVE MAP' },
    { id: 3, label: 'LIVE SCHEDULES' },
    { id: 4, label: 'DISRUPTION DIFF & SIMULATOR' },
    { id: 5, label: 'STATUS PING STUDIO' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#0c1222] border-b border-slate-800 text-white shadow-2xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Branding */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <h1 className="text-lg font-black tracking-wider bg-gradient-to-r from-white via-sky-200 to-indigo-300 bg-clip-text text-transparent">
              AURA COMMUTE INTELLIGENCE
            </h1>
            <span className="px-2 py-0.5 rounded bg-sky-600 text-white font-black text-xs shadow-md shadow-sky-500/30">
              AI
            </span>
          </div>
        </div>

        {/* Right-side status pills */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-indigo-950/80 border border-indigo-800 text-indigo-200 text-xs font-bold">
            <span>{origin} → {destination} | {travelTime}</span>
          </div>

          {analysisResult && (
            <div className="flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-amber-950/80 border border-amber-800 text-amber-200 text-xs font-bold">
              <span>{analysisResult.matchedCount} Matched / {analysisResult.filteredCount} Filtered</span>
            </div>
          )}

          <div className="flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-sky-950/80 border border-sky-800 text-sky-200 text-xs font-bold">
            <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
            <span>Engine: Local Analyzer</span>
          </div>

          <button
            onClick={onOpenSettings}
            className="p-2 rounded-xl text-slate-300 hover:bg-slate-800 border border-slate-700 transition-all"
            title="Configure Backend API"
          >
            <Settings2 className="w-4 h-4 text-sky-400" />
          </button>
        </div>
      </div>

      {/* Primary Navigation Ribbon (Dark luxury pill tabs) */}
      <div className="bg-[#080c18] border-t border-slate-800 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center space-x-2 sm:space-x-4 overflow-x-auto py-2.5 scrollbar-none">
          {views.map((v) => {
            const isActive = activeView === v.id;
            return (
              <button
                key={v.id}
                onClick={() => setActiveView(v.id)}
                className={`px-5 py-2 rounded-xl text-xs font-black tracking-wide transition-all shrink-0 ${
                  isActive
                    ? 'bg-gradient-to-r from-sky-600 to-indigo-600 text-white shadow-lg shadow-sky-500/25 ring-2 ring-sky-400/40'
                    : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
                }`}
              >
                {v.label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
