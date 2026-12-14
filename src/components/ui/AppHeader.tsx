import React from 'react';
import { ChevronLeft, Menu } from 'lucide-react';
import { FOUNDATION_IDENTITY } from '../../data/foundation.ts';
import { ProfileAvatar } from '../profile/ProfileAvatar.tsx';
import { FoundationLogo } from './FoundationLogo.tsx';
import { NotificationButton } from './NotificationButton.tsx';

export interface AppHeaderProps {
  variant?: 'home' | 'section';
  title: string;
  subtitle?: string;
  leadingIcon?: React.ReactNode;
  showCompactLogo?: boolean;
  customCompactLogo?: React.ReactNode;
  onBack?: () => void;
  unreadNotifications?: number;
  showNotificationIndicator?: boolean;
  onNotificationsClick: () => void;
  onProfileClick?: () => void;
  showProfileOnBack?: boolean;
  profilePhotoUrl?: string | null;
  profileDisplayName?: string | null;
  onMenuClick?: () => void;
  onBrandClick?: () => void;
  rightSlot?: React.ReactNode;
}

/**
 * Premium sticky Android app bar with safe-area padding, balanced logo &
 * brand typography alignment, refined action icon buttons, and subtle
 * surface separation from scrolling content.
 */
export const AppHeader: React.FC<AppHeaderProps> = ({
  variant = 'section',
  title,
  subtitle,
  leadingIcon,
  showCompactLogo = false,
  customCompactLogo,
  onBack,
  unreadNotifications = 0,
  showNotificationIndicator = true,
  onNotificationsClick,
  onProfileClick,
  showProfileOnBack = false,
  profilePhotoUrl,
  profileDisplayName,
  onMenuClick,
  onBrandClick,
  rightSlot,
}) => {
  const isHome = variant === 'home' && !onBack;

  return (
    <header className="sticky top-0 z-30 pt-safe bg-gradient-to-b from-white/98 to-[#FFFDF6]/95 backdrop-blur-xl border-b border-[#DDEBE5] shadow-[0_8px_24px_-16px_rgba(0,77,64,0.16)]">
      <div className="min-h-[62px] px-3 sm:px-5 py-2 flex items-center justify-between gap-2 sm:gap-2.5">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          {onBack ? (
            <>
              <button
                type="button"
                onClick={onBack}
                aria-label="Go back"
                className="min-h-[38px] min-w-[38px] sm:min-h-[42px] sm:min-w-[42px] rounded-full bg-white border border-[#DDEBE5] shadow-[0_4px_12px_-6px_rgba(0,77,64,0.16)] flex items-center justify-center text-[#172B27] transition-all duration-150 hover:border-[#B7DFD1] hover:bg-[#E8F9F1]/60 hover:text-[#00695C] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C] shrink-0"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
              </button>
              {showCompactLogo &&
                (customCompactLogo ?? <FoundationLogo size="sm" shape="circle" />)}
            </>
          ) : isHome ? (
            <button
              type="button"
              onClick={onBrandClick}
              aria-label={`About ${FOUNDATION_IDENTITY.organizationName}`}
              className="shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C] active:scale-95 transition-transform duration-150"
            >
              <FoundationLogo
                size="sm"
                shape="circle"
                className="border-[#DDEBE5] shadow-[0_4px_12px_-6px_rgba(0,77,64,0.2)]"
              />
            </button>
          ) : showCompactLogo ? (
            <FoundationLogo size="sm" shape="circle" />
          ) : leadingIcon ? (
            <span
              className="h-10 w-10 rounded-full bg-[#E8F9F1] text-[#00695C] border border-[#B7DFD1]/60 flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              {leadingIcon}
            </span>
          ) : null}

          <div className="min-w-0 flex-1">
            {isHome ? (
              <>
                <h1 className="font-display text-[15.5px] sm:text-[16.5px] font-extrabold leading-[1.15] tracking-[-0.02em] text-[#004D40] truncate">
                  Give Laurels Foundation
                </h1>
                <p className="text-[11px] font-medium leading-tight text-[#667873] truncate mt-0.5">
                  of India · Honoring Excellence
                </p>
              </>
            ) : (
              <>
                <h1 className="font-display text-[14px] min-[390px]:text-[14.5px] sm:text-[16.5px] font-extrabold leading-tight tracking-[-0.02em] text-[#172B27] truncate">
                  {title}
                </h1>
                {subtitle && (
                  <p className="text-[11px] sm:text-[11.5px] font-medium leading-tight text-[#667873] truncate mt-0.5">
                    {subtitle}
                  </p>
                )}
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {rightSlot}
          <NotificationButton
            unreadCount={unreadNotifications}
            showIndicator={showNotificationIndicator}
            onClick={onNotificationsClick}
          />
          {(!onBack || showProfileOnBack) && onProfileClick && (
            <button
              type="button"
              onClick={onProfileClick}
              aria-label={
                showProfileOnBack
                  ? 'Open GTST+ Student Profile'
                  : 'Open My Profile and Account Settings'
              }
              className="min-h-[38px] min-w-[38px] sm:min-h-[42px] sm:min-w-[42px] rounded-full bg-white border border-[#DDEBE5] shadow-[0_4px_12px_-6px_rgba(0,77,64,0.16)] flex items-center justify-center transition-all duration-150 hover:border-[#B7DFD1] hover:bg-[#E8F9F1]/60 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C] shrink-0"
            >
              <ProfileAvatar
                size="sm"
                photoUrl={profilePhotoUrl}
                displayName={profileDisplayName}
                className="border-0 h-7 w-7 sm:h-8 sm:w-8"
              />
            </button>
          )}
          {isHome && onMenuClick && (
            <button
              type="button"
              onClick={onMenuClick}
              aria-label="Open foundation menu"
              className="min-h-[38px] min-w-[38px] sm:min-h-[42px] sm:min-w-[42px] rounded-full bg-white border border-[#DDEBE5] shadow-[0_4px_12px_-6px_rgba(0,77,64,0.16)] flex items-center justify-center text-[#172B27] transition-all duration-150 hover:border-[#B7DFD1] hover:bg-[#E8F9F1]/60 hover:text-[#00695C] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C] shrink-0"
            >
              <Menu className="h-[19px] w-[19px]" strokeWidth={2} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
