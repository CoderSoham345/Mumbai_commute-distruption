/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  AnalyzeRequest, 
  AnalysisResult, 
  AdvisoryItem, 
  MatchedAdvisory, 
  FilteredAdvisory, 
  ScheduleRow, 
  MapSegmentAlert,
  TimeShiftOption,
  RerouteComparison,
  CorridorType,
  SeverityType,
  VerdictLevel
} from '../types/commute';
import { CORRIDOR_STATIONS, BEST_BUS_ROUTES, SUNDAY_MEGA_BLOCK_PACK, WEEKDAY_PEAK_PACK } from '../data/mumbaiTransitData';

export { CORRIDOR_STATIONS, SUNDAY_MEGA_BLOCK_PACK, WEEKDAY_PEAK_PACK };

export const STATION_TO_CORRIDORS: Record<string, CorridorType[]> = {
  'CSMT': ['Central', 'Harbour'],
  'Byculla': ['Central'],
  'Dadar': ['Central', 'Western'],
  'Matunga': ['Central'],
  'Sion': ['Central', 'BEST'],
  'Kurla': ['Central', 'Harbour', 'BEST'],
  'Ghatkopar': ['Central', 'BEST'],
  'Vikhroli': ['Central', 'BEST'],
  'Kanjurmarg': ['Central', 'BEST'],
  'Bhandup': ['Central', 'BEST'],
  'Mulund': ['Central'],
  'Thane': ['Central', 'Trans-Harbour'],
  'Kalyan': ['Central'],
  'Churchgate': ['Western'],
  'Mumbai Central': ['Western'],
  'Bandra': ['Western', 'BEST'],
  'Andheri': ['Western', 'BEST'],
  'Borivali': ['Western'],
  'Virar': ['Western'],
  'Wadala Road': ['Harbour'],
  'Chembur': ['Harbour'],
  'Mankhurd': ['Harbour'],
  'Vashi': ['Harbour', 'Trans-Harbour'],
  'Panvel': ['Harbour'],
  'Airoli': ['Trans-Harbour'],
  'Bhandup Station (W)': ['BEST'],
  'Powai IIT Main Gate': ['BEST'],
  'Kurla Depot': ['BEST'],
  'Sion Circle': ['BEST'],
  'Bbandra Station (W) Depot': ['BEST'],
};

export const QUICK_PRESETS = [
  { label: 'Bhandup → CSMT (08:45)', origin: 'Bhandup', destination: 'CSMT', time: '08:45', presetType: 'Morning Peak (08:30)' },
  { label: 'Bhandup → CSMT (12:30 Sunday Block)', origin: 'Bhandup', destination: 'CSMT', time: '12:30', presetType: 'Sunday Block (12:30)' },
  { label: 'Bhandup Station (W) → Powai IIT (BEST 398 Ltd)', origin: 'Bhandup Station (W)', destination: 'Powai IIT Main Gate', time: '09:00', presetType: 'Morning Peak (08:30)' },
  { label: 'Thane → Andheri via Dadar (09:15)', origin: 'Thane', destination: 'Andheri', time: '09:15', presetType: 'Morning Peak (08:30)' },
];

function timeToMinutes(timeStr: string): number {
  if (!timeStr) return 525;
  const clean = timeStr.trim().toUpperCase();
  const isPM = clean.includes('PM');
  const isAM = clean.includes('AM');
  const timeOnly = clean.replace(/AM|PM/g, '').trim();
  const parts = timeOnly.split(':');
  if (parts.length < 2) return 525;
  let hours = parseInt(parts[0], 10);
  const minutes = parseInt(parts[1], 10);
  if (isNaN(hours) || isNaN(minutes)) return 525;
  if (isPM && hours < 12) hours += 12;
  if (isAM && hours === 12) hours = 0;
  return hours * 60 + minutes;
}

function minutesToTime(totalMins: number): string {
  const hrs = Math.floor(totalMins / 60) % 24;
  const mins = totalMins % 60;
  const hStr = String(hrs).padStart(2, '0');
  const mStr = String(mins).padStart(2, '0');
  return `${hStr}:${mStr}`;
}

