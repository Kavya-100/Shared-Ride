import { useState } from 'react';
import {
  ArrowRight,
  Clock,
  MapPin,
  Plane,
  Search,
  ShieldCheck,
  TrainFront,
  Users,
} from 'lucide-react';
import { POPULAR_DESTINATIONS } from '../constants/destinations';
import type { AppRoute, RideFilterParams } from '../types/ride';
import {
  getDefaultTimeInputValue,
  getTodayDateInputValue,
  toIsoWithTimezone,
} from '../utils/rideLogic';

interface HomePageProps {
  onNavigate: (route: AppRoute) => void;
  onQuickSearch: (filters: RideFilterParams) => void;
  onPrefillCreate: (pickup: string, destination: string) => void;
}

const HERO_IMAGE = '/src/assets/images/hero_campus_mobility_1797146926796.jpg';
const CORRIDOR_IMAGE = '/src/assets/images/corridor_transit_hub_1797146928743.jpg';

export function HomePage({ onNavigate, onQuickSearch, onPrefillCreate }: HomePageProps) {
  const [pickup, setPickup] = useState('KIIT Campus');
  const [destination, setDestination] = useState('Biju Patnaik International Airport');
  const [date, setDate] = useState(() => getTodayDateInputValue());
  const [time, setTime] = useState(() => getDefaultTimeInputValue());
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [corridorImgFailed, setCorridorImgFailed] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchError(null);

    let departureTimeIso: string | undefined;
    if (date && time) {
      try {
        departureTimeIso = toIsoWithTimezone(date, time);
      } catch {
        setSearchError('Enter a valid departure date and time.');
        return;
      }
    }

    onQuickSearch({
      pickup: pickup.trim() || undefined,
      destination: destination.trim() || undefined,
      departureTime: departureTimeIso,
    });
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0B1426]">
        <div className="mx-auto max-w-6xl px-4 pb-12 pt-10 sm:px-6 lg:pb-16 lg:pt-14">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            {/* Left column: Value proposition & primary CTA */}
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-xs font-semibold tracking-wide text-emerald-700 dark:text-emerald-400">
                University Transit Mobility · KIIT &amp; Bhubaneswar Corridors
              </p>

              <h1 className="mt-3 max-w-xl font-display text-4xl font-bold leading-[1.1] tracking-tight text-[#0B1426] [text-wrap:balance] sm:text-5xl dark:text-white">
                Share Campus Rides to Stations and Airports
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
                Match with fellow university students and staff heading to railway terminals and
                Biju Patnaik International Airport within a 30-minute departure window—and split
                cab fares fairly at pickup.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('find')}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 whitespace-nowrap dark:bg-emerald-500 dark:text-[#0B1426] dark:hover:bg-emerald-400"
                >
                  <span>Find a Ride</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('create')}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#0B1426] hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 whitespace-nowrap dark:border-slate-700 dark:bg-[#111C33] dark:text-white dark:hover:bg-slate-800"
                >
                  <span>Offer Empty Seats</span>
                </button>
              </div>

              <div className="mt-8 grid grid-cols-3 gap-4 border-t border-slate-200 pt-6 dark:border-slate-800">
                <div>
                  <p className="font-mono text-xl font-bold text-[#0B1426] tabular-nums dark:text-white">
                    ±30 min
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                    Smart departure match
                  </p>
                </div>
                <div>
                  <p className="font-mono text-xl font-bold text-[#0B1426] tabular-nums dark:text-white">
                    5 Hubs
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                    Campus, rail &amp; airport
                  </p>
                </div>
                <div>
                  <p className="font-mono text-xl font-bold text-[#0B1426] tabular-nums dark:text-white">
                    0% Fee
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                    Direct fare split
                  </p>
                </div>
              </div>
            </div>

            {/* Right column: 16:9 campus mobility visual */}
            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[260px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-[#111C33]">
                {!heroImgFailed ? (
                  <img
                    src={HERO_IMAGE}
                    alt="University students with luggage boarding a shared sedan at a sunlit campus pickup bay"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full min-h-[280px] flex-col items-center justify-center bg-gradient-to-br from-[#0B1426] via-[#11243E] to-emerald-900 p-8 text-center text-white">
                    <TrainFront className="h-10 w-10 text-emerald-400" />
                    <p className="mt-3 font-display text-lg font-semibold">
                      SharedRide Campus Transit
                    </p>
                    <p className="mt-1 text-xs text-slate-300">
                      KIIT Campus · Bhubaneswar · Patia · Cuttack · BBI Airport
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Full-width Quick Ride Search Strip below Hero split */}
          <form
            onSubmit={handleSearchSubmit}
            aria-label="Quick ride search"
            className="mt-10 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5 dark:border-slate-800 dark:bg-[#111C33]"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-2">
                <label
                  htmlFor="home-search-pickup"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Pickup Location
                </label>
                <div className="relative mt-1.5">
                  <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-600 dark:text-emerald-400" />
                  <input
                    id="home-search-pickup"
                    type="text"
                    list="popular-locations-list"
                    value={pickup}
                    onChange={(e) => setPickup(e.target.value)}
                    placeholder="e.g. KIIT Campus"
                    className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-[#0B1426] focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0B1426] dark:text-white"
                  />
                </div>
              </div>

              <div className="lg:col-span-4">
                <label
                  htmlFor="home-search-destination"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Destination
                </label>
                <div className="relative mt-1.5">
                  <Plane className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-600 dark:text-emerald-400" />
                  <input
                    id="home-search-destination"
                    type="text"
                    list="popular-locations-list"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder="Station or airport"
                    className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-[#0B1426] focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0B1426] dark:text-white"
                  />
                </div>
              </div>

              <div className="lg:col-span-2">
                <label
                  htmlFor="home-search-date"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Date
                </label>
                <input
                  id="home-search-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#0B1426] focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0B1426] dark:text-white"
                />
              </div>

              <div className="lg:col-span-2">
                <label
                  htmlFor="home-search-time"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Departure (±30m)
                </label>
                <input
                  id="home-search-time"
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#0B1426] focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0B1426] dark:text-white"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-2">
                <button
                  type="submit"
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0B1426] px-4 text-sm font-semibold text-white hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 whitespace-nowrap dark:bg-emerald-500 dark:text-[#0B1426] dark:hover:bg-emerald-400"
                >
                  <Search className="h-4 w-4" />
                  <span>Search Rides</span>
                </button>
              </div>
            </div>

            {searchError && (
              <p role="alert" className="mt-2.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                {searchError}
              </p>
            )}

            <datalist id="popular-locations-list">
              {POPULAR_DESTINATIONS.map((dest) => (
                <option key={dest.id} value={dest.name} />
              ))}
            </datalist>
          </form>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#0B1426] sm:text-3xl dark:text-white">
            Built for semester breaks, early trains, and late flights
          </h2>
          <p className="mt-2.5 text-base text-slate-600 dark:text-slate-300">
            Coordinating airport and railway cab shares across campus hostels shouldn&apos;t rely on
            buried chat messages.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111C33]">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
              <Clock className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-lg font-semibold text-[#0B1426] dark:text-white">
              30-Minute Smart Window
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Rides automatically match within ±30 minutes of your requested departure time and
              sort by closest overlap so nobody waits hours at the gate.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111C33]">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
              <Users className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-lg font-semibold text-[#0B1426] dark:text-white">
              Transparent Per-Person Split
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Every listing calculates the estimated fare per traveler up front based on total cab
              fare and available seats—settled directly with zero platform fees.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111C33]">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-lg font-semibold text-[#0B1426] dark:text-white">
              Campus-Scoped Identity
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Amazon Cognito authentication validates university email domains so students and
              faculty travel exclusively with verified campus peers.
            </p>
          </div>
        </div>
      </section>

      {/* Popular Destinations Section */}
      <section className="border-y border-slate-200 bg-white py-14 dark:border-slate-800 dark:bg-[#0D172B]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
            <div className="flex flex-col justify-between lg:col-span-5">
              <div>
                <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  Popular Corridors
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0B1426] sm:text-3xl dark:text-white">
                  Direct connections across campus, rail, and air terminals
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Select any hub to filter live rides from AWS API Gateway or pre-fill a new ride
                  listing.
                </p>
              </div>

              <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-[#111C33]">
                {!corridorImgFailed ? (
                  <img
                    src={CORRIDOR_IMAGE}
                    alt="Modern airport and railway arrival pickup terminal canopy at dusk"
                    referrerPolicy="no-referrer"
                    onError={() => setCorridorImgFailed(true)}
                    className="aspect-[4/3] w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-[4/3] flex-col items-center justify-center bg-gradient-to-br from-[#0B1426] to-emerald-900 p-6 text-center text-white">
                    <Plane className="h-8 w-8 text-emerald-400" />
                    <p className="mt-2 text-sm font-semibold">Railway &amp; Airport Pickup Bays</p>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              {POPULAR_DESTINATIONS.map((dest) => (
                <div
                  key={dest.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-5 transition-colors hover:border-emerald-500/70 dark:border-slate-800 dark:bg-[#111C33] dark:hover:border-emerald-500/60"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>{dest.category}</span>
                      <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                        {dest.code}
                      </span>
                    </div>

                    <h3 className="mt-2 font-display text-base font-bold text-[#0B1426] dark:text-white">
                      {dest.name}
                    </h3>

                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                      {dest.area} · {dest.pickupSpotHint}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-200/80 pt-3.5 dark:border-slate-800">
                    <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                      {dest.distanceFromKiitKm === 0
                        ? 'Origin hub'
                        : `${dest.distanceFromKiitKm} km · ~${dest.typicalTravelMinutes} min`}
                    </span>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          onQuickSearch({
                            destination: dest.name,
                          })
                        }
                        className="text-xs font-semibold text-emerald-700 transition-colors hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300"
                      >
                        Find rides
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onPrefillCreate(
                            dest.id === 'kiit-campus' ? 'KIIT Campus' : 'KIIT Campus',
                            dest.id === 'kiit-campus'
                              ? 'Bhubaneswar Railway Station'
                              : dest.name
                          )
                        }
                        className="text-xs font-medium text-slate-600 transition-colors hover:text-[#0B1426] dark:text-slate-300 dark:hover:text-white"
                      >
                        Offer
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              How It Works
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#0B1426] sm:text-3xl dark:text-white">
              From hostel gate to terminal in four steps
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('create')}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-emerald-700 transition-colors hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300"
          >
            <span>Post your upcoming trip</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              step: '01.',
              title: 'Verify Campus Email',
              body: 'Sign in with your university email via Amazon Cognito so co-riders know who is travelling.',
            },
            {
              step: '02.',
              title: 'Search or Publish Ride',
              body: 'Filter by pickup, station or airport destination, and departure time—or post your spare seats.',
            },
            {
              step: '03.',
              title: 'Match Within ±30 Mins',
              body: 'Smart matching highlights trips departing within 30 minutes of your schedule, sorted closest first.',
            },
            {
              step: '04.',
              title: 'Meet & Split Fare',
              body: 'Meet at the designated campus or station bay and settle your per-person share directly.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111C33]"
            >
              <p className="font-mono text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                {item.step}
              </p>
              <h3 className="mt-2 font-display text-base font-bold text-[#0B1426] dark:text-white">
                {item.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
