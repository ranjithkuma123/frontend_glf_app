import React from 'react';
import {
  Award,
  Bell,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  FileBarChart2,
  IdCard,
  Laptop,
} from 'lucide-react';
import {
  normalizeStudentAnnouncements,
  type GtstStudentProfile,
} from '../../services/gtstDashboardService.ts';
import type { InAppBrowserRequest } from '../../services/inAppBrowserPolicy.ts';
import type { GtstDashboardScreen } from '../../types/foundation.ts';
import type { GtstExamPortalLaunchContext } from './GtstExamPortalScreen.tsx';
import type { GtstDashboardDataBundle } from './GtstStudentDashboardView.tsx';
import { GtstProfileHeroTrophyCapIllustration } from './GtstDashboardArtwork.tsx';
import {
  GtstRegBottomWaves,
  GtstRegClipboardCartoonIcon,
} from './tabs/GtstRegistrationArtwork.tsx';
import {
  GtstHallTicketBadgeIcon,
  GtstHallTicketFooterIllustration,
  GtstHallTicketHeroStudentIllustration,
} from './tabs/GtstHallTicketArtwork.tsx';
import {
  GtstStudyHeroBooksCapIllustration,
  GtstStudyHeroStudentIllustration,
  GtstStudyMaterialsFooterIllustration,
} from './tabs/GtstStudyMaterialsArtwork.tsx';
import {
  GtstOnlineHeroLaptopCapIllustration,
  GtstOnlineHeroStudentLaptopIllustration,
} from './tabs/GtstOnlineExamArtwork.tsx';
import { GtstExamScheduleHeroCalendarClockIllustration } from './tabs/GtstExamScheduleArtwork.tsx';
import {
  GtstResultsFooterIllustration,
  GtstResultsHeroStudentIllustration,
  GtstResultsHeroTrophyIllustration,
} from './tabs/GtstResultsArtwork.tsx';
import {
  GtstCertificateFooterIllustration,
  GtstCertificateHeroCapScrollIllustration,
  GtstCertificateHeroStudentIllustration,
} from './tabs/GtstCertificateArtwork.tsx';
import {
  GtstNotificationsFooterIllustration,
  GtstNotificationsHeroBellIllustration,
  GtstNotificationsHeroStudentPhoneIllustration,
} from './tabs/GtstNotificationsArtwork.tsx';
import { GtstCertificateTab } from './tabs/GtstCertificateTab.tsx';
import { GtstExamScheduleTab } from './tabs/GtstExamScheduleTab.tsx';
import { GtstHallTicketTab } from './tabs/GtstHallTicketTab.tsx';
import { GtstNotificationsTab } from './tabs/GtstNotificationsTab.tsx';
import { GtstOnlineExamTab } from './tabs/GtstOnlineExamTab.tsx';
import { GtstPaymentStatusTab } from './tabs/GtstPaymentStatusTab.tsx';
import { GtstRegistrationTab } from './tabs/GtstRegistrationTab.tsx';
import { GtstResultsTab } from './tabs/GtstResultsTab.tsx';
import { GtstStudyMaterialsTab } from './tabs/GtstStudyMaterialsTab.tsx';

export type GtstDashboardDetailSection = Exclude<
  GtstDashboardScreen,
  'dashboard' | 'dashboard-profile' | 'dashboard-edit-profile' | 'dashboard-exam-portal'
>;

export interface GtstDashboardSectionViewProps {
  section: GtstDashboardDetailSection;
  isAuthenticated: boolean;
  isPreviewMode?: boolean;
  profile: GtstStudentProfile | null;
  accessToken?: string;
  data: GtstDashboardDataBundle;
  onNavigateSection: (section: GtstDashboardScreen) => void;
  onOpenInAppResource: (request: InAppBrowserRequest) => void;
  onEnterExamPortal: (launchContext: GtstExamPortalLaunchContext) => void;
  onOpenLogin: () => void;
  onUnauthorized: () => void;
  onMarkNotificationRead: (id: string) => void;
  onRefresh: () => void;
  onBackToDashboard: () => void;
}

