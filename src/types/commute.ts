/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type VerdictLevel = 'NO IMPACT' | 'MINOR DELAY' | 'REROUTE NEEDED';
export type SeverityType = 'Block' | 'Cancellation' | 'Diversion' | 'Delay' | 'Maintenance' | 'General';
export type CorridorType = 'Central' | 'Western' | 'Harbour' | 'Trans-Harbour' | 'BEST' | 'General';
export type CommuteModeFilter = 'All' | 'Train' | 'BEST';

export interface StationSegment {
  from: string;
  to: string;
}

export interface TimeWindow {
  start: string;
  end: string;
  isSpecified: boolean;
}

export interface ParsedAdvisory {
  id: string;
  rawText: string;
  corridor: CorridorType;
  severity: SeverityType;
  affectedSegment: StationSegment;
  timeWindow: TimeWindow;
  summary: string;
}

export interface MatchedAdvisory extends ParsedAdvisory {
  isRelevant: boolean;
  matchReason: string;
}

export interface FilteredAdvisory extends ParsedAdvisory {
  ignoreReason: string;
}

export interface ScheduleEntry {
  id: string;
  mode: 'Train' | 'BEST';
  lineOrRoute: string;
  trainType?: 'Slow' | 'Fast' | 'Semi-Fast' | 'AC Local';
  scheduledDeparture: string;
  adjustedDeparture: string;
  durationMins: number;
  adjustedDurationMins: number;
  status: 'On Time' | 'Delayed' | 'Diverted' | 'Cancelled' | 'Congested';
  statusNote: string;
  platformOrFrequency: string;
}

export interface MapNode {
  id: string;
  name: string;
  corridors: CorridorType[];
  x: number;
  y: number;
  isTransfer?: boolean;
}

export interface MapSegmentAlert {
  from: string;
  to: string;
  corridor: CorridorType;
  severity: SeverityType;
}

export interface TimeShiftOption {
  label: string;
  offsetMinutes: number;
  departureTime: string;
  arrivalTime: string;
  delayMins: number;
  status: 'Avoids Block' | 'Hits Block' | 'Minor Impact';
  isBestWindow: boolean;
}

export interface RerouteAlternative {
  name: string;
  type: 'Train' | 'BEST' | 'Mixed';
  travelTimeMins: number;
  delayMins: number;
  disruptionExposure: 'None' | 'Low' | 'Medium' | 'High';
  tradeOff: string;
}

export interface AnalyzeRequest {
  origin: string;
  destination: string;
  travelTime: string;
  bufferMinutes: number;
  modeFilter: CommuteModeFilter;
  advisoriesText: string;
  tone: 'casual' | 'formal';
  useBackend: boolean;
  backendBaseUrl: string;
}

export interface AnalyzeResponse {
  verdict: VerdictLevel;
  estimatedDelay: string;
  matchedCount: number;
  filteredCount: number;
  explanation: string;
  alternativeAction: string;
  matchedAlerts: MatchedAdvisory[];
  filteredAlerts: FilteredAdvisory[];
  schedules: ScheduleEntry[];
  mapAlerts: MapSegmentAlert[];
  timeShifts: TimeShiftOption[];
  reroutes: RerouteAlternative[];
  statusPingMessage: {
    casual: string;
    formal: string;
  };
  engineMode: 'Client Preview' | 'Backend API' | 'fallback';
}
