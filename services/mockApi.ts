import { CarType, Location, TripDetails } from '../types';
import { PRICING_CONFIG } from '../constants';

// Simple distance calculation (Euclidean for demo, not real Geo)
const calculateDistance = (a: Location, b: Location): number => {
  const dx = a.lat - b.lat;
  const dy = a.lng - b.lng;
  // Rough conversion to KM (lat/lng degree approx 111km)
  return Math.sqrt(dx * dx + dy * dy) * 111;
};

export const estimateTrip = (
  pickup: Location,
  dropoff: Location,
  carType: CarType,
  coRiderCount: number,
  userPreferences: string[] = []
): TripDetails => {
  const distanceKm = calculateDistance(pickup, dropoff);
  
  // Calculate "Standard App" price (like Grab/Be)
  let rawPrice = PRICING_CONFIG.baseFare + (distanceKm * PRICING_CONFIG.perKm);

  // Apply Car Type Multiplier
  if (carType === CarType.SEVEN_SEAT) {
    rawPrice *= PRICING_CONFIG.sevenSeatMultiplier;
  }

  const roundedFullFare = Math.ceil(rawPrice / 1000) * 1000;

  // Calculate Split: User (1) + coRiderCount
  const totalPeople = coRiderCount + 1;
  const splitFare = Math.ceil(roundedFullFare / totalPeople);

  return {
    id: `TRIP-${Date.now()}`,
    pickup,
    dropoff,
    carType,
    coRiderCount,
    fullFare: roundedFullFare,
    splitFare: splitFare,
    estimatedTime: Math.ceil(distanceKm * 3) + 5, // Mock time
    userPreferences,
  };
};

export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
};