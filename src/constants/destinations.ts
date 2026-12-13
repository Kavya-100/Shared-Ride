import type { PopularDestination } from '../types/ride';

export const POPULAR_DESTINATIONS: PopularDestination[] = [
  {
    id: 'kiit-campus',
    name: 'KIIT Campus',
    shortName: 'KIIT Campus',
    category: 'Campus',
    code: 'KIIT',
    area: 'Patia, Bhubaneswar',
    distanceFromKiitKm: 0,
    typicalTravelMinutes: 5,
    pickupSpotHint: 'Campus 6 Main Gate / Rose Garden Transit Bay',
  },
  {
    id: 'bhubaneswar-railway',
    name: 'Bhubaneswar Railway Station',
    shortName: 'Bhubaneswar Stn',
    category: 'Railway',
    code: 'BBS',
    area: 'Master Canteen Square',
    distanceFromKiitKm: 13.5,
    typicalTravelMinutes: 32,
    pickupSpotHint: 'Platform 1 Main Porch / Prepaid Auto Stand',
  },
  {
    id: 'patia-railway',
    name: 'Patia Railway Station',
    shortName: 'Patia Stn',
    category: 'Railway',
    code: 'PTIA',
    area: 'Patia Station Road',
    distanceFromKiitKm: 3.8,
    typicalTravelMinutes: 12,
    pickupSpotHint: 'Station Approach Gate / KIIT Square',
  },
  {
    id: 'cuttack-railway',
    name: 'Cuttack Railway Station',
    shortName: 'Cuttack Stn',
    category: 'Railway',
    code: 'CTC',
    area: 'College Square, Cuttack',
    distanceFromKiitKm: 19.2,
    typicalTravelMinutes: 40,
    pickupSpotHint: 'Main Station Forecourt / NH-16 Exit',
  },
  {
    id: 'biju-patnaik-airport',
    name: 'Biju Patnaik International Airport',
    shortName: 'BBI Airport',
    category: 'Airport',
    code: 'BBI',
    area: 'Aerodrome Area, Bhubaneswar',
    distanceFromKiitKm: 16.4,
    typicalTravelMinutes: 35,
    pickupSpotHint: 'Terminal 1 Departure Drop-off / Arrivals Lane',
  },
];

export const DEFAULT_MATCH_WINDOW_MINUTES = 30;
export const DEFAULT_CAMPUS_DOMAINS = ['kiit.ac.in', 'edu', 'edu.in', 'ac.in'];
