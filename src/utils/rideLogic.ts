import {
  DEFAULT_CAMPUS_DOMAINS,
  DEFAULT_MATCH_WINDOW_MINUTES,
} from '../constants/destinations';
import type {
  CreateRideFormValues,
  Ride,
  RideFilterParams,
  RideMatchResult,
} from '../types/ride';

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

/**
 * Formats a Date into ISO 8601 with explicit local timezone offset (e.g. +05:30 or Z).
 */
export function formatDateToIsoWithTimezone(date: Date): string {
  if (Number.isNaN(date.getTime())) {
    throw new Error('Invalid date provided for ISO conversion.');
  }

  const year = date.getFullYear();
  const month = pad2(date.getMonth() + 1);
  const day = pad2(date.getDate());
  const hours = pad2(date.getHours());
  const minutes = pad2(date.getMinutes());
  const seconds = pad2(date.getSeconds());

  // getTimezoneOffset() is negative ahead of UTC (e.g. -330 for IST +05:30)
  const offsetMinutes = -date.getTimezoneOffset();
  if (offsetMinutes === 0) {
    return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}Z`;
  }

  const sign = offsetMinutes >= 0 ? '+' : '-';
  const absOffset = Math.abs(offsetMinutes);
  const offsetHours = pad2(Math.floor(absOffset / 60));
  const offsetMins = pad2(absOffset % 60);

  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}${sign}${offsetHours}:${offsetMins}`;
}

/**
 * Converts local YYYY-MM-DD and HH:mm strings into ISO 8601 with timezone info.
 */
export function toIsoWithTimezone(dateStr: string, timeStr: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    throw new Error('Date must be in YYYY-MM-DD format.');
  }
  if (!/^\d{2}:\d{2}(:\d{2})?$/.test(timeStr)) {
    throw new Error('Time must be in HH:mm format.');
  }

  const [year, month, day] = dateStr.split('-').map(Number);
  const timeParts = timeStr.split(':').map(Number);
  const hours = timeParts[0];
  const minutes = timeParts[1];
  const seconds = timeParts[2] ?? 0;

  const localDate = new Date(year, month - 1, day, hours, minutes, seconds, 0);
  if (
    localDate.getFullYear() !== year ||
    localDate.getMonth() !== month - 1 ||
    localDate.getDate() !== day
  ) {
    throw new Error('Calendar date is invalid.');
  }

  return formatDateToIsoWithTimezone(localDate);
}

/**
 * Calculates estimated fare per person when splitting the total cab/auto fare
 * across the ride creator and all available co-passenger seats.
 */
export function getTotalTravelerSlots(availableSeats: number): number {
  const safeSeats = Number.isFinite(availableSeats) && availableSeats > 0 ? Math.floor(availableSeats) : 0;
  return safeSeats + 1;
}

export function calculateFarePerPerson(estimatedTotalFare: number, availableSeats: number): number {
  if (!Number.isFinite(estimatedTotalFare) || estimatedTotalFare <= 0) {
    return 0;
  }
  const totalTravelers = getTotalTravelerSlots(availableSeats);
  return Math.round(estimatedTotalFare / totalTravelers);
}

/**
 * Checks whether a ride's departureTime falls within ±windowMinutes (default 30 min)
 * of the target departureTime ISO string.
 */
export function isWithinDepartureWindow(
  rideIso: string,
  targetIso: string,
  windowMinutes = DEFAULT_MATCH_WINDOW_MINUTES
): { matches: boolean; deltaMinutes: number } {
  const rideMs = Date.parse(rideIso);
  const targetMs = Date.parse(targetIso);

  if (Number.isNaN(rideMs) || Number.isNaN(targetMs)) {
    return { matches: false, deltaMinutes: Number.POSITIVE_INFINITY };
  }

  const deltaMinutes = Math.round((rideMs - targetMs) / 60000);
  return {
    matches: Math.abs(deltaMinutes) <= windowMinutes,
    deltaMinutes,
  };
}

export function formatDepartureDelta(deltaMinutes: number): string {
  if (deltaMinutes === 0) {
    return 'Exact time match';
  }
  const abs = Math.abs(deltaMinutes);
  return deltaMinutes < 0 ? `${abs} min earlier` : `${abs} min later`;
}

function normalizeLocation(value: string): string {
  return value.trim().toLowerCase();
}

/**
 * Filters rides by pickup, destination, and ±30-minute departure window,
 * sorting closest departure time first when a target departureTime is supplied.
 */
