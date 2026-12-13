import { Clock3 } from 'lucide-react';

interface UnavailableNoticeProps {
  featureName: string;
  endpointHint: string;
  description: string;
}

export function UnavailableNotice({
  featureName,
  endpointHint,
  description,
}: UnavailableNoticeProps) {
  return (
    <div
      role="note"
      className="rounded-xl border border-amber-200 bg-amber-50/80 p-5 text-slate-800 dark:border-amber-800/70 dark:bg-amber-950/30 dark:text-slate-200"
    >
      <div className="flex items-start gap-3.5">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-amber-300/80 bg-white text-amber-700 dark:border-amber-700 dark:bg-[#111C33] dark:text-amber-400">
          <Clock3 className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3 className="font-display text-sm font-semibold text-[#0B1426] dark:text-white">
              {featureName} — Backend Endpoint Pending
            </h3>
            <span className="font-mono text-xs text-amber-800 dark:text-amber-300">
              {endpointHint}
            </span>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}
