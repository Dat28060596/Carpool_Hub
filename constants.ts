import { Location, CoRider } from './types';

// NOTE: Set your Google Maps API Key in your environment variables to enable the real map.
// If not set, the app will fallback to the simulated SVG map.
export const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY || '';

export const LOCATIONS: Location[] = [
  { id: '1', name: 'Bitexco Financial Tower', address: '2 Hai Trieu, Ben Nghe, D1', lat: 10.7716, lng: 106.7044 },
  { id: '2', name: 'Landmark 81', address: '720A Dien Bien Phu, Binh Thanh', lat: 10.7951, lng: 106.7218 },
  { id: '3', name: 'Tan Son Nhat Airport', address: 'Truong Son, Tan Binh', lat: 10.8185, lng: 106.6588 },
  { id: '4', name: 'Ben Thanh Market', address: 'Le Loi, Ben Thanh, D1', lat: 10.7725, lng: 106.6980 },
  { id: '5', name: 'Independence Palace', address: '135 Nam Ky Khoi Nghia, D1', lat: 10.7770, lng: 106.6953 },
];

export const MOCK_CO_RIDER: CoRider = {
  id: 'USER-999',
  name: 'Tran Minh Hieu',
  photoUrl: 'https://picsum.photos/id/64/100/100',
  trustScore: 98,
  recentTrips: 45,
  preferences: ['Talkative', 'Split Cash'],
};

export const PRICING_CONFIG = {
  baseFare: 15000, // Standard App base
  perKm: 13000, // Standard App per km
  sevenSeatMultiplier: 1.3, // 30% surcharge for 7-seat
  bookingFee: 0, // No fee for matching in this MVP
};

// Simulation Constants
export const MATCHING_TIME_MS = 3500; // Time to find a buddy
export const RIDE_DURATION_MS = 10000;