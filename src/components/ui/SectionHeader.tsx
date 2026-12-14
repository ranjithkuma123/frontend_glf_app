import React from 'react';
import { ChevronRight } from 'lucide-react';

export interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  count?: number;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  subtitle,
  count,
  actionLabel,
  onAction,
  className = '',
}) => {
  return (
    <div className={`flex items-end justify-between gap-3 ${className}`}>
      <div className="min-w-0">
        <div className="flex items-baseline gap-2">
          <h2 className="font-display text-[18px] font-extrabold leading-snug tracking-[-0.02em] text-[#172B27] truncate">
            {title}
          </h2>
          {typeof count === 'number' && (
            <span className="text-[12.5px] font-bold text-[#667873] tabular-nums">
              · {count}
            </span>
          )}
        </div>
        {subtitle && (
          <p className="text-[12.5px] leading-relaxed text-[#667873] mt-0.5">
            {subtitle}
          </p>
        )}
      </div>

      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex items-center gap-0.5 min-h-[44px] px-2 -mr-2 rounded-xl font-display text-[13px] font-bold text-[#00695C] whitespace-nowrap shrink-0 transition-colors hover:text-[#004D40] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
        >
          <span>{actionLabel}</span>
          <ChevronRight className="h-4 w-4" strokeWidth={2.3} aria-hidden="true" />
        </button>
      )}
    </div>
  );
};
