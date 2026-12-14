import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Activity,
  CalendarDays,
  CheckCircle2,
  Clock,
  Filter,
  Search,
  SearchX,
  Sparkles,
  User,
  X,
  type LucideIcon,
} from 'lucide-react';
import { FOUNDATION_PROGRAMS } from '../data/foundation.ts';
import type { InAppBrowserRequest } from '../services/inAppBrowserPolicy.ts';
import { useSectionData } from '../services/sectionState.ts';
import type { FoundationProgram, TabId } from '../types/foundation.ts';
import {
  EventDiscoveryCard,
  getEventLifecycleStatus,
} from '../components/events/EventDiscoveryCard.tsx';
import { EventsHeroIllustration } from '../components/events/EventsHeroIllustration.tsx';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../components/ui/index.ts';

export type EventStatusTabId =
  | 'all'
  | 'upcoming'
  | 'ongoing'
  | 'completed'
  | 'my-events';

interface StatusTabConfig {
  id: EventStatusTabId;
  label: string;
  Icon: LucideIcon;
}

const EVENT_STATUS_TABS: readonly StatusTabConfig[] = [
  { id: 'all', label: 'All Events', Icon: CalendarDays },
  { id: 'upcoming', label: 'Upcoming', Icon: Clock },
  { id: 'ongoing', label: 'Ongoing', Icon: Activity },
  { id: 'completed', label: 'Completed', Icon: CheckCircle2 },
  { id: 'my-events', label: 'My Events', Icon: User },
] as const;

export interface EventsScreenProps {
  onNavigate: (tab: TabId) => void;
  onOpenEventDetail: (eventId: string) => void;
  onOpenProgramDetail?: (program: FoundationProgram) => void;
  onOpenInAppBrowser: (request: InAppBrowserRequest) => void;
  isGtstAuthenticated?: boolean;
  onOpenGtstPortal?: () => void;
}

/**
 * Redesigned Events & Activities Discovery Screen (/events).
 * Backed exclusively by verified Give Laurels Foundation event & program records
 * with real status filtering, category/registration filters, live search,
 * image-first discovery cards, and honest empty states.
 */
