import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  FileText,
  Filter,
  GraduationCap,
  Layers,
  LayoutGrid,
  Megaphone,
  RefreshCw,
  Search,
  SearchX,
  X,
  type LucideIcon,
} from 'lucide-react';
import { FOUNDATION_PROGRAMS } from '../data/foundation.ts';
import {
  UPDATES_SCREEN_COPY,
  type FoundationUpdateRecord,
} from '../data/updates.ts';
import type { InAppBrowserRequest } from '../services/inAppBrowserPolicy.ts';
import { fetchFoundationUpdates } from '../services/updatesService.ts';
import type { FoundationProgram, TabId } from '../types/foundation.ts';
import { AnnouncementCard } from '../components/updates/AnnouncementCard.tsx';
import { FeaturedAnnouncementCard } from '../components/updates/FeaturedAnnouncementCard.tsx';
import { UpdateShowcaseCard } from '../components/updates/UpdateShowcaseCard.tsx';
import {
  ExploreEventsIcon,
  ExploreProgramsIcon,
  UpdatesEmptyIllustration,
  UpdatesHeroIllustration,
} from '../components/updates/UpdatesIllustrations.tsx';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  SectionHeader,
} from '../components/ui/index.ts';

export type UpdatesCategoryTabId =
  | 'all'
  | 'announcements'
  | 'programs'
  | 'events'
  | 'notices';

interface CategoryTabConfig {
  id: UpdatesCategoryTabId;
  label: string;
  Icon: LucideIcon;
}

const UPDATES_CATEGORY_TABS: readonly CategoryTabConfig[] = [
  { id: 'all', label: 'All Updates', Icon: LayoutGrid },
  { id: 'announcements', label: 'Announcements', Icon: Megaphone },
  { id: 'programs', label: 'Programs', Icon: GraduationCap },
  { id: 'events', label: 'Events', Icon: CalendarDays },
  { id: 'notices', label: 'Notices', Icon: FileText },
] as const;

export interface UpdatesScreenProps {
  onNavigate: (tab: TabId) => void;
  onOpenUpdateDetail: (updateId: string) => void;
  onOpenProgramDetail?: (program: FoundationProgram) => void;
  onOpenEventDetail?: (eventId: string) => void;
  onOpenInAppBrowser?: (request: InAppBrowserRequest) => void;
}

type UpdatesLoadStatus = 'loading' | 'success' | 'error';

function matchesPublishedCategoryTab(
  item: FoundationUpdateRecord,
  tab: UpdatesCategoryTabId,
): boolean {
  if (tab === 'all') return true;
  if (tab === 'announcements') {
    return (
      item.category === 'General Announcement' ||
      item.category === 'Foundation News'
    );
  }
  if (tab === 'programs') {
    return (
      item.category === 'Programs' ||
      item.category === 'Scholarships' ||
      item.category === 'Education'
    );
  }
  if (tab === 'events') return item.category === 'Events';
  if (tab === 'notices') {
    return Boolean(item.important) || item.category === 'Examinations';
  }
  return true;
}

function matchesProgramUpdateTab(
  program: FoundationProgram,
  tab: UpdatesCategoryTabId,
): boolean {
  if (tab === 'all') return true;
  if (tab === 'events') return program.id === 'rangavallika';
  if (tab === 'programs') return program.id !== 'rangavallika';
  return false;
}

/**
 * Redesigned Updates & Announcements Screen (/updates).
 * Combines verified live announcements from fetchFoundationUpdates() (with
 * genuine loading, error, empty-state, and Check Again refresh behavior) with
 * horizontal image-first active foundation program & event highlight cards and
 * Explore Active Foundation Sections navigation.
 */
