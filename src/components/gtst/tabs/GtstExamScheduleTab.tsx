import React, { useState } from 'react';
import {
  BookOpen,
  Brain,
  CalendarCheck2,
  CalendarDays,
  CheckCircle2,
  Clock,
  CloudSun,
  Expand,
  FileBarChart2,
  FlaskConical,
  GraduationCap,
  Headphones,
  IdCard,
  Image as ImageIcon,
  Info,
  Mail,
  Phone,
  PlayCircle,
  ShieldCheck,
  Sigma,
  Sun,
  Undo2,
} from 'lucide-react';
import { CONTACT_PHONES, CONTACT_US_COPY } from '../../../data/contact.ts';
import { GTST_AUTH_CONFIG } from '../../../data/gtstAuth.ts';
import {
  classifyExamSchedules,
  GTST_EXAM_SUBJECTS_SUMMARY,
  GTST_MOCK2_REFERENCE_TIMETABLE,
  normalizeGtstClassNumber,
  type GtstExamScheduleItem,
  type GtstResourceOutcome,
  type GtstStudentProfile,
} from '../../../services/gtstDashboardService.ts';
import type { GtstDashboardScreen } from '../../../types/foundation.ts';
import { InAppImageViewerModal } from '../InAppImageViewerModal.tsx';
import { GtstExamPortalLaptopIllustration } from './GtstOnlineExamArtwork.tsx';
import { TabStatusState } from './TabStatusState.tsx';

export interface GtstExamScheduleTabProps {
  loading: boolean;
  profile: GtstStudentProfile | null;
  outcome: GtstResourceOutcome<GtstExamScheduleItem[]>;
  isAuthenticated?: boolean;
  onNavigateSection: (section: GtstDashboardScreen) => void;
  onBackToDashboard?: () => void;
  onRefresh: () => void;
}

const getSubjectIcon = (subject: string): React.ReactNode => {
  const normalized = subject.toLowerCase();
  if (normalized.includes('english')) {
    return <BookOpen className="h-3.5 w-3.5 text-[#00695C] shrink-0" aria-hidden="true" />;
  }
  if (normalized.includes('reason')) {
    return <Brain className="h-3.5 w-3.5 text-[#00695C] shrink-0" aria-hidden="true" />;
  }
  if (normalized.includes('science')) {
    return <FlaskConical className="h-3.5 w-3.5 text-[#00695C] shrink-0" aria-hidden="true" />;
  }
  return <Sigma className="h-3.5 w-3.5 text-[#00695C] shrink-0" aria-hidden="true" />;
};

/**
 * GTST+ Student Dashboard — Exam Schedule Tab (Section 7).
 *
 * Displays backend-verified upcoming vs completed schedules (never reviving
 * expired dates as upcoming), highlights the logged-in student's allotted class
 * slot, provides the official graphic timetable poster inside an in-app image
 * viewer, displays verified helpline details, and routes all actions in-app.
 */