export const EventsScreen: React.FC<EventsScreenProps> = ({
  onNavigate,
  onOpenEventDetail,
  onOpenProgramDetail,
  onOpenInAppBrowser,
  isGtstAuthenticated = false,
  onOpenGtstPortal,
}) => {
  const uid = useId().replace(/:/g, '');
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const [activeStatusTab, setActiveStatusTab] = useState<EventStatusTabId>('all');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPanelOpen, setFilterPanelOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [registrationOpenOnly, setRegistrationOpenOnly] = useState(false);

  const { status, data: records, errorMessage, refresh } =
    useSectionData<FoundationProgram>(FOUNDATION_PROGRAMS);

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  // Derive category filter pills strictly from verified records
  const availableCategories = useMemo(() => {
    const unique = Array.from(new Set(records.map((item) => item.category)));
    return ['All', ...unique];
  }, [records]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredEvents = useMemo(() => {
    return records.filter((item) => {
      // 1. Status tab filter
      if (activeStatusTab === 'upcoming') {
        if (getEventLifecycleStatus(item) !== 'upcoming') return false;
      } else if (activeStatusTab === 'ongoing') {
        if (getEventLifecycleStatus(item) !== 'ongoing') return false;
      } else if (activeStatusTab === 'completed') {
        return false;
      } else if (activeStatusTab === 'my-events') {
        if (!isGtstAuthenticated || item.id !== 'gtst-plus') return false;
      }

      // 2. Category filter
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }

      // 3. Registration availability filter
      if (registrationOpenOnly && item.registrationAvailable === false) {
        return false;
      }

      // 4. Local search across verified fields
      if (!normalizedQuery) return true;

      const haystack = [
        item.name,
        item.subtitle ?? '',
        item.category,
        item.focusArea,
        item.summary,
        item.statusLabel,
        ...item.details.map((detail) => `${detail.label} ${detail.value}`),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(normalizedQuery);
    });
  }, [
    activeStatusTab,
    isGtstAuthenticated,
    normalizedQuery,
    records,
    registrationOpenOnly,
    selectedCategory,
  ]);

  const activeTabConfig =
    EVENT_STATUS_TABS.find((tab) => tab.id === activeStatusTab) ??
    EVENT_STATUS_TABS[0];

  const activeFilterCount =
    (selectedCategory !== 'All' ? 1 : 0) + (registrationOpenOnly ? 1 : 0);

  const hasActiveSearchOrFilters =
    normalizedQuery.length > 0 || activeFilterCount > 0;

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setRegistrationOpenOnly(false);
  };

  const handleOpenItemDetails = (program: FoundationProgram) => {
    if (program.id === 'rangavallika') {
      onOpenEventDetail('rangavallika');
      return;
    }
    if (onOpenProgramDetail) {
      onOpenProgramDetail(program);
      return;
    }
    onNavigate('programs');
  };

  return (
    <div className="space-y-4 sm:space-y-5 animate-screen-enter">
      {/* 1. Premium Events & Activities Hero Banner */}
      <section
        aria-label="Events and Activities overview"
        className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#008577] via-[#00695C] to-[#004D40] px-4 py-4 sm:px-5 sm:py-5 shadow-[0_18px_36px_-14px_rgba(0,105,92,0.44)]"
      >
        {/* Decorative Atmospheric Glows & Flowing Waves */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-8 h-40 w-40 rounded-full bg-[#10A37F]/35 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-14 right-14 h-36 w-44 rounded-full bg-[#FFC107]/32 blur-2xl"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 420 150"
          preserveAspectRatio="none"
          className="pointer-events-none select-none absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient id={`ev-wave-1-${uid}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#10A37F" stopOpacity="0.22" />
              <stop offset="55%" stopColor="#FFC107" stopOpacity="0.46" />
              <stop offset="100%" stopColor="#FF6B6B" stopOpacity="0.42" />
            </linearGradient>
            <linearGradient id={`ev-wave-2-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#10A37F" stopOpacity="0.08" />
            </linearGradient>
          </defs>
          <path
            d="M0 16 C 95 2, 165 44, 278 24 C 342 12, 386 18, 420 34 L 420 0 L 0 0 Z"
            fill={`url(#ev-wave-2-${uid})`}
          />
          <path
            d="M0 150 L0 124 C 86 138, 178 106, 266 124 C 328 136, 378 122, 420 100 L 420 150 Z"
            fill={`url(#ev-wave-1-${uid})`}
          />
        </svg>

        {/* Left Copy Block with Safe Right Margin for Artwork */}
        <div className="relative z-10 max-w-[66%] sm:max-w-[64%] pr-1">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/95 text-[#004D40] font-display text-[10px] sm:text-[10.5px] font-extrabold uppercase tracking-[0.07em] shadow-[0_6px_14px_-4px_rgba(0,77,64,0.3)]">
            OUR EVENTS
          </span>

          <h2 className="font-display text-[22px] sm:text-[26px] font-extrabold leading-[1.12] tracking-[-0.025em] text-white mt-2.5 drop-shadow-[0_2px_10px_rgba(0,77,64,0.22)]">
            Events &amp; Activities
          </h2>

          <p className="text-[12px] sm:text-[13px] leading-[1.48] text-white/92 mt-1.5 font-medium">
            Discover upcoming events, registrations, and programs by Give Laurels
            Foundation of India.
          </p>
        </div>

        {/* Right-Side Animated 2D/3D Cartoon Calendar & Trophy Illustration */}
        <div className="pointer-events-none absolute right-1 sm:right-2.5 top-1/2 -translate-y-1/2 z-10 w-[134px] sm:w-[168px] h-[106px] sm:h-[130px] flex items-center justify-center">
          <EventsHeroIllustration className="w-full h-full" />
        </div>
      </section>

      {/* 2. Horizontally Scrollable Event Status Filter Bar */}
      <div
        role="tablist"
        aria-label="Filter events by status"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 sm:-mx-5 px-4 sm:px-5 py-0.5"
      >
        {EVENT_STATUS_TABS.map(({ id, label, Icon }) => {
          const isActive = activeStatusTab === id;

          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveStatusTab(id)}
              className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 sm:px-4 rounded-full font-display text-[12px] sm:text-[12.5px] font-bold whitespace-nowrap shrink-0 transition-all duration-200 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C] ${
                isActive
                  ? 'bg-gradient-to-r from-[#00695C] via-[#008577] to-[#10A37F] text-white shadow-[0_8px_18px_-6px_rgba(0,105,92,0.58)] scale-[1.02]'
                  : 'bg-white text-[#173C38] border border-[#DDEBE5] shadow-[0_4px_12px_-6px_rgba(0,105,92,0.12)] hover:border-[#B7DFD1] hover:text-[#00695C]'
              }`}
            >
              <Icon
                className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
                  isActive ? 'text-[#FFC107] scale-110' : 'text-[#00695C]'
                }`}
                strokeWidth={2.2}
                aria-hidden="true"
              />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* 3. Event List Header + Search & Filter Circular Action Buttons */}
      <section aria-label="Events list controls" className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 rounded-[11px] bg-[#E8F9F1] text-[#004D40] items-center justify-center shrink-0"
            >
              <CalendarDays className="h-[18px] w-[18px]" strokeWidth={2.2} />
            </span>
            <h3 className="font-display text-[17px] sm:text-[19px] font-extrabold tracking-[-0.02em] text-[#003B31] truncate">
              {activeTabConfig.label}{' '}
              <span className="text-[#F59E0B] tabular-nums">
                ({filteredEvents.length})
              </span>
            </h3>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label={searchOpen ? 'Hide event search' : 'Search events'}
              aria-expanded={searchOpen}
              className={`relative h-10 w-10 rounded-full border flex items-center justify-center transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C] ${
                searchOpen || normalizedQuery.length > 0
                  ? 'bg-[#E8F9F1] border-[#00695C] text-[#004D40] shadow-[0_6px_14px_-6px_rgba(0,105,92,0.38)]'
                  : 'bg-white border-[#DDEBE5] text-[#00695C] shadow-[0_4px_12px_-6px_rgba(0,105,92,0.16)] hover:border-[#B7DFD1]'
              }`}
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={2.2} aria-hidden="true" />
              {normalizedQuery.length > 0 && !searchOpen && (
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#FF6B6B]"
                />
              )}
            </button>

            <button
              type="button"
              onClick={() => setFilterPanelOpen((prev) => !prev)}
              aria-label={
                filterPanelOpen ? 'Hide event filters' : 'Filter events'
              }
              aria-expanded={filterPanelOpen}
              className={`relative h-10 w-10 rounded-full border flex items-center justify-center transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C] ${
                filterPanelOpen || activeFilterCount > 0
                  ? 'bg-[#E8F9F1] border-[#00695C] text-[#004D40] shadow-[0_6px_14px_-6px_rgba(0,105,92,0.38)]'
                  : 'bg-white border-[#DDEBE5] text-[#00695C] shadow-[0_4px_12px_-6px_rgba(0,105,92,0.16)] hover:border-[#B7DFD1]'
              }`}
            >
              <Filter className="h-[17px] w-[17px]" strokeWidth={2.2} aria-hidden="true" />
              {activeFilterCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF6B6B] text-white font-display text-[10px] font-extrabold flex items-center justify-center shadow-sm"
                >
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Expandable Search Input */}
        {searchOpen && (
          <div className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-3.5 h-[17px] w-[17px] text-[#00695C]"
              strokeWidth={2.1}
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, category, focus, or details..."
              aria-label="Search foundation events and activities"
              className="w-full min-h-[44px] pl-10 pr-10 py-2 rounded-[16px] bg-white border border-[#B7DFD1] text-[13px] text-[#003B31] placeholder:text-[#667873] shadow-[0_8px_20px_-12px_rgba(0,105,92,0.25)] transition-colors focus:outline-none focus:border-[#00695C] focus:ring-2 focus:ring-[#E8F9F1]"
            />
            {searchQuery.length > 0 && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search query"
                className="absolute right-1.5 h-9 w-9 rounded-full flex items-center justify-center text-[#667873] hover:text-[#003B31] active:scale-95"
              >
                <X className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
              </button>
            )}
          </div>
        )}

        {/* Expandable Category & Registration Filter Drawer */}
        {filterPanelOpen && (
          <div className="rounded-[18px] bg-white border border-[#DDEBE5] p-3.5 shadow-[0_12px_26px_-14px_rgba(0,105,92,0.18)] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="font-display text-[12px] font-extrabold uppercase tracking-[0.05em] text-[#004D40]">
                Filter by Category &amp; Registration
              </p>
              {hasActiveSearchOrFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-[11.5px] font-bold text-[#FF6B6B] hover:text-[#E85555] transition-colors"
                >
                  Reset All
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {availableCategories.map((category) => {
                const isSelected = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`min-h-[32px] px-3 rounded-full font-display text-[11.5px] font-bold transition-all active:scale-[0.97] ${
                      isSelected
                        ? 'bg-[#00695C] text-white shadow-[0_6px_14px_-6px_rgba(0,105,92,0.5)]'
                        : 'bg-[#F2FBF7] text-[#172B27] border border-[#DDEBE5] hover:border-[#B7DFD1]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <div className="pt-2 border-t border-[#DDEBE5] flex items-center justify-between gap-2">
              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={registrationOpenOnly}
                  onChange={(e) => setRegistrationOpenOnly(e.target.checked)}
                  className="h-4 w-4 rounded border-[#B7DFD1] text-[#00695C] accent-[#00695C] focus:ring-[#00695C]"
                />
                <span className="text-[12px] font-semibold text-[#003B31]">
                  Registration Open Only
                </span>
              </label>

              <button
                type="button"
                onClick={() => setFilterPanelOpen(false)}
                className="px-3 py-1 rounded-full bg-[#E8F9F1] text-[#004D40] font-display text-[11.5px] font-bold hover:bg-[#C5E6D9]"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 4. Loading & Error States */}
      {status === 'loading' && (
        <LoadingState variant="cards" count={4} label="Loading foundation events" />
      )}

      {status === 'error' && (
        <ErrorState
          title="Unable to load events"
          message={
            errorMessage ??
            'We could not retrieve foundation events right now. Please try again.'
          }
          onRetry={() => {
            void refresh(async () => [...FOUNDATION_PROGRAMS]);
          }}
        />
      )}

      {/* 5. Event Cards Grid or Honest Empty States */}
      {status === 'success' && filteredEvents.length > 0 && (
        <section aria-label={`${activeTabConfig.label} list`} className="space-y-3">
          {activeStatusTab === 'my-events' && isGtstAuthenticated && onOpenGtstPortal && (
            <div className="rounded-[18px] bg-gradient-to-r from-[#E8F9F1] via-[#F2FBF7] to-[#FFF0F0] border border-[#B7DFD1] px-3.5 py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-display text-[12.5px] font-extrabold text-[#003B31]">
                  GTST+ Student Session Active
                </p>
                <p className="text-[11.5px] text-[#004D40] leading-snug mt-0.5">
                  View your hall ticket, mock schedule, and registration status.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenGtstPortal}
                className="shrink-0 px-3.5 py-2 rounded-full bg-[#00695C] text-white font-display text-[11.5px] font-bold shadow-sm hover:brightness-105 active:scale-[0.97]"
              >
                Dashboard
              </button>
            </div>
          )}

          <div
            key={`${activeStatusTab}-${selectedCategory}-${registrationOpenOnly ? 'open' : 'all'}`}
            className="grid grid-cols-1 min-[375px]:grid-cols-2 gap-3 sm:gap-4 items-stretch"
          >
            {filteredEvents.map((program, idx) => (
              <EventDiscoveryCard
                key={program.id}
                program={program}
                index={idx}
                onViewDetails={handleOpenItemDetails}
                onOpenInAppBrowser={onOpenInAppBrowser}
              />
            ))}
          </div>
        </section>
      )}

      {status === 'success' && filteredEvents.length === 0 && (
        <section aria-label="Empty events state">
          {hasActiveSearchOrFilters ? (
            <EmptyState
              icon={<SearchX className="h-6 w-6" strokeWidth={1.9} aria-hidden="true" />}
              title="No matching events found"
              description={
                normalizedQuery
                  ? `No foundation events or activities match "${searchQuery.trim()}". Clear your search or filters to view all items.`
                  : 'No events match your current category or registration filter.'
              }
              actionLabel="Clear Search & Filters"
              onAction={handleResetFilters}
            />
          ) : activeStatusTab === 'completed' ? (
            <EmptyState
              icon={
                <CheckCircle2
                  className="h-6 w-6 text-[#10B981]"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              }
              title="No completed events archived yet"
              description="Completed foundation events and highlight galleries will appear here once published by Give Laurels Foundation of India."
              actionLabel="View All Events"
              onAction={() => setActiveStatusTab('all')}
            />
          ) : activeStatusTab === 'my-events' ? (
            <EmptyState
              icon={
                <Sparkles
                  className="h-6 w-6 text-[#00695C]"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              }
              title="No registered events synced yet"
              description="Sign in to the GTST+ Student Portal to view your active student registration, or explore open foundation events to register."
              actionLabel={
                onOpenGtstPortal ? 'Open GTST+ Student Portal' : 'Explore All Events'
              }
              onAction={
                onOpenGtstPortal
                  ? onOpenGtstPortal
                  : () => setActiveStatusTab('all')
              }
            />
          ) : (
            <EmptyState
              icon={<CalendarDays className="h-6 w-6" strokeWidth={1.9} aria-hidden="true" />}
              title="More exciting events are coming soon!"
              description="Verified schedules and registration details for upcoming Give Laurels Foundation events will be published here once announced."
              actionLabel="View All Events"
              onAction={() => setActiveStatusTab('all')}
            />
          )}
        </section>
      )}
    </div>
  );
};
