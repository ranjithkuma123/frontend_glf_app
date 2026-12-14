import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import type { GtstResourceOutcome } from '../../../services/gtstDashboardService.ts';

export interface TabStatusStateProps<T> {
  loading: boolean;
  outcome: GtstResourceOutcome<T>;
  onRefresh: () => void;
  children: (value: T) => React.ReactNode;
}

/**
 * Unified loading skeleton, error + retry, empty, unauthorized, and
 * pending-backend wrapper for GTST+ Student Dashboard tabs.
 */
export function TabStatusState<T>({
  loading,
  outcome,
  onRefresh,
  children,
}: TabStatusStateProps<T>) {
  if (loading && outcome.status !== 'loaded') {
    return (
      <div className="space-y-3 animate-pulse" aria-label="Loading section">
        <div className="h-24 rounded-2xl bg-[#FFFDF6]" />
        <div className="h-20 rounded-2xl bg-[#FFFDF6]" />
        <div className="h-14 rounded-2xl bg-[#FFFDF6]" />
      </div>
    );
  }

  if (outcome.status === 'error') {
    return (
      <div
        role="alert"
        className="rounded-2xl bg-[#FFF0F0]/65 border border-[#FAD0D0] p-4 space-y-3"
      >
        <div className="flex items-start gap-2.5">
          <AlertCircle
            className="h-4.5 w-4.5 text-[#B32D2D] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <p className="text-[13px] text-[#172B27] leading-relaxed">
            {outcome.message}
          </p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#00695C] text-white font-display text-[12.5px] font-bold active:scale-[0.98]"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  if (outcome.status === 'pending_backend' || outcome.status === 'empty') {
    return (
      <div className="rounded-2xl bg-[#F5FBF8] border border-[#DDEBE5] p-4 space-y-3">
        <p className="text-[13px] text-[#667873] leading-relaxed">
          {outcome.message}
        </p>
        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#E8F9F1] text-[#004D40] font-display text-[12.5px] font-bold hover:bg-[#B7DFD1] active:scale-[0.98]"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Refresh</span>
        </button>
      </div>
    );
  }

  if (outcome.status === 'unauthorized') {
    return (
      <div
        role="alert"
        className="rounded-2xl bg-[#FFF0F0]/65 border border-[#FAD0D0] p-4 text-[13px] text-[#172B27]"
      >
        {outcome.message}
      </div>
    );
  }

  return <>{children(outcome.data)}</>;
}
