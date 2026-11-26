import { WasteStreamItem } from './contaminationAuditor.ts';
import { Depot, SmartBin } from './routeOptimizer.ts';

export interface StreamPreset {
  id: string;
  name: string;
  description: string;
  items: WasteStreamItem[];
}

export const STREAM_PRESETS: StreamPreset[] = [
  {
    id: 'campus-clean',
    name: 'North Campus Single-Stream',
    description: 'Well-sorted academic building load with minor film-plastic contamination.',
    items: [
      { material: 'Cardboard', weightKg: 420 },
      { material: 'PET', weightKg: 185 },
      { material: 'HDPE', weightKg: 95 },
      { material: 'Aluminum', weightKg: 68 },
      { material: 'Glass', weightKg: 110 },
      { material: 'Compost', weightKg: 140 },
      { material: 'Film-Plastic', weightKg: 24 },
      { material: 'Food-Soiled-Paper', weightKg: 18 },
      { material: 'Mixed-Trash', weightKg: 30 }
    ]
  },
  {
    id: 'dorm-moveout',
    name: 'Residence Hall Move-Out Spike',
    description: 'High-contamination residential load with stray lithium batteries and e-waste.',
    items: [
      { material: 'Cardboard', weightKg: 310 },
      { material: 'PET', weightKg: 120 },
      { material: 'Aluminum', weightKg: 42 },
      { material: 'Compost', weightKg: 90 },
      { material: 'Film-Plastic', weightKg: 85 },
      { material: 'Styrofoam', weightKg: 65 },
      { material: 'Food-Soiled-Paper', weightKg: 70 },
      { material: 'Mixed-Trash', weightKg: 160 },
      { material: 'E-Waste', weightKg: 18 },
      { material: 'Battery', weightKg: 4.5 }
    ]
  },
  {
    id: 'downtown-mrf',
    name: 'Downtown Commercial Corridor',
    description: 'High-volume corrugated & aluminum stream from retail and dining blocks.',
    items: [
      { material: 'Cardboard', weightKg: 680 },
      { material: 'Aluminum', weightKg: 135 },
      { material: 'PET', weightKg: 210 },
      { material: 'HDPE', weightKg: 115 },
      { material: 'Glass', weightKg: 240 },
      { material: 'Compost', weightKg: 320 },
      { material: 'Film-Plastic', weightKg: 45 },
      { material: 'Food-Soiled-Paper', weightKg: 35 },
      { material: 'Mixed-Trash', weightKg: 40 }
    ]
  }
];

export const DEFAULT_DEPOT: Depot = {
  id: 'DEPOT-MRF',
  name: 'Central MRF & Transfer Hub',
  x: 1.2,
  y: 1.4
};

export const DEFAULT_DISTRICT_BINS: SmartBin[] = [
  { id: 'B-01', name: 'Union Quad North', zone: 'Campus Core', x: 2.4, y: 3.1, fillPct: 88, capacityKg: 240, contaminationRiskPct: 6 },
  { id: 'B-02', name: 'Engineering Hall', zone: 'Campus Core', x: 4.8, y: 2.2, fillPct: 42, capacityKg: 240, contaminationRiskPct: 4 },
  { id: 'B-03', name: 'BioSci Commons', zone: 'Campus Core', x: 6.1, y: 4.5, fillPct: 79, capacityKg: 300, contaminationRiskPct: 8 },
  { id: 'B-04', name: 'Oakridge Dorms East', zone: 'Residential', x: 8.7, y: 6.2, fillPct: 94, capacityKg: 360, contaminationRiskPct: 19 },
  { id: 'B-05', name: 'Oakridge Dorms West', zone: 'Residential', x: 7.5, y: 7.4, fillPct: 31, capacityKg: 360, contaminationRiskPct: 11 },
  { id: 'B-06', name: 'Transit Plaza', zone: 'Downtown', x: 5.3, y: 8.1, fillPct: 82, capacityKg: 280, contaminationRiskPct: 9 },
  { id: 'B-07', name: 'Market Street 4th', zone: 'Downtown', x: 3.2, y: 7.6, fillPct: 71, capacityKg: 280, contaminationRiskPct: 7 },
  { id: 'B-08', name: 'Civic Library', zone: 'Downtown', x: 1.8, y: 5.9, fillPct: 28, capacityKg: 220, contaminationRiskPct: 3 },
  { id: 'B-09', name: 'Athletics Complex', zone: 'West End', x: 0.9, y: 8.6, fillPct: 67, capacityKg: 320, contaminationRiskPct: 12 },
  { id: 'B-10', name: 'Riverfront Park', zone: 'West End', x: 9.2, y: 1.8, fillPct: 22, capacityKg: 240, contaminationRiskPct: 5 },
  { id: 'B-11', name: 'Innovation Annex', zone: 'Industrial', x: 6.9, y: 1.3, fillPct: 76, capacityKg: 300, contaminationRiskPct: 5 },
  { id: 'B-12', name: 'Dining Commissary', zone: 'Campus Core', x: 3.9, y: 5.2, fillPct: 91, capacityKg: 400, contaminationRiskPct: 14 }
];
