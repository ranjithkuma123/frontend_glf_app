import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BellOff,
  BellRing,
  CheckCheck,
  GraduationCap,
  Info,
} from 'lucide-react';
import {
  NOTIFICATIONS_SCREEN_COPY,
  resolveValidatedDestination,
  type NotificationFilter,
  type NotificationRecord,
} from '../data/notifications.ts';
import type { UseNotificationsCenterResult } from '../services/notificationsService.ts';
import type { TabId } from '../types/foundation.ts';
import { NotificationCard } from '../components/notifications/NotificationCard.tsx';
import { NotificationDetailModal } from '../components/notifications/NotificationDetailModal.tsx';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../components/ui/index.ts';

export interface NotificationsScreenProps {
  notificationsState: UseNotificationsCenterResult;
  onNavigate: (tab: TabId) => void;
  onOpenProgramDetail: (programId: string) => void;
  onOpenEventDetail: (eventId: string) => void;
  onOpenUpdateDetail: (updateId: string) => void;
  onOpenProfile: () => void;
}

/**
 * Complete Stage-13 Notifications Centre Screen (/notifications).
 * Supports All & Unread filters, validated destination navigation, read-state
 * synchronization with the header badge, honest empty/loading/error states,
 * and transparent push-infrastructure readiness reporting.
 */
