import React from 'react';
import { Bell } from 'lucide-react';

export interface NotificationButtonProps {
  unreadCount?: number;
  showIndicator?: boolean;
  onClick: () => void;
  ariaLabel?: string;
}

export const NotificationButton: React.FC<NotificationButtonProps> = ({
  unreadCount = 0,
  showIndicator = true,
  onClick,
  ariaLabel = 'Open foundation notifications',
}) => {
  const hasUnread = unreadCount > 0;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={hasUnread ? `${ariaLabel} (${unreadCount} unread)` : ariaLabel}
      className="relative min-h-[38px] min-w-[38px] sm:min-h-[42px] sm:min-w-[42px] rounded-full bg-white border border-[#DDEBE5] shadow-[0_4px_12px_-6px_rgba(0,77,64,0.16)] flex items-center justify-center text-[#172B27] transition-all duration-150 hover:border-[#B7DFD1] hover:bg-[#E8F9F1]/60 hover:text-[#00695C] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C] shrink-0"
    >
      <Bell
        className={`h-[19px] w-[19px] ${
          hasUnread && showIndicator ? 'cartoon-anim-bell' : ''
        }`}
        strokeWidth={2}
        aria-hidden="true"
      />
      {hasUnread && showIndicator ? (
        <span
          className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF6B6B] text-white text-[10px] font-bold leading-none flex items-center justify-center tabular-nums ring-2 ring-white shadow-xs"
          aria-hidden="true"
        >
          {unreadCount > 9 ? '9+' : unreadCount}
        </span>
      ) : null}
    </button>
  );
};
