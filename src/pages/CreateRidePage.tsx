import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  IndianRupee,
  MapPin,
  Users,
} from 'lucide-react';
import { POPULAR_DESTINATIONS } from '../constants/destinations';
import { createRide, isApiConfigured } from '../services/api';
import type { AppRoute, CreateRideFormValues, Ride } from '../types/ride';
import {
  calculateFarePerPerson,
  getDefaultTimeInputValue,
  getTodayDateInputValue,
  getTotalTravelerSlots,
  toIsoWithTimezone,
  validateCreateRideInput,
} from '../utils/rideLogic';

interface CreateRidePageProps {
  prefill?: { pickup: string; destination: string } | null;
  idToken?: string;
  onNavigate: (route: AppRoute) => void;
  onRideCreated: (ride: Ride) => void;
  onNotify: (title: string, description: string, variant: 'success' | 'error' | 'info' | 'warning') => void;
}

export function CreateRidePage({
  prefill,
  idToken,
  onNavigate,
  onRideCreated,
  onNotify,
}: CreateRidePageProps) {
  const [form, setForm] = useState<CreateRideFormValues>(() => ({
    pickup: prefill?.pickup ?? 'KIIT Campus',
    destination: prefill?.destination ?? 'Bhubaneswar Railway Station',
    departureDate: getTodayDateInputValue(),
    departureTime: getDefaultTimeInputValue(),
    availableSeats: '3',
    estimatedFare: '400',
  }));

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [createdRide, setCreatedRide] = useState<Ride | null>(null);

  useEffect(() => {
    if (!prefill) return;
    setForm((prev) => ({
      ...prev,
      pickup: prefill.pickup || prev.pickup,
      destination: prefill.destination || prev.destination,
    }));
  }, [prefill]);

  const apiConfigured = isApiConfigured();

  const previewIso = useMemo(() => {
    if (!form.departureDate || !form.departureTime) return null;
    try {
      return toIsoWithTimezone(form.departureDate, form.departureTime);
    } catch {
      return null;
    }
  }, [form.departureDate, form.departureTime]);

  const parsedSeats = Number(form.availableSeats);
  const parsedFare = Number(form.estimatedFare);
  const farePerPerson = calculateFarePerPerson(parsedFare, parsedSeats);
  const splitCount = getTotalTravelerSlots(parsedSeats);

  const updateField = <K extends keyof CreateRideFormValues>(
    field: K,
    value: CreateRideFormValues[K]
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    setSubmitError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setCreatedRide(null);

    const errors = validateCreateRideInput(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      onNotify('Check form details', 'Please fix the highlighted ride fields.', 'warning');
      return;
    }

    let isoDeparture: string;
    try {
      isoDeparture = toIsoWithTimezone(form.departureDate, form.departureTime);
    } catch {
      setFieldErrors({ departureTime: 'Invalid departure date or time.' });
      return;
    }

    setSubmitting(true);
    try {
      const saved = await createRide(
        {
          pickup: form.pickup.trim(),
          destination: form.destination.trim(),
          departureTime: isoDeparture,
          availableSeats: Number(form.availableSeats),
          estimatedFare: Number(form.estimatedFare),
        },
        idToken
      );

      setCreatedRide(saved);
      onRideCreated(saved);
      onNotify(
        'Ride published',
        `${saved.pickup} → ${saved.destination} saved to AWS DynamoDB.`,
        'success'
      );
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to create ride via POST /rides.';
      setSubmitError(message);
      onNotify('Ride creation failed', message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
          Publish Shared Trip · POST /rides
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#0B1426] dark:text-white">
          Create a Shared Ride
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
          Share open cab or auto seats with students and staff travelling along the same route.
        </p>
      </div>

      {!apiConfigured && (
        <div
          role="note"
          className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/35 dark:text-amber-200"
        >
          <span className="font-semibold">AWS API Gateway not configured:</span> Set{' '}
          <span className="font-mono">VITE_API_URL</span> in your <span className="font-mono">.env</span>{' '}
          file to publish rides to <span className="font-mono">POST /rides</span>. Form validation
          and live fare preview remain active.
        </div>
      )}

      <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Form Column */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-[#111C33]"
        >
          <div className="space-y-5">
            {/* Pickup */}
            <div>
              <label
                htmlFor="create-pickup"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Pickup Location
              </label>
              <div className="relative mt-1.5">
                <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-600 dark:text-emerald-400" />
                <input
                  id="create-pickup"
                  type="text"
                  list="create-locations-datalist"
                  value={form.pickup}
                  onChange={(e) => updateField('pickup', e.target.value)}
                  placeholder="e.g. KIIT Campus"
                  aria-invalid={Boolean(fieldErrors.pickup)}
                  className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-[#0B1426] focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0B1426] dark:text-white"
                />
              </div>
              {fieldErrors.pickup && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {fieldErrors.pickup}
                </p>
              )}
              <div className="mt-2 flex flex-wrap gap-1.5">
                {POPULAR_DESTINATIONS.slice(0, 3).map((dest) => (
                  <button
                    key={dest.id}
                    type="button"
                    onClick={() => updateField('pickup', dest.name)}
                    className="rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700 transition-colors hover:bg-slate-200 dark:bg-[#0B1426] dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    {dest.shortName}
                  </button>
                ))}
              </div>
            </div>

            {/* Destination */}
            <div>
              <label
                htmlFor="create-destination"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Destination
              </label>
              <div className="relative mt-1.5">
                <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="create-destination"
                  type="text"
                  list="create-locations-datalist"
                  value={form.destination}
                  onChange={(e) => updateField('destination', e.target.value)}
                  placeholder="e.g. Biju Patnaik International Airport"
                  aria-invalid={Boolean(fieldErrors.destination)}
                  className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-[#0B1426] focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0B1426] dark:text-white"
                />
              </div>
              {fieldErrors.destination && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {fieldErrors.destination}
                </p>
              )}
              <div className="mt-2 flex flex-wrap gap-1.5">
                {POPULAR_DESTINATIONS.map((dest) => (
                  <button
                    key={dest.id}
                    type="button"
                    onClick={() => updateField('destination', dest.name)}
                    className="rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700 transition-colors hover:bg-slate-200 dark:bg-[#0B1426] dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    {dest.shortName}
                  </button>
                ))}
              </div>
            </div>

            {/* Departure Date & Time */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="create-date"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Departure Date
                </label>
                <input
                  id="create-date"
                  type="date"
                  value={form.departureDate}
                  onChange={(e) => updateField('departureDate', e.target.value)}
                  aria-invalid={Boolean(fieldErrors.departureDate)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#0B1426] focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0B1426] dark:text-white"
                />
                {fieldErrors.departureDate && (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {fieldErrors.departureDate}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="create-time"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Departure Time
                </label>
                <input
                  id="create-time"
                  type="time"
                  value={form.departureTime}
                  onChange={(e) => updateField('departureTime', e.target.value)}
                  aria-invalid={Boolean(fieldErrors.departureTime)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#0B1426] focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0B1426] dark:text-white"
                />
                {fieldErrors.departureTime && (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {fieldErrors.departureTime}
                  </p>
                )}
              </div>
            </div>

            {/* Available Seats & Estimated Total Fare */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="create-seats"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Available Seats (for co-riders)
                </label>
                <div className="relative mt-1.5">
                  <Users className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="create-seats"
                    type="number"
                    min={1}
                    max={6}
                    step={1}
                    value={form.availableSeats}
                    onChange={(e) => updateField('availableSeats', e.target.value)}
                    aria-invalid={Boolean(fieldErrors.availableSeats)}
                    className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 font-mono text-sm text-[#0B1426] tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0B1426] dark:text-white"
                  />
                </div>
                {fieldErrors.availableSeats && (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {fieldErrors.availableSeats}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="create-fare"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Estimated Total Fare (INR)
                </label>
                <div className="relative mt-1.5">
                  <IndianRupee className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="create-fare"
                    type="number"
                    min={1}
                    max={50000}
                    step={10}
                    value={form.estimatedFare}
                    onChange={(e) => updateField('estimatedFare', e.target.value)}
                    aria-invalid={Boolean(fieldErrors.estimatedFare)}
                    className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 font-mono text-sm text-[#0B1426] tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0B1426] dark:text-white"
                  />
                </div>
                {fieldErrors.estimatedFare && (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {fieldErrors.estimatedFare}
                  </p>
                )}
              </div>
            </div>

            {submitError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            {createdRide && (
              <div
                role="status"
                className="flex items-start justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900 dark:border-emerald-800/70 dark:bg-emerald-950/40 dark:text-emerald-200"
              >
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <div>
                    <p className="font-semibold">Ride published successfully</p>
                    <p className="mt-0.5">
                      ID: <span className="font-mono">{createdRide.rideId}</span>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('find')}
                  className="shrink-0 font-semibold underline"
                >
                  View in Find Ride
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Fare is split directly among travelers. No payment is processed online.
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60 dark:bg-emerald-500 dark:text-[#0B1426] dark:hover:bg-emerald-400"
              >
                {submitting ? 'Publishing Ride...' : 'Publish Ride'}
              </button>
            </div>
          </div>

          <datalist id="create-locations-datalist">
            {POPULAR_DESTINATIONS.map((dest) => (
              <option key={dest.id} value={dest.name} />
            ))}
          </datalist>
        </form>

        {/* Live Summary & Payload Preview Column */}
        <aside className="space-y-5 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111C33]">
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              Live Ride Card Preview
            </p>

            <h2 className="mt-2 font-display text-lg font-bold text-[#0B1426] dark:text-white">
              <span className="inline-flex flex-wrap items-center gap-1.5">
                <span>{form.pickup.trim() || 'Pickup'}</span>
                <ArrowRight className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <span>{form.destination.trim() || 'Destination'}</span>
              </span>
            </h2>

            <dl className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-sm dark:border-slate-800">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">Estimated per person</dt>
                <dd className="font-display text-lg font-bold text-emerald-700 tabular-nums dark:text-emerald-400">
                  ₹{farePerPerson}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">Split formula</dt>
                <dd className="font-mono text-xs text-slate-700 tabular-nums dark:text-slate-300">
                  ₹{Number.isFinite(parsedFare) && parsedFare > 0 ? parsedFare : 0} ÷ {splitCount}{' '}
                  travelers
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">ISO 8601 departureTime</dt>
                <dd className="max-w-[210px] truncate font-mono text-xs text-slate-700 dark:text-slate-300">
                  {previewIso ?? 'Select date & time'}
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
