import React, { useState } from 'react';
import {
  AlertCircle,
  Award,
  Ban,
  BookOpen,
  Brain,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Crown,
  FileBarChart2,
  FlaskConical,
  Layers,
  Printer,
  RefreshCw,
  Search,
  ShieldCheck,
  Star,
  Target,
  Undo2,
  XCircle,
} from 'lucide-react';
import {
  formatLocalDateTime,
  maskAadhaarStrict,
  retrieveGtstResultByAadhaar,
  type GtstResourceOutcome,
  type GtstResultRecord,
  type GtstResultSubjectScore,
  type GtstStudentProfile,
} from '../../../services/gtstDashboardService.ts';
import {
  formatAadhaarDisplay,
  sanitizeAadhaarDigits,
} from '../../../services/gtstAuthService.ts';
import type { InAppBrowserRequest } from '../../../services/inAppBrowserPolicy.ts';
import {
  GtstResultsAadhaarFingerprintIcon,
  GtstResultsClipboardMedalIcon,
} from './GtstResultsArtwork.tsx';
import { TabStatusState } from './TabStatusState.tsx';

export interface GtstResultsTabProps {
  loading: boolean;
  profile: GtstStudentProfile | null;
  accessToken?: string;
  outcome: GtstResourceOutcome<GtstResultRecord[]>;
  isAuthenticated?: boolean;
  onOpenInAppResource: (request: InAppBrowserRequest) => void;
  onUnauthorized: () => void;
  onBackToDashboard?: () => void;
  onRefresh: () => void;
}

interface SubjectAccentStyle {
  iconBg: string;
  iconColor: string;
  barGradient: string;
  trackBg: string;
  icon: React.ReactNode;
}

const getSubjectStyle = (subject: string): SubjectAccentStyle => {
  const key = subject.toLowerCase();
  if (key.includes('math')) {
    return {
      iconBg: 'bg-[#E8F9F1] border-[#B7DFD1]',
      iconColor: 'text-[#00695C]',
      barGradient: 'from-[#00796B] to-[#004D40]',
      trackBg: 'bg-[#E8F9F1]',
      icon: <Calculator className="h-5 w-5" aria-hidden="true" />,
    };
  }
  if (key.includes('sci')) {
    return {
      iconBg: 'bg-[#E6F5F3] border-[#CBE1FF]',
      iconColor: 'text-[#2563EB]',
      barGradient: 'from-[#60A5FA] to-[#3B82F6]',
      trackBg: 'bg-[#E6F5F3]',
      icon: <FlaskConical className="h-5 w-5" aria-hidden="true" />,
    };
  }
  if (key.includes('reason')) {
    return {
      iconBg: 'bg-[#FFF0F0] border-[#FFD6D6]',
      iconColor: 'text-[#C0267D]',
      barGradient: 'from-[#FF8585] to-[#C0267D]',
      trackBg: 'bg-[#FFF0F0]',
      icon: <Brain className="h-5 w-5" aria-hidden="true" />,
    };
  }
  return {
    iconBg: 'bg-[#E8F9F1] border-[#E8F9F1]',
    iconColor: 'text-[#00796B]',
    barGradient: 'from-[#26A69A] to-[#00796B]',
    trackBg: 'bg-[#E8F9F1]',
    icon: <BookOpen className="h-5 w-5" aria-hidden="true" />,
  };
};

/**
 * Derives a clamped [0, 100] progress percentage strictly from backend-supplied
 * subject scoreDisplay ("23 / 25") or (correct / total). Returns null if data
 * is absent rather than fabricating a number.
 */