/**
 * 100% In-App GTST+ Student Dashboard Detail Tabs Container:
 * Registration, Application & Payment Status, Hall Ticket, Study Materials,
 * Online Exam, Exam Schedule, Results, Certificate, and Notifications.
 */
export const GtstDashboardSectionView: React.FC<GtstDashboardSectionViewProps> = ({
  section,
  isAuthenticated,
  isPreviewMode = false,
  profile,
  accessToken,
  data,
  onNavigateSection,
  onOpenInAppResource,
  onEnterExamPortal,
  onOpenLogin,
  onUnauthorized,
  onMarkNotificationRead,
  onRefresh,
  onBackToDashboard,
}) => {
  const hallTicketAvailable =
    data.hallTicket.status === 'loaded' &&
    data.hallTicket.data.eligible &&
    data.hallTicket.data.available;

  const sectionMeta: Record<
    GtstDashboardDetailSection,
    { title: string; subtitle: string; icon: React.ReactNode }
  > = {
    'dashboard-registration': {
      title: 'Registration',
      subtitle: 'Official GTST+ 2026 registration and enrollment summary.',
      icon: <CheckCircle2 className="h-5 w-5" aria-hidden="true" />,
    },
    'dashboard-payment-status': {
      title: 'Application & Payment Status',
      subtitle:
        'Verified candidate information and official payment transaction details.',
      icon: <CreditCard className="h-5 w-5" aria-hidden="true" />,
    },
    'dashboard-hall-ticket': {
      title: 'Hall Ticket',
      subtitle: 'Verified admit card view and in-app download.',
      icon: <IdCard className="h-5 w-5" aria-hidden="true" />,
    },
    'dashboard-study-materials': {
      title: 'Study Materials',
      subtitle: 'Class-specific official syllabus, notes, and preparation PDFs.',
      icon: <BookOpen className="h-5 w-5" aria-hidden="true" />,
    },
    'dashboard-online-exam': {
      title: 'Online Exam',
      subtitle: 'Live schedule status, system readiness check, and in-app exam portal.',
      icon: <Laptop className="h-5 w-5" aria-hidden="true" />,
    },
    'dashboard-exam-schedule': {
      title: 'Exam Schedule',
      subtitle: 'Official GTST+ class-wise session timetable and exam guidelines.',
      icon: <CalendarDays className="h-5 w-5" aria-hidden="true" />,
    },
    'dashboard-results': {
      title: 'Results',
      subtitle: 'Official GTST+ published scorecards and mistake review.',
      icon: <FileBarChart2 className="h-5 w-5" aria-hidden="true" />,
    },
    'dashboard-certificate': {
      title: 'Certificate',
      subtitle: 'Digital certificate verification and issuance.',
      icon: <Award className="h-5 w-5" aria-hidden="true" />,
    },
    'dashboard-notifications': {
      title: 'Notifications',
      subtitle: 'Latest official announcements for registered candidates.',
      icon: <Bell className="h-5 w-5" aria-hidden="true" />,
    },
  };

  const meta = sectionMeta[section];

  if (section === 'dashboard-registration') {
    return (
      <div className="w-full space-y-4 pb-4">
        {/* Registration Royal Violet Hero Banner */}
        <section
          aria-label="Registration Overview"
          className="gtst-card-enter relative overflow-hidden rounded-[24px] bg-gradient-to-r from-[#004D40] via-[#00695C] to-[#00796B] text-white p-4 sm:p-5 ring-1 ring-inset ring-white/25 shadow-[0_18px_38px_-16px_rgba(0,105,92,0.58)]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -right-8 h-36 w-36 rounded-full bg-[#4DB6AC]/30 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-12 -left-8 h-32 w-32 rounded-full bg-[#38BDF8]/20 blur-2xl"
          />

          <div className="relative z-10 flex items-center gap-3 pr-[88px] min-[390px]:pr-[104px] sm:pr-[132px]">
            <GtstRegClipboardCartoonIcon className="h-12 w-12 sm:h-13 sm:w-13 shadow-[0_10px_22px_-8px_rgba(0,77,64,0.45)] rounded-full" />
            <div className="min-w-0">
              <h2 className="font-display text-[19px] sm:text-[21px] font-extrabold leading-tight tracking-[-0.02em] text-white drop-shadow-[0_2px_8px_rgba(0,77,64,0.28)]">
                {meta.title}
              </h2>
              <p className="text-[11.5px] sm:text-[12.5px] text-white/90 font-medium leading-snug mt-0.5">
                {meta.subtitle}
              </p>
            </div>
          </div>

          <div className="pointer-events-none absolute right-1.5 sm:right-3 top-1/2 -translate-y-1/2 w-[92px] min-[390px]:w-[106px] sm:w-[132px] h-[68px] min-[390px]:h-[76px] sm:h-[92px] flex items-center justify-center">
            <GtstProfileHeroTrophyCapIllustration className="w-full h-full" />
          </div>
        </section>

        <GtstRegistrationTab
          loading={data.loading}
          profile={profile}
          outcome={data.registrationStatus}
          isAuthenticated={isAuthenticated}
          onNavigateSection={onNavigateSection}
          onBackToDashboard={onBackToDashboard}
          onRefresh={onRefresh}
        />

        <GtstRegBottomWaves />
      </div>
    );
  }

  if (section === 'dashboard-payment-status') {
    return (
      <div className="w-full space-y-4 pb-4">
        <GtstPaymentStatusTab
          loading={data.loading}
          profile={profile}
          outcome={data.registrationStatus}
          hallTicketAvailable={hallTicketAvailable}
          isAuthenticated={isAuthenticated}
          onBackToDashboard={onBackToDashboard}
          onRefresh={onRefresh}
        />

        <GtstRegBottomWaves />
      </div>
    );
  }

  if (section === 'dashboard-hall-ticket') {
    return (
      <div className="w-full space-y-4 pb-4">
        {/* Hall Ticket Royal Violet Hero Banner */}
        <section
          aria-label="Hall Ticket Overview"
          className="gtst-card-enter relative overflow-hidden rounded-[24px] bg-gradient-to-r from-[#148D7D] via-[#00695C] to-[#00897B] text-white p-4 sm:p-5 ring-1 ring-inset ring-white/25 shadow-[0_18px_38px_-16px_rgba(0,105,92,0.62)]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -right-8 h-36 w-36 rounded-full bg-[#4DB6AC]/32 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-12 left-10 h-32 w-32 rounded-full bg-[#438BFF]/25 blur-2xl"
          />

          <div className="relative z-10 flex items-center gap-3 pr-[112px] min-[390px]:pr-[126px] sm:pr-[148px]">
            <GtstHallTicketBadgeIcon className="h-12 w-12 sm:h-13 sm:w-13" />
            <div className="min-w-0">
              <h1 className="font-display text-[19px] sm:text-[21px] font-extrabold leading-tight tracking-[-0.02em] text-white drop-shadow-[0_2px_8px_rgba(0,77,64,0.28)]">
                {meta.title}
              </h1>
              <p className="text-[11.5px] sm:text-[12.5px] text-white/92 font-medium leading-snug mt-0.5">
                {meta.subtitle}
              </p>
            </div>
          </div>

          <div className="pointer-events-none absolute right-1 sm:right-2.5 bottom-0 w-[114px] min-[390px]:w-[128px] sm:w-[148px] h-[82px] min-[390px]:h-[90px] sm:h-[104px] flex items-end justify-end">
            <GtstHallTicketHeroStudentIllustration className="w-full h-full" />
          </div>
        </section>

        <GtstHallTicketTab
          isAuthenticated={isAuthenticated}
          loading={data.loading}
          profile={profile}
          outcome={data.hallTicket}
          onOpenInAppResource={onOpenInAppResource}
          onOpenLogin={onOpenLogin}
          onBackToDashboard={onBackToDashboard}
          onRefresh={onRefresh}
        />

        <GtstHallTicketFooterIllustration />
      </div>
    );
  }

  if (section === 'dashboard-study-materials') {
    return (
      <div className="w-full space-y-4 pb-4">
        {/* Study Materials Royal Violet Hero Banner */}
        <section
          aria-label="Study Materials Overview"
          className="gtst-card-enter relative overflow-hidden rounded-[24px] bg-gradient-to-r from-[#004D40] via-[#00695C] to-[#00897B] text-white p-4 sm:p-5 ring-1 ring-inset ring-white/25 shadow-[0_18px_38px_-16px_rgba(0,105,92,0.6)]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -right-8 h-36 w-36 rounded-full bg-[#4DB6AC]/32 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-12 left-8 h-32 w-32 rounded-full bg-[#38BDF8]/22 blur-2xl"
          />

          <div className="relative z-10 flex items-center gap-2.5 sm:gap-3.5 pr-[102px] min-[390px]:pr-[114px] sm:pr-[138px]">
            <GtstStudyHeroBooksCapIllustration className="w-[56px] h-[50px] min-[400px]:w-[64px] min-[400px]:h-[56px] sm:w-[76px] sm:h-[66px]" />
            <div className="min-w-0">
              <h1 className="font-display text-[18.5px] min-[400px]:text-[20px] sm:text-[22px] font-extrabold leading-tight tracking-[-0.02em] text-white drop-shadow-[0_2px_8px_rgba(0,77,64,0.28)]">
                {meta.title}
              </h1>
              <p className="text-[11px] min-[400px]:text-[11.5px] sm:text-[12.5px] text-white/92 font-medium leading-snug mt-0.5">
                {meta.subtitle}
              </p>
            </div>
          </div>

          <div className="pointer-events-none absolute right-0.5 sm:right-2 bottom-0 w-[104px] min-[390px]:w-[116px] sm:w-[138px] h-[80px] min-[390px]:h-[88px] sm:h-[102px] flex items-end justify-end">
            <GtstStudyHeroStudentIllustration className="w-full h-full" />
          </div>
        </section>

        <GtstStudyMaterialsTab
          loading={data.loading}
          profile={profile}
          outcome={data.studyMaterials}
          isAuthenticated={isAuthenticated}
          onOpenInAppResource={onOpenInAppResource}
          onBackToDashboard={onBackToDashboard}
          onRefresh={onRefresh}
        />

        <GtstStudyMaterialsFooterIllustration />
      </div>
    );
  }

  if (section === 'dashboard-online-exam') {
    return (
      <div className="w-full space-y-4 pb-4">
        {/* Online Exam Royal Violet Hero Banner */}
        <section
          aria-label="Online Exam Overview"
          className="gtst-card-enter relative overflow-hidden rounded-[24px] bg-gradient-to-r from-[#004D40] via-[#00695C] to-[#00897B] text-white p-4 sm:p-5 ring-1 ring-inset ring-white/25 shadow-[0_18px_38px_-16px_rgba(0,105,92,0.6)]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -right-8 h-36 w-36 rounded-full bg-[#4DB6AC]/32 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-12 left-10 h-32 w-32 rounded-full bg-[#38BDF8]/22 blur-2xl"
          />

          <div className="relative z-10 flex items-center gap-2.5 sm:gap-3.5 pr-[102px] min-[390px]:pr-[114px] sm:pr-[138px]">
            <GtstOnlineHeroLaptopCapIllustration className="w-[62px] h-[50px] min-[400px]:w-[72px] min-[400px]:h-[58px] sm:w-[88px] sm:h-[70px]" />
            <div className="min-w-0">
              <h1 className="font-display text-[18.5px] min-[400px]:text-[20px] sm:text-[22px] font-extrabold leading-tight tracking-[-0.02em] text-white drop-shadow-[0_2px_8px_rgba(0,77,64,0.28)]">
                {meta.title}
              </h1>
              <p className="text-[11px] min-[400px]:text-[11.5px] sm:text-[12.5px] text-white/92 font-medium leading-snug mt-0.5">
                {meta.subtitle}
              </p>
            </div>
          </div>

          <div className="pointer-events-none absolute right-0.5 sm:right-2 bottom-0 w-[104px] min-[390px]:w-[116px] sm:w-[138px] h-[80px] min-[390px]:h-[88px] sm:h-[102px] flex items-end justify-end">
            <GtstOnlineHeroStudentLaptopIllustration className="w-full h-full" />
          </div>
        </section>

        <GtstOnlineExamTab
          isAuthenticated={isAuthenticated}
          isPreviewMode={isPreviewMode}
          loading={data.loading}
          profile={profile}
          accessToken={accessToken}
          registrationOutcome={data.registrationStatus}
          outcome={data.onlineExam}
          onNavigateSection={onNavigateSection}
          onEnterExamPortal={onEnterExamPortal}
          onUnauthorized={onUnauthorized}
          onBackToDashboard={onBackToDashboard}
          onRefresh={onRefresh}
        />

        <GtstRegBottomWaves />
      </div>
    );
  }

  if (section === 'dashboard-exam-schedule') {
    return (
      <div className="w-full space-y-4 pb-4">
        {/* Exam Schedule Royal Violet Hero Banner */}
        <section
          aria-label="Exam Schedule Banner"
          className="gtst-card-enter relative overflow-hidden rounded-[24px] bg-gradient-to-r from-[#004D40] via-[#00695C] to-[#00897B] text-white p-4 sm:p-5 ring-1 ring-inset ring-white/25 shadow-[0_18px_38px_-16px_rgba(0,105,92,0.6)]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -right-8 h-36 w-36 rounded-full bg-[#4DB6AC]/32 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-12 left-10 h-32 w-32 rounded-full bg-[#38BDF8]/22 blur-2xl"
          />

          <div className="relative z-10 flex items-center gap-2.5 sm:gap-3.5 pr-[102px] min-[390px]:pr-[114px] sm:pr-[138px]">
            <GtstExamScheduleHeroCalendarClockIllustration className="w-[62px] h-[54px] min-[400px]:w-[70px] min-[400px]:h-[60px] sm:w-[82px] sm:h-[70px]" />
            <div className="min-w-0">
              <h1 className="font-display text-[18.5px] min-[400px]:text-[20px] sm:text-[22px] font-extrabold leading-tight tracking-[-0.02em] text-white drop-shadow-[0_2px_8px_rgba(0,77,64,0.28)]">
                {meta.title}
              </h1>
              <p className="text-[11px] min-[400px]:text-[11.5px] sm:text-[12.5px] text-white/92 font-medium leading-snug mt-0.5">
                {meta.subtitle}
              </p>
            </div>
          </div>

          <div className="pointer-events-none absolute right-0.5 sm:right-2 bottom-0 w-[104px] min-[390px]:w-[116px] sm:w-[138px] h-[80px] min-[390px]:h-[88px] sm:h-[102px] flex items-end justify-end">
            <GtstStudyHeroStudentIllustration className="w-full h-full" />
          </div>
        </section>

        <GtstExamScheduleTab
          loading={data.loading}
          profile={profile}
          outcome={data.examSchedule}
          isAuthenticated={isAuthenticated}
          onNavigateSection={onNavigateSection}
          onBackToDashboard={onBackToDashboard}
          onRefresh={onRefresh}
        />

        <GtstRegBottomWaves />
      </div>
    );
  }

  if (section === 'dashboard-results') {
    return (
      <div className="w-full space-y-4 pb-2">
        {/* Results Royal Violet Hero Banner */}
        <section
          aria-label="Results Overview"
          className="gtst-card-enter relative overflow-hidden rounded-[24px] bg-gradient-to-r from-[#004D40] via-[#00695C] to-[#00897B] text-white p-4 sm:p-5 ring-1 ring-inset ring-white/25 shadow-[0_18px_38px_-16px_rgba(0,105,92,0.62)]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -right-8 h-36 w-36 rounded-full bg-[#4DB6AC]/32 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-12 left-10 h-32 w-32 rounded-full bg-[#38BDF8]/22 blur-2xl"
          />

          <div className="relative z-10 flex items-center gap-2.5 sm:gap-3.5 pr-[106px] min-[390px]:pr-[118px] sm:pr-[142px]">
            <GtstResultsHeroTrophyIllustration className="w-[62px] h-[54px] min-[400px]:w-[70px] min-[400px]:h-[60px] sm:w-[82px] sm:h-[70px]" />
            <div className="min-w-0">
              <h1 className="font-display text-[19px] min-[400px]:text-[20.5px] sm:text-[22px] font-extrabold leading-tight tracking-[-0.02em] text-white drop-shadow-[0_2px_8px_rgba(0,77,64,0.28)]">
                {meta.title}
              </h1>
              <p className="text-[11px] min-[400px]:text-[11.5px] sm:text-[12.5px] text-white/92 font-medium leading-snug mt-0.5">
                {meta.subtitle}
              </p>
            </div>
          </div>

          <div className="pointer-events-none absolute right-0.5 sm:right-2 bottom-0 w-[108px] min-[390px]:w-[120px] sm:w-[144px] h-[82px] min-[390px]:h-[90px] sm:h-[106px] flex items-end justify-end">
            <GtstResultsHeroStudentIllustration className="w-full h-full" />
          </div>
        </section>

        <GtstResultsTab
          loading={data.loading}
          profile={profile}
          accessToken={accessToken}
          outcome={data.results}
          isAuthenticated={isAuthenticated}
          onOpenInAppResource={onOpenInAppResource}
          onUnauthorized={onUnauthorized}
          onBackToDashboard={onBackToDashboard}
          onRefresh={onRefresh}
        />

        <GtstResultsFooterIllustration />
      </div>
    );
  }

  if (section === 'dashboard-certificate') {
    return (
      <div className="w-full space-y-4 pb-2">
        {/* Certificate Royal Violet Hero Banner */}
        <section
          aria-label="Certificate Overview"
          className="gtst-card-enter relative overflow-hidden rounded-[24px] bg-gradient-to-r from-[#004D40] via-[#00695C] to-[#00897B] text-white p-4 sm:p-5 ring-1 ring-inset ring-white/25 shadow-[0_18px_38px_-16px_rgba(0,105,92,0.62)]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -right-8 h-36 w-36 rounded-full bg-[#4DB6AC]/32 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-12 left-10 h-32 w-32 rounded-full bg-[#38BDF8]/22 blur-2xl"
          />

          <div className="relative z-10 flex items-center gap-2.5 sm:gap-3.5 pr-[106px] min-[390px]:pr-[118px] sm:pr-[142px]">
            <GtstCertificateHeroCapScrollIllustration className="w-[62px] h-[54px] min-[400px]:w-[70px] min-[400px]:h-[60px] sm:w-[82px] sm:h-[70px]" />
            <div className="min-w-0">
              <h1 className="font-display text-[19px] min-[400px]:text-[20.5px] sm:text-[22px] font-extrabold leading-tight tracking-[-0.02em] text-white drop-shadow-[0_2px_8px_rgba(0,77,64,0.28)]">
                {meta.title}
              </h1>
              <p className="text-[11px] min-[400px]:text-[11.5px] sm:text-[12.5px] text-white/92 font-medium leading-snug mt-0.5">
                {meta.subtitle}
              </p>
            </div>
          </div>

          <div className="pointer-events-none absolute right-0.5 sm:right-2 bottom-0 w-[108px] min-[390px]:w-[120px] sm:w-[144px] h-[82px] min-[390px]:h-[90px] sm:h-[106px] flex items-end justify-end">
            <GtstCertificateHeroStudentIllustration className="w-full h-full" />
          </div>
        </section>

        <GtstCertificateTab
          loading={data.loading}
          profile={profile}
          outcome={data.certificates}
          isAuthenticated={isAuthenticated}
          onNavigateSection={onNavigateSection}
          onOpenInAppResource={onOpenInAppResource}
          onBackToDashboard={onBackToDashboard}
          onRefresh={onRefresh}
        />

        <GtstCertificateFooterIllustration />
      </div>
    );
  }

  if (section === 'dashboard-notifications') {
    const visibleAnnouncements =
      data.notifications.status === 'loaded'
        ? normalizeStudentAnnouncements(data.notifications.data, new Date(), {
            hallTicketAvailable,
          })
        : [];
    const liveUnreadCount = visibleAnnouncements.filter((item) => item.unread).length;

    return (
      <div className="w-full space-y-4 pb-2">
        {/* Notifications Royal Violet Hero Banner */}
        <section
          aria-label="Notifications Overview"
          className="gtst-card-enter relative overflow-hidden rounded-[24px] bg-gradient-to-r from-[#004D40] via-[#00695C] to-[#00897B] text-white p-4 sm:p-5 ring-1 ring-inset ring-white/25 shadow-[0_18px_38px_-16px_rgba(0,105,92,0.62)]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -right-8 h-36 w-36 rounded-full bg-[#4DB6AC]/32 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-12 left-10 h-32 w-32 rounded-full bg-[#38BDF8]/22 blur-2xl"
          />

          <div className="relative z-10 flex items-center gap-2.5 sm:gap-3.5 pr-[106px] min-[390px]:pr-[118px] sm:pr-[142px]">
            <GtstNotificationsHeroBellIllustration
              unreadCount={liveUnreadCount}
              className="w-[60px] h-[54px] min-[400px]:w-[68px] min-[400px]:h-[60px] sm:w-[78px] sm:h-[70px]"
            />
            <div className="min-w-0">
              <h1 className="font-display text-[19px] min-[400px]:text-[20.5px] sm:text-[22px] font-extrabold leading-tight tracking-[-0.02em] text-white drop-shadow-[0_2px_8px_rgba(0,77,64,0.28)]">
                {meta.title}
              </h1>
              <p className="text-[11px] min-[400px]:text-[11.5px] sm:text-[12.5px] text-white/92 font-medium leading-snug mt-0.5">
                {meta.subtitle}
              </p>
            </div>
          </div>

          <div className="pointer-events-none absolute right-0.5 sm:right-2 bottom-0 w-[108px] min-[390px]:w-[120px] sm:w-[144px] h-[82px] min-[390px]:h-[90px] sm:h-[106px] flex items-end justify-end">
            <GtstNotificationsHeroStudentPhoneIllustration className="w-full h-full" />
          </div>
        </section>

        <GtstNotificationsTab
          loading={data.loading}
          outcome={data.notifications}
          hallTicketAvailable={hallTicketAvailable}
          isAuthenticated={isAuthenticated}
          onNavigateSection={onNavigateSection}
          onMarkRead={onMarkNotificationRead}
          onBackToDashboard={onBackToDashboard}
          onRefresh={onRefresh}
        />

        <GtstNotificationsFooterIllustration />
      </div>
    );
  }

  return null;
};
