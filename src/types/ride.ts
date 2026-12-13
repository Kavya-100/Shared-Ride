export type AppRoute = 'home' | 'find' | 'create' | 'dashboard' | 'safety';

export type DestinationCategory = 'Campus' | 'Railway' | 'Airport';

export interface PopularDestination {
  id: string;
  name: string;
  shortName: string;
  category: DestinationCategory;
  code: string;
  area: string;
  distanceFromKiitKm: number;
  typicalTravelMinutes: number;
  pickupSpotHint: string;
}

export interface Ride {
  rideId: string;
  id?: string;
  pickup: string;
  destination: string;
  departureTime: string; // ISO 8601 with timezone offset
  availableSeats: number;
  estimatedFare: number;
  createdBy?: string;
  creatorEmail?: string;
  createdAt?: string;
  notes?: string;
}

export interface CreateRidePayload {
  pickup: string;
  destination: string;
  departureTime: string; // ISO 8601 with timezone
  availableSeats: number;
  estimatedFare: number;
}

export interface CreateRideFormValues {
  pickup: string;
  destination: string;
  departureDate: string; // YYYY-MM-DD
  departureTime: string; // HH:mm
  availableSeats: string;
  estimatedFare: string;
}

export interface RideFilterParams {
  pickup?: string;
  destination?: string;
  departureTime?: string; // ISO 8601 with timezone or empty
}

export interface RideMatchResult {
  ride: Ride;
  deltaMinutes: number | null;
  matchLabel: string | null;
  farePerPerson: number;
}

export interface CampusUser {
  sub: string;
  email: string;
  name?: string;
  emailVerified?: boolean;
}

export interface CognitoSession {
  idToken: string;
  accessToken: string;
  refreshToken?: string;
  expiresAt: number;
  user: CampusUser;
}

export type ToastVariant = 'success' | 'error' | 'info' | 'warning';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}

export interface SafetyReportDraft {
  category:
    | 'route-deviation'
    | 'conduct'
    | 'vehicle-condition'
    | 'fare-dispute'
    | 'other';
  rideReference: string;
  incidentDateTime: string;
  description: string;
}
