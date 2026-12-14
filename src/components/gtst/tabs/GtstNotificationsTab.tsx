import React from 'react';
import {
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  FileBarChart2,
  GraduationCap,
  IdCard,
  Laptop,
  Mail,
  Megaphone,
  RefreshCw,
  Undo2,
} from 'lucide-react';
import {
  formatLocalDateTime,
  normalizeStudentAnnouncements,
  type GtstResourceOutcome,
  type GtstStudentNotificationItem,
} from '../../../services/gtstDashboardService.ts';
import type { GtstDashboardScreen } from '../../../types/foundation.ts';
import { TabStatusState } from './TabStatusState.tsx';

export interface GtstNotificationsTabProps {
  loading: boolean;
  outcome: GtstResourceOutcome<GtstStudentNotificationItem[]>;
  hallTicketAvailable: boolean;
  isAuthenticated?: boolean;
  onNavigateSection: (section: GtstDashboardScreen) => void;
  onMarkRead: (id: string) => void;
  onBackToDashboard?: () => void;
  onRefresh: () => void;
}

const getNotificationCategoryIcon = (
  item: GtstStudentNotificationItem,
): React.ReactNode => {
  const titleLower = item.title.toLowerCase();
  if (item.targetSection === 'dashboard-hall-ticket' || titleLower.includes('hall ticket')) {
    return <IdCard className="h-5 w-5" aria-hidden="true" />;
  }
  if (item.targetSection === 'dashboard-exam-schedule' || titleLower.includes('schedule') || titleLower.includes('timetable') || titleLower.includes('analysis')) {
    return <CalendarDays className="h-5 w-5" aria-hidden="true" />;
  }
  if (item.targetSection === 'dashboard-study-materials' || titleLower.includes('material') || titleLower.includes('syllabus')) {
    return <BookOpen className="h-5 w-5" aria-hidden="true" />;
  }
  if (item.targetSection === 'dashboard-results' || titleLower.includes('result') || titleLower.includes('score')) {
    return <Megaphone className="h-5 w-5" aria-hidden="true" />;
  }
  if (item.targetSection === 'dashboard-certificate' || titleLower.includes('certificate')) {
    return <Award className="h-5 w-5" aria-hidden="true" />;
  }
  if (item.targetSection === 'dashboard-online-exam' || titleLower.includes('online exam')) {
    return <Laptop className="h-5 w-5" aria-hidden="true" />;
  }
  if (item.targetSection === 'dashboard-registration' || titleLower.includes('registration')) {
    return <GraduationCap className="h-5 w-5" aria-hidden="true" />;
  }
  return <FileBarChart2 className="h-5 w-5" aria-hidden="true" />;
};

/**
 * GTST+ Student Dashboard — Notifications / Latest Announcements Tab (Section 10).
 *
 * Loads deduplicated non-expired announcements from the backend, hides Hall Ticket
 * Released notices unless the hall ticket is actually available, displays live
 * unread count, and navigates directly to the target internal screen on tap.
 */
