import React from 'react';
import {
  Check,
  ChevronsRight,
  CreditCard,
  ShieldCheck,
  Undo2,
  User,
} from 'lucide-react';
import type {
  GtstRegistrationPaymentStatus,
  GtstResourceOutcome,
  GtstStudentProfile,
} from '../../../services/gtstDashboardService.ts';
import type { GtstDashboardScreen } from '../../../types/foundation.ts';
import { GtstPersonalFieldIcon } from '../GtstDashboardArtwork.tsx';
import {
  GtstRegConfirmClipboardIcon,
  GtstRegPaymentCardIcon,
  GtstRegSuccessShieldIcon,
  GtstRegTicketIcon,
} from './GtstRegistrationArtwork.tsx';
import { TabStatusState } from './TabStatusState.tsx';

export interface GtstRegistrationTabProps {
  loading: boolean;
  profile: GtstStudentProfile | null;
  outcome: GtstResourceOutcome<GtstRegistrationPaymentStatus>;
  isAuthenticated?: boolean;
  onNavigateSection: (section: GtstDashboardScreen) => void;
  onBackToDashboard?: () => void;
  onRefresh: () => void;
}

/**
 * GTST+ Student Dashboard — Registration Tab (Section 2).
 *
 * Never displays "Registration Complete" or "Enrolled & Active" unless
 * explicitly confirmed by the backend registration & enrollment record.
 */
