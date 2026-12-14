import React from 'react';
import {
  CalendarDays,
  ChevronsRight,
  Download,
  Eye,
  Lock,
  LogIn,
  ShieldAlert,
  Undo2,
} from 'lucide-react';
import {
  formatLocalDateTime,
  verifyRecordOwnership,
  type GtstHallTicketRecord,
  type GtstResourceOutcome,
  type GtstStudentProfile,
} from '../../../services/gtstDashboardService.ts';
import type { InAppBrowserRequest } from '../../../services/inAppBrowserPolicy.ts';
import { GtstPersonalFieldIcon } from '../GtstDashboardArtwork.tsx';
import {
  GtstHallTicketRollIcon,
  GtstOnlineModeIcon,
} from './GtstHallTicketArtwork.tsx';
import { TabStatusState } from './TabStatusState.tsx';

export interface GtstHallTicketTabProps {
  isAuthenticated: boolean;
  loading: boolean;
  profile: GtstStudentProfile | null;
  outcome: GtstResourceOutcome<GtstHallTicketRecord>;
  onOpenInAppResource: (request: InAppBrowserRequest) => void;
  onOpenLogin: () => void;
  onBackToDashboard: () => void;
  onRefresh: () => void;
}

/**
 * GTST+ Student Dashboard — Hall Ticket Tab (Section 4).
 *
 * Handles unauthenticated state ("Hall Ticket unavailable — Student authentication required"),
 * verifies hall ticket ownership against the logged-in student's registrationId,
 * never fabricates hall tickets, and opens View/Download strictly in-app.
 */
