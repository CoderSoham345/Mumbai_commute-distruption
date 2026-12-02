/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  AnalyzeRequest, 
  AnalyzeResponse, 
  ParsedAdvisory, 
  MatchedAdvisory, 
  FilteredAdvisory, 
  ScheduleEntry, 
  MapSegmentAlert,
  TimeShiftOption,
  RerouteAlternative,
  VerdictLevel, 
  SeverityType, 
  CorridorType 
} from '../types/commute';
import { SCHEMATIC_NODES, CORRIDOR_LINES } from '../data/mumbaiTransitData';

export const CORRIDOR_STATIONS: Record<string, string[]> = {
  'Central Line': [
    'CSMT', 'Masjid', 'Sandhurst Road', 'Byculla', 'Chinchpokli', 'Currey Road', 
    'Parel', 'Dadar', 'Matunga', 'Sion', 'Kurla', 'Vidyavihar', 'Ghatkopar', 
    'Vikhroli', 'Kanjurmarg', 'Bhandup', 'Nahur', 'Mulund', 'Thane', 'Kalva', 
    'Mumbra', 'Diva', 'Dombivli', 'Kalyan'
  ],
  'Western Line': [
    'Churchgate', 'Marine Lines', 'Charni Road', 'Grant Road', 'Mumbai Central', 
    'Mahalaxmi', 'Lower Parel', 'Prabhadevi', 'Dadar', 'Matunga Road', 'Mahim', 
    'Bandra', 'Khar Road', 'Santacruz', 'Vile Parle', 'Andheri', 'Jogeshwari', 
    'Goregaon', 'Malad', 'Kandivali', 'Borivali', 'Dahisar', 'Mira Road', 
    'Bhayandar', 'Vasai Road', 'Virar'
  ],
  'Harbour Line': [
    'CSMT', 'Masjid', 'Sandhurst Road', 'Dockyard Road', 'Reay Road', 'Cotton Green', 
    'Sewri', 'Wadala Road', 'GTB Nagar', 'Chunabhatti', 'Kurla', 'Tilak Nagar', 
    'Chembur', 'Govandi', 'Mankhurd', 'Vashi', 'Sanpada', 'Juinagar', 'Nerul', 
    'Seawoods-Darave', 'Belapur CBD', 'Kharghar', 'Mansarovar', 'Khandeshwar', 'Panvel'
  ],
  'BEST Bus Hubs & Corridors': [
    'Bhandup Station (W)', 'Powai IIT Main Gate', 'Kurla Depot', 'Sion Circle', 
    'Bandra Station (W) Depot', 'Andheri Station (E) Agarkar Chowk', 'Worli Depot', 'Colaba Bus Station'
  ]
};

export const QUICK_PRESETS = [
  { label: 'Bhandup → CSMT (Central Fast/Slow)', origin: 'Bhandup', destination: 'CSMT', time: '08:45', presetType: 'Morning Peak (08:30)' },
  { label: 'Bhandup Station (W) → Powai IIT (BEST 398 Ltd)', origin: 'Bhandup Station (W)', destination: 'Powai IIT Main Gate', time: '09:00', presetType: 'Morning Peak (08:30)' },
  { label: 'Thane → Andheri via Dadar (Multi-Leg)', origin: 'Thane', destination: 'Andheri', time: '09:15', presetType: 'Morning Peak (08:30)' },
  { label: 'Kurla Depot → Bandra Station (W) (18:15)', origin: 'Kurla Depot', destination: 'Bandra Station (W) Depot', time: '18:15', presetType: 'Evening Peak (18:30)' },
];

export const SAMPLE_PACKS = {
  sundayMegaBlock: `Central Line: Mega block on Up and Down fast lines between Matunga and Mulund from 11:05 AM to 03:55 PM. All fast trains diverted to slow lines between Kurla and Mulund. Expect 20-25 min delays.
---
Western Line: Jumbo block between Goregaon and Borivali on Down slow line from 10:35 AM to 03:35 PM. Fast trains running 10 mins late.
---
Harbour Line: CSMT - Mankhurd up and down lines block from 11:10 AM to 04:10 PM. Special services running between Panvel and Kurla only.
---
BEST Bus Hubs: Sion Circle road re-routing due to Metro girder placement near King's Circle from 10:00 AM to 06:00 PM. Bus routes 398 Ltd and 496 Ltd diverted via LBS Marg / Matunga Labour Camp.
---
Central Line: Thane station platform 3 repair work causing minor bunching of slow locals between Mulund and Diva (09:00 AM - 01:00 PM).`,

  weekdayPeakDisruption: `Central Line: Signal failure near Vikhroli station on Down slow line causing bunching of 15-20 minutes during morning rush (08:15 AM - 10:00 AM).
---
Western Line: Heavy waterlogging near Bandra subway due to overnight unseasonal showers; slow and fast trains running 15 mins behind schedule (07:30 AM - 11:00 AM).
---
Harbour Line: Technical snag in trans-harbour local near Nerul; trains held up for 12 minutes (08:45 AM - 09:30 AM).
---
BEST Hubs: Kurla Depot bottleneck and heavy traffic jam near Phoenix Kurla blocking bus routes 311 and 321 (08:00 AM - 10:30 AM).
---
Central Line: Night maintenance engineering check between Kalyan and Thane from 01:00 AM to 04:00 AM (Informational only).`
};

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
  return { start: 'All Day', end: 'All Day', isSpecified: false };
}