export const GtstExamScheduleTab: React.FC<GtstExamScheduleTabProps> = ({
  loading,
  profile,
  outcome,
  isAuthenticated = true,
  onNavigateSection,
  onBackToDashboard,
  onRefresh,
}) => {
  const [posterModalOpen, setPosterModalOpen] = useState(false);
  const [thumbFailed, setThumbFailed] = useState(false);

  const studentClassNumber = normalizeGtstClassNumber(profile?.studentClass);
  const allottedSlot = studentClassNumber
    ? GTST_MOCK2_REFERENCE_TIMETABLE.find(
        (slot) => slot.classNumber === studentClassNumber,
      )
    : undefined;

  const morningSlots = GTST_MOCK2_REFERENCE_TIMETABLE.filter(
    (s) => s.sessionPeriod === 'morning',
  );
  const afternoonSlots = GTST_MOCK2_REFERENCE_TIMETABLE.filter(
    (s) => s.sessionPeriod === 'afternoon',
  );

  return (
    <div className="space-y-4">
      {/* Card 1: Exam Schedule — Active Backend Schedule, Completed Sessions & Mock-2 Timetable Info */}
      <section
        aria-label="Exam Schedule Overview"
        className="gtst-card-enter rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_14px_34px_-18px_rgba(0,105,92,0.22)] space-y-4"
      >
        {/* Card Header */}
        <div className="flex items-start gap-3">
          <span className="h-10 w-10 rounded-[14px] bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0">
            <CalendarDays className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-[16px] sm:text-[17px] font-extrabold text-[#172B27] leading-tight">
              Exam Schedule
            </h2>
            <p className="text-[12px] text-[#667873] mt-0.5 leading-snug">
              Official GTST+ class-wise session timetable and exam guidelines.
            </p>
          </div>
        </div>

        {/* Live Backend Exam Schedule Status (Upcoming vs Completed) */}
        <TabStatusState loading={loading} outcome={outcome} onRefresh={onRefresh}>
          {(schedules) => {
            const { upcoming, completed } = classifyExamSchedules(schedules);
            return (
              <div className="space-y-4">
                {/* Active & Upcoming Backend Schedule */}
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="h-4 w-1 rounded-full bg-gradient-to-b from-[#00695C] to-[#00897B] shrink-0"
                    />
                    <h3 className="font-display text-[13.5px] font-extrabold text-[#004D40]">
                      Active & Upcoming Backend Schedule
                    </h3>
                  </div>

                  {upcoming.length === 0 ? (
                    <div className="rounded-[18px] bg-[#F5FBF8] border border-[#DDEBE5] p-3.5 text-[12.5px] text-[#667873] leading-relaxed">
                      No upcoming exam dates are currently active in the backend schedule. The timetable below is shown for reference.
                    </div>
                  ) : (
                    <ul className="space-y-2.5">
                      {upcoming.map((item) => (
                        <li
                          key={item.id}
                          className="rounded-[18px] bg-[#F2FBF7] border border-[#D6ECE3] p-3.5 shadow-[0_6px_18px_-14px_rgba(0,105,92,0.3)]"
                        >
                          <div className="flex items-start gap-3">
                            <span className="h-10 w-10 rounded-[14px] bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0 mt-0.5">
                              <CalendarDays className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex items-start justify-between gap-2">
                                <p className="font-display text-[13.5px] sm:text-[14px] font-extrabold text-[#172B27] leading-snug">
                                  {item.title}
                                </p>
                                <span
                                  className={`shrink-0 inline-flex items-center rounded-full px-2.5 py-0.5 text-[10.5px] font-bold tracking-wide ${
                                    item.status === 'live'
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-gradient-to-r from-[#00695C] to-[#004D40] text-white shadow-[0_4px_12px_-4px_rgba(0,105,92,0.55)]'
                                  }`}
                                >
                                  {item.status === 'live' ? 'Live Now' : 'Upcoming'}
                                </span>
                              </div>

                              <p className="text-[12px] font-semibold text-[#004D40] tabular-nums flex items-center gap-1.5 flex-wrap">
                                <Clock className="h-3.5 w-3.5 text-[#00695C] shrink-0" aria-hidden="true" />
                                <span>{item.displayWindow}</span>
                              </p>

                              {(item.checkInDisplay || item.classNumber || item.durationDisplay) && (
                                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11.5px] text-[#667873] tabular-nums">
                                  {item.classNumber && (
                                    <span className="font-semibold text-[#172B27]">
                                      Class {item.classNumber}
                                    </span>
                                  )}
                                  {item.durationDisplay && (
                                    <span>Duration: {item.durationDisplay}</span>
                                  )}
                                  {item.checkInDisplay && (
                                    <span>Check-in: {item.checkInDisplay}</span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Completed Sessions */}
                {completed.length > 0 && (
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="h-4 w-1 rounded-full bg-[#3DA193] shrink-0"
                      />
                      <h3 className="font-display text-[13px] font-extrabold text-[#49635D]">
                        Completed Sessions
                      </h3>
                    </div>

                    <ul className="space-y-2.5">
                      {completed.map((item) => (
                        <li
                          key={item.id}
                          className="rounded-[18px] bg-[#F2FBF7] border border-[#DDEBE5] p-3.5"
                        >
                          <div className="flex items-start gap-3">
                            <span className="h-10 w-10 rounded-[14px] bg-[#E8FAEE] text-[#179B4F] flex items-center justify-center shrink-0 mt-0.5">
                              <CalendarCheck2 className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex items-start justify-between gap-2 flex-wrap">
                                <p className="font-display text-[13px] sm:text-[13.5px] font-extrabold text-[#172B27] leading-snug">
                                  {item.title}
                                </p>
                                <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-[#E8FAEE] border border-[#BDECCF] px-2.5 py-0.5 text-[10.5px] font-bold text-[#148341]">
                                  <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                                  <span>Status: Completed</span>
                                </span>
                              </div>
                              <p className="text-[11.5px] text-[#667873] tabular-nums">
                                {item.displayWindow} · Completed
                              </p>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          }}
        </TabStatusState>

        {/* Official Mock-2 Reference Timetable Heading Card */}
        <div className="rounded-[18px] bg-[#F2FBF7] border border-[#C5E6D9] p-3.5 space-y-2.5">
          <div className="flex items-start gap-3">
            <span className="h-10 w-10 rounded-[14px] bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0 mt-0.5">
              <CalendarDays className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-[14.5px] sm:text-[15.5px] font-extrabold text-[#172B27] leading-snug">
                  GTST+ Mock-2 Exam Timetable
                </h3>
                <CalendarDays
                  className="h-4.5 w-4.5 text-[#00695C]/80 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              </div>
              <p className="text-[12px] text-[#49635D] mt-0.5 leading-relaxed">
                Official class-wise session timetable, examination timings, and guidelines.
              </p>
            </div>
          </div>
          <div className="rounded-xl bg-[#E8F9F1]/85 border border-[#B7DFD1] px-3 py-2 flex items-start gap-2 text-[11.5px] font-semibold text-[#004D40] leading-snug">
            <Info className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#00695C]" aria-hidden="true" />
            <span>
              Reference Schedule · Sunday, 15 Nov 2026 (confirm active exam status above)
            </span>
          </div>
        </div>
      </section>

      {/* Card 2: Highlighted Allotted Exam Slot for Logged-In Student */}
      {allottedSlot && (
        <section
          aria-label="Your Allotted Exam Slot"
          className="gtst-card-enter relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#148D7D] via-[#00695C] to-[#00796B] text-white p-4 sm:p-5 ring-1 ring-inset ring-white/25 shadow-[0_18px_36px_-16px_rgba(0,105,92,0.62)] space-y-3.5"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -right-8 h-36 w-36 rounded-full bg-[#4DB6AC]/30 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-12 -left-8 h-32 w-32 rounded-full bg-[#38BDF8]/20 blur-2xl"
          />

          <div className="relative z-10 flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1 space-y-1.5 pr-1">
              <p className="inline-flex items-center gap-1.5 text-[10.5px] sm:text-[11px] font-extrabold uppercase tracking-[0.04em] text-white/90">
                <GraduationCap className="h-4 w-4 shrink-0 text-[#FDE047]" aria-hidden="true" />
                <span>YOUR ALLOTTED EXAM SLOT ({allottedSlot.ordinalLabel})</span>
              </p>
              <p className="font-display text-[15.5px] sm:text-[17.5px] font-extrabold leading-snug tabular-nums text-white drop-shadow-[0_2px_6px_rgba(0,77,64,0.28)]">
                {allottedSlot.examWindow} · {allottedSlot.sessionLabel}
              </p>
              <p className="text-[11.5px] sm:text-[12.5px] text-white/90 leading-relaxed">
                Please login by {allottedSlot.checkInTime} (at least 10 minutes prior to exam start).
              </p>
            </div>

            <GtstExamPortalLaptopIllustration className="w-[82px] h-[68px] sm:w-[98px] sm:h-[80px] shrink-0" />
          </div>

          <button
            type="button"
            onClick={() => onNavigateSection('dashboard-online-exam')}
            className="relative z-10 w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-white text-[#004D40] font-display text-[13.5px] font-extrabold inline-flex items-center justify-center gap-2 shadow-[0_10px_24px_-10px_rgba(0,77,64,0.45)] hover:bg-[#F5FBF8] active:scale-[0.98] transition-transform"
          >
            <PlayCircle className="h-4.5 w-4.5 text-[#00695C] shrink-0" aria-hidden="true" />
            <span>Go to Exam Portal</span>
          </button>
        </section>
      )}

      {/* Card 3: Official Graphic Timetable with In-App Image Viewer */}
      <section
        aria-label="Official Graphic Timetable"
        className="gtst-card-enter rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_14px_34px_-18px_rgba(0,105,92,0.22)] space-y-3.5"
      >
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 rounded-[12px] bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0">
            <ImageIcon className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <h3 className="font-display text-[15px] sm:text-[15.5px] font-extrabold text-[#172B27]">
            Official Graphic Timetable
          </h3>
        </div>

        <button
          type="button"
          onClick={() => setPosterModalOpen(true)}
          className="w-full overflow-hidden rounded-[18px] border border-[#D6ECE3] bg-[#F2FBF7] p-1.5 text-left shadow-[0_8px_22px_-16px_rgba(0,105,92,0.3)] focus-visible:outline-2 focus-visible:outline-[#00695C] transition-transform active:scale-[0.99]"
          aria-label="Open Official Graphic Timetable in full image viewer"
        >
          {thumbFailed ? (
            <div className="h-40 rounded-[14px] flex flex-col items-center justify-center gap-2 bg-[#FFFDF6] p-4 text-center">
              <span className="h-11 w-11 rounded-2xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center">
                <ImageIcon className="h-6 w-6" aria-hidden="true" />
              </span>
              <p className="font-display text-[13px] font-bold text-[#172B27]">
                Tap to open Official Timetable Poster
              </p>
            </div>
          ) : (
            <img
              src={GTST_AUTH_CONFIG.officialTimetableImageUrl}
              alt="GTST+ Mock-2 Official Graphic Timetable"
              referrerPolicy="no-referrer"
              onError={() => setThumbFailed(true)}
              className="w-full max-h-64 object-contain rounded-[14px] bg-white"
            />
          )}
        </button>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setPosterModalOpen(true)}
            className="min-h-[44px] px-3 py-2.5 rounded-2xl bg-gradient-to-r from-[#00695C] via-[#00695C] to-[#004D40] text-white font-display text-[12.5px] font-bold inline-flex items-center justify-center gap-1.5 shadow-[0_10px_22px_-10px_rgba(0,105,92,0.65)] active:scale-[0.98] transition-transform"
          >
            <Expand className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Expand Poster</span>
          </button>
          <button
            type="button"
            onClick={() => setPosterModalOpen(true)}
            className="min-h-[44px] px-3 py-2.5 rounded-2xl bg-[#E8F9F1] text-[#004D40] border border-[#B7DFD1] font-display text-[12.5px] font-bold inline-flex items-center justify-center gap-1.5 hover:bg-[#C5E6D9] active:scale-[0.98] transition-transform"
          >
            <ImageIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Full Image</span>
          </button>
        </div>
      </section>

      {/* Card 4: Morning Session (Classes 6 & 7) */}
      <section
        aria-label="Morning Session Timetable"
        className="gtst-card-enter rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_14px_34px_-18px_rgba(0,105,92,0.22)] space-y-3"
      >
        <div className="flex items-center gap-3">
          <span className="h-10 w-10 rounded-[14px] bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0">
            <Sun className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 className="font-display text-[15px] sm:text-[15.5px] font-extrabold text-[#172B27] leading-tight">
              Morning Session
            </h3>
            <p className="text-[11.5px] sm:text-[12px] text-[#004D40] font-semibold mt-0.5">
              Classes 6 & 7 · Duration: 1 Hour (60 Min)
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2.5">
          {morningSlots.map((slot) => {
            const isStudentClass = slot.classNumber === studentClassNumber;
            return (
              <div
                key={slot.classNumber}
                className={`rounded-[18px] p-3 sm:p-3.5 space-y-1.5 border transition-colors ${
                  isStudentClass
                    ? 'bg-[#F2FBF7] border-[#00695C]/65 shadow-[0_10px_22px_-16px_rgba(0,105,92,0.55)]'
                    : 'bg-[#F2FBF7] border-[#DDEBE5]'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <p className="font-display text-[13.5px] sm:text-[14px] font-extrabold text-[#172B27]">
                    {slot.classLabel}
                  </p>
                  {isStudentClass && (
                    <span className="shrink-0 rounded-full bg-gradient-to-r from-[#00695C] to-[#004D40] px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
                      Your Slot
                    </span>
                  )}
                </div>

                <div className="space-y-1 text-[11.5px] sm:text-[12px] tabular-nums">
                  <p className="text-[#5A726C] flex items-start gap-1.5 leading-snug">
                    <CalendarDays
                      className="h-3.5 w-3.5 text-[#00695C] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>
                      Check-in:{' '}
                      <strong className="text-[#172B27] font-bold">
                        {slot.checkInTime}
                      </strong>
                    </span>
                  </p>
                  <p className="text-[#5A726C] flex items-start gap-1.5 leading-snug">
                    <Clock
                      className="h-3.5 w-3.5 text-[#00695C] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>
                      Exam:{' '}
                      <strong className="text-[#004D40] font-bold">
                        {slot.examWindow}
                      </strong>
                    </span>
                  </p>
                </div>

                <p className="pt-0.5 text-[11px] font-semibold text-[#667873] border-t border-[#DDEBE5]/80">
                  {slot.questionSummary}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Card 5: Afternoon Session (Classes 8 & 9) */}
      <section
        aria-label="Afternoon Session Timetable"
        className="gtst-card-enter rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_14px_34px_-18px_rgba(0,105,92,0.22)] space-y-3"
      >
        <div className="flex items-center gap-3">
          <span className="h-10 w-10 rounded-[14px] bg-[#FFF2E5] text-[#D97706] flex items-center justify-center shrink-0">
            <CloudSun className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 className="font-display text-[15px] sm:text-[15.5px] font-extrabold text-[#172B27] leading-tight">
              Afternoon Session
            </h3>
            <p className="text-[11.5px] sm:text-[12px] text-[#004D40] font-semibold mt-0.5">
              Classes 8 & 9 · Duration: 1 Hour (60 Min)
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2.5">
          {afternoonSlots.map((slot) => {
            const isStudentClass = slot.classNumber === studentClassNumber;
            return (
              <div
                key={slot.classNumber}
                className={`rounded-[18px] p-3 sm:p-3.5 space-y-1.5 border transition-colors ${
                  isStudentClass
                    ? 'bg-[#F2FBF7] border-[#00695C]/65 shadow-[0_10px_22px_-16px_rgba(0,105,92,0.55)]'
                    : 'bg-[#F2FBF7] border-[#DDEBE5]'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <p className="font-display text-[13.5px] sm:text-[14px] font-extrabold text-[#172B27]">
                    {slot.classLabel}
                  </p>
                  {isStudentClass && (
                    <span className="shrink-0 rounded-full bg-gradient-to-r from-[#00695C] to-[#004D40] px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
                      Your Slot
                    </span>
                  )}
                </div>

                <div className="space-y-1 text-[11.5px] sm:text-[12px] tabular-nums">
                  <p className="text-[#5A726C] flex items-start gap-1.5 leading-snug">
                    <CalendarDays
                      className="h-3.5 w-3.5 text-[#00695C] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>
                      Check-in:{' '}
                      <strong className="text-[#172B27] font-bold">
                        {slot.checkInTime}
                      </strong>
                    </span>
                  </p>
                  <p className="text-[#5A726C] flex items-start gap-1.5 leading-snug">
                    <Clock
                      className="h-3.5 w-3.5 text-[#00695C] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>
                      Exam:{' '}
                      <strong className="text-[#004D40] font-bold">
                        {slot.examWindow}
                      </strong>
                    </span>
                  </p>
                </div>

                <p className="pt-0.5 text-[11px] font-semibold text-[#667873] border-t border-[#DDEBE5]/80">
                  {slot.questionSummary}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Card 6: Important Exam Instructions, Verified Helpline & Action Buttons */}
      <section
        aria-label="Important Exam Instructions and Quick Actions"
        className="gtst-card-enter rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_14px_34px_-18px_rgba(0,105,92,0.22)] space-y-3.5"
      >
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 rounded-[12px] bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0">
            <ShieldCheck className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <h3 className="font-display text-[15px] sm:text-[15.5px] font-extrabold text-[#172B27]">
            Important Exam Instructions
          </h3>
        </div>

        <p className="text-[12.5px] text-[#223C36] leading-relaxed">
          GTST+ Mock-2 Exam will be conducted for Classes 6, 7, 8 and 9. Each class exam duration is 1 hour (60 minutes) with 60 questions across four subjects (15 questions each):
        </p>

        <div className="grid grid-cols-2 gap-2">
          {GTST_EXAM_SUBJECTS_SUMMARY.map((subject) => (
            <div
              key={subject}
              className="rounded-[14px] bg-[#F5FBF8] border border-[#D6ECE3] px-3 py-2.5 flex items-center gap-2 text-[12px] sm:text-[12.5px] font-bold text-[#172B27]"
            >
              {getSubjectIcon(subject)}
              <span className="min-w-0 truncate">{subject} · 15 Qs</span>
            </div>
          ))}
        </div>

        <p className="text-[12.5px] text-[#223C36] leading-relaxed">
          Login at least 10 minutes before the scheduled exam time to complete webcam and proctoring verification.
        </p>

        {/* Verified Foundation Helpline Details */}
        <div className="rounded-[18px] bg-[#F2FBF7] border border-[#C5E6D9] p-3.5 flex items-start gap-3">
          <span className="h-10 w-10 rounded-full bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0 mt-0.5">
            <Headphones className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1 space-y-1.5">
            <p className="font-display text-[12.5px] font-extrabold text-[#172B27]">
              Official Give Laurels Foundation Helpline
            </p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[12px] font-semibold">
              {CONTACT_PHONES.map((phone) => (
                <a
                  key={phone.telHref}
                  href={phone.telHref}
                  className="inline-flex items-center gap-1 text-[#004D40] hover:underline tabular-nums"
                >
                  <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{phone.display}</span>
                </a>
              ))}
              <a
                href={CONTACT_US_COPY.emailHref}
                className="inline-flex items-center gap-1 text-[#004D40] hover:underline break-words"
              >
                <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{CONTACT_US_COPY.emailAddress}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Required Internal Navigation Actions */}
        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            onClick={() => onNavigateSection('dashboard-online-exam')}
            className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-gradient-to-r from-[#00695C] via-[#00695C] to-[#004D40] text-white font-display text-[13.5px] font-extrabold inline-flex items-center justify-center gap-2 shadow-[0_12px_26px_-10px_rgba(0,105,92,0.7)] active:scale-[0.98] transition-transform"
          >
            <PlayCircle className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
            <span>Launch Mock Exam 2</span>
          </button>

          <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onNavigateSection('dashboard-results')}
              className="min-h-[46px] px-3 py-2.5 rounded-2xl bg-[#F2FBF7] border border-[#B7DFD1] text-[#004D40] font-display text-[12px] sm:text-[12.5px] font-bold inline-flex items-center justify-center gap-1.5 hover:bg-[#E8F9F1] active:scale-[0.98] transition-transform"
            >
              <FileBarChart2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Check Mock 1 Results</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigateSection('dashboard-hall-ticket')}
              className="min-h-[46px] px-3 py-2.5 rounded-2xl bg-[#F2FBF7] border border-[#B7DFD1] text-[#004D40] font-display text-[12px] sm:text-[12.5px] font-bold inline-flex items-center justify-center gap-1.5 hover:bg-[#E8F9F1] active:scale-[0.98] transition-transform"
            >
              <IdCard className="h-4 w-4 shrink-0 text-[#00695C]" aria-hidden="true" />
              <span>Download Hall Ticket</span>
            </button>
          </div>

          {isAuthenticated && onBackToDashboard && (
            <button
              type="button"
              onClick={onBackToDashboard}
              className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#E8F9F1] border border-[#B7DFD1] text-[#004D40] font-display text-[13px] font-extrabold inline-flex items-center justify-center gap-2 hover:bg-[#C5E6D9] active:scale-[0.98] transition-transform"
            >
              <Undo2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Return to Dashboard</span>
            </button>
          )}
        </div>
      </section>

      <InAppImageViewerModal
        isOpen={posterModalOpen}
        imageUrl={GTST_AUTH_CONFIG.officialTimetableImageUrl}
        title="GTST+ Mock-2 Exam Timetable"
        alt="Official GTST+ Mock-2 Exam Timetable Poster"
        onClose={() => setPosterModalOpen(false)}
      />
    </div>
  );
};
