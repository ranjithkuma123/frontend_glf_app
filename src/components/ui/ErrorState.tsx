import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { PrimaryButton } from './PrimaryButton.tsx';

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Something went wrong',
  message,
  onRetry,
  retryLabel = 'Try again',
  className = '',
}) => {
  return (
    <div
      role="alert"
      className={`rounded-[24px] bg-white border border-[#DDEBE5] p-6 text-center shadow-[0_8px_24px_-14px_rgba(0,77,64,0.12)] ${className}`}
    >
      <div className="mx-auto h-14 w-14 rounded-2xl bg-[#FFF0F0] text-[#D94343] flex items-center justify-center">
        <AlertCircle className="h-6 w-6" strokeWidth={2} aria-hidden="true" />
      </div>
      <h3 className="font-display text-[16px] font-bold text-[#172B27] mt-4">
        {title}
      </h3>
      <p className="text-[13.5px] leading-relaxed text-[#667873] mt-1.5 max-w-[32ch] mx-auto">
        {message}
      </p>
      {onRetry && (
        <div className="mt-5 flex justify-center">
          <PrimaryButton
            onClick={onRetry}
            leftIcon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}
          >
            {retryLabel}
          </PrimaryButton>
        </div>
      )}
    </div>
  );
};
