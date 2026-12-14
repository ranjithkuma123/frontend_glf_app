import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

/**
 * Lightweight network status banner shown ONLY while the device is offline.
 * Automatically clears when connectivity returns, keeping the UI clean online.
 */
export const OfflineBanner: React.FC = () => {
  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleOffline = () => setIsOffline(true);
    const handleOnline = () => setIsOffline(false);

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-[18px] mt-3 flex items-start gap-2.5 rounded-[18px] bg-[#FFF8E1] border border-[#F7DF94] px-3.5 py-2.5 text-[12px] leading-snug text-[#7A5200]"
    >
      <WifiOff
        className="h-4 w-4 shrink-0 mt-0.5 text-[#E69A16]"
        strokeWidth={2.2}
        aria-hidden="true"
      />
      <span>
        You&apos;re currently offline. Saved pages remain accessible, while live
        updates and account changes need an internet connection.
      </span>
    </div>
  );
};
