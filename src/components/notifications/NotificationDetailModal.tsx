import React, { useEffect } from 'react';
import { Calendar, X } from 'lucide-react';
import {
  formatNotificationTimestamp,
  type NotificationRecord,
} from '../../data/notifications.ts';

export interface NotificationDetailModalProps {
  notification: NotificationRecord | null;
  onClose: () => void;
}

/**
 * Fallback full-message view displayed when a notification has no valid
 * in-app screen destination, preserving the original notification content.
 */
export const NotificationDetailModal: React.FC<
  NotificationDetailModalProps
> = ({ notification, onClose }) => {
  useEffect(() => {
    if (!notification) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [notification, onClose]);

  if (!notification) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#172B27]/40 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notification-detail-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[440px] rounded-t-[28px] sm:rounded-[26px] bg-white border border-[#DDEBE5] p-5 pb-safe shadow-[0_-18px_48px_-12px_rgba(0,77,64,0.3)] max-h-[82dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="w-10 h-1.5 rounded-full bg-[#B7DFD1] mx-auto mb-3 sm:hidden"
          aria-hidden="true"
        />

        <div className="flex items-start justify-between gap-3">
          <span className="inline-flex items-center px-2.5 py-1 rounded-xl bg-[#E8F9F1] text-[#00695C] font-display text-[11px] font-bold leading-none">
            {notification.category}
          </span>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close notification details"
            className="min-h-[40px] min-w-[40px] rounded-full bg-[#F5FBF8] border border-[#DDEBE5] flex items-center justify-center text-[#172B27] active:scale-95 shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-3 overflow-y-auto space-y-3">
          <h2
            id="notification-detail-title"
            className="font-display text-[18px] font-bold text-[#172B27] leading-snug"
          >
            {notification.title}
          </h2>

          <p className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#667873] tabular-nums">
            <Calendar className="h-3.5 w-3.5 text-[#26A69A]" aria-hidden="true" />
            <span>{formatNotificationTimestamp(notification.receivedAt)}</span>
          </p>

          <p className="text-[14px] leading-relaxed text-[#172B27]/90 pt-2 border-t border-[#FFFDF6] whitespace-pre-line">
            {notification.message}
          </p>
        </div>

        <div className="mt-5">
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#E8F9F1] text-[#00695C] font-display text-[13.5px] font-bold transition-colors hover:bg-[#B7DFD1] active:scale-[0.98]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
