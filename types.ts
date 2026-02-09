export enum RideStatus {
  IDLE = 'IDLE',
  CONSENT = 'CONSENT',
  REQUESTING = 'REQUESTING',
  MATCHING = 'MATCHING',
  MATCHED = 'MATCHED', // Co-rider found
  IN_PROGRESS = 'IN_PROGRESS', // Ride booked via external app
  COMPLETED = 'COMPLETED',
}

export enum CarType {
  FOUR_SEAT = '4_SEAT',
  SEVEN_SEAT = '7_SEAT',
}

export interface Location {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
}

export interface CoRider {
  id: string;
  name: string;
  photoUrl: string;
  trustScore: number; // 0-100
  recentTrips: number;
  preferences: string[]; // e.g., "Quiet", "No Smoking"
}

export interface TripDetails {
  id: string;
  pickup: Location;
  dropoff: Location;
  carType: CarType;
  coRiderCount: number; // Number of people sharing with the user
  fullFare: number; // The cost on Grab/Be
  splitFare: number; // The cost per person
  estimatedTime: number; // minutes
  userPreferences: string[]; // User's selected preferences
  coRiderLocation?: Location; // Location of the matched co-rider
}

export interface SafetyAlert {
  type: 'SOS' | 'SHARE_RIDE' | 'MASKED_CALL';
  timestamp: number;
}