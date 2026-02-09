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

  // Mock Co-rider location: Random offset within ~300-500m of pickup
  // This simulates the co-rider being nearby
  const offsetLat = (Math.random() - 0.5) * 0.005;
  const offsetLng = (Math.random() - 0.5) * 0.005;

  const coRiderLocation: Location = {
    id: 'corider-loc',
    name: 'Co-rider Location',
    address: 'Nearby',
    lat: pickup.lat + offsetLat,
    lng: pickup.lng + offsetLng
  };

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
    coRiderLocation,
  };
};

export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
};