export const GtstHallTicketTab: React.FC<GtstHallTicketTabProps> = ({
  isAuthenticated,
  loading,
  profile,
  outcome,
  onOpenInAppResource,
  onOpenLogin,
  onBackToDashboard,
  onRefresh,
}) => {
  if (!isAuthenticated) {
    return (
      <section
        aria-label="Hall Ticket Authentication Required"
        className="gtst-card-enter rounded-[24px] bg-white border border-[#DDEBE5] p-5 shadow-[0_16px_38px_-18px_rgba(0,105,92,0.22)]"
      >
        <div className="rounded-[20px] bg-[#FFF0F0]/60 border border-[#FAD0D0] p-5 text-center space-y-3">
          <span className="mx-auto h-12 w-12 rounded-2xl bg-white text-[#B32D2D] flex items-center justify-center shadow-xs">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <h2 className="font-display text-[17px] font-extrabold text-[#172B27]">
              Hall Ticket unavailable
            </h2>
            <p className="text-[13px] text-[#667873]">
              Student authentication required.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenLogin}
            className="w-full min-h-[48px] px-4 py-2.5 rounded-[18px] bg-gradient-to-r from-[#004D40] via-[#00695C] to-[#00796B] text-white font-display text-[14px] font-extrabold inline-flex items-center justify-center gap-2 shadow-[0_12px_24px_-10px_rgba(0,105,92,0.6)] active:scale-[0.985]"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>Go to Student Login</span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <TabStatusState loading={loading} outcome={outcome} onRefresh={onRefresh}>
      {(ticket) => {
        const ownershipValid = verifyRecordOwnership(
          ticket.studentRegistrationId,
          profile?.registrationId,
        );

        if (!ownershipValid) {
          return (
            <section
              role="alert"
              aria-label="Hall Ticket Verification Failed"
              className="gtst-card-enter rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_16px_38px_-18px_rgba(0,105,92,0.22)] space-y-3"
            >
              <div className="rounded-[18px] bg-[#FFF0F0]/65 border border-[#FAD0D0] p-4 space-y-2">
                <p className="font-display text-[15px] font-extrabold text-[#B32D2D]">
                  Hall Ticket Verification Failed
                </p>
                <p className="text-[13px] text-[#172B27] leading-relaxed">
                  This hall ticket record could not be verified for your authenticated student account.
                </p>
              </div>
              <button
                type="button"
                onClick={onBackToDashboard}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-[16px] bg-[#E8F9F1] border border-[#B7DFD1] text-[#004D40] font-display text-[13.5px] font-bold inline-flex items-center justify-center gap-2 hover:bg-[#F2FBF7] active:scale-[0.985]"
              >
                <Undo2 className="h-4 w-4 shrink-0" strokeWidth={2.3} aria-hidden="true" />
                <span>Return to Dashboard</span>
              </button>
            </section>
          );
        }

        if (!ticket.eligible || !ticket.available) {
          return (
            <section
              aria-label="Hall Ticket Release Status"
              className="gtst-card-enter rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_16px_38px_-18px_rgba(0,105,92,0.22)] space-y-4"
            >
              <div className="rounded-[18px] bg-[#F2FBF7] border border-[#E8F9F1] p-4 flex items-start gap-3">
                <span className="h-10 w-10 rounded-2xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0">
                  <Lock className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="space-y-1 min-w-0">
                  <p className="font-display text-[15px] font-extrabold text-[#172B27]">
                    Hall Ticket Not Released Yet
                  </p>
                  <p className="text-[13px] text-[#307D73] leading-relaxed">
                    {ticket.reason ||
                      'Your official Hall Ticket will appear here once generated and released by the GTST+ examination board.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onBackToDashboard}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-[16px] bg-[#E8F9F1] border border-[#B7DFD1] text-[#004D40] font-display text-[13.5px] font-bold inline-flex items-center justify-center gap-2 hover:bg-[#F2FBF7] active:scale-[0.985]"
              >
                <Undo2 className="h-4 w-4 shrink-0" strokeWidth={2.3} aria-hidden="true" />
                <span>Return to Dashboard</span>
              </button>
            </section>
          );
        }

        const viewTargetUrl = ticket.viewUrl ?? ticket.downloadUrl;
        const downloadTargetUrl = ticket.downloadUrl ?? ticket.viewUrl;
        const formattedExamDate = formatLocalDateTime(ticket.examDateIso);
        const primaryScheduleLine = [formattedExamDate, ticket.examTime]
          .filter(Boolean)
          .join(' – ');

        return (
          <section
            aria-label="Hall Ticket Information"
            className="gtst-card-enter rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_18px_40px_-18px_rgba(0,105,92,0.24)] space-y-4"
          >
            {/* Sculpted Lavender Information Container */}
            <div className="rounded-[20px] bg-gradient-to-b from-[#E8F9F1] via-[#E8F9F1] to-[#F5FBF8] border border-[#C5E6D9] p-3.5 sm:p-4 space-y-3">
              {/* Exam Name & Release Status Row */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    aria-hidden="true"
                    className="h-7 w-7 sm:h-8 sm:w-8 rounded-xl bg-white/90 border border-[#B7DFD1] text-[#004D40] flex items-center justify-center shrink-0 shadow-[0_4px_10px_-6px_rgba(0,105,92,0.35)]"
                  >
                    <CalendarDays className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={2.2} />
                  </span>
                  <h2 className="font-display text-[13.5px] min-[400px]:text-[15px] sm:text-[16.5px] font-extrabold text-[#172B27] leading-snug tracking-[-0.015em] break-words">
                    {ticket.examName || 'Official GTST+ Hall Ticket'}
                  </h2>
                </div>
                <span className="px-2.5 sm:px-3 py-1 rounded-full bg-white border border-[#A7D9C9] text-[#004D40] font-display text-[10.5px] sm:text-[11.5px] font-extrabold whitespace-nowrap shrink-0 shadow-[0_6px_14px_-6px_rgba(0,105,92,0.35)]">
                  Released
                </span>
              </div>

              {/* Structured Candidate & Exam Details Grid */}
              <dl className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2.5">
                {/* Candidate */}
                <div className="rounded-[16px] bg-white border border-[#DDEBE5] px-2.5 sm:px-3 py-2.5 flex items-center gap-2 sm:gap-2.5 min-w-0 shadow-[0_6px_16px_-12px_rgba(0,105,92,0.22)]">
                  <GtstPersonalFieldIcon label="Full Name" className="h-8 w-8 sm:h-9 sm:w-9" />
                  <div className="min-w-0 flex-1">
                    <dt className="text-[10.5px] font-semibold text-[#667873] leading-tight">
                      Candidate
                    </dt>
                    <dd className="text-[12.5px] sm:text-[13.5px] font-extrabold text-[#172B27] mt-0.5 leading-snug break-words">
                      {ticket.studentName || profile?.fullName || 'Verified Student'}
                    </dd>
                  </div>
                </div>

                {/* Registration ID */}
                <div className="rounded-[16px] bg-white border border-[#DDEBE5] px-2.5 sm:px-3 py-2.5 flex items-center gap-2 sm:gap-2.5 min-w-0 shadow-[0_6px_16px_-12px_rgba(0,105,92,0.22)]">
                  <GtstPersonalFieldIcon label="Registration ID" className="h-8 w-8 sm:h-9 sm:w-9" />
                  <div className="min-w-0 flex-1">
                    <dt className="text-[10.5px] font-semibold text-[#667873] leading-tight">
                      Registration ID
                    </dt>
                    <dd className="text-[11.5px] sm:text-[13px] font-extrabold text-[#172B27] mt-0.5 leading-snug tracking-[-0.015em] tabular-nums break-words">
                      {ticket.studentRegistrationId || profile?.registrationId || '—'}
                    </dd>
                  </div>
                </div>

                {/* Hall Ticket / Roll No. */}
                {(ticket.hallTicketNumber || ticket.rollNumber) && (
                  <div className="rounded-[16px] bg-white border border-[#DDEBE5] px-2.5 sm:px-3 py-2.5 flex items-center gap-2 sm:gap-2.5 min-w-0 shadow-[0_6px_16px_-12px_rgba(0,105,92,0.22)]">
                    <GtstHallTicketRollIcon className="h-8 w-8 sm:h-9 sm:w-9" />
                    <div className="min-w-0 flex-1">
                      <dt className="text-[10.5px] font-semibold text-[#667873] leading-tight">
                        Hall Ticket / Roll No.
                      </dt>
                      <dd className="text-[12.5px] sm:text-[13.5px] font-extrabold text-[#004D40] mt-0.5 leading-snug tabular-nums break-words">
                        {ticket.hallTicketNumber || ticket.rollNumber}
                      </dd>
                    </div>
                  </div>
                )}

                {/* Class */}
                {(ticket.studentClass || profile?.studentClass) && (
                  <div className="rounded-[16px] bg-white border border-[#DDEBE5] px-2.5 sm:px-3 py-2.5 flex items-center gap-2 sm:gap-2.5 min-w-0 shadow-[0_6px_16px_-12px_rgba(0,105,92,0.22)]">
                    <GtstPersonalFieldIcon label="Class" className="h-8 w-8 sm:h-9 sm:w-9" />
                    <div className="min-w-0 flex-1">
                      <dt className="text-[10.5px] font-semibold text-[#667873] leading-tight">
                        Class
                      </dt>
                      <dd className="text-[12.5px] sm:text-[13.5px] font-extrabold text-[#172B27] mt-0.5 leading-snug">
                        {ticket.studentClass || profile?.studentClass}
                      </dd>
                    </div>
                  </div>
                )}

                {/* Full-Width: Exam Center / Mode */}
                {ticket.examCenter && (
                  <div className="rounded-[16px] bg-white border border-[#DDEBE5] px-3 py-2.5 flex items-center gap-2.5 min-w-0 min-[360px]:col-span-2 shadow-[0_6px_16px_-12px_rgba(0,105,92,0.22)]">
                    <GtstOnlineModeIcon className="h-9 w-9" />
                    <div className="min-w-0 flex-1">
                      <dt className="text-[10.5px] font-semibold text-[#667873] leading-tight">
                        Exam Center / Mode
                      </dt>
                      <dd className="text-[13px] sm:text-[13.5px] font-extrabold text-[#172B27] mt-0.5 leading-snug break-words">
                        {ticket.examCenter}
                      </dd>
                    </div>
                  </div>
                )}

                {/* Full-Width: Reporting & Exam Timing */}
                {(ticket.reportingTime || formattedExamDate || ticket.examTime) && (
                  <div className="rounded-[16px] bg-white border border-[#DDEBE5] px-3 py-2.5 flex items-center gap-2.5 min-w-0 min-[360px]:col-span-2 shadow-[0_6px_16px_-12px_rgba(0,105,92,0.22)]">
                    <GtstPersonalFieldIcon label="Date of Birth" className="h-9 w-9" />
                    <div className="min-w-0 flex-1">
                      <dt className="text-[10.5px] font-semibold text-[#667873] leading-tight">
                        Reporting &amp; Exam Timing
                      </dt>
                      <dd className="text-[12.5px] sm:text-[13.5px] font-extrabold text-[#172B27] mt-0.5 leading-snug space-y-0.5 tabular-nums">
                        {primaryScheduleLine && (
                          <span className="block">{primaryScheduleLine}</span>
                        )}
                        {ticket.reportingTime && (
                          <span className="block text-[#004D40] font-bold">
                            Check-in: {ticket.reportingTime}
                          </span>
                        )}
                      </dd>
                    </div>
                  </div>
                )}
              </dl>
            </div>

            {/* Preserved Action Buttons */}
            <div className="space-y-2.5 pt-0.5">
              {viewTargetUrl ? (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenInAppResource({
                        url: viewTargetUrl,
                        title: 'GTST+ Hall Ticket',
                        programId: 'gtst-resource',
                        allowInAppDownload: true,
                        downloadFileName: `GTST-Hall-Ticket-${profile?.registrationId || 'student'}.pdf`,
                      })
                    }
                    className="group relative overflow-hidden w-full min-h-[50px] px-5 py-3 rounded-[18px] bg-gradient-to-r from-[#004D40] via-[#00695C] to-[#00796B] text-white font-display text-[14.5px] font-extrabold inline-flex items-center justify-center gap-2.5 shadow-[0_14px_28px_-10px_rgba(0,105,92,0.68)] transition-all duration-150 hover:brightness-105 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent"
                    />
                    <Eye className="h-4.5 w-4.5 text-white shrink-0" strokeWidth={2.3} aria-hidden="true" />
                    <span>View Hall Ticket</span>
                    <ChevronsRight
                      className="h-4.5 w-4.5 text-white/90 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                      strokeWidth={2.4}
                      aria-hidden="true"
                    />
                  </button>

                  {downloadTargetUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenInAppResource({
                          url: downloadTargetUrl,
                          title: 'Download Hall Ticket',
                          programId: 'gtst-resource',
                          allowInAppDownload: true,
                          downloadFileName: `GTST-Hall-Ticket-${profile?.registrationId || 'student'}.pdf`,
                        })
                      }
                      className="w-full min-h-[48px] px-4 py-2.5 rounded-[16px] bg-[#E8F9F1] border border-[#E8F9F1] text-[#004D40] font-display text-[14px] font-bold inline-flex items-center justify-center gap-2 shadow-[0_6px_16px_-10px_rgba(0,105,92,0.28)] transition-all duration-150 hover:bg-[#CBE8DC] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
                    >
                      <Download className="h-4 w-4 shrink-0 text-[#00695C]" strokeWidth={2.3} aria-hidden="true" />
                      <span>Download PDF</span>
                    </button>
                  )}
                </>
              ) : (
                <p className="rounded-[16px] bg-[#F5FBF8] border border-[#DDEBE5] p-3.5 text-[12.5px] text-[#667873]">
                  PDF download URL has not been attached to this hall ticket record yet.
                </p>
              )}

              <button
                type="button"
                onClick={onBackToDashboard}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-[16px] bg-[#E8F9F1] border border-[#C5E6D9] text-[#004D40] font-display text-[14px] font-bold inline-flex items-center justify-center gap-2 transition-all duration-150 hover:bg-[#F2FBF7] hover:border-[#E8F9F1] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
              >
                <Undo2 className="h-4 w-4 shrink-0 text-[#00695C]" strokeWidth={2.3} aria-hidden="true" />
                <span>Return to Dashboard</span>
              </button>
            </div>
          </section>
        );
      }}
    </TabStatusState>
  );
};
