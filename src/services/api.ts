import type { CreateRidePayload, Ride, RideFilterParams } from '../types/ride';

export class ApiClientError extends Error {
  public readonly status?: number;
  public readonly code: 'MISSING_CONFIG' | 'NETWORK_ERROR' | 'HTTP_ERROR' | 'INVALID_RESPONSE';

  constructor(
    message: string,
    code: 'MISSING_CONFIG' | 'NETWORK_ERROR' | 'HTTP_ERROR' | 'INVALID_RESPONSE',
    status?: number
  ) {
    super(message);
    this.name = 'ApiClientError';
    this.code = code;
    this.status = status;
  }
}

export function getApiBaseUrl(): string {
  const raw =
    typeof import.meta !== 'undefined' && import.meta.env
      ? (import.meta.env.VITE_API_URL as string | undefined)
      : undefined;
  return (raw ?? '').trim().replace(/\/+$/, '');
}

export function isApiConfigured(): boolean {
  return getApiBaseUrl().length > 0;
}

function buildHeaders(idToken?: string, hasBody = false): HeadersInit {
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (hasBody) {
    headers['Content-Type'] = 'application/json';
  }
  if (idToken && idToken.trim()) {
    headers['Authorization'] = `Bearer ${idToken.trim()}`;
  }
  return headers;
}

function normalizeRideRecord(raw: Record<string, unknown>, fallbackIndex: number): Ride {
  const idValue =
    (typeof raw.rideId === 'string' && raw.rideId) ||
    (typeof raw.id === 'string' && raw.id) ||
    `ride-${fallbackIndex}`;

  return {
    rideId: idValue,
    id: typeof raw.id === 'string' ? raw.id : idValue,
    pickup: String(raw.pickup ?? ''),
    destination: String(raw.destination ?? ''),
    departureTime: String(raw.departureTime ?? ''),
    availableSeats: Number(raw.availableSeats ?? 0),
    estimatedFare: Number(raw.estimatedFare ?? 0),
    createdBy: typeof raw.createdBy === 'string' ? raw.createdBy : undefined,
    creatorEmail: typeof raw.creatorEmail === 'string' ? raw.creatorEmail : undefined,
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : undefined,
    notes: typeof raw.notes === 'string' ? raw.notes : undefined,
  };
}

function extractRidesArray(payload: unknown): Ride[] {
  if (Array.isArray(payload)) {
    return payload.map((item, idx) =>
      normalizeRideRecord((item ?? {}) as Record<string, unknown>, idx)
    );
  }
  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    if (Array.isArray(obj.rides)) {
      return obj.rides.map((item, idx) =>
        normalizeRideRecord((item ?? {}) as Record<string, unknown>, idx)
      );
    }
    if (Array.isArray(obj.items)) {
      return obj.items.map((item, idx) =>
        normalizeRideRecord((item ?? {}) as Record<string, unknown>, idx)
      );
    }
    if (Array.isArray(obj.data)) {
      return obj.data.map((item, idx) =>
        normalizeRideRecord((item ?? {}) as Record<string, unknown>, idx)
      );
    }
  }
  throw new ApiClientError(
    'Unexpected response format returned from GET /rides.',
    'INVALID_RESPONSE'
  );
}

export async function fetchRides(
  filters: RideFilterParams = {},
  idToken?: string
): Promise<Ride[]> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    throw new ApiClientError(
      'VITE_API_URL is not configured. Add your AWS API Gateway URL to .env to fetch live rides.',
      'MISSING_CONFIG'
    );
  }

  const query = new URLSearchParams();
  if (filters.pickup?.trim()) {
    query.set('pickup', filters.pickup.trim());
  }
  if (filters.destination?.trim()) {
    query.set('destination', filters.destination.trim());
  }
  if (filters.departureTime?.trim()) {
    query.set('departureTime', filters.departureTime.trim());
  }

  const queryString = query.toString();
  const endpoint = `${baseUrl}/rides${queryString ? `?${queryString}` : ''}`;

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'GET',
      headers: buildHeaders(idToken, false),
    });
  } catch (err) {
    throw new ApiClientError(
      err instanceof Error
        ? `Unable to reach rides API (${err.message}). Check CORS and network connectivity.`
        : 'Unable to reach rides API.',
      'NETWORK_ERROR'
    );
  }

  const rawText = await response.text();
  let parsed: unknown = null;
  if (rawText) {
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = null;
    }
  }

  if (!response.ok) {
    const serverMessage =
      parsed && typeof parsed === 'object' && 'message' in parsed
        ? String((parsed as Record<string, unknown>).message)
        : `API request failed with HTTP ${response.status}.`;
    throw new ApiClientError(serverMessage, 'HTTP_ERROR', response.status);
  }

  return extractRidesArray(parsed);
}

export async function createRide(
  payload: CreateRidePayload,
  idToken?: string
): Promise<Ride> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    throw new ApiClientError(
      'VITE_API_URL is not configured. Add your AWS API Gateway URL to .env to publish rides.',
      'MISSING_CONFIG'
    );
  }

  const endpoint = `${baseUrl}/rides`;

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: buildHeaders(idToken, true),
      body: JSON.stringify({
        pickup: payload.pickup.trim(),
        destination: payload.destination.trim(),
        departureTime: payload.departureTime,
        availableSeats: payload.availableSeats,
        estimatedFare: payload.estimatedFare,
      }),
    });
  } catch (err) {
    throw new ApiClientError(
      err instanceof Error
        ? `Unable to reach rides API (${err.message}). Check CORS and network connectivity.`
        : 'Unable to reach rides API.',
      'NETWORK_ERROR'
    );
  }

  const rawText = await response.text();
  let parsed: unknown = null;
  if (rawText) {
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = null;
    }
  }

  if (!response.ok) {
    const serverMessage =
      parsed && typeof parsed === 'object' && 'message' in parsed
        ? String((parsed as Record<string, unknown>).message)
        : `Creating ride failed with HTTP ${response.status}.`;
    throw new ApiClientError(serverMessage, 'HTTP_ERROR', response.status);
  }

  if (parsed && typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>;
    const candidate =
      obj.ride && typeof obj.ride === 'object'
        ? (obj.ride as Record<string, unknown>)
        : obj;
    return normalizeRideRecord(
      {
        ...payload,
        ...candidate,
      },
      Date.now()
    );
  }

  return {
    rideId: `ride-${Date.now()}`,
    ...payload,
  };
}
