import React, { useState } from 'react';
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  ChevronRight,
  Edit3,
  Info,
  Radio,
  RefreshCw,
  ShieldCheck,
  User,
} from 'lucide-react';
import { GTST_AUTH_CONFIG } from '../../data/gtstAuth.ts';
import {
  getTimeAppropriateGreeting,
  maskAadhaarStrict,
  normalizeStudentAnnouncements,
  type GtstCertificateRecord,
  type GtstExamScheduleItem,
  type GtstHallTicketRecord,
  type GtstOnlineExamStatus,
  type GtstRegistrationPaymentStatus,
  type GtstResourceOutcome,
  type GtstResultRecord,
  type GtstStudentNotificationItem,
  type GtstStudentProfile,
  type GtstStudyMaterialItem,
} from '../../services/gtstDashboardService.ts';
import type { GtstDashboardScreen } from '../../types/foundation.ts';
import {
  GtstAnnouncementCartoonIcon,
  GtstCrownCartoonIcon,
  GtstHeroTrophyIllustration,
  GtstMegaphoneCartoonIcon,
  GtstPersonalFieldIcon,
  GtstProfileHeroTrophyCapIllustration,
  GtstServiceCartoonIcon,
  GtstServicesBooksIllustration,
  GtstWelcomeRocketCalendarIllustration,
  resolveAnnouncementIconKind,
  type GtstAnnouncementIconKind,
  type GtstServiceIconKey,
} from './GtstDashboardArtwork.tsx';
import { GtstStudentProfileSection } from './GtstStudentProfileSection.tsx';

const GREETING_STUDENT_IMAGE =
  '/src/assets/images/gtst_student_boy_1797230566398.jpg';

export interface GtstDashboardDataBundle {
  loading: boolean;
  profile: GtstResourceOutcome<GtstStudentProfile>;
  registrationStatus: GtstResourceOutcome<GtstRegistrationPaymentStatus>;
  hallTicket: GtstResourceOutcome<GtstHallTicketRecord>;
  studyMaterials: GtstResourceOutcome<GtstStudyMaterialItem[]>;
  examSchedule: GtstResourceOutcome<GtstExamScheduleItem[]>;
  onlineExam: GtstResourceOutcome<GtstOnlineExamStatus>;
  results: GtstResourceOutcome<GtstResultRecord[]>;
  certificates: GtstResourceOutcome<GtstCertificateRecord[]>;
  notifications: GtstResourceOutcome<GtstStudentNotificationItem[]>;
}

export interface GtstStudentDashboardViewProps {
  mode: 'overview' | 'profile';
  data: GtstDashboardDataBundle;
  isLoggingOut: boolean;
  onNavigateSection: (section: GtstDashboardScreen) => void;
  onRefresh: () => void;
  onLogout: () => void;
}

