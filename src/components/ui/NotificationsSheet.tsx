import React, { useEffect } from 'react';
import { BellOff, X } from 'lucide-react';
import type { FoundationNotification } from '../../types/foundation.ts';
import { EmptyState } from './EmptyState.tsx';
import { StatusBadge } from './StatusBadge.tsx';

export interface NotificationsSheetProps {
  open: boolean;
  notifications: readonly FoundationNotification[];
  onClose: () => void;
  onNavigateToUpdates: () => void;
}

export const NotificationsSheet: React.FC<NotificationsSheetProps> = ({
  open,
  notifications,
  onClose,
  onNavigateToUpdates,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#004D40]/35 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Foundation notifications"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[440px] rounded-t-[28px] bg-[#FFFDF6] border-t border-[#DDEBE5] px-[18px] pt-3 pb-6 pb-safe shadow-[0_-18px_48px_-12px_rgba(0,77,64,0.28)] max-h-[78dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 rounded-full bg-[#B7DFD1] mx-auto mb-3" aria-hidden="true" />

        <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#DDEBE5]">
          <div>
            <h2 className="font-display text-[17px] font-bold text-[#172B27]">
              Notifications
            </h2>
            <p className="text-[12px] text-[#667873]">
              Foundation alerts, exams, and announcements
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notifications"
            className="min-h-[44px] min-w-[44px] rounded-2xl bg-white border border-[#DDEBE5] flex items-center justify-center text-[#172B27] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 overflow-y-auto space-y-3">
          {notifications.length === 0 ? (
            <EmptyState
              icon={<BellOff className="h-6 w-6" strokeWidth={1.9} aria-hidden="true" />}
              title="All caught up"
              description="Official examination alerts, registration notices, and foundation announcements will appear here."
              actionLabel="Go to Updates"
              onAction={() => {
                onClose();
                onNavigateToUpdates();
              }}
            />
          ) : (
            notifications.map((item) => (
              <article
                key={item.id}
                className="rounded-[20px] bg-white border border-[#DDEBE5] p-4 shadow-[0_6px_18px_-12px_rgba(0,77,64,0.12)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge label={item.category} variant="announcement" />
                  <span className="text-[11.5px] text-[#667873]">{item.publishedLabel}</span>
                </div>
                <h3 className="font-display text-[14.5px] font-bold text-[#172B27] mt-2">
                  {item.title}
                </h3>
                <p className="text-[13px] leading-relaxed text-[#667873] mt-1">
                  {item.summary}
                </p>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
