import { useEffect, useState } from 'react';
import { ArrowRight, IndianRupee, ShieldCheck, Users, X } from 'lucide-react';
import type { RideMatchResult } from '../types/ride';
import { formatReadableDateTime, getTotalTravelerSlots } from '../utils/rideLogic';
import { UnavailableNotice } from './UnavailableNotice';

interface JoinRideModalProps {
  match: RideMatchResult | null;
  onClose: () => void;
}

export function JoinRideModal({ match, onClose }: JoinRideModalProps) {
  const [seatsRequested, setSeatsRequested] = useState(1);

  useEffect(() => {
    setSeatsRequested(1);
  }, [match?.ride.rideId]);

  useEffect(() => {
    if (!match) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [match, onClose]);

  if (!match) return null;

  const { ride, farePerPerson } = match;
  const { dateLabel, timeLabel, tzLabel } = formatReadableDateTime(ride.departureTime);
  const splitCount = getTotalTravelerSlots(ride.availableSeats);
  const maxSeats = Math.max(1, ride.availableSeats);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1426]/65 p-4 backdrop-blur-xs"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="join-ride-dialog-title"
        className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-[#111C33]"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-wide text-emerald-700 dark:text-emerald-400">
              Ride Confirmation Preview
            </p>
            <h2
              id="join-ride-dialog-title"
              className="mt-1 font-display text-xl font-bold text-[#0B1426] dark:text-white"
            >
              Join Shared Ride
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close join ride modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Route summary */}
        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#0B1426]">
          <div className="flex flex-wrap items-center gap-2 font-display text-base font-semibold text-[#0B1426] dark:text-white">
            <span>{ride.pickup}</span>
            <ArrowRight className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <span>{ride.destination}</span>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
            <span>{dateLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono font-medium">
              {timeLabel} {tzLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{ride.availableSeats} seats available</span>
          </div>
        </div>

        {/* Seat selector + fare summary */}
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="join-seats-select"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Seats to reserve
            </label>
            <div className="relative mt-1.5">
              <Users className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <select
                id="join-seats-select"
                value={seatsRequested}
                onChange={(e) => setSeatsRequested(Number(e.target.value))}
                className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm font-medium text-[#0B1426] focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0B1426] dark:text-white"
              >
                {Array.from({ length: maxSeats }, (_, idx) => idx + 1).map((num) => (
                  <option key={num} value={num}>
                    {num} {num === 1 ? 'Seat' : 'Seats'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 dark:border-slate-800 dark:bg-[#0B1426]">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Estimated share ({splitCount}-way split)
            </p>
            <p className="mt-0.5 inline-flex items-center font-display text-lg font-bold text-emerald-700 tabular-nums dark:text-emerald-400">
              <IndianRupee className="h-4 w-4" />
              <span>{farePerPerson * seatsRequested}</span>
              <span className="ml-1.5 text-xs font-normal text-slate-500 dark:text-slate-400">
                (paid directly on trip)
              </span>
            </p>
          </div>
        </div>

        <div className="mt-5">
          <UnavailableNotice
            featureName="Join Ride"
            endpointHint="POST /rides/{rideId}/join"
            description="Seat reservation is disabled until the join-ride API Gateway endpoint and DynamoDB atomic seat decrement Lambda are deployed. No booking is simulated."
          />
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
          <p className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <span>No in-app payment processing</span>
          </p>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Close
            </button>
            <button
              type="button"
              disabled
              aria-disabled="true"
              title="Join Ride requires POST /rides/{rideId}/join backend endpoint"
              className="inline-flex min-h-[40px] cursor-not-allowed items-center justify-center rounded-lg bg-slate-200 px-4 py-2 text-sm font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400"
            >
              Confirm Join (Unavailable)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
