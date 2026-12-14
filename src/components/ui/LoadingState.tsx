import React from 'react';

export interface LoadingStateProps {
  variant?: 'list' | 'cards' | 'hero';
  count?: number;
  label?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  variant = 'cards',
  count = 3,
  label = 'Loading foundation content',
}) => {
  return (
    <div role="status" aria-live="polite" aria-label={label} className="space-y-4">
      {variant === 'hero' && (
        <div className="rounded-[28px] bg-[#E8F9F1] p-5 skeleton-shimmer">
          <div className="flex items-center gap-3.5">
            <div className="h-14 w-14 rounded-full bg-white/75 shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-3.5 w-36 rounded-lg bg-white/75" />
              <div className="h-5 w-3/4 rounded-lg bg-white/75" />
            </div>
          </div>
          <div className="h-4 w-2/3 rounded-lg bg-white/65 mt-5" />
          <div className="h-3.5 w-full rounded-lg bg-white/65 mt-2" />
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <div className="h-11 rounded-[15px] bg-white/80" />
            <div className="h-11 rounded-[15px] bg-white/50" />
          </div>
        </div>
      )}

      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="rounded-[24px] bg-white border border-[#DDEBE5] p-4 skeleton-shimmer shadow-[0_8px_24px_-14px_rgba(0,77,64,0.1)]"
        >
          {variant === 'cards' ? (
            <div className="space-y-3.5">
              <div className="aspect-[16/9] w-full rounded-[16px] bg-[#F2FBF7]" />
              <div className="flex items-center justify-between gap-2">
                <div className="h-3.5 w-28 rounded-lg bg-[#E8F9F1]" />
                <div className="h-5 w-24 rounded-xl bg-[#F2FBF7]" />
              </div>
              <div className="space-y-2">
                <div className="h-5 w-3/4 rounded-lg bg-[#E8F9F1]" />
                <div className="h-3.5 w-full rounded-lg bg-[#F2FBF7]" />
              </div>
              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <div className="h-11 rounded-[14px] bg-[#E8F9F1]" />
                <div className="h-11 rounded-[14px] bg-[#F2FBF7]" />
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3.5">
              <div className="h-12 w-12 rounded-2xl bg-[#F2FBF7] shrink-0" />
              <div className="flex-1 space-y-2.5 pt-0.5">
                <div className="h-4 w-2/3 rounded-lg bg-[#E8F9F1]" />
                <div className="h-3.5 w-1/2 rounded-lg bg-[#F2FBF7]" />
              </div>
            </div>
          )}
        </div>
      ))}
      <span className="sr-only">{label}</span>
    </div>
  );
};