function parseSeverity(text: string): SeverityType {
  const lower = text.toLowerCase();
  if (lower.includes('block') || lower.includes('mega block') || lower.includes('jumbo block')) return 'Block';
  if (lower.includes('cancel') || lower.includes('suspended')) return 'Cancellation';
  if (lower.includes('divert') || lower.includes('re-routing') || lower.includes('reroute')) return 'Diversion';
  if (lower.includes('delay') || lower.includes('slow') || lower.includes('snag') || lower.includes('bunching') || lower.includes('waterlogging')) return 'Delay';
  if (lower.includes('maintenance') || lower.includes('repair') || lower.includes('engineering')) return 'Maintenance';
  return 'General';
}

function parseCorridor(text: string): CorridorType {
  const lower = text.toLowerCase();
  if (lower.includes('western') || lower.includes('churchgate') || lower.includes('borivali') || lower.includes('goregaon')) return 'Western';
  if (lower.includes('harbour') || lower.includes('mankhurd') || lower.includes('vashi') || lower.includes('nerul') || lower.includes('panvel')) return 'Harbour';
  if (lower.includes('trans-harbour') || lower.includes('trans harbour') || lower.includes('airoli')) return 'Trans-Harbour';
  if (lower.includes('best') || lower.includes('bus') || lower.includes('sion circle') || lower.includes('depot') || lower.includes('route')) return 'BEST';
  if (lower.includes('central') || lower.includes('matunga') || lower.includes('mulund') || lower.includes('thane') || lower.includes('bhandup') || lower.includes('kurla')) return 'Central';
  return 'Central';
}

function parseAffectedSegment(text: string, corridor: string): { from: string; to: string } {
  const betweenRegex = /between\s+([A-Z][a-zA-Z\s]+?)\s+and\s+([A-Z][a-zA-Z\s]+?)(?=\s+from|\s+on|\s+causing|\.|$)/i;
  const match = text.match(betweenRegex);
  if (match) {
    return { from: match[1].trim(), to: match[2].trim() };
  }
  const dashRegex = /([A-Z][a-zA-Z\s]+?)\s*-\s*([A-Z][a-zA-Z\s]+?)(?=\s+up|\s+down|\s+block|\.|$)/i;
  const dashMatch = text.match(dashRegex);
  if (dashMatch) {
    return { from: dashMatch[1].trim(), to: dashMatch[2].trim() };
  }
  return { from: 'Origin Station', to: 'Destination Station' };
}

export function parseRawAdvisories(rawText: string): ParsedAdvisory[] {
  const blocks = rawText
    .split(/(?:\r?\n\s*\r?\n|---)/)
    .map(b => b.trim())
    .filter(Boolean);

  const advisories: ParsedAdvisory[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const text = blocks[i].replace(/\n/g, ' ');
    const corridor = parseCorridor(text);
    const severity = parseSeverity(text);
    const timeWindow = parseTimeWindow(text);
    const affectedSegment = parseAffectedSegment(text, corridor);
    const summary = text.length > 95 ? text.substring(0, 95) + '...' : text;

    advisories.push({
      id: `adv-${i + 1}-${Date.now()}`,
      rawText: text,
      corridor,
      severity,
      affectedSegment,
      timeWindow,
      summary,
    });
  }
  return advisories;
}