export const UpdatesScreen: React.FC<UpdatesScreenProps> = ({
  onNavigate,
  onOpenUpdateDetail,
  onOpenProgramDetail,
  onOpenEventDetail,
  onOpenInAppBrowser,
}) => {
  const uid = useId().replace(/:/g, '');
  const [status, setStatus] = useState<UpdatesLoadStatus>('loading');
  const [updates, setUpdates] = useState<FoundationUpdateRecord[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [readIds, setReadIds] = useState<ReadonlySet<string>>(() => new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<UpdatesCategoryTabId>('all');
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [registrationOpenOnly, setRegistrationOpenOnly] = useState(false);
  const [publishedNoticesOnly, setPublishedNoticesOnly] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);

  const loadUpdates = useCallback(async () => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setStatus('loading');
    setErrorMessage(null);

    try {
      const records = await fetchFoundationUpdates(controller.signal);
      if (controller.signal.aborted) return;
      setUpdates(records);
      setStatus('success');
    } catch (error) {
      if (controller.signal.aborted) return;
      const message =
        error instanceof Error
          ? error.message
          : 'We could not load foundation updates right now. Please try again.';
      setErrorMessage(message);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    void loadUpdates();
    return () => {
      abortControllerRef.current?.abort();
    };
  }, [loadUpdates]);

  const handleMarkRead = useCallback((updateId: string) => {
    setReadIds((prev) => {
      if (prev.has(updateId)) return prev;
      const next = new Set(prev);
      next.add(updateId);
      return next;
    });
  }, []);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  // Filtered published announcements from fetchFoundationUpdates()
  const filteredPublishedUpdates = useMemo(() => {
    return updates.filter((item) => {
      if (!matchesPublishedCategoryTab(item, activeTab)) return false;
      if (!normalizedQuery) return true;

      const haystack = [
        item.title,
        item.summary,
        item.category,
        item.content.join(' '),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(normalizedQuery);
    });
  }, [activeTab, normalizedQuery, updates]);

  // Verified active foundation program & event highlights (zero invented facts)
  const filteredActiveHighlights = useMemo(() => {
    if (publishedNoticesOnly) return [];

    return FOUNDATION_PROGRAMS.filter((program) => {
      if (!matchesProgramUpdateTab(program, activeTab)) return false;
      if (registrationOpenOnly && program.registrationAvailable === false) {
        return false;
      }
      if (!normalizedQuery) return true;

      const haystack = [
        program.name,
        program.subtitle ?? '',
        program.category,
        program.focusArea,
        program.summary,
        program.statusLabel,
        ...program.details.map((d) => `${d.label} ${d.value}`),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(normalizedQuery);
    });
  }, [activeTab, normalizedQuery, publishedNoticesOnly, registrationOpenOnly]);

  const featuredPublished = useMemo(
    () => filteredPublishedUpdates.filter((item) => Boolean(item.featured)),
    [filteredPublishedUpdates],
  );

  const importantPublished = useMemo(
    () =>
      filteredPublishedUpdates.filter(
        (item) => !item.featured && Boolean(item.important),
      ),
    [filteredPublishedUpdates],
  );

  const regularPublished = useMemo(
    () =>
      filteredPublishedUpdates.filter(
        (item) => !item.featured && !item.important,
      ),
    [filteredPublishedUpdates],
  );

  const activeExtraFilterCount =
    (registrationOpenOnly ? 1 : 0) + (publishedNoticesOnly ? 1 : 0);

  const hasSearchOrExtraFilters =
    normalizedQuery.length > 0 || activeExtraFilterCount > 0;

  const totalVisibleCards =
    filteredPublishedUpdates.length + filteredActiveHighlights.length;

  const handleResetFilters = () => {
    setSearchQuery('');
    setActiveTab('all');
    setRegistrationOpenOnly(false);
    setPublishedNoticesOnly(false);
  };

  const handleOpenProgramItem = (program: FoundationProgram) => {
    if (program.id === 'rangavallika' && onOpenEventDetail) {
      onOpenEventDetail('rangavallika');
      return;
    }
    if (onOpenProgramDetail) {
      onOpenProgramDetail(program);
      return;
    }
    onNavigate(program.id === 'rangavallika' ? 'events' : 'programs');
  };

  const handleInAppBrowser = (request: InAppBrowserRequest) => {
    if (onOpenInAppBrowser) {
      onOpenInAppBrowser(request);
      return;
    }
    onNavigate('programs');
  };

  const isNoticesOnlyView =
    activeTab === 'announcements' ||
    activeTab === 'notices' ||
    publishedNoticesOnly;

  return (
    <div className="space-y-4 sm:space-y-5 animate-screen-enter">
      {/* 1. Premium Purple Updates Hero Banner */}
      <section
        aria-label="Updates and Announcements overview"
        className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#169987] via-[#00695C] to-[#00796B] px-4 py-4 sm:px-5 sm:py-5 shadow-[0_18px_36px_-14px_rgba(0,105,92,0.44)]"
      >
        {/* Atmospheric Pink & Cyan Glows + Flowing Waves */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-8 h-36 w-36 rounded-full bg-[#38BDF8]/30 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-12 right-12 h-36 w-44 rounded-full bg-[#FF6B6B]/40 blur-2xl"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 420 150"
          preserveAspectRatio="none"
          className="pointer-events-none select-none absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient id={`up-wave-1-${uid}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#00897B" stopOpacity="0.16" />
              <stop offset="55%" stopColor="#FF6B6B" stopOpacity="0.46" />
              <stop offset="100%" stopColor="#4DB6AC" stopOpacity="0.38" />
            </linearGradient>
            <linearGradient id={`up-wave-2-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.06" />
            </linearGradient>
          </defs>
          <path
            d="M0 18 C 110 2, 185 44, 290 22 C 345 10, 385 16, 420 34 L 420 0 L 0 0 Z"
            fill={`url(#up-wave-2-${uid})`}
          />
          <path
            d="M0 150 L0 128 C 92 140, 184 102, 274 124 C 334 138, 380 124, 420 100 L 420 150 Z"
            fill={`url(#up-wave-1-${uid})`}
          />
        </svg>

        {/* Left Copy Block */}
        <div className="relative z-10 max-w-[63%] sm:max-w-[62%] pr-1">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 text-[#004D40] font-display text-[11px] font-extrabold tracking-[0.02em] shadow-[0_6px_14px_-4px_rgba(0,77,64,0.3)]">
            <Megaphone className="h-3.5 w-3.5 text-[#00695C]" strokeWidth={2.4} aria-hidden="true" />
            <span>Updates</span>
          </span>

          <h2 className="font-display text-[20px] sm:text-[24px] font-extrabold leading-[1.14] tracking-[-0.025em] text-white mt-2.5 drop-shadow-[0_2px_10px_rgba(0,77,64,0.22)]">
            Stay Informed, Stay Connected!
          </h2>

          <p className="text-[11.5px] sm:text-[12.5px] leading-[1.48] text-white/92 mt-1.5 font-medium">
            {UPDATES_SCREEN_COPY.intro}
          </p>
        </div>

        {/* Right Animated 2D/3D Megaphone, Bell & Checklist Illustration */}
        <div className="pointer-events-none absolute right-0.5 sm:right-2 top-1/2 -translate-y-1/2 z-10 w-[138px] sm:w-[174px] h-[108px] sm:h-[132px] flex items-center justify-center">
          <UpdatesHeroIllustration className="w-full h-full" />
        </div>
      </section>

      {/* 2. Search Bar & Separate Filter Button */}
      <section aria-label="Search and filter updates" className="space-y-2.5">
        <div className="flex items-center gap-2.5">
          <div className="relative flex-1 flex items-center">
            <Search
              className="pointer-events-none absolute left-3.5 h-[18px] w-[18px] text-[#00695C]"
              strokeWidth={2.1}
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search updates by title or description..."
              aria-label="Search foundation updates"
              className="w-full min-h-[46px] pl-10 pr-10 py-2.5 rounded-full bg-white border border-[#DDEBE5] text-[13px] text-[#003B31] placeholder:text-[#667873] shadow-[0_8px_20px_-14px_rgba(0,105,92,0.22)] transition-colors focus:outline-none focus:border-[#00695C] focus:ring-2 focus:ring-[#E8F9F1]"
            />
            {searchQuery.length > 0 && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-1.5 min-h-[38px] min-w-[38px] rounded-full flex items-center justify-center text-[#667873] hover:text-[#003B31] active:scale-95 focus-visible:outline-2 focus-visible:outline-[#00695C]"
              >
                <X className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setFilterDrawerOpen((prev) => !prev)}
            aria-label={filterDrawerOpen ? 'Hide update filters' : 'Filter updates'}
            aria-expanded={filterDrawerOpen}
            className={`relative h-[46px] w-[46px] rounded-full border flex items-center justify-center shrink-0 transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C] ${
              filterDrawerOpen || activeExtraFilterCount > 0
                ? 'bg-[#E8F9F1] border-[#00695C] text-[#004D40] shadow-[0_8px_18px_-8px_rgba(0,105,92,0.4)]'
                : 'bg-white border-[#DDEBE5] text-[#00695C] shadow-[0_8px_20px_-14px_rgba(0,105,92,0.22)] hover:border-[#B7DFD1]'
            }`}
          >
            <Filter className="h-[18px] w-[18px]" strokeWidth={2.2} aria-hidden="true" />
            {activeExtraFilterCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF6B6B] text-white font-display text-[10px] font-extrabold flex items-center justify-center shadow-sm"
              >
                {activeExtraFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Inline Filter Options Drawer */}
        {filterDrawerOpen && (
          <div className="rounded-[18px] bg-white border border-[#DDEBE5] p-3.5 shadow-[0_12px_26px_-14px_rgba(0,105,92,0.18)] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="font-display text-[11.5px] font-extrabold uppercase tracking-[0.05em] text-[#004D40]">
                Refine Updates Feed
              </p>
              {hasSearchOrExtraFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-[11.5px] font-bold text-[#FF6B6B] hover:text-[#E85555]"
                >
                  Reset All
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-0.5">
              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={registrationOpenOnly}
                  onChange={(e) => setRegistrationOpenOnly(e.target.checked)}
                  className="h-4 w-4 rounded border-[#B7DFD1] accent-[#00695C]"
                />
                <span className="text-[12px] font-semibold text-[#003B31]">
                  Registration Open Only
                </span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={publishedNoticesOnly}
                  onChange={(e) => setPublishedNoticesOnly(e.target.checked)}
                  className="h-4 w-4 rounded border-[#B7DFD1] accent-[#00695C]"
                />
                <span className="text-[12px] font-semibold text-[#003B31]">
                  Published Notices Only ({updates.length})
                </span>
              </label>
            </div>
          </div>
        )}
      </section>

      {/* 3. Horizontally Scrollable Update Category Filter Pills */}
      <div
        role="tablist"
        aria-label="Filter updates by category"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 sm:-mx-5 px-4 sm:px-5 py-0.5"
      >
        {UPDATES_CATEGORY_TABS.map(({ id, label, Icon }) => {
          const isSelected = activeTab === id;

          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 sm:px-4 rounded-full font-display text-[12px] sm:text-[12.5px] font-bold whitespace-nowrap shrink-0 transition-all duration-150 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C] ${
                isSelected
                  ? 'bg-gradient-to-r from-[#00695C] via-[#00796B] to-[#00897B] text-white shadow-[0_8px_18px_-6px_rgba(0,105,92,0.58)]'
                  : 'bg-white text-[#003B31] border border-[#DDEBE5] shadow-[0_4px_12px_-6px_rgba(0,105,92,0.12)] hover:border-[#B7DFD1] hover:text-[#004D40]'
              }`}
            >
              <Icon
                className={`h-3.5 w-3.5 shrink-0 ${
                  isSelected ? 'text-white' : 'text-[#00695C]'
                }`}
                strokeWidth={2.2}
                aria-hidden="true"
              />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* 4. Loading State */}
      {status === 'loading' && (
        <LoadingState
          variant="cards"
          count={3}
          label="Loading foundation updates"
        />
      )}

      {/* 5. Error State with Working Retry (Never replaced with Empty State) */}
      {status === 'error' && (
        <ErrorState
          title="Unable to load updates"
          message={
            errorMessage ??
            'We could not retrieve foundation updates right now. Please try again.'
          }
          retryLabel="Retry"
          onRetry={() => {
            void loadUpdates();
          }}
        />
      )}

      {/* 6. Published Official Announcements (When Present in Backend/Data) */}
      {status === 'success' && featuredPublished.length > 0 && (
        <section aria-label="Featured announcement" className="space-y-3">
          <SectionHeader
            title="Featured Update"
            subtitle="Highlighted announcement from Give Laurels Foundation"
          />
          {featuredPublished.map((item) => (
            <FeaturedAnnouncementCard
              key={item.id}
              update={item}
              onReadMore={(id) => {
                handleMarkRead(id);
                onOpenUpdateDetail(id);
              }}
            />
          ))}
        </section>
      )}

      {status === 'success' && importantPublished.length > 0 && (
        <section aria-label="Important notices" className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-[#FFF0F0] text-[#E85555]">
              <AlertCircle className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
            </span>
            <SectionHeader
              title="Important Notices"
              count={importantPublished.length}
              subtitle="Priority updates requiring timely attention"
              className="flex-1"
            />
          </div>
          <div className="space-y-3">
            {importantPublished.map((item) => (
              <AnnouncementCard
                key={item.id}
                update={item}
                isRead={readIds.has(item.id)}
                onMarkRead={handleMarkRead}
                onReadMore={onOpenUpdateDetail}
              />
            ))}
          </div>
        </section>
      )}

      {status === 'success' && regularPublished.length > 0 && (
        <section aria-label="Published announcements" className="space-y-3">
          <SectionHeader
            title="Latest Official Notices"
            count={regularPublished.length}
            subtitle="Published announcements from Give Laurels Foundation"
          />
          <div className="space-y-3">
            {regularPublished.map((item) => (
              <AnnouncementCard
                key={item.id}
                update={item}
                isRead={readIds.has(item.id)}
                onMarkRead={handleMarkRead}
                onReadMore={onOpenUpdateDetail}
              />
            ))}
          </div>
        </section>
      )}

      {/* 7. Active Verified Program & Event Update Cards */}
      {status === 'success' && filteredActiveHighlights.length > 0 && (
        <section
          aria-label="Active foundation updates and opportunities"
          className="space-y-3"
        >
          {filteredActiveHighlights.map((program) => (
            <UpdateShowcaseCard
              key={program.id}
              program={program}
              onViewDetails={handleOpenProgramItem}
              onOpenInAppBrowser={handleInAppBrowser}
            />
          ))}
        </section>
      )}

      {/* 8. Premium Empty State when Searching/Filtering Yields Zero Matches */}
      {status === 'success' &&
        totalVisibleCards === 0 &&
        hasSearchOrExtraFilters &&
        !(publishedNoticesOnly && updates.length === 0 && !normalizedQuery) && (
          <EmptyState
            icon={<SearchX className="h-6 w-6" strokeWidth={1.9} aria-hidden="true" />}
            title="No matching updates found"
            description={
              normalizedQuery
                ? `No updates match "${searchQuery.trim()}". Clear your search or filters to view all foundation updates.`
                : 'No updates match your selected filters.'
            }
            actionLabel="Clear Search & Filters"
            onAction={handleResetFilters}
          />
        )}

      {/* 9. Premium Official Notices Empty State (Full view on Announcements/Notices or Compact Status on All Updates when 0 published notices exist) */}
      {status === 'success' &&
        updates.length === 0 &&
        !normalizedQuery &&
        (isNoticesOnlyView ? (
          <section
            aria-label="Official updates status"
            className="rounded-[24px] bg-white border border-[#DDEBE5] px-5 py-7 text-center shadow-[0_14px_30px_-16px_rgba(0,105,92,0.16)] flex flex-col items-center"
          >
            <div className="h-[104px] w-[104px] flex items-center justify-center">
              <UpdatesEmptyIllustration className="h-full w-full" />
            </div>

            <h3 className="font-display text-[17px] sm:text-[18px] font-extrabold text-[#003B31] mt-2">
              {UPDATES_SCREEN_COPY.emptyTitle}
            </h3>

            <p className="text-[12.5px] sm:text-[13px] leading-relaxed text-[#526B65] max-w-[320px] mt-1.5">
              {UPDATES_SCREEN_COPY.emptyDescription}
            </p>

            <button
              type="button"
              onClick={() => {
                void loadUpdates();
              }}
              className="mt-4 inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2 rounded-full bg-gradient-to-r from-[#00695C] via-[#00796B] to-[#00897B] text-white font-display text-[12.5px] font-bold shadow-[0_10px_20px_-8px_rgba(0,105,92,0.55)] transition-all duration-150 hover:brightness-105 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
            >
              <RefreshCw className="h-3.5 w-3.5 shrink-0" strokeWidth={2.3} aria-hidden="true" />
              <span>Check Again</span>
            </button>
          </section>
        ) : activeTab === 'all' ? (
          <section
            aria-label="Official notices check"
            className="rounded-[22px] bg-white border border-[#DDEBE5] p-3.5 sm:p-4 shadow-[0_10px_24px_-16px_rgba(0,105,92,0.14)] flex items-center gap-3.5"
          >
            <div className="h-14 w-14 shrink-0 flex items-center justify-center">
              <UpdatesEmptyIllustration className="h-full w-full" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-[13.5px] font-extrabold text-[#003B31] leading-snug">
                {UPDATES_SCREEN_COPY.emptyTitle}
              </h3>
              <p className="text-[11.5px] text-[#526B65] leading-snug mt-0.5 line-clamp-2">
                {UPDATES_SCREEN_COPY.emptyDescription}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                void loadUpdates();
              }}
              className="shrink-0 inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-full bg-[#E8F9F1] text-[#004D40] font-display text-[11.5px] font-bold hover:bg-[#C5E6D9] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
            >
              <RefreshCw className="h-3.5 w-3.5 shrink-0" strokeWidth={2.3} aria-hidden="true" />
              <span>Check Again</span>
            </button>
          </section>
        ) : null)}

      {/* 10. Explore Active Foundation Sections */}
      <section aria-label="Explore active foundation sections" className="pt-1 space-y-3">
        <div className="flex items-start gap-2.5 px-0.5">
          <span
            aria-hidden="true"
            className="mt-0.5 inline-flex h-7 w-7 rounded-lg bg-[#E8F9F1] text-[#00695C] items-center justify-center shrink-0"
          >
            <Layers className="h-4 w-4" strokeWidth={2.2} />
          </span>
          <div className="min-w-0">
            <h3 className="font-display text-[15.5px] sm:text-[16.5px] font-extrabold tracking-[-0.015em] text-[#003B31] leading-tight">
              Explore Active Foundation Sections
            </h3>
            <p className="text-[12px] text-[#526B65] mt-0.5 leading-snug">
              Browse our current programs and cultural events while new notices
              are awaited.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => onNavigate('programs')}
            className="group flex items-center justify-between gap-2.5 rounded-[20px] bg-white border border-[#DDEBE5] p-3 sm:p-3.5 text-left shadow-[0_10px_24px_-16px_rgba(0,105,92,0.16)] transition-all duration-150 hover:border-[#B7DFD1] hover:shadow-[0_14px_28px_-16px_rgba(0,105,92,0.24)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <ExploreProgramsIcon className="h-10 w-10 sm:h-11 sm:w-11 shrink-0" />
              <div className="min-w-0">
                <p className="font-display text-[14px] font-extrabold text-[#003B31] leading-tight truncate">
                  Programs
                </p>
                <p className="text-[11px] text-[#526B65] leading-snug mt-0.5 line-clamp-2">
                  Explore our training, scholarship and skill programs
                </p>
              </div>
            </div>
            <span className="h-7 w-7 rounded-full bg-[#F2FBF7] text-[#00695C] flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:translate-x-0.5">
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('events')}
            className="group flex items-center justify-between gap-2.5 rounded-[20px] bg-white border border-[#DDEBE5] p-3 sm:p-3.5 text-left shadow-[0_10px_24px_-16px_rgba(0,105,92,0.16)] transition-all duration-150 hover:border-[#B7DFD1] hover:shadow-[0_14px_28px_-16px_rgba(0,105,92,0.24)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <ExploreEventsIcon className="h-10 w-10 sm:h-11 sm:w-11 shrink-0" />
              <div className="min-w-0">
                <p className="font-display text-[14px] font-extrabold text-[#003B31] leading-tight truncate">
                  Events
                </p>
                <p className="text-[11px] text-[#526B65] leading-snug mt-0.5 line-clamp-2">
                  View upcoming and ongoing events
                </p>
              </div>
            </div>
            <span className="h-7 w-7 rounded-full bg-[#F2FBF7] text-[#00695C] flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:translate-x-0.5">
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
            </span>
          </button>
        </div>
      </section>
    </div>
  );
};
