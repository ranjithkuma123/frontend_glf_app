import React from 'react';
import {
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  CloudUpload,
  CreditCard,
  FileText,
  IdCard,
  ShieldCheck,
  Undo2,
  Users,
} from 'lucide-react';
import studentBoyImg from '../../../assets/images/gtst_student_boy_1797230566398.jpg';
import studentGirlImg from '../../../assets/images/gtst_student_girl_1797230562717.jpg';
import {
  formatLocalDateTime,
  type GtstRegistrationPaymentStatus,
  type GtstResourceOutcome,
  type GtstStudentProfile,
} from '../../../services/gtstDashboardService.ts';
import {
  GtstPersonalFieldIcon,
  GtstServicesBooksIllustration,
} from '../GtstDashboardArtwork.tsx';
import {
  GtstAppChecklistIllustration,
  GtstCoinsFieldIcon,
  GtstPaymentCardCoinsIllustration,
  GtstPaymentReceiptIllustration,
  GtstTargetCartoonIcon,
} from './GtstPaymentStatusArtwork.tsx';
import { TabStatusState } from './TabStatusState.tsx';

export interface GtstPaymentStatusTabProps {
  loading: boolean;
  profile: GtstStudentProfile | null;
  outcome: GtstResourceOutcome<GtstRegistrationPaymentStatus>;
  hallTicketAvailable: boolean;
  isAuthenticated?: boolean;
  onBackToDashboard?: () => void;
  onRefresh: () => void;
}

/**
 * GTST+ Student Dashboard — Application & Payment Status Tab (Section 3).
 *
 * Renders actual backend application statuses, real payment transaction details
 * formatted in the user's local timezone, and dynamic Next Steps aligned with
 * actual hall ticket availability. Never fabricates payment success or document uploads.
 */