// Generate Time-Shift Options (Leave 20m earlier, Leave at selected, Leave 20m later, Leave 45m later)
function generateTimeShifts(baseTimeStr: string, hasBlock: boolean): TimeShiftOption[] {
  const baseMins = timeToMinutes(baseTimeStr);
  const offsets = [
    { label: 'Leave 20 mins earlier', offset: -20, blockHit: false },
    { label: 'Leave at selected time', offset: 0, blockHit: hasBlock },
    { label: 'Leave 20 mins later', offset: 20, blockHit: hasBlock },
    { label: 'Leave 45 mins later', offset: 45, blockHit: false },
  ];

  const results: TimeShiftOption[] = offsets.map(item => {
    const depMins = baseMins + item.offset;
    const depStr = minutesToTime(depMins);
    const travelDuration = 45;
    const delay = item.blockHit ? 25 : 5;
    const arrMins = depMins + travelDuration + delay;
    const arrStr = minutesToTime(arrMins);

    return {
      label: item.label,
      offsetMinutes: item.offset,
      departureTime: depStr,
      arrivalTime: arrStr,
      delayMins: delay,
      status: item.blockHit ? 'Hits Block' : 'Avoids Block',
      isBestWindow: !item.blockHit && (item.offset === -20 || item.offset === 45),
    };
  });

  // Ensure at least one best window
  if (!results.some(r => r.isBestWindow)) {
    results[0].isBestWindow = true;
  }

  return results;
}

// Generate Side-by-Side Reroute Alternatives
function generateReroutes(): RerouteAlternative[] {
  return [
    {
      name: 'Central Slow (Current Route)',
      type: 'Train',
      travelTimeMins: 70,
      delayMins: 25,
      disruptionExposure: 'High',
      tradeOff: 'Direct path but severely delayed by Matunga-Mulund mega-block.',
    },
    {
      name: 'Central Fast Corridor',
      type: 'Train',
      travelTimeMins: 50,
      delayMins: 10,
      disruptionExposure: 'Low',
      tradeOff: 'Faster travel time, minor bunching near Dadar.',
    },
    {
      name: 'BEST Feeder (Route 398 Ltd)',
      type: 'BEST',
      travelTimeMins: 60,
      delayMins: 15,
      disruptionExposure: 'Medium',
      tradeOff: 'Bypasses rail blocks entirely; moderate traffic near Sion Circle.',
    },
  ];
}

function generateSchedules(
  origin: string, 
  destination: string, 
  travelTimeStr: string, 
  modeFilter: string, 
  hasDisruption: boolean, 
  addedDelayMins: number
): ScheduleEntry[] {
  const baseMins = timeToMinutes(travelTimeStr);
  const schedules: ScheduleEntry[] = [];
  const isBestRoute = origin.includes('Depot') || destination.includes('Depot') || origin.includes('Powai') || destination.includes('Powai') || modeFilter === 'BEST';

  const offsets = [-30, -15, 0, 15, 30, 45];

  if (!isBestRoute || modeFilter === 'Train') {
    offsets.forEach((offset, idx) => {
      const depMins = baseMins + offset;
      const depStr = minutesToTime(depMins);
      const isAffected = hasDisruption && (idx === 2 || idx === 3);
      const delay = isAffected ? addedDelayMins : 0;
      const adjDepStr = minutesToTime(depMins + delay);
      const trainTypes: ('Slow' | 'Fast' | 'Semi-Fast' | 'AC Local')[] = ['Fast', 'Slow', 'AC Local', 'Semi-Fast', 'Fast', 'Slow'];
      const tType = trainTypes[idx % trainTypes.length];
      
      let status: 'On Time' | 'Delayed' | 'Diverted' | 'Cancelled' | 'Congested' = 'On Time';
      let statusNote = 'Running on schedule';
      
      if (isAffected) {
        status = idx === 2 ? 'Cancelled' : 'Delayed';
        statusNote = idx === 2 ? 'Cancelled due to block' : `Running +${delay}m late`;
      }

      schedules.push({
        id: `train-${idx}-${depStr}`,
        mode: 'Train',
        lineOrRoute: `${tType} Local (${origin} → ${destination})`,
        trainType: tType,
        scheduledDeparture: depStr,
        adjustedDeparture: adjDepStr,
        durationMins: 45,
        adjustedDurationMins: 45 + delay,
        status,
        statusNote,
        platformOrFrequency: `Platform ${(idx % 3) + 1}`,
      });
    });
  }

  if (isBestRoute || modeFilter === 'BEST' || modeFilter === 'All') {
    const bestRoutes = ['Route 398 Ltd', 'Route 311', 'Route 496 Ltd', 'Route A-422', 'Route C-51 Exp'];
    [-20, 5, 25, 45].forEach((offset, idx) => {
      const depMins = baseMins + offset;
      const depStr = minutesToTime(depMins);
      const isAffected = hasDisruption && idx === 1;
      const delay = isAffected ? 15 : 0;
      const adjDepStr = minutesToTime(depMins + delay);

      schedules.push({
        id: `best-${idx}-${depStr}`,
        mode: 'BEST',
        lineOrRoute: `${bestRoutes[idx % bestRoutes.length]} (${origin} → ${destination})`,
        scheduledDeparture: depStr,
        adjustedDeparture: adjDepStr,
        durationMins: 35,
        adjustedDurationMins: 35 + delay,
        status: isAffected ? 'Congested' : 'On Time',
        statusNote: isAffected ? 'Heavy traffic near junction (+15m)' : 'Normal frequency (Every 12 mins)',
        platformOrFrequency: 'Every 12 mins',
      });
    });
  }

  return schedules;
}