export const GtstNotificationsTab: React.FC<GtstNotificationsTabProps> = ({
  loading,
  outcome,
  hallTicketAvailable,
  isAuthenticated = true,
  onNavigateSection,
  onMarkRead,
  onBackToDashboard,
  onRefresh,
}) => {
  const visibleItems =
    outcome.status === 'loaded'
      ? normalizeStudentAnnouncements(outcome.data, new Date(), {
          hallTicketAvailable,
        })
      : [];
  const unreadCount = visibleItems.filter((item) => item.unread).length;

  return (
    <div className="space-y-4">
      {/* Latest Announcements Header Card with Live Unread Count & Refresh */}
      <section
        aria-label="Latest Announcements Header"
        className="gtst-card-enter rounded-[24px] bg-white border border-[#DDEBE5] p-4 shadow-[0_14px_34px_-18px_rgba(0,105,92,0.22)] flex items-center justify-between gap-2.5"
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <span className="h-10 w-10 rounded-[14px] bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0">
            <Mail className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-display text-[15px] sm:text-[16px] font-extrabold text-[#172B27] leading-tight">
                Latest Announcements
              </h2>
              {outcome.status === 'loaded' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FF6B6B] px-2.5 py-0.5 font-display text-[10.5px] font-extrabold text-white whitespace-nowrap tabular-nums shadow-[0_4px_10px_-4px_rgba(255,107,107,0.65)]">
                  <Bell className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{unreadCount} Unread</span>
                </span>
              )}
            </div>
            <p className="text-[11.5px] sm:text-[12px] text-[#667873] mt-0.5 leading-snug">
              Official communications for registered candidates.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          aria-label="Refresh notifications"
          className="min-h-[38px] px-3 py-1.5 rounded-full bg-[#F2FBF7] border border-[#B7DFD1] text-[#004D40] font-display text-[12px] font-extrabold inline-flex items-center gap-1.5 shrink-0 hover:bg-[#E8F9F1] active:scale-[0.97] transition-all disabled:opacity-60"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 shrink-0 ${loading ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>Refresh</span>
        </button>
      </section>

      {/* Announcements List or Elegant Empty State */}
      <TabStatusState loading={loading} outcome={outcome} onRefresh={onRefresh}>
        {() =>
          visibleItems.length === 0 ? (
            <section
              aria-label="No Notifications"
              className="gtst-card-enter rounded-[24px] bg-white border border-[#DDEBE5] p-6 shadow-[0_14px_34px_-18px_rgba(0,105,92,0.22)] text-center space-y-3"
            >
              <span className="mx-auto h-14 w-14 rounded-2xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shadow-xs">
                <Bell className="h-7 w-7" aria-hidden="true" />
              </span>
              <div className="space-y-1">
                <h3 className="font-display text-[16px] font-extrabold text-[#172B27]">
                  No updates available right now.
                </h3>
                <p className="text-[12.5px] text-[#667873] leading-relaxed max-w-[340px] mx-auto">
                  Official announcements, examination notices, scholarship updates, and program opportunities from Give Laurels Foundation will appear here once published.
                </p>
              </div>
              <button
                type="button"
                onClick={onRefresh}
                className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#00695C] via-[#00695C] to-[#004D40] text-white font-display text-[13px] font-bold inline-flex items-center justify-center gap-2 shadow-[0_10px_22px_-10px_rgba(0,105,92,0.65)] active:scale-[0.98]"
              >
                <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Check Again</span>
              </button>
            </section>
          ) : (
            <ul className="space-y-3.5">
              {visibleItems.map((item) => {
                const target = item.targetSection ?? 'dashboard';
                const formattedDate = formatLocalDateTime(item.publishedAt);
                const metaLine = [item.badgeLabel, formattedDate]
                  .filter(Boolean)
                  .join(' · ');

                return (
                  <li
                    key={item.id}
                    className={`gtst-card-enter rounded-[24px] bg-white border shadow-[0_14px_34px_-18px_rgba(0,105,92,0.22)] transition-all ${
                      item.unread
                        ? 'border-[#E8F9F1] ring-1 ring-[#00695C]/10'
                        : 'border-[#DDEBE5]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onMarkRead(item.id);
                        onNavigateSection(target);
                      }}
                      className="w-full p-4 sm:p-5 text-left space-y-3 rounded-[24px] focus-visible:outline-2 focus-visible:outline-[#00695C] active:scale-[0.99] transition-transform"
                    >
                      {/* Top Header Row: Category Icon + Title/Date + New/Read Badge */}
                      <div className="flex items-start gap-3">
                        <span
                          className={`h-11 w-11 rounded-[15px] flex items-center justify-center shrink-0 mt-0.5 ${
                            item.unread
                              ? 'bg-[#E8F9F1] text-[#00695C]'
                              : 'bg-[#F2FBF7] text-[#667873]'
                          }`}
                        >
                          {getNotificationCategoryIcon(item)}
                        </span>

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <h3
                              className={`font-display text-[14.5px] sm:text-[15.5px] font-extrabold leading-snug ${
                                item.unread ? 'text-[#12796B]' : 'text-[#172B27]'
                              }`}
                            >
                              {item.title}
                            </h3>

                            {item.unread ? (
                              <span className="shrink-0 rounded-full bg-[#FFC107] px-2.5 py-0.5 font-display text-[10.5px] font-extrabold text-[#004D40] shadow-[0_4px_12px_-4px_rgba(255,193,7,0.65)]">
                                New
                              </span>
                            ) : (
                              <span className="shrink-0 rounded-full bg-[#F2FBF7] border border-[#D6ECE3] px-2.5 py-0.5 font-display text-[10.5px] font-bold text-[#667873]">
                                Read
                              </span>
                            )}
                          </div>

                          {metaLine && (
                            <p className="text-[11.5px] font-semibold text-[#5A726C] flex items-center gap-1.5 tabular-nums">
                              <CalendarDays
                                className="h-3.5 w-3.5 text-[#00695C] shrink-0"
                                aria-hidden="true"
                              />
                              <span>{metaLine}</span>
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Announcement Message */}
                      {item.message && (
                        <p className="text-[12.5px] text-[#223C36] leading-relaxed">
                          {item.message}
                        </p>
                      )}

                      {/* Highlights with Checkmark Icons */}
                      {item.highlights && item.highlights.length > 0 && (
                        <ul className="space-y-1.5 pt-0.5">
                          {item.highlights.map((bullet) => (
                            <li
                              key={bullet}
                              className="flex items-start gap-2 text-[12px] font-semibold text-[#172B27] leading-snug"
                            >
                              <CheckCircle2
                                className="h-4 w-4 text-[#00695C] shrink-0 mt-0.5"
                                aria-hidden="true"
                              />
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {/* Bottom Action Link */}
                      <div className="pt-0.5">
                        <span className="inline-flex items-center gap-1.5 font-display text-[13px] font-extrabold text-[#004D40]">
                          <span>{item.actionLabel || 'Open Section'}</span>
                          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )
        }
      </TabStatusState>

      {/* Return to Dashboard */}
      {isAuthenticated && onBackToDashboard && (
        <div className="rounded-[24px] bg-white border border-[#DDEBE5] p-3 shadow-[0_12px_28px_-18px_rgba(0,105,92,0.2)]">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#E8F9F1] border border-[#B7DFD1] text-[#004D40] font-display text-[13.5px] font-extrabold inline-flex items-center justify-center gap-2 hover:bg-[#C5E6D9] active:scale-[0.98] transition-transform"
          >
            <Undo2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Return to Dashboard</span>
          </button>
        </div>
      )}
    </div>
  );
};
