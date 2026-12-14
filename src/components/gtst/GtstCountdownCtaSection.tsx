import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  BellRing,
  CalendarClock,
  CheckCircle2,
  Clock,
  Info,
  Trophy,
} from 'lucide-react';
import {
  calculateGtstCountdown,
  GTST_CONTENT,
  type GtstCountdownSnapshot,
} from '../../data/gtst.ts';
import type { TabId } from '../../types/foundation.ts';

export interface GtstCountdownCtaSectionProps {
  onSignupClick: () => void;
  showRegistrationNotice: boolean;
  onOpenUpdates: (tab: TabId) => void;
}

function padTwo(value: number): string {
  return String(Math.max(0, value)).padStart(2, '0');
}

/**
 * Live GTST+ Registration Countdown & Final CTA Card.
 * Calculates time remaining dynamically against 10 December 2026 (IST),
 * automatically stops ticking once the deadline passes, and replaces the
 * active urgency prompt with an honest Registration Closed status.
 */
export const GtstCountdownCtaSection: React.FC<GtstCountdownCtaSectionProps> = ({
  onSignupClick,
  showRegistrationNotice,
  onOpenUpdates,
}) => {
  const [countdown, setCountdown] = useState<GtstCountdownSnapshot>(() =>
    calculateGtstCountdown(),
  );

  useEffect(() => {
    if (countdown.isExpired) return;

    const timer = window.setInterval(() => {
      const next = calculateGtstCountdown();
      setCountdown(next);
      if (next.isExpired) {
        window.clearInterval(timer);
      }
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, [countdown.isExpired]);

  const timeCells = [
    { label: 'Days', value: padTwo(countdown.days) },
    { label: 'Hours', value: padTwo(countdown.hours) },
    { label: 'Minutes', value: padTwo(countdown.minutes) },
    { label: 'Seconds', value: padTwo(countdown.seconds) },
  ];

  return (
    <section
      aria-label="GTST+ registration countdown and signup"
      className="relative overflow-hidden rounded-[26px] bg-white border border-[#B7DFD1] p-5 shadow-[0_18px_40px_-16px_rgba(0,105,92,0.26)] space-y-4"
    >
      <div
        className="pointer-events-none absolute -top-16 -right-14 h-40 w-40 rounded-full bg-[#E8F9F1]/75"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-16 -left-12 h-36 w-36 rounded-full bg-[#FFF0F0]/65"
        aria-hidden="true"
      />

      <div className="relative z-10 space-y-4">
        {/* Status Header */}
        <div className="space-y-1.5">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl font-display text-[11px] font-bold leading-none ${
              countdown.isExpired
                ? 'bg-[#FFF0F0] text-[#C93B3B]'
                : 'bg-[#E8F9F1] text-[#00695C]'
            }`}
          >
            <Clock className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
            <span>
              {countdown.isExpired ? 'Registration Deadline Passed' : 'Limited Time Offer'}
            </span>
          </span>

          <h2 className="font-display text-[18px] font-extrabold leading-snug text-[#172B27]">
            {countdown.isExpired
              ? 'GTST+ 2026 REGISTRATION CLOSED'
              : 'HURRY UP! REGISTRATION CLOSING SOON'}
          </h2>
        </div>

        {/* 4-Box Countdown Display */}
        <div
          aria-live="off"
          className="grid grid-cols-4 gap-2"
        >
          {timeCells.map((cell) => (
            <div
              key={cell.label}
              className="rounded-[18px] bg-[#F5FBF8] border border-[#B7DFD1] py-3 px-1.5 text-center"
            >
              <p className="font-display text-[22px] font-extrabold text-[#004D40] tabular-nums leading-none">
                {cell.value}
              </p>
              <p className="text-[10.5px] font-semibold text-[#667873] mt-1.5">
                {cell.label}
              </p>
            </div>
          ))}
        </div>

        {countdown.isExpired && (
          <div
            role="status"
            className="rounded-[16px] bg-[#FFF0F0]/75 border border-[#FAD0D0] px-3.5 py-2.5 text-[12.5px] font-medium text-[#8D2455] leading-relaxed"
          >
            Online registration for GTST+ 2026 closed on{' '}
            <strong className="font-bold">{GTST_CONTENT.registrationClosesLabel}</strong>.
            Check the official portal or Updates tab for examination announcements.
          </div>
        )}

        {/* Reward & Competition Highlights */}
        <div className="rounded-[18px] bg-[#F5FBF8] border border-[#DDEBE5] p-3.5 space-y-2">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-[#00695C] shrink-0" strokeWidth={2.2} aria-hidden="true" />
            <p className="font-display text-[15px] font-extrabold text-[#004D40]">
              Win up to ₹1,00,000
            </p>
          </div>
          <ul className="space-y-1.5">
            <li className="flex items-center gap-2 text-[12.5px] font-semibold text-[#172B27]">
              <CheckCircle2
                className="h-4 w-4 text-[#00695C] shrink-0"
                strokeWidth={2.1}
                aria-hidden="true"
              />
              <span>E-Certificates for All Participants</span>
            </li>
            <li className="flex items-center gap-2 text-[12.5px] font-semibold text-[#172B27]">
              <Award
                className="h-4 w-4 text-[#00695C] shrink-0"
                strokeWidth={2.1}
                aria-hidden="true"
              />
              <span>South India-Level Competition</span>
            </li>
          </ul>
        </div>

        {/* SIGNUP NOW Primary CTA (Opens inside embedded in-app browser) */}
        <button
          type="button"
          onClick={onSignupClick}
          className="w-full inline-flex items-center justify-center gap-2 min-h-[50px] px-5 py-3 rounded-2xl font-display text-[14.5px] font-extrabold tracking-wide text-white bg-gradient-to-br from-[#00695C] to-[#004D40] shadow-[0_12px_24px_-8px_rgba(0,105,92,0.55)] transition-all duration-150 hover:brightness-105 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
        >
          <span>SIGNUP NOW</span>
          <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.3} aria-hidden="true" />
        </button>

        {/* Key Closing & Main Exam Dates Footer */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-[16px] bg-[#F5FBF8] border border-[#DDEBE5] p-3">
            <p className="flex items-center gap-1 text-[11px] font-medium text-[#667873]">
              <CalendarClock className="h-3.5 w-3.5 text-[#00695C] shrink-0" aria-hidden="true" />
              <span>Registration Closes</span>
            </p>
            <p className="font-display text-[13px] font-bold text-[#172B27] mt-1 tabular-nums">
              {GTST_CONTENT.registrationClosesLabel}
            </p>
          </div>
          <div className="rounded-[16px] bg-[#F5FBF8] border border-[#DDEBE5] p-3">
            <p className="flex items-center gap-1 text-[11px] font-medium text-[#667873]">
              <Trophy className="h-3.5 w-3.5 text-[#00695C] shrink-0" aria-hidden="true" />
              <span>Main Exam</span>
            </p>
            <p className="font-display text-[13px] font-bold text-[#172B27] mt-1 tabular-nums">
              {GTST_CONTENT.mainExamDateLabel}
            </p>
          </div>
        </div>

        {/* Honest Pending Portal Notice (Shown only if VITE_GTST_REGISTRATION_URL is unset) */}
        {showRegistrationNotice && !GTST_CONTENT.registrationUrl && (
          <div
            role="status"
            className="rounded-2xl bg-[#F5FBF8] border border-[#B7DFD1] p-3.5"
          >
            <div className="flex items-start gap-2.5">
              <Info
                className="h-4 w-4 text-[#00695C] shrink-0 mt-0.5"
                strokeWidth={2.2}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className="font-display text-[12.5px] font-bold text-[#172B27]">
                  Official GTST+ Portal URL Pending Configuration
                </p>
                <p className="text-[12px] leading-relaxed text-[#667873] mt-0.5">
                  Once the verified HTTPS GTST+ registration portal URL is configured
                  via environment settings, tapping Register Now or SIGNUP NOW will
                  open it directly inside this app.
                </p>
                <button
                  type="button"
                  onClick={() => onOpenUpdates('updates')}
                  className="mt-2 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#00695C] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
                >
                  <BellRing className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
                  <span>Open Official Updates</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
