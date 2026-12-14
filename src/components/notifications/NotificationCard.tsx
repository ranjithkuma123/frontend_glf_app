import React from 'react';
import {
  AlertCircle,
  Award,
  Bell,
  BookOpen,
  CalendarDays,
  ChevronRight,
  ClipboardCheck,
  UserCheck,
  type LucideIcon,
} from 'lucide-react';
import {
  formatNotificationTimestamp,
  NOTIFICATION_CATEGORY_ACCENT,
  type NotificationCategory,
  type NotificationRecord,
} from '../../data/notifications.ts';
import type { PastelAccent } from '../../theme/tokens.ts';

const CATEGORY_ICONS: Record<NotificationCategory, LucideIcon> = {
  'General Announcements': Bell,
  Programs: BookOpen,
  Scholarships: Award,
  Examinations: ClipboardCheck,
  Events: CalendarDays,
  'Account Updates': UserCheck,
  'Important Notices': AlertCircle,
};

const ACCENT_STYLES: Record<PastelAccent, string> = {
  violet: 'bg-[#E8F9F1] text-[#00695C]',
  pink: 'bg-[#FFF0F0] text-[#D94343]',
  blue: 'bg-[#E6F5F3] text-[#3B6FD8]',
  peach: 'bg-[#FFF0E3] text-[#D47A26]',
  mint: 'bg-[#E3F7EF] text-[#16834A]',
};

export interface NotificationCardProps {
  notification: NotificationRecord;
  onSelect: (notification: NotificationRecord) => void;
}

/**
 * Vertically stacked mobile notification card.
 * Unread notifications use a subtle light-violet background and violet indicator dot;
 * read notifications use a clean white surface.
 */
export const NotificationCard: React.FC<NotificationCardProps> = ({
  notification,
  onSelect,
}) => {
  const Icon = CATEGORY_ICONS[notification.category];
  const accentStyle =
    ACCENT_STYLES[NOTIFICATION_CATEGORY_ACCENT[notification.category]];
  const formattedTime = formatNotificationTimestamp(notification.receivedAt);
  const isUnread = !notification.read;

  return (
    <article>
      <button
        type="button"
        onClick={() => onSelect(notification)}
        className={`w-full text-left rounded-[22px] border p-4 shadow-[0_10px_24px_-16px_rgba(0,105,92,0.16)] transition-all duration-150 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C] ${
          isUnread
            ? 'bg-[#F5FBF8] border-[#E8F9F1] hover:border-[#26A69A]'
            : 'bg-white border-[#DDEBE5] hover:border-[#B7DFD1]'
        }`}
      >
        <div className="flex items-start gap-3.5">
          <span
            className={`relative h-11 w-11 rounded-2xl flex items-center justify-center shrink-0 ${accentStyle}`}
          >
            <Icon className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            {isUnread && (
              <span
                aria-label="Unread notification"
                className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[#FF6B6B] ring-2 ring-[#F5FBF8]"
              />
            )}
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center px-2 py-0.5 rounded-lg bg-white/90 border border-[#DDEBE5] text-[10.5px] font-display font-bold text-[#00695C] leading-none truncate">
                {notification.category}
              </span>
              {isUnread && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#FFC107] text-[10px] font-display font-extrabold text-[#004D40] shrink-0">
                  New
                </span>
              )}
            </div>

            <h3 className="font-display text-[15px] font-bold text-[#172B27] leading-snug mt-2">
              {notification.title}
            </h3>

            <p className="text-[13px] leading-relaxed text-[#667873] mt-1 line-clamp-2">
              {notification.message}
            </p>

            <div className="mt-3 pt-2.5 border-t border-[#DDEBE5]/80 flex items-center justify-between gap-2">
              <span className="text-[11.5px] font-medium text-[#667873] tabular-nums">
                {formattedTime}
              </span>

              <span className="inline-flex items-center gap-1 text-[12px] font-display font-bold text-[#00695C] shrink-0">
                <span>{notification.actionLabel ?? 'View'}</span>
                <ChevronRight
                  className="h-3.5 w-3.5 shrink-0"
                  strokeWidth={2.3}
                  aria-hidden="true"
                />
              </span>
            </div>
          </div>
        </div>
      </button>
    </article>
  );
};