const deriveSubjectProgressPercent = (
  sub: GtstResultSubjectScore,
): number | null => {
  if (sub.scoreDisplay) {
    const ratioMatch = sub.scoreDisplay.match(
      /(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/,
    );
    if (ratioMatch) {
      const obtained = Number(ratioMatch[1]);
      const total = Number(ratioMatch[2]);
      if (Number.isFinite(obtained) && Number.isFinite(total) && total > 0) {
        return Math.max(0, Math.min(100, Math.round((obtained / total) * 100)));
      }
    }
    const pctMatch = sub.scoreDisplay.match(/(\d+(?:\.\d+)?)\s*%/);
    if (pctMatch) {
      const pct = Number(pctMatch[1]);
      if (Number.isFinite(pct)) {
        return Math.max(0, Math.min(100, Math.round(pct)));
      }
    }
  }
  if (
    sub.correct !== undefined &&
    sub.total !== undefined &&
    sub.total > 0
  ) {
    return Math.max(
      0,
      Math.min(100, Math.round((sub.correct / sub.total) * 100)),
    );
  }
  return null;
};

/**
 * Never marks an unverified, pending, flagged, or failed session as verified.
 */
const isProctoringExplicitlyVerified = (summary: string): boolean => {
  const lower = summary.toLowerCase();
  if (
    lower.includes('unverified') ||
    lower.includes('not verified') ||
    lower.includes('pending') ||
    lower.includes('flag') ||
    lower.includes('fail') ||
    lower.includes('violation') ||
    lower.includes('warning')
  ) {
    return false;
  }
  return lower.includes('verified') || lower.includes('clear');
};

/**
 * GTST+ Student Dashboard — Results Tab (Section 8).
 *
 * Uses the authenticated student's verified session first without forcing
 * redundant Aadhaar re-entry, supports optional masked Aadhaar retrieval
 * strictly over HTTPS POST without ever displaying or logging full Aadhaar,
 * and renders official scorecards ONLY when backend confirms `published === true`.
 */
export const GtstResultsTab: React.FC<GtstResultsTabProps> = ({
  loading,
  profile,
  accessToken,
  outcome,
  isAuthenticated = true,
  onOpenInAppResource,
  onUnauthorized,
  onBackToDashboard,
  onRefresh,
}) => {
  const [retrievedOutcome, setRetrievedOutcome] =
    useState<GtstResourceOutcome<GtstResultRecord[]> | null>(null);
  const [isRetrieving, setIsRetrieving] = useState(false);
  const [showAadhaarConfirm, setShowAadhaarConfirm] = useState(false);
  const [aadhaarDigits, setAadhaarDigits] = useState('');
  const [expandedMistakeId, setExpandedMistakeId] = useState<string | null>(null);

  const effectiveOutcome = retrievedOutcome ?? outcome;
  const loadedResults =
    effectiveOutcome.status === 'loaded' ? effectiveOutcome.data : [];
  const primaryScorecardPdf = loadedResults.find((r) => r.scorecardPdfUrl)?.scorecardPdfUrl;

  const handleRetrieveResult = async (event?: React.FormEvent) => {
    event?.preventDefault();
    if (isRetrieving) return;
    setIsRetrieving(true);
    try {
      const result = await retrieveGtstResultByAadhaar({
        aadhaarInput: showAadhaarConfirm ? aadhaarDigits : undefined,
        accessToken,
        expectedRegistrationId: profile?.registrationId,
      });
      // Immediately clear sensitive Aadhaar input from memory after submission
      setAadhaarDigits('');
      if (result.status === 'unauthorized') {
        onUnauthorized();
        return;
      }
      setRetrievedOutcome(result);
    } finally {
      setIsRetrieving(false);
    }
  };

  const handlePrintOrSavePdf = () => {
    if (primaryScorecardPdf) {
      onOpenInAppResource({
        url: primaryScorecardPdf,
        title: 'GTST+ Official Scorecard PDF',
        programId: 'gtst-resource',
        allowInAppDownload: true,
        downloadFileName: `GTST-Scorecard-${profile?.registrationId || 'student'}.pdf`,
      });
      return;
    }
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  return (
    <div className="space-y-4">
      {/* Card 1: Portal Header Card — Official Exam Result & Scorecard */}
      <section
        aria-label="Official Exam Result and Scorecard Header"
        className="gtst-card-enter rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_14px_34px_-18px_rgba(0,105,92,0.22)] space-y-3.5"
      >
        <div className="flex items-start gap-3">
          <GtstResultsClipboardMedalIcon className="w-12 h-12 sm:w-13 sm:h-13 mt-0.5" />
          <div className="min-w-0 flex-1 space-y-1">
            <span className="inline-block rounded-lg bg-[#E8F9F1] px-2.5 py-0.5 text-[10px] sm:text-[10.5px] font-extrabold text-[#004D40] tracking-[0.03em] leading-snug">
              GIVE LAURELS FOUNDATION · GTST+ MOCK-2 PORTAL
            </span>
            <h2 className="font-display text-[15.5px] sm:text-[17px] font-extrabold text-[#172B27] leading-snug">
              GTST+ Mock-2 Official Exam Result & Scorecard
            </h2>
            <p className="text-[11.5px] sm:text-[12px] text-[#667873] leading-relaxed">
              Authoritative Evaluation for 15 November 2026 Examination · Retrieved Based on Aadhaar Card
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              setRetrievedOutcome(null);
              onRefresh();
            }}
            className="min-h-[44px] px-3 py-2.5 rounded-2xl bg-[#F2FBF7] border border-[#B7DFD1] text-[#004D40] font-display text-[12px] sm:text-[12.5px] font-bold inline-flex items-center justify-center gap-1.5 hover:bg-[#E8F9F1] active:scale-[0.98] transition-transform"
          >
            <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Refresh Result</span>
          </button>

          <button
            type="button"
            onClick={handlePrintOrSavePdf}
            disabled={loadedResults.length === 0}
            className="min-h-[44px] px-3 py-2.5 rounded-2xl bg-gradient-to-r from-[#00695C] via-[#00695C] to-[#004D40] text-white font-display text-[12px] sm:text-[12.5px] font-bold inline-flex items-center justify-center gap-1.5 shadow-[0_10px_22px_-10px_rgba(0,105,92,0.65)] active:scale-[0.98] transition-transform disabled:opacity-45 disabled:shadow-none"
          >
            <Printer className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Print / Save PDF</span>
          </button>
        </div>
      </section>

      {/* Card 2: Secure Aadhaar Card Retrieval Panel */}
      <form
        onSubmit={(e) => void handleRetrieveResult(e)}
        aria-label="Retrieve Exam Result via Aadhaar Card"
        className="gtst-card-enter rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_14px_34px_-18px_rgba(0,105,92,0.22)] space-y-3.5"
      >
        <div className="flex items-start gap-3">
          <GtstResultsAadhaarFingerprintIcon className="w-12 h-12 sm:w-13 sm:h-13 mt-0.5" />
          <div className="min-w-0 flex-1 space-y-1">
            <h3 className="font-display text-[14.5px] sm:text-[15.5px] font-extrabold text-[#172B27] leading-snug">
              Retrieve GTST+ Mock-2 Exam Result via Aadhaar Card
            </h3>
            <p className="text-[11.5px] sm:text-[12px] text-[#667873] leading-relaxed">
              Your verified student session ({maskAadhaarStrict(profile?.aadhaarMasked)}) is used automatically to retrieve published scorecards securely.
            </p>
          </div>
        </div>

        <div className="rounded-[16px] bg-[#F2FBF7] border border-[#D6ECE3] px-3.5 py-2.5 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 min-w-0">
            <span className="h-6 w-6 rounded-full bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center shrink-0">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-[12px] sm:text-[12.5px] font-bold text-[#172B27] tabular-nums truncate">
              Verified Identity: {maskAadhaarStrict(profile?.aadhaarMasked)}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowAadhaarConfirm((prev) => !prev)}
            className="inline-flex items-center gap-1 text-[11.5px] font-extrabold text-[#00695C] hover:text-[#004D40] shrink-0"
          >
            <RefreshCw className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{showAadhaarConfirm ? 'Use Session' : 'Re-verify Aadhaar'}</span>
          </button>
        </div>

        {showAadhaarConfirm && (
          <div className="rounded-[16px] bg-[#F5FBF8] border border-[#B7DFD1] p-3 space-y-1.5">
            <label
              htmlFor="gtst-result-aadhaar"
              className="block text-[12px] font-bold text-[#172B27]"
            >
              Confirm 12-Digit Aadhaar Number (Masked)
            </label>
            <input
              id="gtst-result-aadhaar"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              maxLength={14}
              value={aadhaarDigits}
              onChange={(e) => setAadhaarDigits(sanitizeAadhaarDigits(e.target.value))}
              placeholder="Enter 12-digit Aadhaar number"
              className="w-full min-h-[46px] rounded-xl bg-white border border-[#B7DFD1] px-3.5 text-[14px] font-semibold text-[#172B27] focus:outline-2 focus:outline-[#00695C]"
            />
            {aadhaarDigits.length > 0 && (
              <p className="text-[11.5px] text-[#667873] tabular-nums">
                Masked preview: {formatAadhaarDisplay(aadhaarDigits, true)}
              </p>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={isRetrieving}
          className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-gradient-to-r from-[#00695C] via-[#00695C] to-[#004D40] text-white font-display text-[13.5px] font-extrabold inline-flex items-center justify-center gap-2 shadow-[0_12px_26px_-10px_rgba(0,105,92,0.7)] active:scale-[0.98] transition-transform disabled:opacity-60"
        >
          <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{isRetrieving ? 'Retrieving Result...' : 'Retrieve Mock-2 Result'}</span>
        </button>
      </form>

      {/* Card 3+: Official Published Scorecard Section */}
      <TabStatusState
        loading={loading || isRetrieving}
        outcome={effectiveOutcome}
        onRefresh={() => {
          setRetrievedOutcome(null);
          onRefresh();
        }}
      >
        {(results) => (
          <div className="space-y-4">
            {results.map((res) => {
              const isMistakesOpen = expandedMistakeId === res.id;
              const proctoringVerified = res.proctoringSummary
                ? isProctoringExplicitlyVerified(res.proctoringSummary)
                : false;

              return (
                <article
                  key={res.id}
                  className="gtst-card-enter rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_14px_34px_-18px_rgba(0,105,92,0.22)] space-y-3.5"
                >
                  {/* Scorecard Header Row */}
                  <div className="flex items-start justify-between gap-2.5 flex-wrap">
                    <div className="flex items-start gap-2.5 min-w-0 flex-1">
                      <span className="h-10 w-10 rounded-[14px] bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0 mt-0.5">
                        <FileBarChart2 className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-display text-[15.5px] sm:text-[16.5px] font-extrabold text-[#172B27] leading-snug">
                          {res.examTitle}
                        </h3>
                        {res.publishedAt && (
                          <p className="text-[11.5px] text-[#667873] mt-0.5 tabular-nums">
                            Published: {formatLocalDateTime(res.publishedAt)}
                          </p>
                        )}
                      </div>
                    </div>

                    {res.scoreDisplay && (
                      <div className="inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#E8F9F1] to-[#CBE8DC] border border-[#A7D9C9] px-3 py-1.5 shadow-[0_6px_16px_-10px_rgba(0,105,92,0.45)] shrink-0">
                        <Award
                          className="h-4.5 w-4.5 text-[#D97706] shrink-0"
                          aria-hidden="true"
                        />
                        <span className="font-display text-[13px] sm:text-[13.5px] font-extrabold text-[#004D40] tabular-nums">
                          {res.scoreDisplay}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* State / Official Rank Highlight Card */}
                  {(res.stateRankDisplay || res.rankDisplay) && (
                    <div className="rounded-[16px] bg-gradient-to-r from-[#E8F9F1] via-[#F5FBF8] to-[#E8F9F1] border border-[#B7DFD1] px-3.5 py-2.5 flex items-center justify-between gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1.5 text-[12px] sm:text-[12.5px] font-extrabold text-[#004D40]">
                        <Star
                          className="h-4 w-4 text-[#F59E0B] fill-[#FBBF24] shrink-0"
                          aria-hidden="true"
                        />
                        <span>
                          {res.stateRankDisplay ? 'State Rank' : 'Official Rank'}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-display text-[13px] sm:text-[14px] font-extrabold text-[#172B27] tabular-nums">
                        <Crown
                          className="h-4 w-4 text-[#D97706] fill-[#FBBF24] shrink-0"
                          aria-hidden="true"
                        />
                        <span>{res.stateRankDisplay || res.rankDisplay}</span>
                      </span>
                    </div>
                  )}

                  {/* 4 Performance Summary Metric Cards */}
                  {(res.correct !== undefined ||
                    res.incorrect !== undefined ||
                    res.attempted !== undefined ||
                    res.unattempted !== undefined) && (
                    <div className="grid grid-cols-2 min-[360px]:grid-cols-4 gap-2 text-center">
                      {res.correct !== undefined && (
                        <div className="rounded-[16px] bg-[#F2FBF7] border border-[#DDEBE5] px-2 py-2.5 space-y-1 shadow-[0_6px_14px_-12px_rgba(0,105,92,0.28)]">
                          <span className="mx-auto h-6 w-6 rounded-full bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                          <p className="text-[10.5px] text-[#667873] font-semibold leading-tight">
                            Correct
                          </p>
                          <p className="font-display text-[17px] sm:text-[18px] font-extrabold text-[#004D40] tabular-nums leading-none">
                            {res.correct}
                          </p>
                        </div>
                      )}
                      {res.incorrect !== undefined && (
                        <div className="rounded-[16px] bg-[#F2FBF7] border border-[#DDEBE5] px-2 py-2.5 space-y-1 shadow-[0_6px_14px_-12px_rgba(0,105,92,0.28)]">
                          <span className="mx-auto h-6 w-6 rounded-full bg-[#FFE4EC] text-[#DC2626] flex items-center justify-center">
                            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                          <p className="text-[10.5px] text-[#667873] font-semibold leading-tight">
                            Incorrect
                          </p>
                          <p className="font-display text-[17px] sm:text-[18px] font-extrabold text-[#DC2626] tabular-nums leading-none">
                            {res.incorrect}
                          </p>
                        </div>
                      )}
                      {res.attempted !== undefined && (
                        <div className="rounded-[16px] bg-[#F2FBF7] border border-[#DDEBE5] px-2 py-2.5 space-y-1 shadow-[0_6px_14px_-12px_rgba(0,105,92,0.28)]">
                          <span className="mx-auto h-6 w-6 rounded-full bg-[#E6F5F3] text-[#2563EB] flex items-center justify-center">
                            <Target className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                          <p className="text-[10.5px] text-[#667873] font-semibold leading-tight">
                            Attempted
                          </p>
                          <p className="font-display text-[17px] sm:text-[18px] font-extrabold text-[#172B27] tabular-nums leading-none">
                            {res.attempted}
                          </p>
                        </div>
                      )}
                      {res.unattempted !== undefined && (
                        <div className="rounded-[16px] bg-[#F2FBF7] border border-[#DDEBE5] px-2 py-2.5 space-y-1 shadow-[0_6px_14px_-12px_rgba(0,105,92,0.28)]">
                          <span className="mx-auto h-6 w-6 rounded-full bg-[#F2FBF7] text-[#667873] flex items-center justify-center">
                            <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                          <p className="text-[10.5px] text-[#667873] font-semibold leading-tight">
                            Unattempted
                          </p>
                          <p className="font-display text-[17px] sm:text-[18px] font-extrabold text-[#49635D] tabular-nums leading-none">
                            {res.unattempted}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Subject-Wise Breakdown */}
                  {res.subjectBreakdown && res.subjectBreakdown.length > 0 && (
                    <div className="space-y-2.5 pt-0.5">
                      <div className="flex items-center gap-2">
                        <Layers
                          className="h-4.5 w-4.5 text-[#00695C] shrink-0"
                          aria-hidden="true"
                        />
                        <h4 className="font-display text-[14px] font-extrabold text-[#172B27]">
                          Subject-Wise Breakdown
                        </h4>
                      </div>

                      <div className="space-y-2">
                        {res.subjectBreakdown.map((sub) => {
                          const style = getSubjectStyle(sub.subject);
                          const pct = deriveSubjectProgressPercent(sub);
                          const countsText = [
                            sub.correct !== undefined
                              ? `${sub.correct} Correct`
                              : undefined,
                            sub.incorrect !== undefined
                              ? `${sub.incorrect} Incorrect`
                              : undefined,
                            sub.total !== undefined
                              ? `${sub.total} Total`
                              : undefined,
                          ]
                            .filter(Boolean)
                            .join(' · ');

                          return (
                            <div
                              key={sub.subject}
                              className="rounded-[18px] bg-[#F2FBF7] border border-[#DDEBE5] p-3 flex items-center gap-3"
                            >
                              <span
                                className={`h-10 w-10 rounded-[14px] border flex items-center justify-center shrink-0 ${style.iconBg} ${style.iconColor}`}
                              >
                                {style.icon}
                              </span>

                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex items-center justify-between gap-2">
                                  <p className="font-display text-[13px] sm:text-[13.5px] font-extrabold text-[#172B27] truncate">
                                    {sub.subject}
                                  </p>
                                  {sub.scoreDisplay && (
                                    <span className="font-display text-[13px] sm:text-[13.5px] font-extrabold text-[#004D40] tabular-nums shrink-0">
                                      {sub.scoreDisplay}
                                    </span>
                                  )}
                                </div>

                                {countsText && (
                                  <p className="text-[11px] text-[#667873] tabular-nums">
                                    {countsText}
                                  </p>
                                )}

                                {pct !== null && (
                                  <div
                                    role="progressbar"
                                    aria-label={`${sub.subject} score progress`}
                                    aria-valuenow={pct}
                                    aria-valuemin={0}
                                    aria-valuemax={100}
                                    className={`h-2 w-full rounded-full overflow-hidden ${style.trackBg}`}
                                  >
                                    <div
                                      style={{ width: `${pct}%` }}
                                      className={`h-full rounded-full bg-gradient-to-r ${style.barGradient} transition-[width] duration-500 ease-out`}
                                    />
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Proctoring Report Summary */}
                  {res.proctoringSummary && (
                    <div className="rounded-[16px] bg-[#F2FBF7] border border-[#DDEBE5] px-3.5 py-3 flex items-center justify-between gap-2.5">
                      <div className="flex items-start gap-2.5 min-w-0 flex-1">
                        <span className="h-8 w-8 rounded-xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0">
                          <ShieldCheck className="h-4.5 w-4.5" aria-hidden="true" />
                        </span>
                        <p className="text-[12px] sm:text-[12.5px] text-[#172B27] leading-relaxed pt-0.5">
                          <strong className="font-extrabold">Proctoring Report:</strong>{' '}
                          {res.proctoringSummary}
                        </p>
                      </div>

                      {proctoringVerified ? (
                        <span
                          aria-label="Verified proctoring status"
                          className="h-6 w-6 rounded-full bg-[#22C55E] text-white flex items-center justify-center shrink-0 shadow-xs"
                        >
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        </span>
                      ) : (
                        <span
                          aria-label="Proctoring status notice"
                          className="h-6 w-6 rounded-full bg-[#FFF0F0] text-[#B32D2D] flex items-center justify-center shrink-0"
                        >
                          <AlertCircle className="h-4 w-4" aria-hidden="true" />
                        </span>
                      )}
                    </div>
                  )}

                  {/* Question Mistake Review Accordion */}
                  {res.mistakeReview && res.mistakeReview.length > 0 && (
                    <div className="space-y-2.5">
                      <button
                        type="button"
                        aria-expanded={isMistakesOpen}
                        onClick={() =>
                          setExpandedMistakeId(isMistakesOpen ? null : res.id)
                        }
                        className="w-full min-h-[46px] px-3.5 py-2.5 rounded-[16px] bg-[#F2FBF7] border border-[#B7DFD1] text-[#004D40] font-display text-[13px] font-extrabold flex items-center justify-between gap-2 hover:bg-[#CBE8DC] active:scale-[0.99] transition-colors"
                      >
                        <span className="inline-flex items-center gap-2 min-w-0">
                          <ClipboardList
                            className="h-4.5 w-4.5 text-[#00695C] shrink-0"
                            aria-hidden="true"
                          />
                          <span className="truncate">
                            Question Mistake Review ({res.mistakeReview.length})
                          </span>
                        </span>
                        {isMistakesOpen ? (
                          <ChevronUp className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                        )}
                      </button>

                      {isMistakesOpen && (
                        <ul className="space-y-2.5">
                          {res.mistakeReview.map((mistake, idx) => (
                            <li
                              key={`${res.id}-m-${idx}`}
                              className="rounded-[16px] bg-[#F2FBF7] border border-[#D6ECE3] p-3.5 space-y-1.5 text-[12px]"
                            >
                              <p className="font-display font-extrabold text-[#172B27]">
                                {mistake.questionNumber
                                  ? `Q${mistake.questionNumber}`
                                  : `Item ${idx + 1}`}
                                {mistake.subject ? ` · ${mistake.subject}` : ''}
                              </p>
                              {mistake.questionText && (
                                <p className="text-[#172B27] leading-relaxed">
                                  {mistake.questionText}
                                </p>
                              )}
                              <div className="flex flex-wrap gap-2 pt-0.5">
                                {mistake.selectedAnswer && (
                                  <p className="rounded-lg bg-[#FFF0F0] px-2.5 py-1 text-[11.5px] text-[#B32D2D]">
                                    Your Answer:{' '}
                                    <strong className="font-extrabold">
                                      {mistake.selectedAnswer}
                                    </strong>
                                  </p>
                                )}
                                {mistake.correctAnswer && (
                                  <p className="rounded-lg bg-[#E8F9F1] px-2.5 py-1 text-[11.5px] text-[#004D40]">
                                    Correct Answer:{' '}
                                    <strong className="font-extrabold">
                                      {mistake.correctAnswer}
                                    </strong>
                                  </p>
                                )}
                              </div>
                              {mistake.explanation && (
                                <p className="text-[#5A726C] leading-relaxed pt-0.5">
                                  {mistake.explanation}
                                </p>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </TabStatusState>

      {/* Return to Dashboard */}
      {isAuthenticated && onBackToDashboard && (
        <button
          type="button"
          onClick={onBackToDashboard}
          className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-[#E8F9F1] border border-[#B7DFD1] text-[#004D40] font-display text-[13.5px] font-extrabold inline-flex items-center justify-center gap-2 shadow-[0_8px_20px_-14px_rgba(0,105,92,0.4)] hover:bg-[#C5E6D9] active:scale-[0.98] transition-transform"
        >
          <Undo2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Return to Dashboard</span>
        </button>
      )}
    </div>
  );
};
