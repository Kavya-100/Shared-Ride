import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Plus, RefreshCw, ShieldCheck } from 'lucide-react';
import { JoinRideModal } from '../components/JoinRideModal';
import { RideCard } from '../components/RideCard';
import { UnavailableNotice } from '../components/UnavailableNotice';
import { fetchRides } from '../services/api';
import type { AppRoute, CognitoSession, Ride, RideMatchResult } from '../types/ride';
import { calculateFarePerPerson } from '../utils/rideLogic';

interface DashboardPageProps {
  session: CognitoSession | null;
  locallyCreatedRideIds: string[];
  onNavigate: (route: AppRoute) => void;
  onOpenAuth: () => void;
}

type DashboardTab = 'created' | 'joined' | 'history';

export function DashboardPage({
  session,
  locallyCreatedRideIds,
  onNavigate,
  onOpenAuth,
}: DashboardPageProps) {
  const [activeTab, setActiveTab] = useState<DashboardTab>('created');
  const [rides, setRides] = useState<Ride[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedMatch, setSelectedMatch] = useState<RideMatchResult | null>(null);

  const loadCreatedRides = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const fetched = await fetchRides({}, session?.idToken);
      setRides(fetched);
    } catch (err) {
      setRides([]);
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to load rides from AWS API Gateway.'
      );
    } finally {
      setLoading(false);
    }
  }, [session?.idToken]);

  useEffect(() => {
    if (activeTab === 'created') {
      loadCreatedRides();
    }
  }, [activeTab, loadCreatedRides]);

  const displayedCreatedRides = rides.filter((ride) => {
    if (session?.user.email) {
      if (ride.creatorEmail) {
        return ride.creatorEmail.toLowerCase() === session.user.email.toLowerCase();
      }
      if (ride.createdBy && session.user.sub) {
        return ride.createdBy === session.user.sub;
      }
    }
    if (locallyCreatedRideIds.length > 0) {
      return locallyCreatedRideIds.includes(ride.rideId);
    }
    return true;
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            Personal Ride Workspace
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#0B1426] dark:text-white">
            Your Campus Dashboard
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
            {session
              ? `Signed in as ${session.user.email}`
              : 'Sign in with your campus email to scope created rides to your Cognito identity.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!session && (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0B1426] transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-[#111C33] dark:text-white dark:hover:bg-slate-800"
            >
              <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span>Campus Sign In</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('create')}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 dark:bg-emerald-500 dark:text-[#0B1426] dark:hover:bg-emerald-400"
          >
            <Plus className="h-4 w-4" />
            <span>Create Ride</span>
          </button>
        </div>
      </div>

      {/* Dashboard Segmented Tabs */}
      <div
        role="tablist"
        aria-label="Dashboard sections"
        className="mt-7 inline-flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-[#111C33]"
      >
        {(
          [
            { id: 'created', label: 'Created Rides' },
            { id: 'joined', label: 'Joined Rides' },
            { id: 'history', label: 'Ride History' },
          ] as { id: DashboardTab; label: string }[]
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[38px] rounded-lg px-4 py-1.5 text-sm font-semibold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-white text-[#0B1426] shadow-xs dark:bg-[#0B1426] dark:text-white'
                  : 'text-slate-600 hover:text-[#0B1426] dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === 'created' && (
          <div>
            <div className="mb-4 flex items-center justify-between gap-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Fetched live from <span className="font-mono">GET /rides</span>
              </p>
              <button
                type="button"
                onClick={loadCreatedRides}
                disabled={loading}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-[#111C33] dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {[0, 1].map((idx) => (
                  <div
                    key={idx}
                    className="h-48 animate-pulse rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111C33]"
                  />
                ))}
              </div>
            ) : errorMessage ? (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-rose-200 bg-white p-6 text-sm text-slate-700 dark:border-rose-900/60 dark:bg-[#111C33] dark:text-slate-300"
              >
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
                <div>
                  <p className="font-semibold text-[#0B1426] dark:text-white">
                    Unable to fetch created rides
                  </p>
                  <p className="mt-1">{errorMessage}</p>
                </div>
              </div>
            ) : displayedCreatedRides.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#111C33]">
                <h2 className="font-display text-lg font-bold text-[#0B1426] dark:text-white">
                  No created rides found
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-300">
                  Publish a ride to share spare cab seats with fellow students heading to stations
                  or the airport.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('create')}
                  className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 dark:bg-emerald-500 dark:text-[#0B1426]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Create First Ride</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {displayedCreatedRides.map((ride) => {
                  const match: RideMatchResult = {
                    ride,
                    deltaMinutes: null,
                    matchLabel: null,
                    farePerPerson: calculateFarePerPerson(
                      ride.estimatedFare,
                      ride.availableSeats
                    ),
                  };
                  return (
                    <RideCard
                      key={ride.rideId}
                      match={match}
                      onSelectJoin={(selected) => setSelectedMatch(selected)}
                    />
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'joined' && (
          <UnavailableNotice
            featureName="Joined Rides"
            endpointHint="GET /rides/joined"
            description="Viewing rides you have joined requires the joined-rides API Gateway endpoint and passenger membership DynamoDB index. This section will remain unavailable until that endpoint is deployed."
          />
        )}

        {activeTab === 'history' && (
          <UnavailableNotice
            featureName="Ride History"
            endpointHint="GET /rides/history"
            description="Completed and archived campus trips require the ride-history API Gateway endpoint and archival query handler. No simulated trip history is displayed."
          />
        )}
      </div>

      <JoinRideModal match={selectedMatch} onClose={() => setSelectedMatch(null)} />
    </div>
  );
}