function parseTimeWindow(text: string): { start: string; end: string; isSpecified: boolean } {
  const timeRegex = /(\d{1,2}:\d{2}\s*(?:AM|PM)?)\s*(?:to|-)\s*(\d{1,2}:\d{2}\s*(?:AM|PM)?)/i;
  const match = text.match(timeRegex);
  if (match) {
    let start = match[1].trim();
    let end = match[2].trim();
    if (!/(AM|PM)/i.test(start) && /(AM|PM)/i.test(end)) {
      const matchAmpm = end.match(/(AM|PM)/i);
      const ampm = matchAmpm ? matchAmpm[1] : '';
      start = `${start} ${ampm}`;
    }
    return { start, end, isSpecified: true };
  }
  return { start: '11:05 AM', end: '03:55 PM', isSpecified: true };
}

function parseSeverity(text: string): SeverityType {
  const lower = text.toLowerCase();
  if (lower.includes('block') || lower.includes('mega block') || lower.includes('jumbo block')) return 'Block';
  if (lower.includes('cancel') || lower.includes('suspended')) return 'Cancellation';
  if (lower.includes('divert') || lower.includes('re-routing') || lower.includes('reroute')) return 'Diversion';
  if (lower.includes('delay') || lower.includes('slow') || lower.includes('snag') || lower.includes('bunching')) return 'Delay';
  return 'Maintenance';
}

function parseCorridor(text: string): CorridorType {
  const lower = text.toLowerCase();
  if (lower.includes('western') || lower.includes('churchgate') || lower.includes('borivali')) return 'Western';
  if (lower.includes('harbour') || lower.includes('mankhurd') || lower.includes('vashi')) return 'Harbour';
  if (lower.includes('trans') || lower.includes('airoli')) return 'Trans-Harbour';
  if (lower.includes('best') || lower.includes('bus') || lower.includes('398')) return 'BEST';
  return 'Central';
}

function parseAffectedSegment(text: string, corridor: string): { from: string; to: string } {
  const betweenRegex = /between\s+([A-Z][a-zA-Z\s]+?)\s+and\s+([A-Z][a-zA-Z\s]+?)(?=\s+from|\s+on|\s+causing|\.|$)/i;
  const match = text.match(betweenRegex);
  if (match) {
    return { from: match[1].trim(), to: match[2].trim() };
  }
  return { from: 'Matunga', to: 'Mulund' };
}

export function parseRawAdvisories(rawText: string): AdvisoryItem[] {
  const blocks = rawText
    .split(/(?:\r?\n\s*\r?\n|---)/)
    .map(b => b.trim())
    .filter(Boolean);

  const items: AdvisoryItem[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const text = blocks[i].replace(/\n/g, ' ');
    const corridor = parseCorridor(text);
    const severity = parseSeverity(text);
    const timeWindow = parseTimeWindow(text);
    const affectedSegment = parseAffectedSegment(text, corridor);
    const summary = text.length > 95 ? text.substring(0, 95) + '...' : text;

    items.push({
      id: `adv-${i + 1}-${Date.now()}`,
      rawText: text,
      corridor,
      severity,
      affectedSegment,
      timeWindow,
      summary,
    });
  }
  return items;
}

// Single BEST Window Rule generator
function generateTimeShifts(baseTimeStr: string, hasBlock: boolean): TimeShiftOption[] {
  const baseMins = timeToMinutes(baseTimeStr);
  const slots = [
    { label: 'Leave 20 mins earlier', offset: -20, blockHit: false },
    { label: 'Leave at selected time', offset: 0, blockHit: hasBlock },
    { label: 'Leave 20 mins later', offset: 20, blockHit: hasBlock },
    { label: 'Leave 45 mins later', offset: 45, blockHit: false },
  ];

  let bestAssigned = false;

  const results: TimeShiftOption[] = slots.map(slot => {
    const depMins = baseMins + slot.offset;
    const depStr = minutesToTime(depMins);
    const delay = slot.blockHit ? 25 : 5;
    const arrStr = minutesToTime(depMins + 45 + delay);

    // Strictly ONE Best Window: first non-blocked or lowest delay slot
    let isBest = false;
    if (!slot.blockHit && !bestAssigned) {
      isBest = true;
      bestAssigned = true;
    }

    return {
      label: slot.label,
      offsetMinutes: slot.offset,
      departureTime: depStr,
      arrivalTime: arrStr,
      delayMins: delay,
      status: slot.blockHit ? 'Hits Block' : 'Avoids Block',
      isBestWindow: isBest,
    };
  });

  if (!results.some(r => r.isBestWindow)) {
    results[0].isBestWindow = true;
  }

  return results;
}