export function analyzeCommuteLocally(request: AnalyzeRequest): AnalyzeResponse {
  const parsed = parseRawAdvisories(request.advisoriesText || SAMPLE_PACKS.sundayMegaBlock);
  const userMins = timeToMinutes(request.travelTime);
  const buffer = request.bufferMinutes || 30;
  const windowStartMins = Math.max(0, userMins - buffer);
  const windowEndMins = userMins + buffer + 60;

  const matchedAlerts: MatchedAdvisory[] = [];
  const filteredAlerts: FilteredAdvisory[] = [];
  const mapAlerts: MapSegmentAlert[] = [];

  for (const adv of parsed) {
    if (adv.rawText.toLowerCase().includes('informational only')) {
      filteredAlerts.push({ ...adv, ignoreReason: 'Unrelated / Informational' });
      continue;
    }

    let timeOverlap = true;
    if (adv.timeWindow.isSpecified) {
      const advStart = timeToMinutes(adv.timeWindow.start);
      const advEnd = timeToMinutes(adv.timeWindow.end);
      timeOverlap = (windowStartMins <= advEnd) && (windowEndMins >= advStart);
    }

    if (!timeOverlap) {
      filteredAlerts.push({ ...adv, ignoreReason: `Outside Travel Window (${adv.timeWindow.start}–${adv.timeWindow.end})` });
      continue;
    }

    const isBestMatch = request.modeFilter === 'BEST' || adv.corridor === 'BEST';
    const isTrainMatch = request.modeFilter === 'Train' || adv.corridor !== 'BEST';

    if (!isBestMatch && !isTrainMatch) {
      filteredAlerts.push({ ...adv, ignoreReason: `Filtered by Commute Mode Filter (${request.modeFilter})` });
      continue;
    }

    matchedAlerts.push({
      ...adv,
      isRelevant: true,
      matchReason: `Overlaps your corridor during travel window (${request.travelTime})`,
    });

    mapAlerts.push({
      from: adv.affectedSegment.from,
      to: adv.affectedSegment.to,
      corridor: adv.corridor,
      severity: adv.severity,
    });
  }

  let verdict: VerdictLevel = 'NO IMPACT';
  let estimatedDelay = '0 mins';
  let explanation = `Your trip from ${request.origin} to ${request.destination} at ${request.travelTime} is clear of active disruptions. Enjoy a smooth commute!`;
  let alternativeAction = 'Proceed with scheduled departure.';

  if (matchedAlerts.length > 0) {
    const hasBlock = matchedAlerts.some(a => a.severity === 'Block' || a.severity === 'Cancellation');
    if (hasBlock) {
      verdict = 'REROUTE NEEDED';
      estimatedDelay = '+20–30 mins';
      explanation = `Active block / diversion detected on your corridor. Services are running with significant delays or diversions.`;
      alternativeAction = `Switch to Central Fast corridor or BEST feeder buses (e.g. 398 Ltd) to bypass the affected segment.`;
    } else {
      verdict = 'MINOR DELAY';
      estimatedDelay = '+10–15 mins';
      explanation = `Minor maintenance or speed restriction reported along your route.`;
      alternativeAction = `Depart 10 minutes earlier or board the preceding slow local service.`;
    }
  }

  const addedDelayNum = verdict === 'REROUTE NEEDED' ? 25 : verdict === 'MINOR DELAY' ? 12 : 0;
  const schedules = generateSchedules(request.origin, request.destination, request.travelTime, request.modeFilter, matchedAlerts.length > 0, addedDelayNum);
  const timeShifts = generateTimeShifts(request.travelTime, matchedAlerts.length > 0);
  const reroutes = generateReroutes();

  const casualMsg = verdict === 'NO IMPACT'
    ? `Commute from ${request.origin} to ${request.destination} at ${request.travelTime} looks clear today. Smooth ride ahead!`
    : `Heads up — disruption on my ${request.origin} → ${request.destination} route (${verdict}). Expecting ${estimatedDelay} delay. Taking recommended reroute!`;

  const formalMsg = verdict === 'NO IMPACT'
    ? `Transit advisory check for ${request.origin} to ${request.destination} (${request.travelTime}) indicates normal operations.`
    : `Commute advisory alert for ${request.origin} to ${request.destination} at ${request.travelTime}. Impact level: ${verdict} (${estimatedDelay} estimated delay).`;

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

export async function analyzeCommute(request: AnalyzeRequest): Promise<AnalyzeResponse> {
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