export const NotificationsScreen: React.FC<NotificationsScreenProps> = ({
  notificationsState,
  onNavigate,
  onOpenProgramDetail,
  onOpenEventDetail,
  onOpenUpdateDetail,
  onOpenProfile,
}) => {
  const {
    status,
    notifications,
    unreadCount,
    errorMessage,
    pushInfo,
    reload,
    markAsRead,
    markAllAsRead,
  } = notificationsState;

  const [activeFilter, setActiveFilter] = useState<NotificationFilter>('all');
  const [selectedDetailNotification, setSelectedDetailNotification] =
    useState<NotificationRecord | null>(null);

  const visibleNotifications = useMemo(() => {
    if (activeFilter === 'unread') {
      return notifications.filter((item) => !item.read);
    }
    return notifications;
  }, [activeFilter, notifications]);

  const handleSelectNotification = (item: NotificationRecord) => {
    if (!item.read) {
      markAsRead(item.id);
    }

    const validDestination = resolveValidatedDestination(item.destination);
    if (!validDestination) {
      setSelectedDetailNotification({ ...item, read: true });
      return;
    }

    switch (validDestination.type) {
      case 'program':
        onOpenProgramDetail(validDestination.programId);
        return;
      case 'event':
        onOpenEventDetail(validDestination.eventId);
        return;
      case 'update':
        onOpenUpdateDetail(validDestination.updateId);
        return;
      case 'tab':
        onNavigate(validDestination.tab);
        return;
      case 'profile':
        onOpenProfile();
        return;
    }
  };

  return (
    <div className="space-y-5 animate-screen-enter">
      {/* Deep Teal Notifications Hero Banner */}
      <section
        aria-label="Notifications overview"
        className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#00796B] via-[#00695C] to-[#004D40] p-4 sm:p-5 text-white shadow-[0_16px_34px_-14px_rgba(0,77,64,0.48)] ring-1 ring-inset ring-white/18"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-8 -right-8 h-28 w-28 rounded-full bg-[#26A69A]/30 blur-xl"
        />
        <div className="relative z-10 flex items-center gap-3.5">
          <div className="relative h-14 w-14 rounded-2xl bg-white/14 border border-white/22 backdrop-blur-xs flex items-center justify-center shrink-0">
            <BellRing
              className={`h-7 w-7 text-[#FFC107] ${unreadCount > 0 ? 'cartoon-anim-bell' : ''}`}
              strokeWidth={2.2}
              aria-hidden="true"
            />
            {unreadCount > 0 && (
              <span
                className="absolute -top-1.5 -right-1.5 min-w-[22px] h-[22px] px-1.5 rounded-full bg-[#FF6B6B] text-white font-display text-[11px] font-extrabold leading-none flex items-center justify-center tabular-nums ring-2 ring-[#00695C] shadow-sm"
                aria-hidden="true"
              >
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-[18px] sm:text-[20px] font-extrabold leading-tight tracking-[-0.02em] text-white">
              Notifications
            </h2>
            <p className="text-[12.5px] leading-snug text-[#E8F9F1]/95 mt-1">
              Get the latest exam updates, announcements, and official alerts.
            </p>
          </div>
        </div>
      </section>

      {/* Compact All / Unread Filter Bar + Mark All as Read */}
      <div className="flex items-center justify-between gap-2.5">
        <div
          role="tablist"
          aria-label="Filter notifications"
          className="inline-flex items-center gap-1 p-1 rounded-2xl bg-white border border-[#DDEBE5] shadow-[0_6px_18px_-12px_rgba(0,105,92,0.14)]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeFilter === 'all'}
            onClick={() => setActiveFilter('all')}
            className={`min-h-[40px] px-4 rounded-xl font-display text-[12.5px] font-semibold whitespace-nowrap transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#00695C] ${
              activeFilter === 'all'
                ? 'bg-[#00695C] text-white shadow-[0_6px_14px_-6px_rgba(0,105,92,0.52)]'
                : 'text-[#667873] hover:text-[#172B27]'
            }`}
          >
            All{notifications.length > 0 ? ` (${notifications.length})` : ''}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeFilter === 'unread'}
            onClick={() => setActiveFilter('unread')}
            className={`min-h-[40px] px-4 rounded-xl font-display text-[12.5px] font-semibold whitespace-nowrap transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#00695C] ${
              activeFilter === 'unread'
                ? 'bg-[#00695C] text-white shadow-[0_6px_14px_-6px_rgba(0,105,92,0.52)]'
                : 'text-[#667873] hover:text-[#172B27]'
            }`}
          >
            Unread{unreadCount > 0 ? ` (${unreadCount})` : ''}
          </button>
        </div>

        {status === 'success' && unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllAsRead}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl bg-[#E8F9F1] text-[#00695C] font-display text-[12px] font-bold whitespace-nowrap transition-colors hover:bg-[#B7DFD1] active:scale-[0.98]"
          >
            <CheckCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Mark all read</span>
          </button>
        )}
      </div>

      {/* Loading Skeleton State */}
      {status === 'loading' && (
        <LoadingState
          variant="list"
          count={3}
          label="Loading notifications"
        />
      )}

      {/* Error State with Retry */}
      {status === 'error' && (
        <ErrorState
          title={NOTIFICATIONS_SCREEN_COPY.errorTitle}
          message={
            errorMessage ?? NOTIFICATIONS_SCREEN_COPY.errorDescription
          }
          retryLabel="Retry"
          onRetry={() => {
            void reload();
          }}
        />
      )}

      {/* Empty States */}
      {status === 'success' && notifications.length === 0 && (
        <div className="space-y-4">
          <EmptyState
            icon={
              <BellOff
                className="h-6 w-6"
                strokeWidth={1.9}
                aria-hidden="true"
              />
            }
            title={NOTIFICATIONS_SCREEN_COPY.emptyTitle}
            description={NOTIFICATIONS_SCREEN_COPY.emptyDescription}
            actionLabel="Refresh"
            onAction={() => {
              void reload();
            }}
          />

          {/* Quick Links to Updates & Programs */}
          <section
            aria-label="Explore updates and programs"
            className="rounded-[24px] bg-white border border-[#DDEBE5] p-4 shadow-[0_10px_24px_-16px_rgba(0,105,92,0.14)]"
          >
            <p className="font-display text-[13.5px] font-bold text-[#172B27]">
              Explore foundation updates
            </p>
            <p className="text-[12.5px] text-[#667873] mt-0.5">
              Visit Updates or active Programs for the latest foundation information.
            </p>

            <div className="mt-3.5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('updates')}
                className="flex items-center justify-between gap-2 min-h-[46px] px-3.5 py-2.5 rounded-2xl bg-[#F5FBF8] border border-[#DDEBE5] text-[#172B27] font-display text-[12.5px] font-semibold transition-colors hover:bg-[#E8F9F1] hover:border-[#B7DFD1] active:scale-[0.98]"
              >
                <span className="inline-flex items-center gap-2 min-w-0">
                  <BellRing
                    className="h-4 w-4 text-[#00695C] shrink-0"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <span className="truncate">Updates</span>
                </span>
                <ArrowRight
                  className="h-3.5 w-3.5 text-[#667873] shrink-0"
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('programs')}
                className="flex items-center justify-between gap-2 min-h-[46px] px-3.5 py-2.5 rounded-2xl bg-[#F5FBF8] border border-[#DDEBE5] text-[#172B27] font-display text-[12.5px] font-semibold transition-colors hover:bg-[#E8F9F1] hover:border-[#B7DFD1] active:scale-[0.98]"
              >
                <span className="inline-flex items-center gap-2 min-w-0">
                  <GraduationCap
                    className="h-4 w-4 text-[#00695C] shrink-0"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <span className="truncate">Programs</span>
                </span>
                <ArrowRight
                  className="h-3.5 w-3.5 text-[#667873] shrink-0"
                  aria-hidden="true"
                />
              </button>
            </div>
          </section>
        </div>
      )}

      {status === 'success' &&
        notifications.length > 0 &&
        visibleNotifications.length === 0 && (
          <EmptyState
            icon={
              <BellOff
                className="h-6 w-6"
                strokeWidth={1.9}
                aria-hidden="true"
              />
            }
            title={NOTIFICATIONS_SCREEN_COPY.emptyTitle}
            description={NOTIFICATIONS_SCREEN_COPY.unreadEmptyDescription}
            actionLabel="View All Notifications"
            onAction={() => setActiveFilter('all')}
          />
        )}

      {/* Vertically Stacked Notification Cards */}
      {status === 'success' && visibleNotifications.length > 0 && (
        <section aria-label="Notification list" className="space-y-3">
          {visibleNotifications.map((item) => (
            <NotificationCard
              key={item.id}
              notification={item}
              onSelect={handleSelectNotification}
            />
          ))}
        </section>
      )}

      {/* Honest Push Infrastructure Status Card (No fake registration or unsolicited prompt) */}
      <section
        aria-label="Push notification delivery status"
        className="rounded-[22px] bg-white border border-[#DDEBE5] p-4 shadow-[0_8px_22px_-16px_rgba(0,105,92,0.12)]"
      >
        <div className="flex items-start gap-3">
          <span className="h-9 w-9 rounded-xl bg-[#F5FBF8] border border-[#DDEBE5] text-[#00695C] flex items-center justify-center shrink-0">
            <Info className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="font-display text-[13.5px] font-bold text-[#172B27]">
              Push Notifications
            </h2>
            <p className="text-[12.5px] leading-relaxed text-[#667873] mt-0.5">
              {pushInfo.summary}
            </p>
          </div>
        </div>
      </section>

      <NotificationDetailModal
        notification={selectedDetailNotification}
        onClose={() => setSelectedDetailNotification(null)}
      />
    </div>
  );
};
