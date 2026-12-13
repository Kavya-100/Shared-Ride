import { useState } from 'react';
import { PhoneCall, ShieldAlert, ShieldCheck, Users } from 'lucide-react';
import { UnavailableNotice } from '../components/UnavailableNotice';
import type { SafetyReportDraft } from '../types/ride';

export function SafetyPage() {
  const [draft, setDraft] = useState<SafetyReportDraft>({
    category: 'route-deviation',
    rideReference: '',
    incidentDateTime: '',
    description: '',
  });
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const validateDraft = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    if (!draft.rideReference.trim()) {
      errors.rideReference = 'Enter the ride ID or route reference.';
    }
    if (!draft.description.trim() || draft.description.trim().length < 15) {
      errors.description = 'Describe the incident in at least 15 characters.';
    }
    setValidationErrors(errors);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
          Campus Travel Safety
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#0B1426] dark:text-white">
          Safety Guidelines &amp; Incident Reporting
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
          Practical standards for shared airport and railway transfers across campus.
        </p>
      </div>

      {/* Safety Standards Grid */}
      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111C33]">
          <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          <h2 className="mt-3 font-display text-base font-bold text-[#0B1426] dark:text-white">
            Verify Campus Email First
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Confirm co-travelers hold an active university email ID before sharing a cab from hostel
            gates or transit stations.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111C33]">
          <Users className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          <h2 className="mt-3 font-display text-base font-bold text-[#0B1426] dark:text-white">
            Meet at Lit Pickup Bays
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Use official campus gates, Bhubaneswar Platform 1 main porch, or BBI Terminal 1 arrival
            lanes for late-night pickups.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111C33]">
          <PhoneCall className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          <h2 className="mt-3 font-display text-base font-bold text-[#0B1426] dark:text-white">
            Share Live Cab Details
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Share the vehicle registration number and departure timestamp with a hostel roommate or
            emergency contact before leaving.
          </p>
        </div>
      </div>

      {/* Incident Reporting Interface */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <UnavailableNotice
            featureName="Safety Reporting"
            endpointHint="POST /reports"
            description="Incident report submission is disabled until the safety-reporting API Gateway endpoint and DynamoDB audit table are implemented. No report submission is simulated."
          />

          <div className="mt-5 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111C33]">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0B1426] dark:text-white">
              <ShieldAlert className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span>Emergency Helplines</span>
            </div>
            <dl className="mt-3 space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex justify-between">
                <dt>National Emergency</dt>
                <dd className="font-mono font-semibold text-[#0B1426] dark:text-white">112</dd>
              </div>
              <div className="flex justify-between">
                <dt>Police Helpline</dt>
                <dd className="font-mono font-semibold text-[#0B1426] dark:text-white">100</dd>
              </div>
              <div className="flex justify-between">
                <dt>Railway Security (RPF)</dt>
                <dd className="font-mono font-semibold text-[#0B1426] dark:text-white">139</dd>
              </div>
            </dl>
          </div>
        </div>

        <form
          onSubmit={validateDraft}
          noValidate
          className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-[#111C33]"
        >
          <h2 className="font-display text-lg font-bold text-[#0B1426] dark:text-white">
            Safety Report Form
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Submission remains disabled until <span className="font-mono">POST /reports</span> is
            deployed.
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="safety-category"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Incident Category
              </label>
              <select
                id="safety-category"
                value={draft.category}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    category: e.target.value as SafetyReportDraft['category'],
                  }))
                }
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#0B1426] focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0B1426] dark:text-white"
              >
                <option value="route-deviation">Route Deviation or Unplanned Stop</option>
                <option value="conduct">Co-Rider or Driver Conduct</option>
                <option value="vehicle-condition">Vehicle Safety Concern</option>
                <option value="fare-dispute">Fare Split Discrepancy</option>
                <option value="other">Other Safety Concern</option>
              </select>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="safety-ride-ref"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Ride ID or Route
                </label>
                <input
                  id="safety-ride-ref"
                  type="text"
                  placeholder="e.g. ride-104 or KIIT → BBS"
                  value={draft.rideReference}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, rideReference: e.target.value }))
                  }
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#0B1426] focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0B1426] dark:text-white"
                />
                {validationErrors.rideReference && (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {validationErrors.rideReference}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="safety-datetime"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Incident Date &amp; Time
                </label>
                <input
                  id="safety-datetime"
                  type="datetime-local"
                  value={draft.incidentDateTime}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, incidentDateTime: e.target.value }))
                  }
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-[#0B1426] focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0B1426] dark:text-white"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="safety-description"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Description
              </label>
              <textarea
                id="safety-description"
                rows={4}
                placeholder="Provide details of what happened..."
                value={draft.description}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, description: e.target.value }))
                }
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-[#0B1426] focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#0B1426] dark:text-white"
              />
              {validationErrors.description && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {validationErrors.description}
                </p>
              )}
            </div>

            <div className="flex justify-end border-t border-slate-100 pt-4 dark:border-slate-800">
              <button
                type="submit"
                disabled
                aria-disabled="true"
                title="Safety reporting requires POST /reports backend endpoint"
                className="inline-flex min-h-[42px] cursor-not-allowed items-center justify-center rounded-lg bg-slate-200 px-5 py-2 text-sm font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400"
              >
                Submit Report (Unavailable)
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