export const GtstPaymentStatusTab: React.FC<GtstPaymentStatusTabProps> = ({
  loading,
  profile,
  outcome,
  hallTicketAvailable,
  isAuthenticated = true,
  onBackToDashboard,
  onRefresh,
}) => {
  const isFemaleStudent = (profile?.gender ?? '').trim().toLowerCase().startsWith('f');
  const studentIllustration = isFemaleStudent ? studentGirlImg : studentBoyImg;

  return (
    <div className="space-y-4">
      <TabStatusState loading={loading} outcome={outcome} onRefresh={onRefresh}>
        {(status) => {
          const isPaid = status.paymentStatus === 'paid';
          const formattedLastUpdated = formatLocalDateTime(
            status.lastUpdatedIso ?? status.paymentDateIso ?? status.submittedAt,
          );
          const formattedPaymentDate =
            status.paymentDateDisplay ??
            formatLocalDateTime(status.paymentDateIso) ??
            'Not recorded';

          const nextSteps: string[] = [
            hallTicketAvailable
              ? 'Your official hall ticket is now available under the Hall Ticket tab in this app.'
              : 'Your hall ticket will be sent to your registered email once released.',
            'Exam date and venue details will be communicated via SMS and email.',
            'Keep your registration ID and hall ticket number for future reference.',
          ];

          return (
            <div className="space-y-4">
              {/* 1. Top Application & Payment Status Card + Royal Violet Confirmation Banner */}
              <section
                aria-label="Application and Payment Status Summary"
                className="gtst-card-enter rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_16px_38px_-18px_rgba(0,105,92,0.22)] space-y-3.5"
              >
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="h-11 w-11 rounded-2xl bg-[#E8F9F1] border border-[#B7DFD1] text-[#00695C] flex items-center justify-center shrink-0 shadow-[0_6px_14px_-8px_rgba(0,105,92,0.35)]"
                  >
                    <CreditCard className="h-5 w-5" strokeWidth={2.2} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h1 className="font-display text-[17.5px] sm:text-[19px] font-extrabold text-[#172B27] leading-tight tracking-[-0.015em]">
                      Application &amp; Payment Status
                    </h1>
                    <p className="text-[12px] sm:text-[12.5px] text-[#358C80] mt-0.5 leading-snug font-medium">
                      Verified candidate information and official payment transaction details.
                    </p>
                  </div>
                </div>

                {/* Highlighted Royal Violet Payment Status Card */}
                <div className="relative overflow-hidden rounded-[20px] bg-gradient-to-br from-[#00695C] via-[#004D40] to-[#0C8474] text-white p-4 ring-1 ring-inset ring-white/20 shadow-[0_16px_34px_-14px_rgba(0,105,92,0.65)]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-10 -right-8 h-32 w-32 rounded-full bg-[#4DB6AC]/30 blur-2xl"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-12 -left-6 h-28 w-28 rounded-full bg-[#38BDF8]/20 blur-2xl"
                  />

                  <div className="relative z-10 space-y-3">
                    {/* Top Row: Checkmark + Heading + Payment Confirmed Badge */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          aria-hidden="true"
                          className={`h-8 w-8 sm:h-9 sm:w-9 rounded-full flex items-center justify-center shrink-0 ring-2 ring-white/25 shadow-[0_6px_16px_-4px_rgba(0,77,64,0.45)] ${
                            isPaid ? 'bg-[#22C55E] text-white' : 'bg-white/20 text-white'
                          }`}
                        >
                          {isPaid ? (
                            <Check className="h-4.5 w-4.5 sm:h-5 sm:w-5" strokeWidth={3} />
                          ) : (
                            <Clock className="h-4 w-4 sm:h-4.5 sm:w-4.5" strokeWidth={2.4} />
                          )}
                        </span>
                        <h2 className="font-display text-[15px] min-[400px]:text-[16.5px] sm:text-[18.5px] font-extrabold text-white leading-tight tracking-[-0.015em]">
                          {isPaid
                            ? 'Payment Successful!'
                            : `Payment Status: ${status.paymentStatusLabel}`}
                        </h2>
                      </div>

                      <span className="px-2.5 sm:px-3 py-1 rounded-full bg-white text-[#004D40] font-display text-[10px] min-[400px]:text-[11px] sm:text-[11.5px] font-extrabold whitespace-nowrap shrink-0 shadow-[0_6px_14px_-6px_rgba(0,77,64,0.45)]">
                        {isPaid ? 'Payment Confirmed' : status.paymentStatusLabel}
                      </span>
                    </div>

                    {/* Message + Last Updated Pill alongside 2D Receipt Illustration */}
                    <div className="flex items-end justify-between gap-2">
                      <div className="min-w-0 flex-1 space-y-2.5 pr-1">
                        <p className="text-[12.5px] sm:text-[13px] text-white/92 leading-relaxed font-medium">
                          {isPaid && status.registrationComplete
                            ? 'Your registration for GTST+ Scholarship Exam 2026 is confirmed.'
                            : 'Verified candidate information and official payment transaction details.'}
                        </p>

                        {formattedLastUpdated && (
                          <div className="inline-flex items-center gap-1.5 max-w-full px-2.5 py-1.5 rounded-2xl bg-[#E8F9F1]/92 text-[#0C8474] text-[10px] min-[400px]:text-[10.5px] sm:text-[11px] font-bold shadow-[0_4px_12px_-6px_rgba(0,77,64,0.35)]">
                            <CalendarClock
                              className="h-3.5 w-3.5 text-[#004D40] shrink-0"
                              aria-hidden="true"
                            />
                            <span className="leading-snug break-words">
                              Last updated (local time):{' '}
                              <span className="tabular-nums font-extrabold">
                                {formattedLastUpdated}
                              </span>
                            </span>
                          </div>
                        )}
                      </div>

                      <GtstPaymentReceiptIllustration
                        confirmed={isPaid}
                        className="w-[82px] h-[64px] sm:w-[96px] sm:h-[74px] -mr-1 -mb-1"
                      />
                    </div>
                  </div>
                </div>
              </section>

              {/* 2. Application Details Card */}
              <section
                aria-label="Application Details"
                className="gtst-card-enter rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_16px_38px_-18px_rgba(0,105,92,0.2)] space-y-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      aria-hidden="true"
                      className="h-10 w-10 rounded-2xl bg-[#E8F9F1] border border-[#B7DFD1] text-[#00695C] flex items-center justify-center shrink-0"
                    >
                      <FileText className="h-5 w-5" strokeWidth={2.2} />
                    </span>
                    <h2 className="font-display text-[16.5px] sm:text-[17.5px] font-extrabold text-[#172B27] leading-tight">
                      Application Details
                    </h2>
                  </div>

                  <GtstAppChecklistIllustration className="w-[74px] h-[54px] sm:w-[86px] sm:h-[62px] -my-2" />
                </div>

                {/* Four Status Rows */}
                <div className="space-y-2">
                  {/* Registration ID */}
                  <div className="rounded-[16px] bg-gradient-to-r from-[#F2FBF7] to-[#F2FBF7] border border-[#DDEBE5] px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2.5 min-w-0">
                      <span
                        aria-hidden="true"
                        className="h-7 w-7 rounded-full bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0"
                      >
                        <IdCard className="h-3.5 w-3.5" strokeWidth={2.2} />
                      </span>
                      <span className="text-[12.5px] sm:text-[13px] font-bold text-[#172B27]">
                        Registration ID
                      </span>
                    </span>
                    <span className="text-[12.5px] sm:text-[13px] font-extrabold text-[#004D40] tabular-nums text-right break-all">
                      {profile?.registrationId || 'Not provided'}
                    </span>
                  </div>

                  {/* Registration Complete */}
                  <div className="rounded-[16px] bg-gradient-to-r from-[#F2FBF7] to-[#F2FBF7] border border-[#DDEBE5] px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2.5 min-w-0">
                      <span
                        aria-hidden="true"
                        className="h-7 w-7 rounded-full bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2.2} />
                      </span>
                      <span className="text-[12.5px] sm:text-[13px] font-bold text-[#172B27]">
                        Registration Complete
                      </span>
                    </span>
                    {status.registrationComplete ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E8FAEF] border border-[#B5EBCB] text-[#15803D] font-display text-[11.5px] font-extrabold shrink-0">
                        <span
                          aria-hidden="true"
                          className="h-4 w-4 rounded-full bg-[#22C55E] text-white flex items-center justify-center shrink-0"
                        >
                          <Check className="h-2.5 w-2.5" strokeWidth={3} />
                        </span>
                        <span>Confirmed</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[12px] font-bold text-[#667873] shrink-0">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Pending</span>
                      </span>
                    )}
                  </div>

                  {/* Details Saved */}
                  <div className="rounded-[16px] bg-gradient-to-r from-[#F2FBF7] to-[#F2FBF7] border border-[#DDEBE5] px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2.5 min-w-0">
                      <span
                        aria-hidden="true"
                        className="h-7 w-7 rounded-full bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0"
                      >
                        <FileText className="h-3.5 w-3.5" strokeWidth={2.2} />
                      </span>
                      <span className="text-[12.5px] sm:text-[13px] font-bold text-[#172B27]">
                        Details Saved
                      </span>
                    </span>
                    {status.detailsSaved ? (
                      <span className="inline-flex items-center gap-1.5 text-[12.5px] font-extrabold text-[#172B27] shrink-0">
                        <CheckCircle2
                          className="h-4 w-4 text-[#00695C] shrink-0"
                          strokeWidth={2.3}
                          aria-hidden="true"
                        />
                        <span>Saved</span>
                      </span>
                    ) : (
                      <span className="text-[12px] font-bold text-[#667873] shrink-0">
                        {status.detailsSaved === false ? 'Incomplete' : 'Not reported'}
                      </span>
                    )}
                  </div>

                  {/* Documents Uploaded — strictly rendered only when supported by backend */}
                  {status.documentsSupported && (
                    <div className="rounded-[16px] bg-gradient-to-r from-[#F2FBF7] to-[#F2FBF7] border border-[#DDEBE5] px-3.5 py-2.5 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2.5 min-w-0">
                        <span
                          aria-hidden="true"
                          className="h-7 w-7 rounded-full bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0"
                        >
                          <CloudUpload className="h-3.5 w-3.5" strokeWidth={2.2} />
                        </span>
                        <span className="text-[12.5px] sm:text-[13px] font-bold text-[#172B27]">
                          Documents Uploaded
                        </span>
                      </span>
                      {status.documentsUploaded ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E8FAEF] border border-[#B5EBCB] text-[#15803D] font-display text-[11.5px] font-extrabold shrink-0">
                          <ShieldCheck
                            className="h-3.5 w-3.5 text-[#22C55E] shrink-0"
                            strokeWidth={2.5}
                            aria-hidden="true"
                          />
                          <span>Verified</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[12px] font-bold text-[#667873] shrink-0">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Pending Upload</span>
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Personal Details Two-Column Grid */}
                <dl className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2.5 pt-1">
                  <div className="rounded-[16px] bg-gradient-to-br from-white via-[#F2FBF7] to-[#E8F9F1] border border-[#DDEBE5] px-3 py-2.5 flex items-center gap-2.5 min-w-0">
                    <GtstPersonalFieldIcon label="Full Name" className="h-9 w-9" />
                    <div className="min-w-0 flex-1">
                      <dt className="text-[10.5px] font-semibold text-[#667873] leading-tight">
                        Full Name
                      </dt>
                      <dd className="text-[13px] sm:text-[13.5px] font-extrabold text-[#172B27] mt-0.5 leading-snug break-words">
                        {profile?.fullName || 'Not provided'}
                      </dd>
                    </div>
                  </div>

                  <div className="rounded-[16px] bg-gradient-to-br from-white via-[#F2FBF7] to-[#E8F9F1] border border-[#DDEBE5] px-3 py-2.5 flex items-center gap-2.5 min-w-0">
                    <GtstPersonalFieldIcon label="Class" className="h-9 w-9" />
                    <div className="min-w-0 flex-1">
                      <dt className="text-[10.5px] font-semibold text-[#667873] leading-tight">
                        Class
                      </dt>
                      <dd className="text-[13px] sm:text-[13.5px] font-extrabold text-[#172B27] mt-0.5 leading-snug">
                        {profile?.studentClass || 'Not provided'}
                      </dd>
                    </div>
                  </div>

                  <div className="rounded-[16px] bg-gradient-to-br from-white via-[#F2FBF7] to-[#E8F9F1] border border-[#DDEBE5] px-3 py-2.5 flex items-center gap-2.5 min-w-0">
                    <GtstPersonalFieldIcon label="Gender" className="h-9 w-9" />
                    <div className="min-w-0 flex-1">
                      <dt className="text-[10.5px] font-semibold text-[#667873] leading-tight">
                        Gender
                      </dt>
                      <dd className="text-[13px] sm:text-[13.5px] font-extrabold text-[#172B27] mt-0.5 leading-snug">
                        {profile?.gender || 'Not provided'}
                      </dd>
                    </div>
                  </div>

                  <div className="rounded-[16px] bg-gradient-to-br from-white via-[#F2FBF7] to-[#E8F9F1] border border-[#DDEBE5] px-3 py-2.5 flex items-center gap-2.5 min-w-0">
                    <GtstPersonalFieldIcon label="Date of Birth" className="h-9 w-9" />
                    <div className="min-w-0 flex-1">
                      <dt className="text-[10.5px] font-semibold text-[#667873] leading-tight">
                        Date of Birth
                      </dt>
                      <dd className="text-[13px] sm:text-[13.5px] font-extrabold text-[#172B27] mt-0.5 leading-snug tabular-nums">
                        {profile?.dob || 'Not provided'}
                      </dd>
                    </div>
                  </div>
                </dl>
              </section>

              {/* 3. Payment Details Card */}
              <section
                aria-label="Payment Details"
                className="gtst-card-enter rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_16px_38px_-18px_rgba(0,105,92,0.2)] space-y-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      aria-hidden="true"
                      className="h-10 w-10 rounded-2xl bg-[#E8F9F1] border border-[#B7DFD1] text-[#00695C] flex items-center justify-center shrink-0"
                    >
                      <CreditCard className="h-5 w-5" strokeWidth={2.2} />
                    </span>
                    <h2 className="font-display text-[16.5px] sm:text-[17.5px] font-extrabold text-[#172B27] leading-tight">
                      Payment Details
                    </h2>
                  </div>

                  <GtstPaymentCardCoinsIllustration className="w-[82px] h-[52px] sm:w-[96px] sm:h-[60px] -my-2" />
                </div>

                <dl className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2.5">
                  <div className="rounded-[16px] bg-gradient-to-br from-white via-[#F2FBF7] to-[#E8F9F1] border border-[#DDEBE5] px-2.5 sm:px-3 py-2.5 flex items-center gap-2 sm:gap-2.5 min-w-0">
                    <GtstPersonalFieldIcon label="Registration ID" className="h-8 w-8 sm:h-9 sm:w-9" />
                    <div className="min-w-0 flex-1">
                      <dt className="text-[10.5px] font-semibold text-[#667873] leading-tight">
                        Transaction ID
                      </dt>
                      <dd className="text-[11.5px] sm:text-[13px] font-extrabold text-[#172B27] mt-0.5 leading-snug tracking-[-0.015em] break-words tabular-nums">
                        {status.paymentReference || 'Not available'}
                      </dd>
                    </div>
                  </div>

                  <div className="rounded-[16px] bg-gradient-to-br from-white via-[#F2FBF7] to-[#E8F9F1] border border-[#DDEBE5] px-2.5 sm:px-3 py-2.5 flex items-center gap-2 sm:gap-2.5 min-w-0">
                    <GtstCoinsFieldIcon className="h-8 w-8 sm:h-9 sm:w-9" />
                    <div className="min-w-0 flex-1">
                      <dt className="text-[10.5px] font-semibold text-[#667873] leading-tight">
                        Amount Paid
                      </dt>
                      <dd className="text-[13px] sm:text-[14px] font-extrabold text-[#172B27] mt-0.5 leading-snug tabular-nums">
                        {status.amountPaidDisplay || 'Not recorded'}
                      </dd>
                    </div>
                  </div>

                  <div className="rounded-[16px] bg-gradient-to-br from-white via-[#F2FBF7] to-[#E8F9F1] border border-[#DDEBE5] px-2.5 sm:px-3 py-2.5 flex items-center gap-2 sm:gap-2.5 min-w-0">
                    <GtstPersonalFieldIcon label="Date of Birth" className="h-8 w-8 sm:h-9 sm:w-9" />
                    <div className="min-w-0 flex-1">
                      <dt className="text-[10.5px] font-semibold text-[#667873] leading-tight">
                        Payment Date
                      </dt>
                      <dd className="text-[11.5px] sm:text-[13px] font-extrabold text-[#172B27] mt-0.5 leading-snug tabular-nums">
                        {formattedPaymentDate}
                      </dd>
                    </div>
                  </div>

                  <div className="rounded-[16px] bg-gradient-to-br from-white via-[#F2FBF7] to-[#E8F9F1] border border-[#DDEBE5] px-2.5 sm:px-3 py-2.5 flex items-center gap-2 sm:gap-2.5 min-w-0">
                    <span
                      aria-hidden="true"
                      className={`h-8 w-8 sm:h-9 sm:w-9 rounded-full flex items-center justify-center shrink-0 border ${
                        isPaid
                          ? 'bg-[#E8FAEF] border-[#B5EBCB]'
                          : 'bg-[#E8F9F1] border-[#B7DFD1]'
                      }`}
                    >
                      {isPaid ? (
                        <span className="h-5 w-5 sm:h-5.5 sm:w-5.5 rounded-full bg-[#22C55E] text-white flex items-center justify-center">
                          <Check className="h-3 w-3 sm:h-3.5 sm:w-3.5" strokeWidth={3} />
                        </span>
                      ) : (
                        <Clock className="h-4 w-4 sm:h-4.5 sm:w-4.5 text-[#00695C]" strokeWidth={2.2} />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <dt className="text-[10.5px] font-semibold text-[#667873] leading-tight">
                        Status
                      </dt>
                      <dd className="mt-1">
                        {isPaid ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#E8FAEF] border border-[#B5EBCB] text-[#15803D] font-display text-[11.5px] sm:text-[12px] font-extrabold tracking-wide leading-snug">
                            {status.paymentRawStatus || status.paymentStatusLabel}
                          </span>
                        ) : (
                          <span className="text-[12.5px] sm:text-[13px] font-extrabold text-[#004D40] leading-snug">
                            {status.paymentRawStatus || status.paymentStatusLabel}
                          </span>
                        )}
                      </dd>
                    </div>
                  </div>
                </dl>
              </section>

              {/* 4. Student Information Card */}
              <section
                aria-label="Student Information"
                className="gtst-card-enter relative overflow-hidden rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_16px_38px_-18px_rgba(0,105,92,0.2)] space-y-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      aria-hidden="true"
                      className="h-10 w-10 rounded-2xl bg-[#E8F9F1] border border-[#B7DFD1] text-[#00695C] flex items-center justify-center shrink-0"
                    >
                      <Users className="h-5 w-5" strokeWidth={2.2} />
                    </span>
                    <h2 className="font-display text-[16.5px] sm:text-[17.5px] font-extrabold text-[#172B27] leading-tight">
                      Student Information
                    </h2>
                  </div>

                  {/* Friendly 2D Student Character Illustration */}
                  <div
                    aria-hidden="true"
                    className="relative w-[78px] h-[60px] sm:w-[92px] sm:h-[68px] shrink-0 -my-2 flex items-end justify-center select-none pointer-events-none"
                  >
                    <svg
                      viewBox="0 0 92 68"
                      fill="none"
                      className="absolute inset-0 w-full h-full cartoon-anim-sparkle"
                    >
                      <path
                        d="M11 22L12.8 25.8L16.6 27.6L12.8 29.4L11 33.2L9.2 29.4L5.4 27.6L9.2 25.8L11 22Z"
                        fill="#FBBF24"
                      />
                      <path
                        d="M82 14L83.4 17L86.4 18.4L83.4 19.8L82 22.8L80.6 19.8L77.6 18.4L80.6 17L82 14Z"
                        fill="#F59E0B"
                      />
                      <circle cx="15" cy="44" r="2" fill="#26A69A" />
                    </svg>
                    <img
                      src={studentIllustration}
                      alt=""
                      className="relative z-10 h-[58px] w-[58px] sm:h-[64px] sm:w-[64px] rounded-full object-cover object-top border-2 border-[#E8F9F1] shadow-[0_8px_18px_-8px_rgba(0,105,92,0.4)]"
                    />
                  </div>
                </div>

                <dl className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2.5">
                  <div className="rounded-[16px] bg-gradient-to-br from-white via-[#F2FBF7] to-[#E8F9F1] border border-[#DDEBE5] px-2.5 sm:px-3 py-2.5 flex items-center gap-2 sm:gap-2.5 min-w-0">
                    <GtstPersonalFieldIcon label="Full Name" className="h-8 w-8 sm:h-9 sm:w-9" />
                    <div className="min-w-0 flex-1">
                      <dt className="text-[10.5px] font-semibold text-[#667873] leading-tight">
                        Student Name
                      </dt>
                      <dd className="text-[12.5px] sm:text-[13.5px] font-extrabold text-[#172B27] mt-0.5 leading-snug break-words">
                        {profile?.fullName || 'Not provided'}
                      </dd>
                    </div>
                  </div>

                  <div className="rounded-[16px] bg-gradient-to-br from-white via-[#F2FBF7] to-[#E8F9F1] border border-[#DDEBE5] px-2.5 sm:px-3 py-2.5 flex items-center gap-2 sm:gap-2.5 min-w-0">
                    <GtstPersonalFieldIcon label="Class" className="h-8 w-8 sm:h-9 sm:w-9" />
                    <div className="min-w-0 flex-1">
                      <dt className="text-[10.5px] font-semibold text-[#667873] leading-tight">
                        Class
                      </dt>
                      <dd className="text-[12.5px] sm:text-[13.5px] font-extrabold text-[#172B27] mt-0.5 leading-snug">
                        {profile?.studentClass || 'Not provided'}
                      </dd>
                    </div>
                  </div>

                  <div className="rounded-[16px] bg-gradient-to-br from-white via-[#F2FBF7] to-[#E8F9F1] border border-[#DDEBE5] px-2.5 sm:px-3 py-2.5 flex items-center gap-2 sm:gap-2.5 min-w-0">
                    <GtstPersonalFieldIcon label="School" className="h-8 w-8 sm:h-9 sm:w-9" />
                    <div className="min-w-0 flex-1">
                      <dt className="text-[10.5px] font-semibold text-[#667873] leading-tight">
                        School
                      </dt>
                      <dd className="text-[12px] sm:text-[13px] font-extrabold text-[#172B27] mt-0.5 leading-snug break-words">
                        {profile?.school || 'Not provided'}
                      </dd>
                    </div>
                  </div>

                  <div className="rounded-[16px] bg-gradient-to-br from-white via-[#F2FBF7] to-[#E8F9F1] border border-[#DDEBE5] px-2.5 sm:px-3 py-2.5 flex items-center gap-2 sm:gap-2.5 min-w-0">
                    <GtstPersonalFieldIcon label="Registration ID" className="h-8 w-8 sm:h-9 sm:w-9" />
                    <div className="min-w-0 flex-1">
                      <dt className="text-[10.5px] font-semibold text-[#667873] leading-tight">
                        Registration ID
                      </dt>
                      <dd className="text-[11.5px] sm:text-[13px] font-extrabold text-[#172B27] mt-0.5 leading-snug tracking-[-0.015em] tabular-nums break-words">
                        {profile?.registrationId || 'Not provided'}
                      </dd>
                    </div>
                  </div>
                </dl>
              </section>

              {/* 5. Next Steps Highlighted Card */}
              <section
                aria-label="Next Steps"
                className="gtst-card-enter rounded-[24px] bg-gradient-to-br from-[#FFFFFF] via-[#F2FBF7] to-[#E8F9F1] border border-[#B7DFD1] p-4 sm:p-5 shadow-[0_14px_34px_-18px_rgba(0,105,92,0.24)] space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <GtstTargetCartoonIcon className="h-10 w-10" />
                    <h2 className="font-display text-[16.5px] sm:text-[17.5px] font-extrabold text-[#172B27] leading-tight">
                      Next Steps
                    </h2>
                  </div>

                  <GtstServicesBooksIllustration className="w-[82px] h-[54px] sm:w-[96px] sm:h-[62px] -my-2 shrink-0" />
                </div>

                <div className="rounded-[16px] bg-white/85 border border-[#F2FBF7] px-3.5 py-3">
                  <ul className="space-y-2 text-[12.5px] sm:text-[13px] text-[#172B27] leading-relaxed font-medium">
                    {nextSteps.map((step) => (
                      <li key={step} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-1.5 h-2 w-2 rounded-full bg-[#00695C] shrink-0"
                        />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            </div>
          );
        }}
      </TabStatusState>

      {/* Prominent Full-Width Return to Dashboard Button */}
      {isAuthenticated && onBackToDashboard && (
        <button
          type="button"
          onClick={onBackToDashboard}
          className="relative overflow-hidden w-full min-h-[50px] px-5 py-3 rounded-[18px] bg-gradient-to-r from-[#004D40] via-[#00695C] to-[#00796B] text-white font-display text-[14.5px] font-extrabold flex items-center justify-center gap-2.5 shadow-[0_14px_28px_-10px_rgba(0,105,92,0.68)] transition-all duration-150 hover:brightness-105 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent"
          />
          <Undo2 className="h-4.5 w-4.5 text-white shrink-0" strokeWidth={2.4} aria-hidden="true" />
          <span>Return to Dashboard</span>
        </button>
      )}
    </div>
  );
};
