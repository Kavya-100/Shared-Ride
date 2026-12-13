import type { AppRoute } from '../types/ride';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0B1426]">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <span className="font-display text-lg font-bold tracking-tight text-[#0B1426] dark:text-white">
            SharedRide
          </span>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Smart campus ride sharing for KIIT Campus, railway stations, and Biju Patnaik International Airport.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
          <button
            type="button"
            onClick={() => onNavigate('find')}
            className="transition-colors hover:text-emerald-700 dark:hover:text-emerald-400"
          >
            Find Ride
          </button>
          <button
            type="button"
            onClick={() => onNavigate('create')}
            className="transition-colors hover:text-emerald-700 dark:hover:text-emerald-400"
          >
            Create Ride
          </button>
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="transition-colors hover:text-emerald-700 dark:hover:text-emerald-400"
          >
            Dashboard
          </button>
          <button
            type="button"
            onClick={() => onNavigate('safety')}
            className="transition-colors hover:text-emerald-700 dark:hover:text-emerald-400"
          >
            Safety
          </button>
        </div>
      </div>

      <div className="border-t border-slate-100 dark:border-slate-800/80">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 dark:text-slate-400">
          <span>SharedRide University Mobility Platform · No in-app payments processed</span>
          <span>Powered by AWS API Gateway, Lambda, DynamoDB &amp; Amazon Cognito</span>
        </div>
      </div>
    </footer>
  );
}