function getInitials(name?: string): string {
  if (!name) return 'GT';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'GT';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const ANNOUNCEMENT_SURFACE_CLASSES: Record<GtstAnnouncementIconKind, string> = {
  'hall-ticket':
    'bg-gradient-to-r from-[#FFFBEB] via-[#FFFFFF] to-[#FFFDF5] border-[#F6E2A5] hover:border-[#F0CE6D]',
  exam: 'bg-gradient-to-r from-[#F2FBF7] via-[#FFFFFF] to-[#F2FBF7] border-[#E8F9F1] hover:border-[#B7DFD1]',
  materials:
    'bg-gradient-to-r from-[#EFFCF6] via-[#FFFFFF] to-[#F7FEFA] border-[#C7F0DD] hover:border-[#93DFBC]',
  general:
    'bg-gradient-to-r from-[#EDF8F6] via-[#FFFFFF] to-[#F8FBFF] border-[#CFE2FF] hover:border-[#9EC4FF]',
};

type ServiceBadgeTone = 'violet' | 'success' | 'blue' | 'live' | 'amber' | 'neutral';

function resolveServiceBadgeTone(
  id: GtstDashboardScreen,
  badge?: string,
): { tone: ServiceBadgeTone; showLiveIcon?: boolean; showCheckIcon?: boolean; showBellIcon?: boolean } {
  if (!badge) return { tone: 'neutral' };
  const lower = badge.toLowerCase();

  if (lower === 'live now') {
    return { tone: 'live', showLiveIcon: true };
  }
  if (
    lower.includes('paid') ||
    lower.includes('completed') ||
    (lower.includes('published') && !lower.includes('not published'))
  ) {
    return {
      tone: 'success',
      showCheckIcon: lower.includes('published'),
    };
  }
  if (lower === 'available' || lower.includes('dates') || lower === 'scheduled') {
    return { tone: 'blue' };
  }
  if (lower.includes('new') && id === 'dashboard-notifications') {
    return { tone: 'amber', showBellIcon: true };
  }
  if (
    lower === 'enrolled' ||
    lower.includes('files') ||
    lower.includes('ready')
  ) {
    return { tone: 'violet' };
  }
  return { tone: 'neutral' };
}

const SERVICE_BADGE_TONE_CLASSES: Record<ServiceBadgeTone, string> = {
  violet: 'bg-[#F2FBF7] border-[#E8F9F1] text-[#00695C]',
  success: 'bg-[#E8F9F0] border-[#B2E8CD] text-[#178757]',
  blue: 'bg-[#E6F5F3] border-[#B8D7FF] text-[#1D6CE0]',
  live: 'bg-[#FFEAF0] border-[#FFC2D2] text-[#FF6B6B]',
  amber: 'bg-[#FFF4DF] border-[#FFDCA0] text-[#C86A08]',
  neutral: 'bg-[#F2FBF7] border-[#E8F9F1] text-[#307E73]',
};

export const GtstStudentDashboardView: React.FC<GtstStudentDashboardViewProps> = ({
  mode,
  data,
  isLoggingOut,
  onNavigateSection,
  onRefresh,
  onLogout,
}) => {
  const [gtstLogoSrc, setGtstLogoSrc] = useState<string>(GTST_AUTH_CONFIG.logoUrl);
  const [photoFailed, setPhotoFailed] = useState(false);
  const [studentArtFailed, setStudentArtFailed] = useState(false);

  const profile = data.profile.status === 'loaded' ? data.profile.data : null;
  const studentName = profile?.fullName ?? 'Student';
  const registrationId = profile?.registrationId ?? '—';
  const greeting = getTimeAppropriateGreeting();
  const canEditProfile = Boolean(GTST_AUTH_CONFIG.profileUpdateApiUrl);

  const hallTicketAvailable =
    data.hallTicket.status === 'loaded' &&
    data.hallTicket.data.eligible &&
    data.hallTicket.data.available;

  const visibleAnnouncements =
    data.notifications.status === 'loaded'
      ? normalizeStudentAnnouncements(data.notifications.data, new Date(), {
          hallTicketAvailable,
        })
      : [];

  const unreadNotificationsCount = visibleAnnouncements.filter(
    (n) => n.unread,
  ).length;

  const regStatusBadge =
    data.registrationStatus.status === 'loaded'
      ? data.registrationStatus.data.registrationComplete &&
        data.registrationStatus.data.enrolledActive
        ? 'Enrolled'
        : 'In Progress'
      : data.registrationStatus.status === 'pending_backend'
        ? 'Pending Sync'
        : '—';

  const paymentStatusBadge =
    data.registrationStatus.status === 'loaded'
      ? data.registrationStatus.data.paymentStatusLabel
      : data.registrationStatus.status === 'pending_backend'
        ? 'Pending Sync'
        : '—';

  const hallTicketBadge =
    data.hallTicket.status === 'loaded'
      ? data.hallTicket.data.eligible && data.hallTicket.data.available
        ? 'Available'
        : 'Not Released'
      : data.hallTicket.status === 'pending_backend'
        ? 'Pending Sync'
        : '—';

  const onlineExamBadge =
    data.onlineExam.status === 'loaded'
      ? data.onlineExam.data.canStartNow
        ? 'Live Now'
        : data.onlineExam.data.eligible
          ? 'Scheduled'
          : 'Not Eligible'
      : data.onlineExam.status === 'pending_backend'
        ? 'Pending Sync'
        : '—';

  const resultsBadge =
    data.results.status === 'loaded'
      ? `${data.results.data.length} Published`
      : data.results.status === 'empty'
        ? 'Not Published'
        : data.results.status === 'pending_backend'
          ? 'Pending Sync'
          : '—';

  const certificateBadge =
    data.certificates.status === 'loaded'
      ? `${data.certificates.data.length} Ready`
      : data.certificates.status === 'empty'
        ? 'Unavailable'
        : data.certificates.status === 'pending_backend'
          ? 'Pending Sync'
          : '—';

  const navItems: Array<{
    id: GtstDashboardScreen;
    iconKey: GtstServiceIconKey;
    label: string;
    subtitle: string;
    badge?: string;
  }> = [
    {
      id: 'dashboard-profile',
      iconKey: 'dashboard-profile',
      label: 'Profile',
      subtitle: 'Registered student details',
    },
    {
      id: 'dashboard-registration',
      iconKey: 'dashboard-registration',
      label: 'Registration',
      subtitle: 'Enrollment & exam verification',
      badge: regStatusBadge,
    },
    {
      id: 'dashboard-payment-status',
      iconKey: 'dashboard-payment-status',
      label: 'Application & Payment Status',
      subtitle: 'Application & fee confirmation',
      badge: paymentStatusBadge,
    },
    {
      id: 'dashboard-hall-ticket',
      iconKey: 'dashboard-hall-ticket',
      label: 'Hall Ticket',
      subtitle: 'Admit card & exam center details',
      badge: hallTicketBadge,
    },
    {
      id: 'dashboard-study-materials',
      iconKey: 'dashboard-study-materials',
      label: 'Study Materials',
      subtitle: 'Official syllabus & prep resources',
      badge:
        data.studyMaterials.status === 'loaded'
          ? `${data.studyMaterials.data.length} Files`
          : undefined,
    },
    {
      id: 'dashboard-online-exam',
      iconKey: 'dashboard-online-exam',
      label: 'Online Exam',
      subtitle: 'Eligibility, timing & exam rules',
      badge: onlineExamBadge,
    },
    {
      id: 'dashboard-exam-schedule',
      iconKey: 'dashboard-exam-schedule',
      label: 'Exam Schedule',
      subtitle: 'Upcoming dates & timings',
      badge:
        data.examSchedule.status === 'loaded'
          ? `${data.examSchedule.data.length} Dates`
          : undefined,
    },
    {
      id: 'dashboard-results',
      iconKey: 'dashboard-results',
      label: 'Results',
      subtitle: 'Published scorecards & review',
      badge: resultsBadge,
    },
    {
      id: 'dashboard-certificate',
      iconKey: 'dashboard-certificate',
      label: 'Certificate',
      subtitle: 'Participation & merit certificates',
      badge: certificateBadge,
    },
    {
      id: 'dashboard-notifications',
      iconKey: 'dashboard-notifications',
      label: 'Notifications',
      subtitle: 'Official GTST+ alerts & notices',
      badge:
        unreadNotificationsCount > 0
          ? `${unreadNotificationsCount} New`
          : undefined,
    },
  ];

  const personalInfoFields: Array<{ label: string; value: string }> = [
    { label: 'Full Name', value: profile?.fullName || 'Not provided' },
    { label: 'Registration ID', value: profile?.registrationId || 'Not provided' },
    { label: 'Date of Birth', value: profile?.dob || 'Not provided' },
    { label: 'Gender', value: profile?.gender || 'Not provided' },
    { label: 'Email', value: profile?.email || 'Not provided' },
    { label: 'Mobile', value: profile?.mobile || 'Not provided' },
    { label: 'Class', value: profile?.studentClass || 'Not provided' },
    { label: 'School', value: profile?.school || 'Not provided' },
    { label: 'School Type', value: profile?.schoolType || 'Not provided' },
    { label: 'Medium', value: profile?.medium || 'Not provided' },
    {
      label: 'Father / Parent Name',
      value: profile?.parentName || 'Not provided',
    },
    {
      label: 'Aadhaar Number',
      value: maskAadhaarStrict(profile?.aadhaarMasked),
    },
  ];

  const renderProfileSection = () => (
    <section
      aria-label="Student Profile Information"
      className="gtst-card-enter relative overflow-hidden rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_14px_34px_-18px_rgba(0,105,92,0.18)] space-y-4"
    >
      {/* Welcome Back Header with Decorative Rocket & Checklist Illustration */}
      <div className="relative flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5 min-w-0 pr-[92px] sm:pr-[118px]">
          <GtstCrownCartoonIcon className="h-9 w-9 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <h2 className="font-display text-[17.5px] sm:text-[19px] font-extrabold text-[#172B27] leading-snug">
              Welcome Back, {studentName} 👋
            </h2>
            <p className="text-[12px] sm:text-[12.5px] text-[#667873] leading-relaxed mt-0.5">
              {GTST_AUTH_CONFIG.dashboardProfileWelcomeSubtitle}
            </p>
          </div>
        </div>

        <div className="pointer-events-none absolute -right-1 -top-2 w-[92px] sm:w-[114px] h-[64px] sm:h-[78px] flex items-center justify-center">
          <GtstWelcomeRocketCalendarIllustration className="w-full h-full" />
        </div>
      </div>

      {/* GTST+ Scholarship Exam 2026 Identity Banner */}
      <div className="relative overflow-hidden rounded-[18px] bg-gradient-to-r from-[#E8F9F1] via-[#F2FBF7] to-[#E8F9F1] border border-[#E8F9F1] px-3.5 py-3 flex items-center gap-3">
        <div className="h-11 w-11 rounded-full bg-white border border-[#DDEBE5] shadow-[0_6px_16px_-8px_rgba(0,105,92,0.3)] p-1.5 flex items-center justify-center shrink-0">
          <img
            src={gtstLogoSrc}
            alt="GTST+ logo"
            referrerPolicy="no-referrer"
            onError={() => {
              if (gtstLogoSrc !== GTST_AUTH_CONFIG.fallbackLogoPath) {
                setGtstLogoSrc(GTST_AUTH_CONFIG.fallbackLogoPath);
              }
            }}
            className="h-full w-full object-contain"
          />
        </div>
        <div className="min-w-0">
          <p className="font-display text-[14px] sm:text-[15px] font-extrabold text-[#003D33] leading-snug">
            {GTST_AUTH_CONFIG.dashboardProfileHeading}
          </p>
          <p className="text-[11.5px] sm:text-[12px] italic text-[#2C736A] mt-0.5 leading-snug">
            {GTST_AUTH_CONFIG.dashboardTagline}
          </p>
        </div>
      </div>

      {/* Personal Information Heading + Edit Profile CTA */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-0.5">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <span
            aria-hidden="true"
            className="h-9 w-9 rounded-full bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0"
          >
            <User className="h-4.5 w-4.5" strokeWidth={2.2} />
          </span>
          <div className="min-w-0">
            <h3 className="font-display text-[15px] sm:text-[16px] font-extrabold text-[#172B27] leading-tight">
              {GTST_AUTH_CONFIG.dashboardPersonalInfoTitle}
            </h3>
            <p className="text-[11.5px] sm:text-[12px] text-[#667873] mt-0.5 leading-snug">
              {GTST_AUTH_CONFIG.dashboardPersonalInfoSubtitle}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigateSection('dashboard-edit-profile')}
          disabled={!profile}
          className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-full bg-gradient-to-r from-[#E8F9F1] to-[#E8F9F1] border border-[#E8F9F1] text-[#004D40] font-display text-[12px] font-bold shrink-0 shadow-[0_6px_14px_-8px_rgba(0,105,92,0.38)] transition-all duration-150 hover:brightness-[0.98] hover:border-[#B7DFD1] active:scale-95 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
        >
          <Edit3 className="h-3.5 w-3.5 shrink-0" strokeWidth={2.3} aria-hidden="true" />
          <span>Edit Profile</span>
        </button>
      </div>

      {!canEditProfile && (
        <div className="flex items-start gap-2 text-[11.5px] text-[#2D756C] rounded-[14px] bg-[#F2FBF7] border border-[#DDEBE5] px-3 py-2.5">
          <Info
            className="h-4 w-4 text-[#00695C] shrink-0 mt-0.5"
            strokeWidth={2.1}
            aria-hidden="true"
          />
          <p className="leading-snug">
            Profile updates require the backend profile update API to be connected.
          </p>
        </div>
      )}

      {data.loading && !profile ? (
        <div
          className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2.5 animate-pulse"
          aria-label="Loading profile details"
        >
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-16 rounded-[16px] bg-[#FFFDF6]" />
          ))}
        </div>
      ) : data.profile.status === 'error' ? (
        <div
          role="alert"
          className="rounded-[18px] bg-[#FFF0F0]/75 border border-[#FAD0D0] p-4 space-y-2.5"
        >
          <div className="flex items-start gap-2">
            <AlertCircle
              className="h-4 w-4 text-[#FF6B6B] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p className="text-[12.5px] text-[#172B27]">{data.profile.message}</p>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-1.5 rounded-full bg-gradient-to-r from-[#00695C] to-[#00897B] text-white font-display text-[12px] font-bold shadow-xs active:scale-95"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      ) : data.profile.status === 'pending_backend' ||
        data.profile.status === 'empty' ? (
        <div className="rounded-[18px] bg-[#F5FBF8] border border-[#DDEBE5] p-4 text-[12.5px] text-[#667873] leading-relaxed">
          {data.profile.message}
        </div>
      ) : (
        <dl className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2.5">
          {personalInfoFields.map((field) => (
            <div
              key={field.label}
              className="rounded-[16px] bg-[#F2FBF7] border border-[#DDEBE5] px-3 py-2.5 flex items-start gap-2.5 min-w-0 transition-colors hover:border-[#E8F9F1]"
            >
              <GtstPersonalFieldIcon label={field.label} className="h-8 w-8 mt-0.5" />
              <div className="min-w-0 flex-1">
                <dt className="text-[10px] font-bold uppercase tracking-[0.04em] text-[#667873] leading-tight">
                  {field.label}
                </dt>
                <dd className="mt-0.5 text-[12.5px] sm:text-[13px] font-extrabold text-[#172B27] leading-snug break-words tabular-nums">
                  {field.value}
                </dd>
              </div>
            </div>
          ))}
        </dl>
      )}
    </section>
  );

  return (
    <div className="w-full space-y-4 pb-4">
      {/* 1. Premium Scholarship Exam 2026 Hero Card */}
      <section
        aria-label="GTST+ Student Dashboard Header"
        className="gtst-card-enter relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#003D33] via-[#19A895] to-[#00897B] text-white p-4 sm:p-5 ring-1 ring-inset ring-white/25 shadow-[0_20px_42px_-16px_rgba(0,77,64,0.58)] space-y-4"
      >
        {/* Decorative Atmospheric Glowing Circles */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-8 h-40 w-40 rounded-full bg-[#4DB6AC]/30 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-14 -left-10 h-36 w-36 rounded-full bg-[#38BDF8]/20 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-24 top-2 h-24 w-24 rounded-full bg-[#FDE047]/15 blur-xl"
        />

        {/* Top Row: Official GTST+ Logo, Program Title, Tagline, Trophy Illustration & Refresh */}
        <div className="relative z-10 flex items-start justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0 flex-1 pr-[86px] min-[390px]:pr-[106px] sm:pr-[138px]">
            <div className="h-12 w-12 sm:h-13 sm:w-13 rounded-full bg-white p-1.5 flex items-center justify-center shrink-0 shadow-[0_10px_24px_-8px_rgba(0,77,64,0.45)] ring-2 ring-white/35">
              <img
                src={gtstLogoSrc}
                alt="GTST+ logo"
                referrerPolicy="no-referrer"
                onError={() => {
                  if (gtstLogoSrc !== GTST_AUTH_CONFIG.fallbackLogoPath) {
                    setGtstLogoSrc(GTST_AUTH_CONFIG.fallbackLogoPath);
                  }
                }}
                className="h-full w-full object-contain"
              />
            </div>

            <div className="min-w-0">
              <h2 className="font-display text-[17.5px] sm:text-[20px] font-extrabold leading-[1.16] tracking-[-0.02em] text-white drop-shadow-[0_2px_8px_rgba(0,77,64,0.28)]">
                {GTST_AUTH_CONFIG.dashboardProgramHeading}
              </h2>
              <p className="text-[11px] sm:text-[12px] font-medium text-white/90 leading-snug mt-0.5">
                {GTST_AUTH_CONFIG.dashboardTagline}
              </p>
            </div>
          </div>

          {/* 2D Cartoon Golden Trophy, Books, Cap & Laurels Artwork */}
          <div className="pointer-events-none absolute right-9 min-[390px]:right-10 sm:right-11 -top-2 w-[86px] min-[390px]:w-[96px] sm:w-[130px] h-[62px] min-[390px]:h-[70px] sm:h-[88px] flex items-center justify-center">
            {mode === 'profile' ? (
              <GtstProfileHeroTrophyCapIllustration className="w-full h-full" />
            ) : (
              <GtstHeroTrophyIllustration className="w-full h-full" />
            )}
          </div>

          {/* Existing Refresh Action Button */}
          <button
            type="button"
            onClick={onRefresh}
            aria-label="Refresh student dashboard"
            className="relative z-20 h-9 w-9 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center shrink-0 transition-all duration-150 hover:bg-white/25 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <RefreshCw
              className={`h-4 w-4 text-white ${data.loading ? 'animate-spin' : ''}`}
              strokeWidth={2.2}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Frosted Student Identity Panel */}
        <div className="relative z-10 rounded-[18px] bg-white/14 backdrop-blur-md border border-white/25 px-3 sm:px-3.5 py-3 flex items-center gap-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]">
          {profile?.profileImageUrl && !photoFailed ? (
            <img
              src={profile.profileImageUrl}
              alt={`${studentName} profile photo`}
              referrerPolicy="no-referrer"
              onError={() => setPhotoFailed(true)}
              className="h-12 w-12 rounded-[14px] object-cover border-2 border-white/75 shrink-0 bg-white shadow-sm"
            />
          ) : (
            <div
              aria-label={`${studentName} avatar`}
              className="h-12 w-12 rounded-[14px] bg-white text-[#004D40] font-display text-[17px] font-extrabold flex items-center justify-center shrink-0 shadow-[0_6px_16px_-6px_rgba(0,77,64,0.35)]"
            >
              {getInitials(profile?.fullName)}
            </div>
          )}

          <div className="min-w-0 flex-1">
            {data.loading && !profile ? (
              <div className="space-y-1.5 animate-pulse">
                <div className="h-4 w-32 rounded-lg bg-white/30" />
                <div className="h-3 w-24 rounded-lg bg-white/20" />
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display text-[15px] sm:text-[16.5px] font-extrabold leading-snug text-white truncate">
                    {studentName}
                  </p>
                  <span className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-full bg-[#00695C]/55 border border-white/35 text-[10.5px] sm:text-[11px] font-bold text-white shrink-0 shadow-[0_4px_12px_-4px_rgba(0,77,64,0.4)]">
                    <ShieldCheck
                      className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#BAE6FD]"
                      strokeWidth={2.3}
                      aria-hidden="true"
                    />
                    <span>Verified</span>
                  </span>
                </div>
                <p className="text-[11px] sm:text-[12px] text-white/90 font-semibold mt-1 leading-snug break-words">
                  Registration ID:{' '}
                  <span className="tabular-nums font-bold text-white">
                    {registrationId}
                  </span>
                </p>
              </>
            )}
          </div>
        </div>
      </section>

      {mode === 'profile' ? (
        <GtstStudentProfileSection
          profile={profile}
          profileOutcome={data.profile}
          loading={data.loading}
          studentName={studentName}
          canEditProfile={canEditProfile}
          personalInfoFields={personalInfoFields}
          onNavigateSection={onNavigateSection}
          onRefresh={onRefresh}
        />
      ) : (
        <>
          {/* 2. Enhanced Greeting Card with 2D Cartoon Indian School Student */}
          <section
            aria-label="Dashboard Welcome"
            className="gtst-card-enter relative overflow-hidden rounded-[24px] bg-gradient-to-r from-white via-[#F2FBF7] to-[#F2FBF7] border border-[#DDEBE5] px-4 py-4 sm:px-5 sm:py-5 shadow-[0_14px_34px_-18px_rgba(0,105,92,0.18)]"
          >
            {/* Subtle decorative wave accent on right */}
            <svg
              aria-hidden="true"
              viewBox="0 0 220 96"
              preserveAspectRatio="none"
              className="pointer-events-none select-none absolute right-0 bottom-0 h-full w-[58%] opacity-70"
            >
              <defs>
                <linearGradient id="gtst-greet-wave" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#E8F9F1" stopOpacity="0.12" />
                  <stop offset="100%" stopColor="#26A69A" stopOpacity="0.34" />
                </linearGradient>
              </defs>
              <path
                d="M28 96C62 64 114 48 164 32C186 25 204 16 220 6V96H28Z"
                fill="url(#gtst-greet-wave)"
              />
            </svg>

            {/* Subtle floating sparkles */}
            <svg
              aria-hidden="true"
              viewBox="0 0 80 60"
              fill="none"
              className="pointer-events-none select-none absolute right-[88px] sm:right-[112px] top-2.5 h-10 w-14 cartoon-anim-sparkle"
            >
              <path
                d="M16 10L17.8 14.2L22 16L17.8 17.8L16 22L14.2 17.8L10 16L14.2 14.2L16 10Z"
                fill="#F59E0B"
                fillOpacity="0.7"
              />
              <circle cx="56" cy="14" r="2.5" fill="#00897B" fillOpacity="0.45" />
              <circle cx="38" cy="42" r="2" fill="#FF6B6B" fillOpacity="0.45" />
            </svg>

            {/* Left Greeting Text with Safe Right Padding */}
            <div className="relative z-10 pr-[96px] min-[390px]:pr-[112px] sm:pr-[132px]">
              <h2 className="font-display text-[17.5px] min-[390px]:text-[19px] sm:text-[20px] font-extrabold text-[#172B27] leading-snug">
                {greeting}, {studentName} 👋
              </h2>
              <p className="mt-1 text-[12px] sm:text-[13px] text-[#2D756C] leading-relaxed font-medium">
                {GTST_AUTH_CONFIG.dashboardWelcomeSubtitle}
              </p>
            </div>

            {/* Right 2D Cartoon Happy Indian School Student */}
            {!studentArtFailed && (
              <div
                aria-hidden="true"
                className="pointer-events-none select-none absolute right-0.5 sm:right-2 bottom-0 z-10 w-[96px] min-[390px]:w-[108px] sm:w-[126px] h-[94px] min-[390px]:h-[104px] sm:h-[118px] flex items-end justify-end overflow-hidden"
              >
                <img
                  src={GREETING_STUDENT_IMAGE}
                  alt=""
                  loading="eager"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setStudentArtFailed(true)}
                  className="h-full w-full object-cover object-top"
                  style={{
                    WebkitMaskImage:
                      'radial-gradient(ellipse 68% 82% at 54% 58%, #000 54%, rgba(0,0,0,0.72) 70%, transparent 88%)',
                    maskImage:
                      'radial-gradient(ellipse 68% 82% at 54% 58%, #000 54%, rgba(0,0,0,0.72) 70%, transparent 88%)',
                  }}
                />
              </div>
            )}
          </section>

          {/* 3. Live Alerts & Announcements (Backend-Driven, Modern Notification Cards) */}
          <section
            aria-label="Alerts and Announcements"
            className="gtst-card-enter rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_14px_34px_-18px_rgba(0,105,92,0.16)] space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <GtstMegaphoneCartoonIcon className="h-8 w-8 shrink-0" />
                <h2 className="font-display text-[15.5px] sm:text-[16.5px] font-extrabold text-[#172B27] truncate">
                  Alerts &amp; Announcements
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigateSection('dashboard-notifications')}
                className="inline-flex items-center gap-0.5 min-h-[36px] px-2 -mr-1 rounded-full font-display text-[12px] font-bold text-[#00695C] hover:text-[#003D33] hover:bg-[#F2FBF7] transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-[#00695C]"
              >
                <span>View All</span>
                <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
              </button>
            </div>

            {data.loading ? (
              <div className="space-y-2.5 animate-pulse" aria-label="Loading announcements">
                <div className="h-18 rounded-[18px] bg-[#FFFDF6]" />
                <div className="h-18 rounded-[18px] bg-[#FFFDF6]" />
              </div>
            ) : data.notifications.status === 'loaded' &&
              visibleAnnouncements.length > 0 ? (
              <ul className="space-y-2.5">
                {visibleAnnouncements.slice(0, 3).map((item) => {
                  const iconKind = resolveAnnouncementIconKind(
                    item.targetSection,
                    item.title,
                    item.category,
                  );
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() =>
                          onNavigateSection(
                            item.targetSection ?? 'dashboard-notifications',
                          )
                        }
                        className={`group w-full text-left rounded-[18px] border p-3 sm:p-3.5 flex items-center gap-3 transition-all duration-150 hover:-translate-y-[1px] hover:shadow-[0_10px_24px_-14px_rgba(0,105,92,0.22)] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C] ${ANNOUNCEMENT_SURFACE_CLASSES[iconKind]}`}
                      >
                        <GtstAnnouncementCartoonIcon
                          kind={iconKind}
                          className="h-11 w-11 shrink-0 transition-transform duration-150 group-hover:scale-105"
                        />
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <p className="font-display text-[13.5px] sm:text-[14px] font-extrabold text-[#172B27] leading-snug">
                            {item.title}
                          </p>
                          <p className="text-[12px] leading-relaxed text-[#2D756C]">
                            {item.message}
                          </p>
                        </div>
                        <ChevronRight
                          className="h-4 w-4 text-[#667873] shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#00695C]"
                          strokeWidth={2.2}
                          aria-hidden="true"
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : data.notifications.status === 'error' ? (
              <div
                role="alert"
                className="rounded-[18px] bg-[#FFF0F0]/75 border border-[#FAD0D0] p-3.5 flex items-center justify-between gap-2"
              >
                <p className="text-[12px] text-[#172B27]">
                  {data.notifications.message}
                </p>
                <button
                  type="button"
                  onClick={onRefresh}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#00695C] text-white font-display text-[11.5px] font-bold shrink-0"
                >
                  Retry
                </button>
              </div>
            ) : data.notifications.status === 'loaded' ? (
              <p className="rounded-[18px] bg-[#F5FBF8] border border-[#DDEBE5] p-3.5 text-[12.5px] text-[#667873] leading-relaxed">
                No active announcements are available right now.
              </p>
            ) : (
              <p className="rounded-[18px] bg-[#F5FBF8] border border-[#DDEBE5] p-3.5 text-[12.5px] text-[#667873] leading-relaxed">
                {data.notifications.message}
              </p>
            )}
          </section>

          {/* 4. 11-Item GTST+ Student Services Navigation */}
          <section
            aria-label="Student Dashboard Navigation"
            className="gtst-card-enter relative overflow-hidden rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_14px_34px_-18px_rgba(0,105,92,0.16)] space-y-3"
          >
            {/* Section Header + Decorative Stacked Books & Graduation Cap */}
            <div className="relative flex items-center justify-between gap-2 min-h-[38px]">
              <div className="flex items-center gap-2.5 min-w-0 pr-[92px]">
                <span
                  aria-hidden="true"
                  className="h-8 w-8 rounded-xl bg-gradient-to-br from-[#E8F9F1] to-[#B7DFD1] text-[#00695C] flex items-center justify-center shrink-0"
                >
                  <svg viewBox="0 0 24 24" fill="none" className="h-4.5 w-4.5">
                    <path
                      d="M12 4L20.5 8.2L12 12.4L3.5 8.2L12 4Z"
                      fill="#00695C"
                    />
                    <path
                      d="M4.5 12.2L12 16L19.5 12.2"
                      stroke="#00897B"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M4.5 16L12 19.8L19.5 16"
                      stroke="#26A69A"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <h2 className="font-display text-[15.5px] sm:text-[16.5px] font-extrabold text-[#172B27]">
                  Student Services
                </h2>
              </div>

              <div className="pointer-events-none absolute -right-1 -top-3 w-[88px] sm:w-[104px] h-[56px] sm:h-[66px] flex items-center justify-center">
                <GtstServicesBooksIllustration className="w-full h-full" />
              </div>
            </div>

            <nav aria-label="GTST+ dashboard sections" className="space-y-2">
              {navItems.map((item) => {
                const badgeStyle = resolveServiceBadgeTone(item.id, item.badge);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigateSection(item.id)}
                    className="group w-full min-h-[60px] rounded-[18px] bg-[#F2FBF7] border border-[#DDEBE5] px-2.5 sm:px-3 py-2.5 flex items-center gap-2.5 sm:gap-3 text-left transition-all duration-150 hover:bg-white hover:border-[#E8F9F1] hover:-translate-y-[1px] hover:shadow-[0_10px_24px_-14px_rgba(0,105,92,0.25)] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
                  >
                    <GtstServiceCartoonIcon
                      kind={item.iconKey}
                      hasUnread={
                        item.id === 'dashboard-notifications' &&
                        unreadNotificationsCount > 0
                      }
                      className="h-10 w-10 sm:h-11 sm:w-11 shrink-0 transition-transform duration-150 group-hover:scale-105"
                    />

                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-[13px] sm:text-[14px] font-extrabold text-[#172B27] leading-tight">
                        {item.label}
                      </span>
                      <span className="block text-[11px] sm:text-[11.5px] text-[#667873] leading-snug mt-0.5">
                        {item.subtitle}
                      </span>
                    </span>

                    {item.badge && (
                      <span
                        className={`inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-full border font-display text-[10px] sm:text-[11px] font-bold whitespace-nowrap shrink-0 transition-transform duration-150 group-hover:scale-[1.02] ${SERVICE_BADGE_TONE_CLASSES[badgeStyle.tone]}`}
                      >
                        {badgeStyle.showLiveIcon && (
                          <Radio
                            className="h-3 w-3 shrink-0"
                            strokeWidth={2.4}
                            aria-hidden="true"
                          />
                        )}
                        {badgeStyle.showCheckIcon && (
                          <CheckCircle2
                            className="h-3 w-3 shrink-0"
                            strokeWidth={2.4}
                            aria-hidden="true"
                          />
                        )}
                        {badgeStyle.showBellIcon && (
                          <Bell
                            className="h-3 w-3 shrink-0"
                            strokeWidth={2.4}
                            aria-hidden="true"
                          />
                        )}
                        <span>{item.badge}</span>
                      </span>
                    )}

                    <ChevronRight
                      className="h-4 w-4 text-[#667873] shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#00695C]"
                      strokeWidth={2.3}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}

              {/* 11. Secure Logout Action */}
              <button
                type="button"
                onClick={onLogout}
                disabled={isLoggingOut}
                className="group w-full min-h-[60px] rounded-[18px] bg-gradient-to-r from-[#FFF5F8] to-[#FFEAF1] border border-[#F7C7D8] px-2.5 sm:px-3 py-2.5 flex items-center gap-2.5 sm:gap-3 text-left transition-all duration-150 hover:border-[#EE9AB8] hover:shadow-[0_10px_24px_-14px_rgba(255,107,107,0.28)] active:scale-[0.985] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B6B]"
              >
                <GtstServiceCartoonIcon
                  kind="logout"
                  className="h-10 w-10 sm:h-11 sm:w-11 shrink-0 transition-transform duration-150 group-hover:scale-105"
                />
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-[13.5px] sm:text-[14px] font-extrabold text-[#D6365A] leading-snug">
                    {isLoggingOut ? 'Logging Out...' : 'Logout'}
                  </span>
                  <span className="block text-[11.5px] text-[#667873] leading-snug mt-0.5">
                    Clear session &amp; return to Student Login
                  </span>
                </span>
                <ChevronRight
                  className="h-4 w-4 text-[#D6365A]/80 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                  strokeWidth={2.3}
                  aria-hidden="true"
                />
              </button>
            </nav>
          </section>

          {/* 5. Embedded Student Profile Section on Dashboard */}
          {renderProfileSection()}
        </>
      )}
    </div>
  );
};