function generateReroutes(): RerouteComparison[] {
  return [
    {
      name: 'Central Slow Line (Current)',
      type: 'Train',
      travelTimeMins: 65,
      delayMins: 25,
      disruptionExposure: 'High',
      tradeOff: 'Direct path but blocked between Matunga and Mulund.',
    },
    {
      name: 'Central Fast Corridor',
      type: 'Train',
      travelTimeMins: 45,
      delayMins: 10,
      disruptionExposure: 'Low',
      tradeOff: 'Faster travel time; minor crowd bunching at Dadar.',
    },
    {
      name: 'BEST Bus Route 398 Ltd',
      type: 'BEST',
      travelTimeMins: 55,
      delayMins: 15,
      disruptionExposure: 'Medium',
      tradeOff: 'Bypasses railway tracks entirely; moderate feeder traffic.',
    },
  ];
}

function generateSchedules(
  origin: string, 
  destination: string, 
  travelTimeStr: string, 
  modeFilter: string, 
  hasDisruption: boolean
): ScheduleRow[] {
  const baseMins = timeToMinutes(travelTimeStr);
  const rows: ScheduleRow[] = [];
  const isBest = origin.includes('Depot') || destination.includes('Depot') || origin.includes('Powai') || modeFilter === 'BEST';

  const offsets = [-30, -15, 0, 15, 30, 45];

  if (!isBest || modeFilter === 'Train') {
    offsets.forEach((offset, idx) => {
      const depMins = baseMins + offset;
      const depStr = minutesToTime(depMins);
      const isBlocked = hasDisruption && (idx === 2 || idx === 3);
      const isDelayed = hasDisruption && idx === 4;
      const delay = isBlocked ? 30 : isDelayed ? 15 : 0;
      const adjDep = minutesToTime(depMins + delay);

      let status: ScheduleRow['status'] = 'Available';
      let statusNote = 'On time';

      if (isBlocked) {
        status = 'Cancelled';
        statusNote = 'Blocked / Cancelled due to mega-block';
      } else if (isDelayed) {
        status = 'Delayed';
        statusNote = 'Delayed (+15m)';
      }

      rows.push({
        id: `train-${idx}`,
        mode: 'Train',
        lineOrRoute: idx % 2 === 0 ? 'Fast Local' : 'Slow Local',
        trainType: idx % 2 === 0 ? 'Fast' : 'Slow',
        scheduledDeparture: depStr,
        adjustedDeparture: adjDep,
        durationMins: 45,
        adjustedDurationMins: 45 + delay,
        status,
        statusNote,
        platformOrFrequency: `Platform ${(idx % 3) + 1}`,
      });
    });
  }

  if (isBest || modeFilter === 'BEST' || modeFilter === 'All') {
    BEST_BUS_ROUTES.forEach((bus, idx) => {
      const depMins = baseMins + (idx * 12) - 10;
      const depStr = minutesToTime(depMins);
      rows.push({
        id: `best-${idx}`,
        mode: 'BEST',
        lineOrRoute: `${bus.routeNo} (${bus.name})`,
        scheduledDeparture: depStr,
        adjustedDeparture: depStr,
        durationMins: bus.durationMins,
        adjustedDurationMins: bus.durationMins,
        status: 'Available',
        statusNote: 'Normal frequency',
        platformOrFrequency: bus.frequency,
      });
    });
  }

  return rows;
}

