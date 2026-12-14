import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertCircle,
  AppWindow,
  BatteryCharging,
  BookOpen,
  CalendarDays,
  Camera,
  CheckCircle2,
  Clock,
  FileText,
  Info,
  Laptop,
  Loader2,
  Lock,
  MapPin,
  Maximize2,
  Mic,
  PlayCircle,
  RefreshCw,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Timer,
  Undo2,
  UserCheck,
  Users,
  Wifi,
  XCircle,
} from 'lucide-react';
import {
  createInitialReadinessChecks,
  runExamSystemReadinessChecks,
  type ExamReadinessCheckId,
  type ExamReadinessCheckItem,
  type ExamReadinessStatus,
} from '../../../services/examReadinessService.ts';
import {
  calculateExamCountdown,
  computeOnlineExamState,
  GTST_ONLINE_EXAM_INSTRUCTIONS,
  type GtstOnlineExamState,
  type GtstOnlineExamStatus,
  type GtstRegistrationPaymentStatus,
  type GtstResourceOutcome,
  type GtstStudentProfile,
} from '../../../services/gtstDashboardService.ts';
import {
  evaluateExamPortalEligibility,
  requestGtstExamLaunchAuthorization,
} from '../../../services/gtstExamPortalHandoff.ts';
import type { GtstDashboardScreen } from '../../../types/foundation.ts';
import type { GtstExamPortalLaunchContext } from '../GtstExamPortalScreen.tsx';
import { GtstServicesBooksIllustration } from '../GtstDashboardArtwork.tsx';
import { GtstMiniBooksBadgeIcon } from './GtstStudyMaterialsArtwork.tsx';
import {
  GtstExamPortalLaptopIllustration,
  GtstExamRulesClipboardIllustration,
} from './GtstOnlineExamArtwork.tsx';
import { TabStatusState } from './TabStatusState.tsx';

export interface GtstOnlineExamTabProps {
  isAuthenticated: boolean;
  isPreviewMode?: boolean;
  loading: boolean;
  profile: GtstStudentProfile | null;
  accessToken?: string;
  registrationOutcome: GtstResourceOutcome<GtstRegistrationPaymentStatus>;
  outcome: GtstResourceOutcome<GtstOnlineExamStatus>;
  onNavigateSection: (section: GtstDashboardScreen) => void;
  onEnterExamPortal: (launchContext: GtstExamPortalLaunchContext) => void;
  onUnauthorized: () => void;
  onBackToDashboard?: () => void;
  onRefresh: () => void;
}

const EXAM_STATE_LABELS: Record<GtstOnlineExamState, string> = {
  upcoming: 'Upcoming',
  checkin_open: 'Check-in Open',
  live: 'Exam Live',
  completed: 'Completed',
  results_published: 'Results Published',
};

const READINESS_STATUS_LABELS: Record<ExamReadinessStatus, string> = {
  ready: 'Ready',
  not_ready: 'Not Ready',
  checking: 'Checking',
  permission_required: 'Permission Required',
};

function renderReadinessIcon(id: ExamReadinessCheckId): React.ReactNode {
  const cls = 'h-4 w-4 text-[#00695C]';
  switch (id) {
    case 'camera':
      return <Camera className={cls} strokeWidth={2.2} aria-hidden="true" />;
    case 'microphone':
      return <Mic className={cls} strokeWidth={2.2} aria-hidden="true" />;
    case 'location':
      return <MapPin className={cls} strokeWidth={2.2} aria-hidden="true" />;
    case 'fullscreen':
      return <Maximize2 className={cls} strokeWidth={2.2} aria-hidden="true" />;
    case 'internet':
      return <Wifi className={cls} strokeWidth={2.2} aria-hidden="true" />;
    case 'battery':
      return <BatteryCharging className={cls} strokeWidth={2.2} aria-hidden="true" />;
    case 'browser':
      return <AppWindow className={cls} strokeWidth={2.2} aria-hidden="true" />;
  }
}

/**
 * GTST+ Student Dashboard — Online Exam Tab (Integrated GTST Main Exam Portal).
 *
 * Enforces:
 * - Authoritative exam metadata & server-adjusted IST countdown
 * - 5-point eligibility, registration, payment, session & schedule verification
 * - Short-lived single-use backend launch ticket authorization (in-memory only)
 * - 100% in-app WebView navigation (never opens Chrome or external browsers)
 * - Automatic backend exam status refresh when returning from the exam portal
 * - Real dynamic 7-point device readiness audit & official instructions
 */