export function filterAndMatchRides(
  rides: Ride[],
  filters: RideFilterParams,
  windowMinutes = DEFAULT_MATCH_WINDOW_MINUTES
): RideMatchResult[] {
  const pickupQuery = filters.pickup ? normalizeLocation(filters.pickup) : '';
  const destinationQuery = filters.destination ? normalizeLocation(filters.destination) : '';
  const targetTime = filters.departureTime?.trim() || '';

  const matched: RideMatchResult[] = [];

  for (const ride of rides) {
    if (pickupQuery && !normalizeLocation(ride.pickup).includes(pickupQuery)) {
      continue;
    }
    if (destinationQuery && !normalizeLocation(ride.destination).includes(destinationQuery)) {
      continue;
    }

    let deltaMinutes: number | null = null;
    let matchLabel: string | null = null;

    if (targetTime) {
      const check = isWithinDepartureWindow(ride.departureTime, targetTime, windowMinutes);
      if (!check.matches) {
        continue;
      }
      deltaMinutes = check.deltaMinutes;
      matchLabel = formatDepartureDelta(check.deltaMinutes);
    }

    matched.push({
      ride,
      deltaMinutes,
      matchLabel,
      farePerPerson: calculateFarePerPerson(ride.estimatedFare, ride.availableSeats),
    });
  }

  matched.sort((a, b) => {
    if (a.deltaMinutes !== null && b.deltaMinutes !== null) {
      const diff = Math.abs(a.deltaMinutes) - Math.abs(b.deltaMinutes);
      if (diff !== 0) return diff;
    }
    return Date.parse(a.ride.departureTime) - Date.parse(b.ride.departureTime);
  });

  return matched;
}

export function validateCreateRideInput(values: CreateRideFormValues): Record<string, string> {
  const errors: Record<string, string> = {};

  const pickup = values.pickup.trim();
  const destination = values.destination.trim();

  if (!pickup) {
    errors.pickup = 'Enter a pickup location.';
  } else if (pickup.length < 2) {
    errors.pickup = 'Pickup location must be at least 2 characters.';
  }

  if (!destination) {
    errors.destination = 'Enter a destination.';
  } else if (destination.length < 2) {
    errors.destination = 'Destination must be at least 2 characters.';
  }

  if (pickup && destination && pickup.toLowerCase() === destination.toLowerCase()) {
    errors.destination = 'Destination must be different from pickup location.';
  }

  if (!values.departureDate) {
    errors.departureDate = 'Select a departure date.';
  }

  if (!values.departureTime) {
    errors.departureTime = 'Select a departure time.';
  }

  if (values.departureDate && values.departureTime) {
    try {
      toIsoWithTimezone(values.departureDate, values.departureTime);
    } catch {
      errors.departureTime = 'Enter a valid departure date and time.';
    }
  }

  const seats = Number(values.availableSeats);
  if (!values.availableSeats.trim()) {
    errors.availableSeats = 'Enter available seats.';
  } else if (!Number.isInteger(seats) || seats < 1 || seats > 6) {
    errors.availableSeats = 'Available seats must be a whole number from 1 to 6.';
  }

  const fare = Number(values.estimatedFare);
  if (!values.estimatedFare.trim()) {
    errors.estimatedFare = 'Enter estimated total fare.';
  } else if (!Number.isFinite(fare) || fare <= 0 || fare > 50000) {
    errors.estimatedFare = 'Estimated total fare must be between ₹1 and ₹50,000.';
  }

  return errors;
}

export function getAllowedCampusDomains(rawEnvDomains?: string): string[] {
  if (!rawEnvDomains || !rawEnvDomains.trim()) {
    return DEFAULT_CAMPUS_DOMAINS;
  }
  const parsed = rawEnvDomains
    .split(',')
    .map((d) => d.trim().toLowerCase().replace(/^@/, ''))
    .filter(Boolean);
  return parsed.length > 0 ? parsed : DEFAULT_CAMPUS_DOMAINS;
}

export function validateCampusEmail(
  email: string,
  allowedDomains: string[] = DEFAULT_CAMPUS_DOMAINS
): { valid: boolean; error?: string } {
  const trimmed = email.trim().toLowerCase();
  if (!trimmed) {
    return { valid: false, error: 'Campus email address is required.' };
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(trimmed)) {
    return { valid: false, error: 'Enter a valid email address.' };
  }

  const domain = trimmed.split('@')[1];
  const matchesDomain = allowedDomains.some(
    (allowed) => domain === allowed || domain.endsWith(`.${allowed}`)
  );

  if (!matchesDomain) {
    return {
      valid: false,
      error: `Use an accredited university email (${allowedDomains.map((d) => `@${d}`).join(', ')}).`,
    };
  }

  return { valid: true };
}

export function formatReadableDateTime(isoString: string): {
  dateLabel: string;
  timeLabel: string;
  tzLabel: string;
} {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return {
      dateLabel: 'Invalid date',
      timeLabel: '--:--',
      tzLabel: '',
    };
  }

  const dateLabel = new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);

  const timeLabel = new Intl.DateTimeFormat('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date);

  const tzMatch = isoString.match(/([+-]\d{2}:\d{2}|Z)$/);
  const tzLabel = tzMatch ? (tzMatch[1] === 'Z' ? 'UTC' : `UTC${tzMatch[1]}`) : '';

  return { dateLabel, timeLabel, tzLabel };
}

export function getTodayDateInputValue(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = pad2(now.getMonth() + 1);
  const day = pad2(now.getDate());
  return `${year}-${month}-${day}`;
}

export function getDefaultTimeInputValue(now: Date = new Date()): string {
  const future = new Date(now.getTime() + 60 * 60 * 1000);
  const minutes = future.getMinutes();
  const roundedMinutes = minutes < 30 ? '30' : '00';
  const adjusted =
    minutes < 30 ? future : new Date(future.getTime() + (60 - minutes) * 60 * 1000);
  return `${pad2(adjusted.getHours())}:${roundedMinutes}`;
}
