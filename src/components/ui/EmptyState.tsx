import React from 'react';
import { Inbox } from 'lucide-react';
import { SecondaryButton } from './SecondaryButton.tsx';

export interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon,
  actionLabel,
  onAction,
  className = '',
}) => {
  return (
    <div
      className={`rounded-[24px] bg-white border border-[#DDEBE5] p-6 text-center shadow-[0_10px_28px_-14px_rgba(0,77,64,0.12)] ${className}`}
    >
      <div className="mx-auto h-14 w-14 rounded-2xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center">
        {icon ?? <Inbox className="h-6 w-6" strokeWidth={1.9} aria-hidden="true" />}
      </div>
      <h3 className="font-display text-[16.5px] font-extrabold text-[#172B27] mt-4">
        {title}
      </h3>
      <p className="text-[13px] leading-relaxed text-[#667873] mt-1.5 max-w-[32ch] mx-auto">
        {description}
      </p>
      {actionLabel && onAction && (
        <div className="mt-5 flex justify-center">
          <SecondaryButton onClick={onAction}>{actionLabel}</SecondaryButton>
        </div>
      )}
    </div>
  );
};
