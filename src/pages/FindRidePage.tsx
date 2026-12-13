import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  MapPin,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
} from 'lucide-react';
import { JoinRideModal } from '../components/JoinRideModal';
import { RideCard } from '../components/RideCard';
import { DEFAULT_MATCH_WINDOW_MINUTES, POPULAR_DESTINATIONS } from '../constants/destinations';
import { ApiClientError, fetchRides } from '../services/api';
import type { AppRoute, Ride, RideFilterParams, RideMatchResult } from '../types/ride';
import {
  filterAndMatchRides,
  formatReadableDateTime,
  toIsoWithTimezone,
} from '../utils/rideLogic';

interface FindRidePageProps {
  initialFilters: RideFilterParams;
  idToken?: string;
  onNavigate: (route: AppRoute) => void;
  onPrefillCreate: (pickup: string, destination: string) => void;
  onNotify: (title: string, description: string, variant: 'success' | 'error' | 'info' | 'warning') => void;
}

function isoToLocalDateAndTime(isoString?: string): { date: string; time: string } {
  if (!isoString) return { date: '', time: '' };
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) return { date: '', time: '' };
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    date: `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getDate())}`,
    time: `${pad(parsed.getHours())}:${pad(parsed.getMinutes())}`,
  };
}

export function FindRidePage({
  initialFilters,
  idToken,
  onNavigate,
  onPrefillCreate,
  onNotify,
}: FindRidePageProps) {
  const initialDateTime = isoToLocalDateAndTime(initialFilters.departureTime);

  const [pickup, setPickup] = useState(initialFilters.pickup ?? '');
  const [destination, setDestination] = useState(initialFilters.destination ?? '');
  const [departureDate, setDepartureDate] = useState(initialDateTime.date);
  const [departureTime, setDepartureTime] = useState(initialDateTime.time);

  const [rawRides, setRawRides] = useState<Ride[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorState, setErrorState] = useState<{
    message: string;
    isConfigMissing: boolean;
  } | null>(null);
  const [selectedMatch, setSelectedMatch] = useState<RideMatchResult | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    const dt = isoToLocalDateAndTime(initialFilters.departureTime);
    setPickup(initialFilters.pickup ?? '');
    setDestination(initialFilters.destination ?? '');
    setDepartureDate(dt.date);
    setDepartureTime(dt.time);
  }, [initialFilters]);

  const activeIsoTarget = useMemo(() => {
    if (!departureDate || !departureTime) return undefined;
    try {
      return toIsoWithTimezone(departureDate, departureTime);
    } catch {
      return undefined;
    }
  }, [departureDate, departureTime]);

  const loadRides = useCallback(
    async (queryParams: RideFilterParams) => {
      setLoading(true);
      setErrorState(null);
      try {
        const rides = await fetchRides(queryParams, idToken);
        setRawRides(rides);
      } catch (err) {
        const isConfigMissing =
          err instanceof ApiClientError && err.code === 'MISSING_CONFIG';
        const message =
          err instanceof Error ? err.message : 'Unable to fetch rides from AWS API Gateway.';
        setRawRides([]);
        setErrorState({ message, isConfigMissing });
      } finally {
        setLoading(false);
      }
    },
    [idToken]
  );

  useEffect(() => {
    loadRides({
      pickup: initialFilters.pickup,
      destination: initialFilters.destination,
      departureTime: initialFilters.departureTime,
    });
  }, [initialFilters, loadRides]);

  const handleApplyFilters = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if ((departureDate && !departureTime) || (!departureDate && departureTime)) {
      setValidationError('Provide both departure date and time to filter by the 30-minute window.');
      return;
    }

    let isoParam: string | undefined;
    if (departureDate && departureTime) {
      try {
        isoParam = toIsoWithTimezone(departureDate, departureTime);
      } catch {
        setValidationError('Enter a valid departure date and time.');
        return;
      }
    }

    await loadRides({
      pickup: pickup.trim() || undefined,
      destination: destination.trim() || undefined,
      departureTime: isoParam,
    });
  };

  const handleResetFilters = async () => {
    setPickup('');
    setDestination('');
    setDepartureDate('');
    setDepartureTime('');
    setValidationError(null);
    await loadRides({});
  };

  const handleQuickDestination = async (destName: string) => {
    const nextDest = destination === destName ? '' : destName;
    setDestination(nextDest);
    await loadRides({
      pickup: pickup.trim() || undefined,
      destination: nextDest || undefined,
      departureTime: activeIsoTarget,
    });
  };

  const matchedRides = useMemo(() => {
    return filterAndMatchRides(
      rawRides,
      {
        pickup: pickup.trim() || undefined,
        destination: destination.trim() || undefined,
        departureTime: activeIsoTarget,
      },
      DEFAULT_MATCH_WINDOW_MINUTES
    );
  }, [rawRides, pickup, destination, activeIsoTarget]);

  const targetSummary = activeIsoTarget ? formatReadableDateTime(activeIsoTarget) : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            Live Campus Ride Feed · GET /rides
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#0B1426] dark:text-white">
            Find a Shared Ride
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
            Filter by pickup, railway or airport destination, and match rides departing within ±30
            minutes.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('create')}
          className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 whitespace-nowrap dark:bg-emerald-500 dark:text-[#0B1426] dark:hover:bg-emerald-400"
        >
          <Plus className="h-4 w-4" />
          <span>Create Ride</span>
        </button>
      </div>

      {/* Filter Panel */}
      <form
        onSubmit={handleApplyFilters}
        aria-label="Filter available rides"
        className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111C33]"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-3">
            <label
              htmlFor="find-pickup"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Pickup Location
            </label>
            <div className="relative mt-1.5">
              <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-600 dark:text-emerald-400" />
              <input
                id="find-pickup"
                type="text"
                list="find-locations-datalist"
                value={pickup}
                onChange={(e) => setPickup(e.target.value)}
                placeholder="Any pickup (e.g. KIIT Campus)"
                className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-[#0B1426] focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0B1426] dark:text-white"
              />
            </div>
          </div>

          <div className="lg:col-span-3">
            <label
              htmlFor="find-destination"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Destination
            </label>
            <div className="relative mt-1.5">
              <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="find-destination"
                type="text"
                list="find-locations-datalist"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Any station or airport"
                className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-[#0B1426] focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0B1426] dark:text-white"
              />
            </div>
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="find-date"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Departure Date
            </label>
            <input
              id="find-date"
              type="date"
              value={departureDate}
              onChange={(e) => setDepartureDate(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#0B1426] focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0B1426] dark:text-white"
            />
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="find-time"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Time (±30m)
            </label>
            <input
              id="find-time"
              type="time"
              value={departureTime}
              onChange={(e) => setDepartureTime(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#0B1426] focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0B1426] dark:text-white"
            />
          </div>

          <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0B1426] px-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60 whitespace-nowrap dark:bg-emerald-500 dark:text-[#0B1426] dark:hover:bg-emerald-400"
            >
              <Search className="h-4 w-4" />
              <span>Filter</span>
            </button>

            <button
              type="button"
              onClick={handleResetFilters}
              aria-label="Reset ride filters"
              title="Reset filters"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-300 text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#0B1426] dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Popular destination quick-filter buttons */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Quick destination:
          </span>
          {POPULAR_DESTINATIONS.map((dest) => {
            const active = destination.toLowerCase() === dest.name.toLowerCase();
            return (
              <button
                key={dest.id}
                type="button"
                onClick={() => handleQuickDestination(dest.name)}
                className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-[#0B1426]'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-[#0B1426] dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {dest.shortName}
              </button>
            );
          })}
        </div>

        {validationError && (
          <p role="alert" className="mt-3 text-xs font-medium text-rose-600 dark:text-rose-400">
            {validationError}
          </p>
        )}

        <datalist id="find-locations-datalist">
          {POPULAR_DESTINATIONS.map((dest) => (
            <option key={dest.id} value={dest.name} />
          ))}
        </datalist>
      </form>

      {/* Active 30-Minute Smart Match Summary Bar */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm">
        <div className="text-slate-600 dark:text-slate-300">
          {targetSummary ? (
            <span>
              Smart matching rides within{' '}
              <strong className="font-semibold text-emerald-700 dark:text-emerald-400">
                ±30 minutes
              </strong>{' '}
              of <span className="font-mono font-medium">{targetSummary.timeLabel}</span> on{' '}
              <span>{targetSummary.dateLabel}</span>
            </span>
          ) : (
            <span>
              Showing all available rides returned by <span className="font-mono">GET /rides</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          {!loading && !errorState && (
            <span className="font-mono text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
              {matchedRides.length} {matchedRides.length === 1 ? 'ride matched' : 'rides matched'}
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              onNotify('Refreshing rides', 'Fetching latest rides from AWS API Gateway...', 'info');
              loadRides({
                pickup: pickup.trim() || undefined,
                destination: destination.trim() || undefined,
                departureTime: activeIsoTarget,
              });
            }}
            disabled={loading}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-[#111C33] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Results Viewport */}
      <div className="mt-5" data-testid="rides-results-region">
        {loading ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2" aria-label="Loading rides">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-52 animate-pulse rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111C33]"
              >
                <div className="h-3 w-32 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="mt-3 h-5 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="mt-6 grid grid-cols-3 gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <div className="h-8 rounded bg-slate-100 dark:bg-slate-800/70" />
                  <div className="h-8 rounded bg-slate-100 dark:bg-slate-800/70" />
                  <div className="h-8 rounded bg-slate-100 dark:bg-slate-800/70" />
                </div>
              </div>
            ))}
          </div>
        ) : errorState ? (
          <div
            role="alert"
            className="rounded-2xl border border-rose-200 bg-white p-8 dark:border-rose-900/60 dark:bg-[#111C33]"
          >
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
                <AlertCircle className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-lg font-bold text-[#0B1426] dark:text-white">
                  {errorState.isConfigMissing
                    ? 'AWS API Gateway URL Not Configured'
                    : 'Unable to Load Rides'}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {errorState.message}
                </p>
                {errorState.isConfigMissing && (
                  <p className="mt-2 font-mono text-xs text-slate-500 dark:text-slate-400">
                    Expected environment variable: VITE_API_URL=https://&lt;api-id&gt;.execute-api.&lt;region&gt;.amazonaws.com/prod
                  </p>
                )}
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      loadRides({
                        pickup: pickup.trim() || undefined,
                        destination: destination.trim() || undefined,
                        departureTime: activeIsoTarget,
                      })
                    }
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0B1426] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 dark:bg-emerald-500 dark:text-[#0B1426]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Retry Request</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onPrefillCreate(
                        pickup.trim() || 'KIIT Campus',
                        destination.trim() || 'Bhubaneswar Railway Station'
                      )
                    }
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <span>Go to Create Ride</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : matchedRides.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#111C33]">
            <h2 className="font-display text-lg font-bold text-[#0B1426] dark:text-white">
              No matching rides found
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-300">
              {activeIsoTarget
                ? 'No rides matched your route within the ±30-minute departure window. Clear the time filter or publish this trip so others can join you.'
                : 'No rides matched the current pickup or destination filter.'}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() =>
                  onPrefillCreate(
                    pickup.trim() || 'KIIT Campus',
                    destination.trim() || 'Bhubaneswar Railway Station'
                  )
                }
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 dark:bg-emerald-500 dark:text-[#0B1426]"
              >
                <Plus className="h-4 w-4" />
                <span>Create This Ride</span>
              </button>
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <span>Show All Rides</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {matchedRides.map((match) => (
              <RideCard
                key={match.ride.rideId}
                match={match}
                onSelectJoin={(selected) => setSelectedMatch(selected)}
              />
            ))}
          </div>
        )}
      </div>

      <JoinRideModal match={selectedMatch} onClose={() => setSelectedMatch(null)} />
    </div>
  );
}