export const GtstOnlineExamTab: React.FC<GtstOnlineExamTabProps> = ({
  isAuthenticated,
  isPreviewMode = false,
  loading,
  profile,
  accessToken,
  registrationOutcome,
  outcome,
  onNavigateSection,
  onEnterExamPortal,
  onUnauthorized,
  onBackToDashboard,
  onRefresh,
}) => {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [readinessItems, setReadinessItems] = useState<ExamReadinessCheckItem[]>(
    createInitialReadinessChecks,
  );
  const [isCheckingSystem, setIsCheckingSystem] = useState(false);
  const [isAuthorizingPortal, setIsAuthorizingPortal] = useState(false);
  const [launchFeedback, setLaunchFeedback] = useState<{
    tone: 'error' | 'info';
    message: string;
    showPaymentShortcut?: boolean;
  } | null>(null);

  const performReadinessCheck = useCallback(
    async (requestPermissions: boolean) => {
      setIsCheckingSystem(true);
      setReadinessItems(createInitialReadinessChecks());
      try {
        const results = await runExamSystemReadinessChecks({
          requestPermissions,
        });
        setReadinessItems(results);
      } finally {
        setIsCheckingSystem(false);
      }
    },
    [],
  );

  // Run passive non-intrusive readiness audit on mount
  useEffect(() => {
    void performReadinessCheck(false);
  }, [performReadinessCheck]);

  // Live 1-second tick for authoritative countdown whenever exam has a start time
  const hasStartIso =
    outcome.status === 'loaded' && Boolean(outcome.data.examStartIso);
  useEffect(() => {
    if (!hasStartIso) return;
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [hasStartIso]);

  const readyCount = readinessItems.filter((i) => i.status === 'ready').length;
  const registrationData =
    registrationOutcome.status === 'loaded' ? registrationOutcome.data : null;

  const handleEnterGtstExamPortal = async (
    exam: GtstOnlineExamStatus,
    liveState: GtstOnlineExamState,
  ) => {
    if (isAuthorizingPortal) return;
    setLaunchFeedback(null);

    // Steps 1–5: Strictly verify session, registration, payment, eligibility & schedule
    const gate = evaluateExamPortalEligibility({
      isAuthenticated,
      profile,
      registrationStatus: registrationData,
      exam,
      liveState,
    });

    if (!gate.allowed) {
      setLaunchFeedback({
        tone: 'error',
        message: gate.reason,
        showPaymentShortcut: gate.code === 'payment_unverified',
      });
      return;
    }

    if (!profile) {
      setLaunchFeedback({
        tone: 'error',
        message: 'Verified student profile details are required before entering the exam.',
      });
      return;
    }

    // Step 6: Request short-lived single-use launch authorization from backend
    setIsAuthorizingPortal(true);
    try {
      const authResult = await requestGtstExamLaunchAuthorization({
        profile,
        exam,
        accessToken,
        isPreviewMode,
      });

      if (authResult.status === 'unauthorized') {
        onUnauthorized();
        return;
      }

      if (authResult.status === 'ineligible' || authResult.status === 'error') {
        setLaunchFeedback({
          tone: 'error',
          message: authResult.message,
        });
        return;
      }

      if (authResult.notice) {
        setLaunchFeedback({
          tone: 'info',
          message: authResult.notice,
        });
      }

      // Step 7: Navigate directly to full-screen internal Exam Portal app screen
      // (hides dashboard & bottom navigation; never launches Chrome or browser UI)
      onEnterExamPortal({
        launchUrl: authResult.launchUrl,
        expectedOrigin: authResult.expectedOrigin,
        examTitle: exam.examTitle || 'GTST Main Exam Portal',
        handoffMode: authResult.handoffMode,
        ticket: authResult.ticket,
        expiresAt: authResult.expiresAt,
      });
    } finally {
      setIsAuthorizingPortal(false);
    }
  };

  return (
    <div className="space-y-4">
      <TabStatusState loading={loading} outcome={outcome} onRefresh={onRefresh}>
        {(exam) => {
          const authoritativeNowMs = nowMs + exam.clockOffsetMs;
          const liveState = computeOnlineExamState({
            backendState: exam.examState,
            checkInStartIso: exam.checkInStartIso,
            examStartIso: exam.examStartIso,
            examEndIso: exam.examEndIso,
            nowMs: authoritativeNowMs,
          });
          const countdown = calculateExamCountdown(
            exam.examStartIso,
            authoritativeNowMs,
          );
          const showCountdown =
            countdown.shouldDisplay &&
            (liveState === 'upcoming' || liveState === 'checkin_open');

          const eligibilityGate = evaluateExamPortalEligibility({
            isAuthenticated,
            profile,
            registrationStatus: registrationData,
            exam,
            liveState,
          });

          return (
            <div className="space-y-4">
              {/* 1. Exam Schedule Card */}
              <section
                aria-label="Exam Schedule"
                className="gtst-card-enter rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_16px_38px_-18px_rgba(0,105,92,0.2)] space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      aria-hidden="true"
                      className="h-9 w-9 sm:h-10 sm:w-10 rounded-2xl bg-[#E8F9F1] border border-[#B7DFD1] text-[#00695C] flex items-center justify-center shrink-0"
                    >
                      <CalendarDays className="h-4.5 w-4.5 sm:h-5 sm:w-5" strokeWidth={2.2} />
                    </span>
                    <h2 className="font-display text-[15px] min-[400px]:text-[16.5px] sm:text-[18px] font-extrabold text-[#172B27] leading-tight tracking-[-0.015em]">
                      {exam.examTitle || 'GTST+ Online Examination'}
                    </h2>
                  </div>
                  <span
                    className={`px-2.5 sm:px-3 py-1 rounded-full border font-display text-[10.5px] sm:text-[11.5px] font-extrabold whitespace-nowrap shrink-0 ${
                      liveState === 'live'
                        ? 'bg-[#FFF0F0] border-[#FAD0D0] text-[#B32D2D]'
                        : 'bg-[#E8F9F1] border-[#A7D9C9] text-[#004D40]'
                    }`}
                  >
                    {EXAM_STATE_LABELS[liveState]}
                  </span>
                </div>

                {(exam.windowDisplay || exam.examDateDisplay) && (
                  <p className="inline-flex items-center gap-1.5 text-[12px] sm:text-[13px] font-bold text-[#004D40] leading-snug">
                    <CalendarDays className="h-3.5 w-3.5 shrink-0 text-[#00695C]" aria-hidden="true" />
                    <span className="tabular-nums">{exam.windowDisplay || exam.examDateDisplay}</span>
                  </p>
                )}

                <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2.5">
                  <div className="rounded-[16px] bg-[#E6F5F3]/70 border border-[#CFE4FF] p-3 flex items-center gap-2.5 min-w-0">
                    <span
                      aria-hidden="true"
                      className="h-9 w-9 rounded-full bg-white/90 text-[#2563EB] flex items-center justify-center shrink-0 shadow-[0_4px_10px_-6px_rgba(37,99,235,0.35)]"
                    >
                      <Users className="h-4.5 w-4.5" strokeWidth={2.2} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10.5px] font-semibold text-[#5A6D8C]">
                        Check-in Time
                      </p>
                      <p className="font-display text-[12px] sm:text-[13.5px] font-extrabold text-[#172B27] mt-0.5 tabular-nums leading-snug">
                        {exam.checkInTimeDisplay || '15 min before exam'}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-[16px] bg-[#E8F9F1] border border-[#C5E6D9] p-3 flex items-center gap-2.5 min-w-0">
                    <span
                      aria-hidden="true"
                      className="h-9 w-9 rounded-full bg-white/90 text-[#00695C] flex items-center justify-center shrink-0 shadow-[0_4px_10px_-6px_rgba(0,105,92,0.35)]"
                    >
                      <Laptop className="h-4.5 w-4.5" strokeWidth={2.2} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10.5px] font-semibold text-[#328479]">
                        Exam Time
                      </p>
                      <p className="font-display text-[12px] sm:text-[13.5px] font-extrabold text-[#004D40] mt-0.5 tabular-nums leading-snug">
                        {exam.examTimeDisplay || 'As scheduled'}
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* 2. Examination Details Card */}
              <section
                aria-label="Examination Details"
                className="gtst-card-enter rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_16px_38px_-18px_rgba(0,105,92,0.2)] space-y-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      aria-hidden="true"
                      className="h-9 w-9 rounded-2xl bg-[#E8F9F1] border border-[#B7DFD1] text-[#00695C] flex items-center justify-center shrink-0"
                    >
                      <FileText className="h-4.5 w-4.5" strokeWidth={2.2} />
                    </span>
                    <h3 className="font-display text-[16px] sm:text-[17px] font-extrabold text-[#172B27]">
                      Examination Details
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={onRefresh}
                    className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-full bg-[#E8F9F1] border border-[#B7DFD1] text-[11.5px] font-display font-bold text-[#004D40] hover:bg-[#CBE8DC] active:scale-[0.97] transition-all shrink-0"
                  >
                    <RefreshCw className="h-3.5 w-3.5 text-[#00695C]" aria-hidden="true" />
                    <span>Refresh</span>
                  </button>
                </div>

                <dl className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2.5">
                  <div className="rounded-[16px] bg-gradient-to-br from-white via-[#F2FBF7] to-[#F2FBF7] border border-[#DDEBE5] px-2.5 sm:px-3 py-2.5 flex items-center gap-2 sm:gap-2.5 min-w-0">
                    <span className="h-8 w-8 rounded-xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0" aria-hidden="true">
                      <CalendarDays className="h-4 w-4" strokeWidth={2.2} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <dt className="text-[10.5px] font-semibold text-[#667873] leading-tight">Exam Name</dt>
                      <dd className="text-[12px] sm:text-[13px] font-extrabold text-[#172B27] mt-0.5 leading-snug break-words">
                        {exam.examTitle || 'GTST+ Online Exam'}
                      </dd>
                    </div>
                  </div>

                  <div className="rounded-[16px] bg-gradient-to-br from-white via-[#F2FBF7] to-[#F2FBF7] border border-[#DDEBE5] px-2.5 sm:px-3 py-2.5 flex items-center gap-2 sm:gap-2.5 min-w-0">
                    <span className="h-8 w-8 rounded-xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0" aria-hidden="true">
                      <Laptop className="h-4 w-4" strokeWidth={2.2} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <dt className="text-[10.5px] font-semibold text-[#667873] leading-tight">Exam Type</dt>
                      <dd className="text-[12px] sm:text-[13px] font-extrabold text-[#172B27] mt-0.5 leading-snug break-words">
                        {exam.examType || 'Online Proctored Examination'}
                      </dd>
                    </div>
                  </div>

                  <div className="rounded-[16px] bg-gradient-to-br from-white via-[#F2FBF7] to-[#F2FBF7] border border-[#DDEBE5] px-2.5 sm:px-3 py-2.5 flex items-center gap-2 sm:gap-2.5 min-w-0">
                    <span className="h-8 w-8 rounded-xl bg-[#E8F9F1] flex items-center justify-center shrink-0" aria-hidden="true">
                      <GtstMiniBooksBadgeIcon className="h-4.5 w-4.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <dt className="text-[10.5px] font-semibold text-[#667873] leading-tight">
                        Registered Class
                      </dt>
                      <dd className="text-[12.5px] sm:text-[13px] font-extrabold text-[#172B27] mt-0.5 leading-snug">
                        {profile?.studentClass || 'Verified on Profile'}
                      </dd>
                    </div>
                  </div>

                  <div className="rounded-[16px] bg-gradient-to-br from-white via-[#F2FBF7] to-[#F2FBF7] border border-[#DDEBE5] px-2.5 sm:px-3 py-2.5 flex items-center gap-2 sm:gap-2.5 min-w-0">
                    <span className="h-8 w-8 rounded-xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0" aria-hidden="true">
                      <CalendarDays className="h-4 w-4" strokeWidth={2.2} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <dt className="text-[10.5px] font-semibold text-[#667873] leading-tight">
                        Scheduled Exam Date
                      </dt>
                      <dd className="text-[12px] sm:text-[13px] font-extrabold text-[#172B27] mt-0.5 leading-snug tabular-nums">
                        {exam.examDateDisplay || 'Confirmed by schedule'}
                      </dd>
                    </div>
                  </div>

                  <div className="rounded-[16px] bg-gradient-to-br from-white via-[#F2FBF7] to-[#F2FBF7] border border-[#DDEBE5] px-2.5 sm:px-3 py-2.5 flex items-center gap-2 sm:gap-2.5 min-w-0">
                    <span className="h-8 w-8 rounded-xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0" aria-hidden="true">
                      <Clock className="h-4 w-4" strokeWidth={2.2} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <dt className="text-[10.5px] font-semibold text-[#667873] leading-tight">Exam Time</dt>
                      <dd className="text-[12px] sm:text-[13px] font-extrabold text-[#172B27] mt-0.5 leading-snug tabular-nums">
                        {exam.examTimeDisplay || exam.windowDisplay || 'Per allotted slot'}
                      </dd>
                    </div>
                  </div>

                  <div className="rounded-[16px] bg-gradient-to-br from-white via-[#F2FBF7] to-[#F2FBF7] border border-[#DDEBE5] px-2.5 sm:px-3 py-2.5 flex items-center gap-2 sm:gap-2.5 min-w-0">
                    <span className="h-8 w-8 rounded-xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0" aria-hidden="true">
                      <UserCheck className="h-4 w-4" strokeWidth={2.2} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <dt className="text-[10.5px] font-semibold text-[#667873] leading-tight">Check-in Time</dt>
                      <dd className="text-[12px] sm:text-[13px] font-extrabold text-[#172B27] mt-0.5 leading-snug tabular-nums">
                        {exam.checkInTimeDisplay || '15 min prior to start'}
                      </dd>
                    </div>
                  </div>

                  <div className="rounded-[16px] bg-gradient-to-br from-white via-[#F2FBF7] to-[#F2FBF7] border border-[#DDEBE5] px-2.5 sm:px-3 py-2.5 flex items-center gap-2 sm:gap-2.5 min-w-0">
                    <span className="h-8 w-8 rounded-xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0" aria-hidden="true">
                      <Timer className="h-4 w-4" strokeWidth={2.2} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <dt className="text-[10.5px] font-semibold text-[#667873] leading-tight">Exam Duration</dt>
                      <dd className="text-[12.5px] sm:text-[13px] font-extrabold text-[#172B27] mt-0.5 leading-snug tabular-nums">
                        {exam.durationMinutes
                          ? `${exam.durationMinutes} Minutes`
                          : '60 Minutes'}
                      </dd>
                    </div>
                  </div>

                  <div className="rounded-[16px] bg-gradient-to-br from-white via-[#F2FBF7] to-[#F2FBF7] border border-[#DDEBE5] px-2.5 sm:px-3 py-2.5 flex items-center gap-2 sm:gap-2.5 min-w-0">
                    <span className="h-8 w-8 rounded-xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0" aria-hidden="true">
                      <Activity className="h-4 w-4" strokeWidth={2.2} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <dt className="text-[10.5px] font-semibold text-[#667873] leading-tight">
                        Examination Status
                      </dt>
                      <dd className="mt-1">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#E8F9F1] text-[#004D40] font-display text-[11px] font-extrabold">
                          {EXAM_STATE_LABELS[liveState]}
                        </span>
                      </dd>
                    </div>
                  </div>

                  {/* Full-width Student Eligibility Status */}
                  <div className="rounded-[16px] bg-gradient-to-br from-white via-[#F2FBF7] to-[#F2FBF7] border border-[#DDEBE5] px-3 py-2.5 min-[360px]:col-span-2 flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        aria-hidden="true"
                        className={`h-8 w-8 rounded-xl flex items-center justify-center shrink-0 ${
                          eligibilityGate.allowed
                            ? 'bg-[#E8FAEF] text-[#15803D]'
                            : 'bg-[#FFF0F0] text-[#B32D2D]'
                        }`}
                      >
                        {eligibilityGate.allowed ? (
                          <ShieldCheck className="h-4.5 w-4.5" strokeWidth={2.3} />
                        ) : (
                          <ShieldAlert className="h-4.5 w-4.5" strokeWidth={2.3} />
                        )}
                      </span>
                      <div className="min-w-0">
                        <dt className="text-[10.5px] font-semibold text-[#667873] leading-tight">
                          Student Eligibility Status
                        </dt>
                        <dd className="text-[12.5px] sm:text-[13px] font-extrabold text-[#172B27] mt-0.5 leading-snug break-words">
                          {eligibilityGate.eligibilityLabel}
                        </dd>
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full font-display text-[11px] font-extrabold whitespace-nowrap shrink-0 ${
                        eligibilityGate.allowed
                          ? 'bg-[#E8FAEF] border border-[#B5EBCB] text-[#15803D]'
                          : 'bg-[#FFF0F0] border border-[#FAD0D0] text-[#B32D2D]'
                      }`}
                    >
                      {eligibilityGate.allowed ? 'Verified' : 'Action Required'}
                    </span>
                  </div>

                  {/* Full-width Subjects / Sections */}
                  {exam.sectionsSummary && (
                    <div className="rounded-[16px] bg-gradient-to-br from-white via-[#F2FBF7] to-[#F2FBF7] border border-[#DDEBE5] px-3 py-2.5 min-[360px]:col-span-2 flex items-center gap-2.5 min-w-0">
                      <span className="h-8 w-8 rounded-xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0" aria-hidden="true">
                        <BookOpen className="h-4 w-4" strokeWidth={2.2} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <dt className="text-[10.5px] font-semibold text-[#667873] leading-tight">
                          Subjects
                        </dt>
                        <dd className="text-[12.5px] sm:text-[13px] font-extrabold text-[#172B27] mt-0.5 leading-snug break-words">
                          {exam.sectionsSummary}
                        </dd>
                      </div>
                    </div>
                  )}
                </dl>
              </section>

              {/* 3. Live Countdown (Strictly hidden once exam has started or ended) */}
              {showCountdown ? (
                <section
                  aria-label="Countdown to Exam Start"
                  className="gtst-card-enter rounded-[24px] bg-gradient-to-br from-[#FFFFFF] via-[#F2FBF7] to-[#F2FBF7] border border-[#B7DFD1] p-4 sm:p-5 shadow-[0_14px_34px_-18px_rgba(0,105,92,0.22)] space-y-3"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="h-8 w-8 rounded-full bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0"
                    >
                      <Timer className="h-4 w-4" strokeWidth={2.3} />
                    </span>
                    <p className="font-display text-[13.5px] sm:text-[14.5px] font-extrabold text-[#172B27]">
                      Countdown to Exam Start (IST – Asia/Kolkata)
                    </p>
                  </div>
                  <div className="grid grid-cols-4 gap-2 sm:gap-2.5 text-center">
                    {[
                      { label: 'Days', value: countdown.days },
                      { label: 'Hours', value: countdown.hours },
                      { label: 'Minutes', value: countdown.minutes },
                      { label: 'Seconds', value: countdown.seconds },
                    ].map((unit) => (
                      <div
                        key={unit.label}
                        className="rounded-[16px] bg-white border border-[#D6ECE3] py-2.5 px-1 shadow-[0_6px_14px_-10px_rgba(0,105,92,0.3)]"
                      >
                        <p className="font-display text-[20px] sm:text-[23px] font-extrabold text-[#004D40] tabular-nums leading-tight">
                          {String(unit.value).padStart(2, '0')}
                        </p>
                        <p className="text-[10.5px] font-semibold text-[#667873] mt-0.5">
                          {unit.label}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              ) : (liveState === 'completed' || liveState === 'results_published') ? (
                <section
                  aria-label="Examination Window Status"
                  className="rounded-[20px] bg-white border border-[#DDEBE5] px-4 py-3 flex items-center gap-2.5 text-[12.5px] font-semibold text-[#004D40]"
                >
                  <Clock className="h-4 w-4 shrink-0 text-[#00695C]" aria-hidden="true" />
                  <span>
                    The scheduled examination window has ended ({EXAM_STATE_LABELS[liveState]}).
                  </span>
                </section>
              ) : null}

              {/* 4. Highlighted GTST+ Main Exam Portal Card */}
              <section
                aria-label="GTST Main Exam Portal"
                className="gtst-card-enter relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#FFFFFF] via-[#F2FBF7] to-[#E8F9F1] border-[1.5px] border-[#26A69A] p-4 sm:p-5 shadow-[0_18px_40px_-16px_rgba(0,105,92,0.32)] space-y-3.5"
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className={`h-9 w-9 rounded-2xl flex items-center justify-center shrink-0 border ${
                          eligibilityGate.allowed
                            ? 'bg-[#E8F9F1] border-[#A7D9C9] text-[#004D40]'
                            : 'bg-[#FFF0F0] border-[#FAD0D0] text-[#B32D2D]'
                        }`}
                      >
                        {eligibilityGate.allowed ? (
                          <Laptop className="h-4.5 w-4.5" strokeWidth={2.2} />
                        ) : (
                          <Lock className="h-4.5 w-4.5" strokeWidth={2.2} />
                        )}
                      </span>
                      <h3 className="font-display text-[16px] sm:text-[17.5px] font-extrabold text-[#172B27] leading-tight">
                        GTST+ Main Exam Portal
                      </h3>
                    </div>

                    <p className="text-[12px] sm:text-[12.5px] text-[#296C63] leading-relaxed font-medium">
                      Access your official online examination portal to complete system
                      verification and attend your scheduled examination.
                    </p>
                  </div>

                  <GtstExamPortalLaptopIllustration className="w-[84px] h-[64px] sm:w-[106px] sm:h-[78px] -mr-1" />
                </div>

                {!eligibilityGate.allowed && (
                  <div
                    role="alert"
                    className="rounded-[16px] bg-white border border-[#FAD0D0] p-3 space-y-2"
                  >
                    <p className="text-[12.5px] font-semibold text-[#172B27] leading-relaxed">
                      {eligibilityGate.reason}
                    </p>
                    {eligibilityGate.code === 'payment_unverified' && (
                      <button
                        type="button"
                        onClick={() => onNavigateSection('dashboard-payment-status')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E8F9F1] text-[#004D40] font-display text-[12px] font-bold"
                      >
                        Check Application &amp; Payment Status
                      </button>
                    )}
                    {eligibilityGate.code === 'exam_completed' && (
                      <button
                        type="button"
                        onClick={() => onNavigateSection('dashboard-results')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E8F9F1] text-[#004D40] font-display text-[12px] font-bold"
                      >
                        Go to Results Tab
                      </button>
                    )}
                  </div>
                )}

                {launchFeedback && (
                  <div
                    role={launchFeedback.tone === 'error' ? 'alert' : 'status'}
                    className={`rounded-[16px] border p-3 text-[12px] leading-relaxed ${
                      launchFeedback.tone === 'error'
                        ? 'bg-[#FFF0F0]/80 border-[#FAD0D0] text-[#172B27]'
                        : 'bg-white border-[#B7DFD1] text-[#004D40]'
                    }`}
                  >
                    <p>{launchFeedback.message}</p>
                    {launchFeedback.showPaymentShortcut && (
                      <button
                        type="button"
                        onClick={() => onNavigateSection('dashboard-payment-status')}
                        className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#00695C] text-white font-display text-[11.5px] font-bold"
                      >
                        View Payment Status
                      </button>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  disabled={!eligibilityGate.allowed || isAuthorizingPortal}
                  onClick={() => void handleEnterGtstExamPortal(exam, liveState)}
                  className="relative overflow-hidden w-full min-h-[52px] px-5 py-3 rounded-[18px] bg-gradient-to-r from-[#004D40] via-[#00695C] to-[#00796B] text-white font-display text-[14px] font-extrabold tracking-wide shadow-[0_14px_28px_-10px_rgba(0,105,92,0.72)] inline-flex items-center justify-center gap-2 transition-all duration-150 hover:brightness-105 active:scale-[0.985] disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent"
                  />
                  {isAuthorizingPortal ? (
                    <>
                      <Loader2 className="h-4.5 w-4.5 animate-spin shrink-0" aria-hidden="true" />
                      <span>VERIFYING ELIGIBILITY...</span>
                    </>
                  ) : (
                    <>
                      <PlayCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                      <span>ENTER GTST EXAM PORTAL</span>
                    </>
                  )}
                </button>

                <p className="flex items-start gap-2 text-[11.5px] text-[#2E7A70] leading-snug pt-0.5">
                  <Info className="h-3.5 w-3.5 text-[#00695C] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Opens securely inside this app with proctoring camera, microphone,
                    location, and fullscreen permissions. Never launches Chrome.
                  </span>
                </p>
              </section>

              {/* 5. Active Exam Proctoring Policies Card */}
              {exam.securityRules.length > 0 && (
                <section
                  aria-label="Active Exam Proctoring Policies"
                  className="gtst-card-enter rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_14px_34px_-18px_rgba(0,105,92,0.2)] space-y-3"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="h-9 w-9 rounded-2xl bg-[#E8F9F1] border border-[#B7DFD1] text-[#00695C] flex items-center justify-center shrink-0"
                    >
                      <ShieldCheck className="h-4.5 w-4.5" strokeWidth={2.2} />
                    </span>
                    <h3 className="font-display text-[15.5px] sm:text-[16.5px] font-extrabold text-[#172B27]">
                      Active Exam Proctoring Policies
                    </h3>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <ul className="space-y-2 text-[12px] sm:text-[12.5px] text-[#172B27] leading-relaxed font-medium min-w-0 flex-1">
                      {exam.securityRules.map((rule) => (
                        <li key={rule} className="flex items-start gap-2">
                          <span
                            aria-hidden="true"
                            className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#00695C] shrink-0"
                          />
                          <span>{rule}</span>
                        </li>
                      ))}
                    </ul>

                    <GtstExamRulesClipboardIllustration className="w-[74px] h-[64px] sm:w-[90px] sm:h-[76px]" />
                  </div>
                </section>
              )}
            </div>
          );
        }}
      </TabStatusState>

      {/* 6. Before You Start — Real 7-Point System Check */}
      <section
        aria-label="Before You Start System Check"
        className="gtst-card-enter rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_16px_38px_-18px_rgba(0,105,92,0.2)] space-y-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-start gap-2.5 min-w-0">
            <span
              aria-hidden="true"
              className="h-9 w-9 rounded-2xl bg-[#E8F9F1] border border-[#B7DFD1] text-[#00695C] flex items-center justify-center shrink-0 mt-0.5"
            >
              <Settings className="h-4.5 w-4.5" strokeWidth={2.2} />
            </span>
            <div className="min-w-0">
              <h3 className="font-display text-[15.5px] sm:text-[16.5px] font-extrabold text-[#172B27] leading-tight">
                Before You Start – System Check
              </h3>
              <p className="text-[12px] text-[#667873] mt-0.5 tabular-nums font-medium">
                {readyCount} of {readinessItems.length} device checks currently ready.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void performReadinessCheck(true)}
            disabled={isCheckingSystem}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-full bg-gradient-to-r from-[#004D40] to-[#00796B] text-white font-display text-[12px] font-bold shadow-[0_8px_18px_-8px_rgba(0,105,92,0.65)] shrink-0 active:scale-[0.97] disabled:opacity-60 transition-all"
          >
            {isCheckingSystem ? (
              <RefreshCw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{isCheckingSystem ? 'Checking...' : 'Verify Permissions'}</span>
          </button>
        </div>

        <ul className="space-y-2">
          {readinessItems.map((item) => {
            const isReady = item.status === 'ready';
            const isNotReady = item.status === 'not_ready';
            const isPermRequired = item.status === 'permission_required';
            return (
              <li
                key={item.id}
                className="rounded-[16px] bg-gradient-to-r from-[#F2FBF7] to-[#F2FBF7] border border-[#DDEBE5] px-3 py-2.5 flex items-center justify-between gap-2.5"
              >
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  <span className="h-8 w-8 rounded-full bg-[#E8F9F1] flex items-center justify-center shrink-0 mt-0.5">
                    {renderReadinessIcon(item.id)}
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-[13px] font-extrabold text-[#172B27] leading-snug">
                      {item.label}
                    </p>
                    <p className="text-[11.5px] text-[#358C80] mt-0.5 leading-snug break-words">
                      {item.detail}
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border font-display text-[10.5px] sm:text-[11px] font-extrabold whitespace-nowrap shrink-0 ${
                    isReady
                      ? 'bg-[#E8FAEF] border-[#B5EBCB] text-[#15803D]'
                      : isNotReady
                        ? 'bg-[#FFEAF0] border-[#F8C2D2] text-[#C81E4A]'
                        : isPermRequired
                          ? 'bg-[#FFF0F0] border-[#FAD0D0] text-[#B32D2D]'
                          : 'bg-[#E8F9F1] border-[#B7DFD1] text-[#004D40]'
                  }`}
                >
                  {isReady ? (
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : isNotReady ? (
                    <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : isPermRequired ? (
                    <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{READINESS_STATUS_LABELS[item.status]}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      {/* 7. Important Instructions Card */}
      <section
        aria-label="Important Exam Instructions"
        className="gtst-card-enter rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_14px_34px_-18px_rgba(0,105,92,0.2)] space-y-3"
      >
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="h-9 w-9 rounded-2xl bg-[#E8F9F1] border border-[#B7DFD1] text-[#00695C] flex items-center justify-center shrink-0"
          >
            <Info className="h-4.5 w-4.5" strokeWidth={2.2} />
          </span>
          <h3 className="font-display text-[15.5px] sm:text-[16.5px] font-extrabold text-[#172B27]">
            Important Instructions
          </h3>
        </div>

        <div className="flex items-end justify-between gap-2.5">
          <ul className="space-y-2 text-[12px] sm:text-[12.5px] text-[#172B27] leading-relaxed font-medium min-w-0 flex-1">
            {GTST_ONLINE_EXAM_INSTRUCTIONS.map((instruction) => (
              <li key={instruction} className="flex items-start gap-2">
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#00695C] shrink-0"
                />
                <span>{instruction}</span>
              </li>
            ))}
          </ul>

          <GtstServicesBooksIllustration className="w-[74px] h-[52px] sm:w-[92px] sm:h-[64px] shrink-0" />
        </div>
      </section>

      {/* Return to Dashboard Button */}
      {isAuthenticated && onBackToDashboard && (
        <button
          type="button"
          onClick={onBackToDashboard}
          className="w-full min-h-[48px] px-4 py-2.5 rounded-[18px] bg-[#E8F9F1] border border-[#B7DFD1] text-[#004D40] font-display text-[14px] font-extrabold inline-flex items-center justify-center gap-2 shadow-[0_8px_18px_-12px_rgba(0,105,92,0.3)] transition-all duration-150 hover:bg-[#F2FBF7] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
        >
          <Undo2 className="h-4 w-4 shrink-0 text-[#00695C]" strokeWidth={2.4} aria-hidden="true" />
          <span>Return to Dashboard</span>
        </button>
      )}
    </div>
  );
};