export const GtstRegistrationTab: React.FC<GtstRegistrationTabProps> = ({
  loading,
  profile,
  outcome,
  isAuthenticated = true,
  onNavigateSection,
  onBackToDashboard,
  onRefresh,
}) => {
  return (
    <TabStatusState loading={loading} outcome={outcome} onRefresh={onRefresh}>
      {(status) => {
        const isConfirmedEnrolled =
          status.registrationComplete && status.enrolledActive;
        const isPaid = status.paymentStatus === 'paid';
        const showGreenPaid = isPaid && isConfirmedEnrolled;

        return (
          <div className="space-y-4">
            {/* 1. Registration Status Card */}
            <section
              aria-label="Registration Status"
              className="gtst-card-enter relative overflow-hidden rounded-[24px] bg-gradient-to-r from-[#FFFFFF] via-[#F2FBF7] to-[#E8F9F1] border border-[#E8F9F1] p-4 sm:p-5 shadow-[0_14px_34px_-18px_rgba(0,105,92,0.24)]"
            >
              {/* Subtle ambient success/violet highlight */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute -top-10 -left-10 h-28 w-28 rounded-full blur-2xl ${
                  isConfirmedEnrolled ? 'bg-[#22C55E]/15' : 'bg-[#00695C]/15'
                }`}
              />

              <div className="relative z-10 flex items-start gap-3">
                <GtstRegSuccessShieldIcon
                  confirmed={isConfirmedEnrolled}
                  className="h-12 w-12 mt-0.5"
                />

                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-[16.5px] sm:text-[18px] font-extrabold text-[#172B27] leading-snug">
                      {isConfirmedEnrolled
                        ? 'Registration Complete'
                        : status.registrationStatusLabel}
                    </h2>

                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E8F9F1] shadow-[0_4px_12px_-6px_rgba(0,105,92,0.3)] font-display text-[11px] sm:text-[11.5px] font-bold text-[#004D40] whitespace-nowrap shrink-0">
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 rounded-full shrink-0 ${
                          isConfirmedEnrolled ? 'bg-[#22C55E]' : 'bg-[#00695C]'
                        }`}
                      />
                      <span>
                        {isConfirmedEnrolled
                          ? 'Enrolled & Active'
                          : 'Verification Pending'}
                      </span>
                    </span>
                  </div>

                  <p className="text-[12.5px] sm:text-[13px] text-[#296D64] leading-relaxed font-medium">
                    {isConfirmedEnrolled
                      ? 'Your registration and enrollment for GTST+ Scholarship Examination 2026 is confirmed.'
                      : 'Your GTST+ Scholarship Examination 2026 registration has not yet been confirmed as Enrolled & Active by the backend.'}
                  </p>
                </div>
              </div>
            </section>

            {/* 2. Enrollment Confirmation & Action Buttons Card */}
            <section
              aria-label="Enrollment Confirmation"
              className="gtst-card-enter rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_16px_38px_-18px_rgba(0,105,92,0.22)] space-y-4"
            >
              {/* Header + Verified Candidate Badge */}
              <div className="flex items-start gap-2.5">
                <GtstRegConfirmClipboardIcon className="h-11 w-11 shrink-0" />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-[15.5px] sm:text-[16.5px] font-extrabold text-[#172B27] leading-tight">
                      Enrollment Confirmation
                    </h3>

                    {isConfirmedEnrolled && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-gradient-to-r from-[#E8F9F1] to-[#E8F9F1] border border-[#E8F9F1] shadow-[0_6px_16px_-8px_rgba(0,105,92,0.4)] font-display text-[10.5px] sm:text-[11.5px] font-bold text-[#004D40] whitespace-nowrap shrink-0">
                        <ShieldCheck
                          className="h-3.5 w-3.5 text-[#00695C] shrink-0"
                          strokeWidth={2.3}
                          aria-hidden="true"
                        />
                        <span>Verified Candidate</span>
                      </span>
                    )}
                  </div>
                  <p className="text-[11.5px] sm:text-[12px] text-[#667873] leading-snug">
                    Registration details and verified application summary.
                  </p>
                </div>
              </div>

              {/* Four Preserved Student Information Tiles */}
              <dl className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-2.5 sm:gap-3">
                {/* Student Name */}
                <div className="group rounded-[18px] bg-gradient-to-br from-white via-[#F2FBF7] to-[#E8F9F1] border border-[#DDEBE5] px-3 py-2.5 flex items-center gap-2.5 min-w-0 shadow-[0_6px_16px_-12px_rgba(0,105,92,0.2)] transition-all duration-150 hover:border-[#9ED3C2] hover:-translate-y-[1px]">
                  <GtstPersonalFieldIcon
                    label="Full Name"
                    className="h-9 w-9 transition-transform duration-150 group-hover:scale-105"
                  />
                  <div className="min-w-0 flex-1">
                    <dt className="text-[11px] font-semibold text-[#667873] leading-tight">
                      Student Name
                    </dt>
                    <dd className="text-[13.5px] sm:text-[14px] font-extrabold text-[#172B27] mt-0.5 leading-snug break-words">
                      {profile?.fullName || 'Not provided'}
                    </dd>
                  </div>
                </div>

                {/* Registration ID */}
                <div className="group rounded-[18px] bg-gradient-to-br from-white via-[#F2FBF7] to-[#E8F9F1] border border-[#DDEBE5] px-3 py-2.5 flex items-center gap-2.5 min-w-0 shadow-[0_6px_16px_-12px_rgba(0,105,92,0.2)] transition-all duration-150 hover:border-[#9ED3C2] hover:-translate-y-[1px]">
                  <GtstPersonalFieldIcon
                    label="Registration ID"
                    className="h-9 w-9 transition-transform duration-150 group-hover:scale-105"
                  />
                  <div className="min-w-0 flex-1">
                    <dt className="text-[11px] font-semibold text-[#667873] leading-tight">
                      Registration ID
                    </dt>
                    <dd className="text-[13px] sm:text-[13.5px] font-extrabold text-[#172B27] mt-0.5 leading-snug tabular-nums break-words">
                      {profile?.registrationId || 'Not provided'}
                    </dd>
                  </div>
                </div>

                {/* Payment Status */}
                <div className="group rounded-[18px] bg-gradient-to-br from-white via-[#F2FBF7] to-[#E8F9F1] border border-[#DDEBE5] px-3 py-2.5 flex items-center gap-2.5 min-w-0 shadow-[0_6px_16px_-12px_rgba(0,105,92,0.2)] transition-all duration-150 hover:border-[#9ED3C2] hover:-translate-y-[1px]">
                  <GtstRegPaymentCardIcon
                    paid={showGreenPaid}
                    className="h-9 w-9 transition-transform duration-150 group-hover:scale-105"
                  />
                  <div className="min-w-0 flex-1">
                    <dt className="text-[11px] font-semibold text-[#667873] leading-tight">
                      Payment Status
                    </dt>
                    <dd className="mt-1">
                      {showGreenPaid ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E8FAEF] border border-[#B5EBCB] text-[#15803D] font-display text-[12px] font-extrabold leading-snug">
                          <span
                            aria-hidden="true"
                            className="h-4 w-4 rounded-full bg-[#22C55E] text-white flex items-center justify-center shrink-0"
                          >
                            <Check className="h-2.5 w-2.5" strokeWidth={3} />
                          </span>
                          <span>Completed (Paid)</span>
                        </span>
                      ) : (
                        <span className="text-[13px] font-extrabold text-[#004D40] leading-snug">
                          {status.paymentStatusLabel}
                        </span>
                      )}
                    </dd>
                  </div>
                </div>

                {/* Class */}
                <div className="group rounded-[18px] bg-gradient-to-br from-white via-[#F2FBF7] to-[#E8F9F1] border border-[#DDEBE5] px-3 py-2.5 flex items-center gap-2.5 min-w-0 shadow-[0_6px_16px_-12px_rgba(0,105,92,0.2)] transition-all duration-150 hover:border-[#9ED3C2] hover:-translate-y-[1px]">
                  <GtstPersonalFieldIcon
                    label="Class"
                    className="h-9 w-9 transition-transform duration-150 group-hover:scale-105"
                  />
                  <div className="min-w-0 flex-1">
                    <dt className="text-[11px] font-semibold text-[#667873] leading-tight">
                      Class
                    </dt>
                    <dd className="text-[13.5px] sm:text-[14px] font-extrabold text-[#172B27] mt-0.5 leading-snug">
                      {profile?.studentClass || 'Not provided'}
                    </dd>
                  </div>
                </div>
              </dl>

              {/* Preserved Action Buttons */}
              <div className="space-y-2.5 pt-1">
                {/* 1. Primary Full-Width View Hall Ticket CTA */}
                <button
                  type="button"
                  onClick={() => onNavigateSection('dashboard-hall-ticket')}
                  className="group relative overflow-hidden w-full min-h-[50px] px-5 py-3 rounded-[18px] bg-gradient-to-r from-[#004D40] via-[#00695C] to-[#00796B] text-white font-display text-[14.5px] font-extrabold flex items-center justify-center gap-2.5 shadow-[0_14px_28px_-10px_rgba(0,105,92,0.68)] transition-all duration-150 hover:brightness-105 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent"
                  />
                  <GtstRegTicketIcon className="h-5 w-5 text-white" />
                  <span>View Hall Ticket</span>
                  <ChevronsRight
                    className="h-4.5 w-4.5 text-white/90 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                    strokeWidth={2.4}
                    aria-hidden="true"
                  />
                </button>

                {/* 2. Secondary Two-Column Actions */}
                <div className="grid grid-cols-1 min-[390px]:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => onNavigateSection('dashboard-payment-status')}
                    className="w-full min-h-[46px] px-3.5 py-2.5 rounded-[16px] bg-gradient-to-r from-[#E8F9F1] to-[#E8F9F1] border border-[#E8F9F1] text-[#004D40] font-display text-[12.5px] font-bold flex items-center justify-center gap-2 shadow-[0_6px_16px_-10px_rgba(0,105,92,0.28)] transition-all duration-150 hover:border-[#B7DFD1] hover:bg-[#F2FBF7] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
                  >
                    <CreditCard
                      className="h-4 w-4 text-[#00695C] shrink-0"
                      strokeWidth={2.2}
                      aria-hidden="true"
                    />
                    <span className="leading-tight text-center">
                      Application &amp; Payment Status
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigateSection('dashboard-profile')}
                    className="w-full min-h-[46px] px-3.5 py-2.5 rounded-[16px] bg-white border border-[#C5E6D9] text-[#172B27] font-display text-[12.5px] font-bold flex items-center justify-center gap-2 shadow-[0_6px_16px_-10px_rgba(0,105,92,0.18)] transition-all duration-150 hover:border-[#E8F9F1] hover:bg-[#F2FBF7] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
                  >
                    <User
                      className="h-4 w-4 shrink-0 text-[#00695C]"
                      strokeWidth={2.2}
                      aria-hidden="true"
                    />
                    <span className="leading-tight">View Full Profile</span>
                  </button>
                </div>

                {/* 3. Full-Width Soft-Violet Return to Dashboard Button */}
                {isAuthenticated && onBackToDashboard && (
                  <button
                    type="button"
                    onClick={onBackToDashboard}
                    className="w-full min-h-[46px] px-4 py-2.5 rounded-[16px] bg-[#E8F9F1] border border-[#B7DFD1] text-[#004D40] font-display text-[13.5px] font-bold flex items-center justify-center gap-2 transition-all duration-150 hover:bg-[#F2FBF7] hover:border-[#B7DFD1] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
                  >
                    <Undo2
                      className="h-4 w-4 shrink-0 text-[#00695C]"
                      strokeWidth={2.3}
                      aria-hidden="true"
                    />
                    <span>Return to Dashboard</span>
                  </button>
                )}
              </div>
            </section>
          </div>
        );
      }}
    </TabStatusState>
  );
};
