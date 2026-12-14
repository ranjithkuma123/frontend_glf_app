import React, { useState } from 'react';
import { BellRing, Building2, GraduationCap } from 'lucide-react';
import { useAppPreferences } from '../../services/preferencesService.ts';
import type { RouteDefinition, TabId } from '../../types/foundation.ts';
import {
  AppHeader,
  BottomNavigation,
  QuickMenuSheet,
} from '../ui/index.ts';
import { AppErrorBoundary } from './AppErrorBoundary.tsx';
import { OfflineBanner } from './OfflineBanner.tsx';

export interface MobileAppShellProps {
  activeTab: TabId;
  activeRoute: RouteDefinition;
  headerTitle?: string;
  headerSubtitle?: string;
  showHeaderLogo?: boolean;
  headerCustomLogo?: React.ReactNode;
  headerRightSlot?: React.ReactNode;
  onBack?: () => void;
  onSelectTab: (tab: TabId) => void;
  unreadNotifications?: number;
  onOpenNotifications?: () => void;
  onOpenProfile?: () => void;
  showProfileOnBack?: boolean;
  profilePhotoUrl?: string | null;
  profileDisplayName?: string | null;
  children: React.ReactNode;
}

/**
 * Responsive Android-first mobile & tablet application shell.
 * Edge-to-edge on small & large Android phones (360px–440px) and expands
 * cleanly to balanced tablet proportions (up to 680px) without horizontal overflow.
 */
export const MobileAppShell: React.FC<MobileAppShellProps> = ({
  activeTab,
  activeRoute,
  headerTitle,
  headerSubtitle,
  showHeaderLogo = false,
  headerCustomLogo,
  headerRightSlot,
  onBack,
  onSelectTab,
  unreadNotifications = 0,
  onOpenNotifications,
  onOpenProfile,
  showProfileOnBack = false,
  profilePhotoUrl,
  profileDisplayName,
  children,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { preferences } = useAppPreferences();

  const resolvedTitle = headerTitle ?? activeRoute.screenTitle;
  const resolvedSubtitle = headerSubtitle ?? activeRoute.subtitle;

  const leadingIcon = !onBack
    ? activeTab === 'programs'
      ? <GraduationCap className="h-[20px] w-[20px]" strokeWidth={2.1} />
      : activeTab === 'updates'
        ? <BellRing className="h-[20px] w-[20px]" strokeWidth={2.1} />
        : activeTab === 'csr'
          ? <Building2 className="h-[20px] w-[20px]" strokeWidth={2.1} />
          : undefined
    : undefined;

  return (
    <div className="min-h-dvh w-full bg-[#E8F9F1] flex justify-center">
      <div
        className="relative w-full max-w-[440px] md:max-w-[680px] min-h-dvh bg-foundation-canvas flex flex-col overflow-x-clip sm:shadow-[0_24px_80px_-20px_rgba(0,77,64,0.18)] sm:border-x sm:border-[#DDEBE5]"
      >
        <AppHeader
          variant={
            (activeTab === 'home' ||
              activeTab === 'events' ||
              activeTab === 'updates' ||
              activeTab === 'csr') &&
            !onBack
              ? 'home'
              : 'section'
          }
          title={resolvedTitle}
          subtitle={resolvedSubtitle}
          leadingIcon={leadingIcon}
          showCompactLogo={showHeaderLogo}
          customCompactLogo={headerCustomLogo}
          rightSlot={headerRightSlot}
          onBack={onBack}
          unreadNotifications={unreadNotifications}
          showNotificationIndicator={preferences.showNotificationIndicator}
          onNotificationsClick={() => {
            if (onOpenNotifications) {
              onOpenNotifications();
            } else {
              onSelectTab('updates');
            }
          }}
          onProfileClick={onOpenProfile}
          showProfileOnBack={showProfileOnBack}
          profilePhotoUrl={profilePhotoUrl}
          profileDisplayName={profileDisplayName}
          onBrandClick={() => onSelectTab('home')}
          onMenuClick={() => setMenuOpen(true)}
        />

        <OfflineBanner />

        <main
          className="flex-1 px-4 sm:px-5 pt-4 pb-[calc(108px+env(safe-area-inset-bottom,0px))]"
          tabIndex={-1}
        >
          <AppErrorBoundary
            resetKey={`${activeTab}:${resolvedTitle}`}
            onReset={() => onSelectTab('home')}
          >
            <div
              key={`${activeTab}:${onBack ? resolvedTitle : 'root'}`}
              className="animate-screen-enter"
            >
              {children}
            </div>
          </AppErrorBoundary>
        </main>

        <BottomNavigation activeTab={activeTab} onSelectTab={onSelectTab} />

        <QuickMenuSheet
          open={menuOpen}
          activeTab={activeTab}
          onClose={() => setMenuOpen(false)}
          onSelectTab={onSelectTab}
          onOpenAbout={() => onSelectTab('home')}
          onOpenProfile={onOpenProfile}
        />
      </div>
    </div>
  );
};
