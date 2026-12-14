import React, { useEffect, useState } from 'react';
import {
  Bell,
  BookOpen,
  CalendarDays,
  ChartNoAxesCombined,
  House,
  Leaf,
  type LucideIcon,
} from 'lucide-react';
import { APP_ROUTES } from '../../navigation/routes.ts';
import type { TabId } from '../../types/foundation.ts';

const TAB_ICONS: Record<TabId, LucideIcon> = {
  home: House,
  programs: BookOpen,
  events: CalendarDays,
  updates: Bell,
  impact: ChartNoAxesCombined,
  csr: Leaf,
};

export interface BottomNavigationProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
}

const VISIBLE_BOTTOM_TABS: ReadonlySet<TabId> = new Set([
  'home',
  'programs',
  'events',
  'updates',
  'csr',
]);

/**
 * Detects when an Android/iOS soft keyboard is open via visualViewport height
 * delta so fixed bottom navigation stays clear of the keyboard and never covers
 * focused login/form inputs.
 */
function useVirtualKeyboardOpen(): boolean {
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.visualViewport) return;
    const viewport = window.visualViewport;
    let baselineHeight = Math.max(window.innerHeight, viewport.height);

    const handleResize = () => {
      if (window.innerHeight > baselineHeight) {
        baselineHeight = window.innerHeight;
      }
      const heightDiff = baselineHeight - viewport.height;
      const activeTag = document.activeElement?.tagName;
      const isTextInputFocused =
        activeTag === 'INPUT' ||
        activeTag === 'TEXTAREA' ||
        activeTag === 'SELECT';
      setKeyboardOpen(isTextInputFocused && heightDiff > 130);
    };

    const handleFocusChange = () => {
      window.setTimeout(handleResize, 60);
    };

    viewport.addEventListener('resize', handleResize);
    window.addEventListener('focusin', handleFocusChange);
    window.addEventListener('focusout', handleFocusChange);

    return () => {
      viewport.removeEventListener('resize', handleResize);
      window.removeEventListener('focusin', handleFocusChange);
      window.removeEventListener('focusout', handleFocusChange);
    };
  }, []);

  return keyboardOpen;
}

/**
 * Deep Teal bottom navigation bar with a smooth GPU-composited sliding
 * Amber (#FFC107) active indicator tile and crisp Dark Teal (#004D40) active
 * icon/label, matching the official Give Laurels Foundation theme.
 *
 * Preserves exact 5 primary tabs: Home | Programs | Events | Updates | CSR.
 */
export const BottomNavigation: React.FC<BottomNavigationProps> = ({
  activeTab,
  onSelectTab,
}) => {
  const isKeyboardOpen = useVirtualKeyboardOpen();

  const visibleRoutes = APP_ROUTES.filter((route) =>
    VISIBLE_BOTTOM_TABS.has(route.id),
  );
  const tabCount = visibleRoutes.length;
  const resolvedIndex = visibleRoutes.findIndex((route) => route.id === activeTab);
  const hasActiveTab = resolvedIndex >= 0;
  const activeIndex = hasActiveTab ? resolvedIndex : 0;

  return (
    <div
      className={`pointer-events-none fixed bottom-0 left-1/2 -translate-x-1/2 z-40 w-full max-w-[440px] md:max-w-[680px] px-2.5 sm:px-3 pt-3 pb-[calc(10px+env(safe-area-inset-bottom,0px))] bg-gradient-to-t from-[#FFFDF6] via-[#FFFDF6]/90 to-transparent transition-all duration-200 ${
        isKeyboardOpen ? 'translate-y-full opacity-0' : 'translate-y-0 opacity-100'
      }`}
    >
      <nav
        aria-label="Primary navigation"
        className={`relative h-[66px] w-full rounded-[22px] ${
          isKeyboardOpen ? 'pointer-events-none' : 'pointer-events-auto'
        }`}
      >
        {/* Deep Teal Navigation Bar Surface */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[22px] overflow-hidden border border-[#26A69A]/25 bg-gradient-to-b from-[#00796B] via-[#00695C] to-[#00574B] shadow-[0_14px_32px_-10px_rgba(0,77,64,0.58),0_4px_14px_-4px_rgba(0,105,92,0.32)]"
        >
          {/* Subtle top specular hairline */}
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />
          {/* Deep bottom inner depth */}
          <div className="absolute inset-x-0 bottom-0 h-3 bg-gradient-to-t from-[#004D40]/65 to-transparent" />
        </div>

        {/* Dynamic Sliding Amber Active Tab Pill */}
        {hasActiveTab && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-[5px] left-[6px] right-[6px] z-10"
          >
            <div
              className="relative h-full will-change-transform transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none px-[2px]"
              style={{
                width: `${100 / tabCount}%`,
                transform: `translate3d(${activeIndex * 100}%, 0, 0)`,
              }}
            >
              <div className="relative h-full w-full rounded-[16px] bg-gradient-to-b from-[#FFD54F] via-[#FFC107] to-[#F5B000] shadow-[0_6px_16px_-4px_rgba(255,193,7,0.55),inset_0_1px_0_rgba(255,255,255,0.65)]">
                <div className="absolute inset-x-3 top-0.5 h-px rounded-full bg-white/55" />
              </div>
            </div>
          </div>
        )}

        {/* Five Equal-Width Interactive Navigation Tabs */}
        <div className="relative z-20 grid grid-cols-5 h-full px-[6px] items-stretch">
          {visibleRoutes.map((route, index) => {
            const Icon = TAB_ICONS[route.id];
            const isActive = route.id === activeTab;
            const showRightDivider =
              index < tabCount - 1 &&
              (!hasActiveTab || (index !== activeIndex && index + 1 !== activeIndex));

            return (
              <button
                key={route.id}
                type="button"
                onClick={() => onSelectTab(route.id)}
                aria-current={isActive ? 'page' : undefined}
                aria-label={route.id === 'csr' ? 'CSR Sponsorship' : route.label}
                className="relative group flex flex-col items-center justify-center min-h-[60px] px-0.5 select-none transition-transform duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[#FFC107] focus-visible:rounded-2xl"
              >
                {/* Delicate vertical divider only between inactive adjacent tabs */}
                {showRightDivider && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 h-5 w-px bg-gradient-to-b from-transparent via-white/18 to-transparent"
                  />
                )}

                <span
                  key={isActive ? `${route.id}-active` : route.id}
                  className={`flex items-center justify-center transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                    isActive
                      ? 'gtst-nav-icon-active text-[#004D40] scale-105'
                      : 'text-white/90 scale-100 group-hover:text-white'
                  }`}
                >
                  <Icon
                    className="h-[19px] w-[19px] sm:h-[20px] sm:w-[20px]"
                    strokeWidth={isActive ? 2.35 : 1.9}
                    aria-hidden="true"
                  />
                </span>

                <span
                  className={`mt-1 text-[10px] sm:text-[10.5px] leading-none tracking-[-0.01em] whitespace-nowrap transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                    isActive
                      ? 'font-display font-extrabold text-[#004D40] opacity-100'
                      : 'font-medium text-[#E8F9F1] opacity-90 group-hover:opacity-100'
                  }`}
                >
                  {route.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
