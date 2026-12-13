import { ArrowRight, Calendar, Clock, IndianRupee, MapPin, Users } from 'lucide-react';
import type { RideMatchResult } from '../types/ride';
import { formatReadableDateTime, getTotalTravelerSlots } from '../utils/rideLogic';

interface RideCardProps {
  match: RideMatchResult;
  onSelectJoin: (match: RideMatchResult) => void;
}

export function RideCard({ match, onSelectJoin }: RideCardProps) {
  const { ride, matchLabel, farePerPerson } = match;
  const { dateLabel, timeLabel, tzLabel } = formatReadableDateTime(ride.departureTime);
  const splitCount = getTotalTravelerSlots(ride.availableSeats);

  return (
    <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors duration-150 hover:border-emerald-500/70 dark:border-slate-800 dark:bg-[#111C33] dark:hover:border-emerald-500/60">
      <div>
        {/* Route Header — clean typography, zero pill clutter */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>{dateLabel}</span>
              {tzLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{tzLabel}</span>
                </>
              )}
              {matchLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                    {matchLabel}
                  </span>
                </>
              )}
            </div>

            <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-[#0B1426] dark:text-white">
              <span className="inline-flex items-center gap-1.5">
                <span>{ride.pickup}</span>
                <ArrowRight className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>{ride.destination}</span>
              </span>
            </h3>
          </div>

          <div className="shrink-0 text-right">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Est. per person</p>
            <p className="mt-0.5 inline-flex items-center justify-end font-display text-xl font-bold text-emerald-700 tabular-nums dark:text-emerald-400">
              <IndianRupee className="h-4 w-4" />
              <span>{farePerPerson}</span>
            </p>
          </div>
        </div>

        {/* Hairline divider + structured key metrics */}
        <div className="mt-4 grid grid-cols-3 gap-3 border-t border-slate-100 pt-4 dark:border-slate-800/80">
          <div>
            <p className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
              <Clock className="h-3.5 w-3.5" />
              <span>Departure</span>
            </p>
            <p className="mt-1 font-mono text-sm font-semibold text-[#0B1426] tabular-nums dark:text-slate-100">
              {timeLabel}
            </p>
          </div>

          <div>
            <p className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
              <Users className="h-3.5 w-3.5" />
              <span>Seats left</span>
            </p>
            <p className="mt-1 font-mono text-sm font-semibold text-[#0B1426] tabular-nums dark:text-slate-100">
              {ride.availableSeats} {ride.availableSeats === 1 ? 'seat' : 'seats'}
            </p>
          </div>

          <div>
            <p className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
              <Calendar className="h-3.5 w-3.5" />
              <span>Total cab</span>
            </p>
            <p className="mt-1 font-mono text-sm font-semibold text-[#0B1426] tabular-nums dark:text-slate-100">
              ₹{ride.estimatedFare}
            </p>
          </div>
        </div>
      </div>

      {/* Footer row */}
      <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800/80">
        <div className="min-w-0 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1 truncate">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate">
              Split {splitCount} ways{ride.creatorEmail ? ` · ${ride.creatorEmail}` : ''}
            </span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSelectJoin(match)}
          className="inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-lg bg-[#0B1426] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 whitespace-nowrap dark:bg-emerald-500 dark:text-[#0B1426] dark:hover:bg-emerald-400"
        >
          Join Ride
        </button>
      </div>
    </article>
  );
}
