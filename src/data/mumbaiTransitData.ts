/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MapNode, CorridorType } from '../types/commute';

export const SCHEMATIC_NODES: MapNode[] = [
  // Central Line (Blue)
  { id: 'CSMT', name: 'CSMT', corridors: ['Central', 'Harbour'], x: 150, y: 750, isTransfer: true },
  { id: 'Byculla', name: 'Byculla', corridors: ['Central'], x: 200, y: 660 },
  { id: 'Dadar', name: 'Dadar', corridors: ['Central', 'Western'], x: 300, y: 500, isTransfer: true },
  { id: 'Matunga', name: 'Matunga', corridors: ['Central'], x: 330, y: 450 },
  { id: 'Sion', name: 'Sion', corridors: ['Central', 'BEST'], x: 370, y: 390, isTransfer: true },
  { id: 'Kurla', name: 'Kurla', corridors: ['Central', 'Harbour', 'BEST'], x: 430, y: 330, isTransfer: true },
  { id: 'Ghatkopar', name: 'Ghatkopar', corridors: ['Central'], x: 500, y: 270 },
  { id: 'Vikhroli', name: 'Vikhroli', corridors: ['Central'], x: 560, y: 220 },
  { id: 'Bhandup', name: 'Bhandup', corridors: ['Central', 'BEST'], x: 630, y: 170, isTransfer: true },
  { id: 'Mulund', name: 'Mulund', corridors: ['Central'], x: 690, y: 130 },
  { id: 'Thane', name: 'Thane', corridors: ['Central', 'Trans-Harbour'], x: 760, y: 90, isTransfer: true },
  { id: 'Kalyan', name: 'Kalyan', corridors: ['Central'], x: 880, y: 60 },

  // Western Line (Red/Pink)
  { id: 'Churchgate', name: 'Churchgate', corridors: ['Western'], x: 100, y: 720 },
  { id: 'Mumbai Central', name: 'Mumbai Central', corridors: ['Western'], x: 160, y: 610 },
  { id: 'Bandra', name: 'Bandra', corridors: ['Western', 'BEST'], x: 250, y: 380, isTransfer: true },
  { id: 'Andheri', name: 'Andheri', corridors: ['Western'], x: 380, y: 240 },
  { id: 'Borivali', name: 'Borivali', corridors: ['Western'], x: 520, y: 120 },
  { id: 'Virar', name: 'Virar', corridors: ['Western'], x: 640, y: 50 },

  // Harbour Line (Teal)
  { id: 'Wadala Road', name: 'Wadala Road', corridors: ['Harbour'], x: 320, y: 600 },
  { id: 'Chembur', name: 'Chembur', corridors: ['Harbour'], x: 480, y: 460 },
  { id: 'Mankhurd', name: 'Mankhurd', corridors: ['Harbour'], x: 580, y: 520 },
  { id: 'Vashi', name: 'Vashi', corridors: ['Harbour', 'Trans-Harbour'], x: 700, y: 560, isTransfer: true },
  { id: 'Panvel', name: 'Panvel', corridors: ['Harbour'], x: 850, y: 650 },

  // BEST Bus Hubs (Amber)
  { id: 'Sion Circle', name: 'Sion Circle', corridors: ['BEST'], x: 390, y: 360 },
  { id: 'Kurla Depot', name: 'Kurla Depot', corridors: ['BEST'], x: 450, y: 300 },
  { id: 'Bandra Station (W) Depot', name: 'Bandra Station (W) Depot', corridors: ['BEST'], x: 220, y: 350 },
  { id: 'Powai IIT Main Gate', name: 'Powai IIT Main Gate', corridors: ['BEST'], x: 590, y: 180 },
];

export const CORRIDOR_LINES: { name: CorridorType; color: string; nodes: string[] }[] = [
  {
    name: 'Central',
    color: '#0284c7', // Sky blue
    nodes: ['CSMT', 'Byculla', 'Dadar', 'Matunga', 'Sion', 'Kurla', 'Ghatkopar', 'Vikhroli', 'Bhandup', 'Mulund', 'Thane', 'Kalyan']
  },
  {
    name: 'Western',
    color: '#e11d48', // Rose red
    nodes: ['Churchgate', 'Mumbai Central', 'Dadar', 'Bandra', 'Andheri', 'Borivali', 'Virar']
  },
  {
    name: 'Harbour',
    color: '#0d9488', // Teal
    nodes: ['CSMT', 'Wadala Road', 'Kurla', 'Chembur', 'Mankhurd', 'Vashi', 'Panvel']
  },
  {
    name: 'BEST',
    color: '#d97706', // Amber
    nodes: ['Bandra Station (W) Depot', 'Bandra', 'Sion Circle', 'Kurla Depot', 'Vikhroli', 'Powai IIT Main Gate']
  }
];