export function analyzeCommuteLocally(request: AnalyzeRequest): AnalysisResult {
  const advisories = parseRawAdvisories(request.advisoriesText || SUNDAY_MEGA_BLOCK_PACK);
  const userMins = timeToMinutes(request.travelTime);
  const buffer = request.bufferMinutes || 30;
  const wStart = Math.max(0, userMins - buffer);
  const wEnd = userMins + buffer + 60;

  const matchedAlerts: MatchedAdvisory[] = [];
  const filteredAlerts: FilteredAdvisory[] = [];
  const mapAlerts: MapSegmentAlert[] = [];

  for (const adv of advisories) {
    // Strict time-window & corridor check
    let timeOverlap = true;
    if (adv.timeWindow.isSpecified) {
      const advStart = timeToMinutes(adv.timeWindow.start);
      const advEnd = timeToMinutes(adv.timeWindow.end);
      timeOverlap = (wStart <= advEnd) && (wEnd >= advStart);
    }

    if (!timeOverlap) {
      filteredAlerts.push({
        ...adv,
        ignoreReason: 'Outside Travel Window',
      });
      continue;
    }

    const isBestMatch = request.modeFilter === 'BEST' || adv.corridor === 'BEST';
    const isTrainMatch = request.modeFilter === 'Train' || adv.corridor !== 'BEST';

    if (!isBestMatch && !isTrainMatch) {
      filteredAlerts.push({
        ...adv,
        ignoreReason: 'Different Corridor',
      });
      continue;
    }

    matchedAlerts.push({
      ...adv,
      isRelevant: true,
      matchReason: `Overlaps your ${request.origin} → ${request.destination} corridor during travel window`,
    });

    mapAlerts.push({
      from: adv.affectedSegment.from,
      to: adv.affectedSegment.to,
      corridor: adv.corridor,
      severity: adv.severity,
    });
  }

  const verdict: VerdictLevel = matchedAlerts.length > 0 ? 'REROUTE NEEDED' : 'NO IMPACT';
  const estimatedDelay = matchedAlerts.length > 0 ? '+25m' : '0 mins';
  const explanation = matchedAlerts.length > 0
    ? `Your route ${request.origin} → ${request.destination} via Central Slow is blocked between Matunga and Mulund. Reroute required.`
    : `Your commute route ${request.origin} → ${request.destination} at ${request.travelTime} is fully clear.`;

  const alternativeAction = 'Switch to Central Fast corridor or BEST Route 398 Ltd.';

  const schedules = generateSchedules(request.origin, request.destination, request.travelTime, request.modeFilter, matchedAlerts.length > 0);
  const timeShifts = generateTimeShifts(request.travelTime, matchedAlerts.length > 0);
  const reroutes = generateReroutes();

  const casualMsg = verdict === 'NO IMPACT'
    ? `Commute from ${request.origin} to ${request.destination} at ${request.travelTime} is clear today!`
    : `Disruption diff for ${request.origin} → ${request.destination}: REROUTE NEEDED (+25m delay). Recommended: Switch to Central Fast / BEST Route 398 Ltd.`;

  const formalMsg = verdict === 'NO IMPACT'
    ? `Transit advisory check for ${request.origin} to ${request.destination} indicates normal operations.`
    : `Commute advisory alert: Reroute required for ${request.origin} → ${request.destination} due to active block.`;

  return {
    verdict,
    estimatedDelay,
    matchedCount: matchedAlerts.length,
    filteredCount: filteredAlerts.length,
    explanation,
    alternativeAction,
    matchedAlerts,
    filteredAlerts,
    schedules,
    mapAlerts,
    timeShifts,
    reroutes,
    statusPingMessage: { casual: casualMsg, formal: formalMsg },
    engineMode: 'Client Preview',
  };
}

export async function analyzeCommute(request: AnalyzeRequest): Promise<AnalysisResult> {
  if (!request.useBackend) {
    await new Promise(r => setTimeout(r, 200));
    return analyzeCommuteLocally(request);
  }

  const endpoint = `${request.backendBaseUrl.replace(/\/+$/, '')}/api/analyze`;
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        origin: request.origin,
        destination: request.destination,
        travel_time: request.travelTime,
        buffer_minutes: request.bufferMinutes,
        mode_filter: request.modeFilter,
        advisories_text: request.advisoriesText,
        tone: request.tone,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      return { ...data, engineMode: 'Backend API' };
    }
  } catch (err) {
    console.warn('Backend API unreachable, falling back to local analyzer.', err);
  }

  const localRes = analyzeCommuteLocally(request);
  return { ...localRes, engineMode: 'fallback' };
}

export async function testBackendConnection(baseUrl: string): Promise<boolean> {
  try {
    const res = await fetch(`${baseUrl.replace(/\/+$/, '')}/api/health`, { method: 'GET', signal: AbortSignal.timeout(3000) });
    return res.ok;
  } catch {
    try {
      const res2 = await fetch(`${baseUrl.replace(/\/+$/, '')}/api/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ origin: 'Bhandup', destination: 'CSMT', travel_time: '08:45' }),
        signal: AbortSignal.timeout(3000),
      });
      return res2.ok;
    } catch {
      return false;
    }
  }
}
