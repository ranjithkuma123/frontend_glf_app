import React, { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { InAppBrowserModal } from './components/browser/InAppBrowserModal.tsx';
import {
  GtstDashboardSectionView,
  type GtstDashboardDetailSection,
} from './components/gtst/GtstDashboardSectionView.tsx';
import { GtstEditProfileView } from './components/gtst/GtstEditProfileView.tsx';
import {
  GtstExamPortalScreen,
  type GtstExamPortalLaunchContext,
} from './components/gtst/GtstExamPortalScreen.tsx';
import { GtstForgotPasswordView } from './components/gtst/GtstForgotPasswordView.tsx';
import { GtstSignUpView } from './components/gtst/GtstSignUpView.tsx';
import { GtstStudentDashboardView } from './components/gtst/GtstStudentDashboardView.tsx';
import { GtstStudentLoginView } from './components/gtst/GtstStudentLoginView.tsx';
import { MobileAppShell } from './components/layout/MobileAppShell.tsx';
import { ShareProgramButton } from './components/programs/ShareProgramButton.tsx';
import { ShareEventButton } from './components/rangavallika/ShareEventButton.tsx';
import { LoadingState } from './components/ui/index.ts';
import { BEAUTICIAN_CONTENT } from './data/beautician.ts';
import { FOUNDATION_PROGRAMS } from './data/foundation.ts';
import { GTST_CONTENT } from './data/gtst.ts';
import { GTST_AUTH_CONFIG } from './data/gtstAuth.ts';
import { RANGAVALLIKA_CONTENT } from './data/rangavallika.ts';
import { SCIENCE_PROJECT_CONTENT } from './data/scienceProject.ts';
import { TEACHERS_ACADEMY_CONTENT } from './data/teachersAcademy.ts';
import { NOTIFICATIONS_SCREEN_COPY } from './data/notifications.ts';
import { FOUNDATION_UPDATES, UPDATES_SCREEN_COPY } from './data/updates.ts';
import { useGtstStudentDashboard } from './hooks/useGtstStudentDashboard.ts';
import {
  isGtstDashboardRoute,
  useAppRouter,
} from './navigation/useAppRouter.ts';
import { HomeScreen } from './screens/HomeScreen.tsx';
import { useAuthenticatedProfile } from './services/authProfileService.ts';
import type { InAppBrowserRequest } from './services/inAppBrowserPolicy.ts';
import { useNotificationsCenter } from './services/notificationsService.ts';
import type { FoundationProgram } from './types/foundation.ts';

const ProgramsScreen = lazy(() =>
  import('./screens/ProgramsScreen.tsx').then((m) => ({ default: m.ProgramsScreen })),
);
const EventsScreen = lazy(() =>
  import('./screens/EventsScreen.tsx').then((m) => ({ default: m.EventsScreen })),
);
const UpdatesScreen = lazy(() =>
  import('./screens/UpdatesScreen.tsx').then((m) => ({ default: m.UpdatesScreen })),
);
const ImpactScreen = lazy(() =>
  import('./screens/ImpactScreen.tsx').then((m) => ({ default: m.ImpactScreen })),
);
const CsrScreen = lazy(() =>
  import('./screens/CsrScreen.tsx').then((m) => ({ default: m.CsrScreen })),
);
const ProfileScreen = lazy(() =>
  import('./screens/ProfileScreen.tsx').then((m) => ({ default: m.ProfileScreen })),
);
const NotificationsScreen = lazy(() =>
  import('./screens/NotificationsScreen.tsx').then((m) => ({ default: m.NotificationsScreen })),
);
const GtstDetailScreen = lazy(() =>
  import('./screens/GtstDetailScreen.tsx').then((m) => ({ default: m.GtstDetailScreen })),
);
const BeauticianDetailScreen = lazy(() =>
  import('./screens/BeauticianDetailScreen.tsx').then((m) => ({
    default: m.BeauticianDetailScreen,
  })),
);
const RangavallikaDetailScreen = lazy(() =>
  import('./screens/RangavallikaDetailScreen.tsx').then((m) => ({
    default: m.RangavallikaDetailScreen,
  })),
);
const TeachersAcademyDetailScreen = lazy(() =>
  import('./screens/TeachersAcademyDetailScreen.tsx').then((m) => ({
    default: m.TeachersAcademyDetailScreen,
  })),
);
const ScienceProjectDetailScreen = lazy(() =>
  import('./screens/ScienceProjectDetailScreen.tsx').then((m) => ({
    default: m.ScienceProjectDetailScreen,
  })),
);
const FashionDesigningDetailScreen = lazy(() =>
  import('./screens/FashionDesigningDetailScreen.tsx').then((m) => ({
    default: m.FashionDesigningDetailScreen,
  })),
);
const ProgramDetailScreen = lazy(() =>
  import('./screens/ProgramDetailScreen.tsx').then((m) => ({ default: m.ProgramDetailScreen })),
);
const AnnouncementDetailScreen = lazy(() =>
  import('./screens/AnnouncementDetailScreen.tsx').then((m) => ({
    default: m.AnnouncementDetailScreen,
  })),
);

export default function App() {
  const {
    activeTab,
    activeSubView,
    activeProgramId,
    activeEventId,
    activeUpdateId,
    activeGtstAuthScreen,
    activeRoute,
    navigate,
    openProgramDetail,
    closeProgramDetail,
    openEventDetail,
    closeEventDetail,
    openUpdateDetail,
    closeUpdateDetail,
    openSubView,
    closeSubView,
    openGtstAuthScreen,
    stepBackGtstAuth,
  } = useAppRouter();

  const authState = useAuthenticatedProfile();
  const notificationsState = useNotificationsCenter();
  const gtstDashboard = useGtstStudentDashboard({
    activeGtstAuthScreen,
    openGtstAuthScreen,
  });

  const [inAppBrowserRequest, setInAppBrowserRequest] =
    useState<InAppBrowserRequest | null>(null);
  const [activeExamPortalLaunch, setActiveExamPortalLaunch] =
    useState<GtstExamPortalLaunchContext | null>(null);

  const handleOpenInAppBrowser = useCallback(
    (request: InAppBrowserRequest) => {
      // Strictly route GTST+ Student Login CTAs into internal app auth/dashboard
      // screens; allow official GTST+ PDFs to load inside InAppBrowserModal.
      if (
        request.initialView === 'gtst-student-login' ||
        request.programId === 'gtst-plus'
      ) {
        openGtstAuthScreen(gtstDashboard.isAuthenticated ? 'dashboard' : 'login');
        return;
      }
      setInAppBrowserRequest(request);
    },
    [gtstDashboard.isAuthenticated, openGtstAuthScreen],
  );

  const handleEnterExamPortal = useCallback(
    (launchContext: GtstExamPortalLaunchContext) => {
      setActiveExamPortalLaunch(launchContext);
      openGtstAuthScreen('dashboard-exam-portal');
    },
    [openGtstAuthScreen],
  );

  const handleExitExamPortal = useCallback(() => {
    setActiveExamPortalLaunch(null);
    openGtstAuthScreen('dashboard-online-exam');
    gtstDashboard.handleRefresh();
  }, [gtstDashboard, openGtstAuthScreen]);

  // Prevent bypassing eligibility/payment verification via direct /gtst/dashboard/exam-portal URL
  useEffect(() => {
    if (
      activeGtstAuthScreen === 'dashboard-exam-portal' &&
      !activeExamPortalLaunch &&
      gtstDashboard.isAuthenticated
    ) {
      openGtstAuthScreen('dashboard-online-exam');
    }
  }, [
    activeExamPortalLaunch,
    activeGtstAuthScreen,
    gtstDashboard.isAuthenticated,
    openGtstAuthScreen,
  ]);

  // Clear in-memory exam launch ticket immediately if student logs out
  useEffect(() => {
    if (!gtstDashboard.isAuthenticated && activeExamPortalLaunch) {
      setActiveExamPortalLaunch(null);
    }
  }, [activeExamPortalLaunch, gtstDashboard.isAuthenticated]);

  const handleCloseInAppBrowser = useCallback(() => {
    setInAppBrowserRequest(null);
  }, []);

  const isGtstAuthOpen = activeGtstAuthScreen !== null;
  const isGtstDashboardOpen = isGtstDashboardRoute(activeGtstAuthScreen);
  const isGtstForgotFlow =
    activeGtstAuthScreen === 'forgot-password' ||
    activeGtstAuthScreen === 'forgot-verify-otp' ||
    activeGtstAuthScreen === 'forgot-reset-password' ||
    activeGtstAuthScreen === 'forgot-success';

  const isProfileView = !isGtstAuthOpen && activeSubView === 'profile';
  const isNotificationsView = !isGtstAuthOpen && activeSubView === 'notifications';
  const isSubViewOpen = isProfileView || isNotificationsView;

  const activeProgram = useMemo(
    () =>
      activeProgramId
        ? FOUNDATION_PROGRAMS.find((item) => item.id === activeProgramId) ?? null
        : null,
    [activeProgramId],
  );

  const activeUpdate = useMemo(
    () =>
      activeUpdateId
        ? FOUNDATION_UPDATES.find((item) => item.id === activeUpdateId) ?? null
        : null,
    [activeUpdateId],
  );

  const isGtstDetail = activeProgram?.id === 'gtst-plus';
  const isBeauticianDetail = activeProgram?.id === 'beautician-training';
  const isRangavallikaFromPrograms = activeProgram?.id === 'rangavallika';
  const isRangavallikaFromEvents = activeTab === 'events' && activeEventId === 'rangavallika';
  const isRangavallikaDetail = isRangavallikaFromPrograms || isRangavallikaFromEvents;
  const isTeachersDetail = activeProgram?.id === 'teachers-academy';
  const isScienceProjectDetail = activeProgram?.id === 'science-project-program';
  const isFashionDesigningDetail = activeProgram?.id === 'fashion-designing';

  const handleOpenProgram = (program: FoundationProgram) => {
    openProgramDetail(program.id);
  };

  const gtstHeaderMap: Record<
    NonNullable<typeof activeGtstAuthScreen>,
    { title: string; subtitle: string }
  > = {
    login: {
      title: GTST_AUTH_CONFIG.browserTitle,
      subtitle: GTST_AUTH_CONFIG.subtitle,
    },
    signup: {
      title: GTST_AUTH_CONFIG.signupBrowserTitle,
      subtitle: GTST_AUTH_CONFIG.signupSubtitle,
    },
    'forgot-password': {
      title: GTST_AUTH_CONFIG.forgotHeading,
      subtitle: 'Step 1 of 3 · Enter Details',
    },
    'forgot-verify-otp': {
      title: 'Verify OTP',
      subtitle: 'Step 2 of 3 · SMS OTP Verification',
    },
    'forgot-reset-password': {
      title: 'Reset Password',
      subtitle: 'Step 3 of 3 · Create New Password',
    },
    'forgot-success': {
      title: 'Password Updated',
      subtitle: 'Return to GTST+ Student Login',
    },
    dashboard: {
      title: GTST_AUTH_CONFIG.dashboardBrowserTitle,
      subtitle: GTST_AUTH_CONFIG.dashboardProgramHeading,
    },
    'dashboard-profile': {
      title: 'Student Profile',
      subtitle: GTST_AUTH_CONFIG.dashboardProfileHeading,
    },
    'dashboard-edit-profile': {
      title: 'Edit Profile',
      subtitle: 'Update your allowed GTST+ details',
    },
    'dashboard-registration': {
      title: 'Registration',
      subtitle: GTST_AUTH_CONFIG.dashboardProgramHeading,
    },
    'dashboard-payment-status': {
      title: 'Application & Payment',
      subtitle: GTST_AUTH_CONFIG.dashboardProgramHeading,
    },
    'dashboard-hall-ticket': {
      title: 'Hall Ticket',
      subtitle: GTST_AUTH_CONFIG.dashboardProgramHeading,
    },
    'dashboard-study-materials': {
      title: 'Study Materials',
      subtitle: GTST_AUTH_CONFIG.dashboardProgramHeading,
    },
    'dashboard-online-exam': {
      title: 'Online Exam',
      subtitle: GTST_AUTH_CONFIG.dashboardProgramHeading,
    },
    'dashboard-exam-portal': {
      title: 'GTST Main Exam Portal',
      subtitle: GTST_AUTH_CONFIG.dashboardProgramHeading,
    },
    'dashboard-exam-schedule': {
      title: 'Exam Schedule',
      subtitle: GTST_AUTH_CONFIG.dashboardProgramHeading,
    },
    'dashboard-results': {
      title: 'Results',
      subtitle: GTST_AUTH_CONFIG.dashboardProgramHeading,
    },
    'dashboard-certificate': {
      title: 'Certificate',
      subtitle: GTST_AUTH_CONFIG.dashboardProgramHeading,
    },
    'dashboard-notifications': {
      title: 'GTST+ Notifications',
      subtitle: GTST_AUTH_CONFIG.dashboardProgramHeading,
    },
  };

  const gtstHeader = activeGtstAuthScreen
    ? gtstHeaderMap[activeGtstAuthScreen]
    : undefined;

  const resolvedHeaderTitle = isGtstAuthOpen
    ? gtstHeader?.title
    : isProfileView
      ? 'My Profile'
      : isNotificationsView
        ? NOTIFICATIONS_SCREEN_COPY.headerTitle
        : isGtstDetail
          ? GTST_CONTENT.shortTitle
          : isBeauticianDetail
            ? BEAUTICIAN_CONTENT.headerTitle
            : isRangavallikaDetail
              ? RANGAVALLIKA_CONTENT.headerTitle
              : isTeachersDetail
                ? TEACHERS_ACADEMY_CONTENT.headerTitle
                : isScienceProjectDetail
                  ? SCIENCE_PROJECT_CONTENT.headerTitle
                  : isFashionDesigningDetail
                    ? 'Program Details'
                    : activeProgram
                      ? activeProgram.name
                      : activeUpdate
                        ? UPDATES_SCREEN_COPY.detailHeaderTitle
                        : undefined;

  const resolvedHeaderSubtitle = isGtstAuthOpen
    ? gtstHeader?.subtitle
    : isProfileView
      ? 'Manage your account and preferences'
      : isNotificationsView
        ? NOTIFICATIONS_SCREEN_COPY.headerSubtitle
        : isGtstDetail
          ? GTST_CONTENT.editionLabel
          : isBeauticianDetail
            ? BEAUTICIAN_CONTENT.headerSubtitle
            : isRangavallikaDetail
              ? RANGAVALLIKA_CONTENT.headerSubtitle
              : isTeachersDetail
                ? TEACHERS_ACADEMY_CONTENT.headerSubtitle
                : isScienceProjectDetail
                  ? SCIENCE_PROJECT_CONTENT.headerSubtitle
                  : isFashionDesigningDetail
                    ? 'Fashion Designing'
                    : activeProgram
                      ? activeProgram.subtitle ?? activeProgram.category
                      : activeUpdate
                        ? activeUpdate.category
                        : undefined;

  const resolvedHeaderRightSlot =
    isGtstAuthOpen || isSubViewOpen
      ? undefined
      : isRangavallikaDetail ? (
          <ShareEventButton />
        ) : isTeachersDetail ? (
          <ShareProgramButton
            title={`${TEACHERS_ACADEMY_CONTENT.title} — ${TEACHERS_ACADEMY_CONTENT.subtitle}`}
            text={TEACHERS_ACADEMY_CONTENT.intro}
            ariaLabel="Share Teachers Academy program"
          />
        ) : isFashionDesigningDetail && activeProgram ? (
          <ShareProgramButton
            title={`${activeProgram.name} — ${activeProgram.subtitle ?? activeProgram.category}`}
            text={activeProgram.summary}
            ariaLabel="Share Fashion Designing program"
          />
        ) : undefined;

  const resolvedOnBack = isGtstAuthOpen
    ? stepBackGtstAuth
    : isSubViewOpen
      ? closeSubView
      : activeProgram
        ? closeProgramDetail
        : activeEventId
          ? closeEventDetail
          : activeUpdate
            ? closeUpdateDetail
            : undefined;

  const loadedStudentProfile =
    gtstDashboard.dashboardData.profile.status === 'loaded'
      ? gtstDashboard.dashboardData.profile.data
      : gtstDashboard.session?.profile ?? null;

  // Dedicated full-screen native Exam Portal screen (hides dashboard & bottom navigation)
  if (
    activeGtstAuthScreen === 'dashboard-exam-portal' &&
    gtstDashboard.isAuthenticated &&
    loadedStudentProfile &&
    activeExamPortalLaunch
  ) {
    return (
      <GtstExamPortalScreen
        profile={loadedStudentProfile}
        launchContext={activeExamPortalLaunch}
        onExitExamPortal={handleExitExamPortal}
      />
    );
  }

  return (
    <>
      <MobileAppShell
        activeTab={activeTab}
        activeRoute={activeRoute}
        headerTitle={resolvedHeaderTitle}
        headerSubtitle={resolvedHeaderSubtitle}
        showHeaderLogo={(isGtstDetail || isGtstAuthOpen) && !isSubViewOpen}
        headerCustomLogo={
          activeGtstAuthScreen === 'login' ||
          (isGtstDashboardOpen &&
            activeGtstAuthScreen !== 'dashboard-profile' &&
            activeGtstAuthScreen !== 'dashboard-registration') ? (
            <div
              className="h-9 w-9 sm:h-10 sm:w-10 rounded-full bg-white border border-[#DDEBE5] shadow-[0_6px_16px_-8px_rgba(0,77,64,0.22)] flex items-center justify-center overflow-hidden p-1 shrink-0"
              aria-label="GTST+ Official Logo"
            >
              <img
                src={GTST_AUTH_CONFIG.logoUrl}
                alt="GTST+ Official Logo"
                referrerPolicy="no-referrer"
                onError={(event) => {
                  const img = event.currentTarget;
                  if (img.dataset.fallbackApplied !== '1') {
                    img.dataset.fallbackApplied = '1';
                    img.src = GTST_AUTH_CONFIG.fallbackLogoPath;
                  }
                }}
                className="h-full w-full object-contain"
              />
            </div>
          ) : undefined
        }
        headerRightSlot={resolvedHeaderRightSlot}
        onBack={resolvedOnBack}
        onSelectTab={navigate}
        unreadNotifications={
          isGtstDashboardOpen &&
          gtstDashboard.dashboardData.notifications.status === 'loaded'
            ? gtstDashboard.dashboardData.notifications.data.filter(
                (item) => item.unread,
              ).length
            : notificationsState.unreadCount
        }
        onOpenNotifications={() =>
          isGtstDashboardOpen && gtstDashboard.isAuthenticated
            ? openGtstAuthScreen('dashboard-notifications')
            : openSubView('notifications')
        }
        onOpenProfile={() =>
          isGtstDashboardOpen && gtstDashboard.isAuthenticated
            ? openGtstAuthScreen('dashboard-profile')
            : openSubView('profile')
        }
        showProfileOnBack={
          isGtstDashboardOpen &&
          gtstDashboard.isAuthenticated &&
          activeGtstAuthScreen !== 'dashboard-profile' &&
          activeGtstAuthScreen !== 'dashboard-registration'
        }
        profilePhotoUrl={
          isGtstDashboardOpen && loadedStudentProfile
            ? loadedStudentProfile.profileImageUrl
            : authState.profile?.photoURL
        }
        profileDisplayName={
          isGtstDashboardOpen && loadedStudentProfile
            ? loadedStudentProfile.fullName
            : authState.profile?.displayName
        }
      >
        <Suspense fallback={<LoadingState variant="cards" count={3} label="Loading screen" />}>
          {activeGtstAuthScreen === 'login' ? (
            <GtstStudentLoginView
              onOpenSignUp={() => openGtstAuthScreen('signup')}
              onOpenForgotPassword={() => openGtstAuthScreen('forgot-password')}
              onLoginSuccess={gtstDashboard.handleLoginAuthenticated}
              sessionNotice={gtstDashboard.sessionNotice}
              onDismissSessionNotice={gtstDashboard.clearSessionNotice}
              onOpenDashboardPreview={
                gtstDashboard.canEnterPreviewMode
                  ? gtstDashboard.handleEnterPreviewMode
                  : undefined
              }
            />
          ) : activeGtstAuthScreen === 'signup' ? (
            <GtstSignUpView
              onOpenStudentLogin={() => openGtstAuthScreen('login')}
            />
          ) : isGtstForgotFlow ? (
            <GtstForgotPasswordView
              currentScreen={activeGtstAuthScreen}
              onChangeScreen={openGtstAuthScreen}
              onBackToLogin={() => openGtstAuthScreen('login')}
            />
          ) : isGtstDashboardOpen ? (
            gtstDashboard.isValidatingSession ? (
              <LoadingState
                variant="cards"
                count={3}
                label="Verifying student session"
              />
            ) : !gtstDashboard.isAuthenticated &&
              activeGtstAuthScreen === 'dashboard-hall-ticket' ? (
              <GtstDashboardSectionView
                section="dashboard-hall-ticket"
                isAuthenticated={false}
                profile={null}
                data={gtstDashboard.dashboardData}
                onNavigateSection={(section) => openGtstAuthScreen(section)}
                onOpenInAppResource={handleOpenInAppBrowser}
                onEnterExamPortal={handleEnterExamPortal}
                onOpenLogin={() => openGtstAuthScreen('login')}
                onUnauthorized={gtstDashboard.handleUnauthorized}
                onMarkNotificationRead={gtstDashboard.handleMarkNotificationRead}
                onRefresh={gtstDashboard.handleRefresh}
                onBackToDashboard={() => openGtstAuthScreen('dashboard')}
              />
            ) : !gtstDashboard.isAuthenticated ? (
              <LoadingState
                variant="cards"
                count={3}
                label="Verifying student session"
              />
            ) : activeGtstAuthScreen === 'dashboard' ||
              activeGtstAuthScreen === 'dashboard-profile' ? (
              <GtstStudentDashboardView
                mode={
                  activeGtstAuthScreen === 'dashboard-profile'
                    ? 'profile'
                    : 'overview'
                }
                data={gtstDashboard.dashboardData}
                isLoggingOut={gtstDashboard.isLoggingOut}
                onNavigateSection={(section) => openGtstAuthScreen(section)}
                onRefresh={gtstDashboard.handleRefresh}
                onLogout={() => void gtstDashboard.handleLogout()}
              />
            ) : activeGtstAuthScreen === 'dashboard-edit-profile' ? (
              <GtstEditProfileView
                profile={loadedStudentProfile}
                accessToken={gtstDashboard.session?.accessToken}
                onProfileUpdated={gtstDashboard.handleProfileUpdated}
                onUnauthorized={gtstDashboard.handleUnauthorized}
                onCancel={() => openGtstAuthScreen('dashboard-profile')}
              />
            ) : (
              <GtstDashboardSectionView
                section={activeGtstAuthScreen as GtstDashboardDetailSection}
                isAuthenticated={gtstDashboard.isAuthenticated}
                isPreviewMode={gtstDashboard.isPreviewMode}
                profile={loadedStudentProfile}
                accessToken={gtstDashboard.session?.accessToken}
                data={gtstDashboard.dashboardData}
                onNavigateSection={openGtstAuthScreen}
                onOpenInAppResource={handleOpenInAppBrowser}
                onEnterExamPortal={handleEnterExamPortal}
                onOpenLogin={() => openGtstAuthScreen('login')}
                onUnauthorized={gtstDashboard.handleUnauthorized}
                onMarkNotificationRead={gtstDashboard.handleMarkNotificationRead}
                onRefresh={gtstDashboard.handleRefresh}
                onBackToDashboard={() => openGtstAuthScreen('dashboard')}
              />
            )
          ) : isProfileView ? (
            <ProfileScreen authState={authState} />
          ) : isNotificationsView ? (
            <NotificationsScreen
              notificationsState={notificationsState}
              onNavigate={navigate}
              onOpenProgramDetail={openProgramDetail}
              onOpenEventDetail={openEventDetail}
              onOpenUpdateDetail={openUpdateDetail}
              onOpenProfile={() => openSubView('profile')}
            />
          ) : (
            <>
              {activeTab === 'home' && (
                <HomeScreen
                  onNavigate={navigate}
                  onSelectProgram={handleOpenProgram}
                  onOpenInAppBrowser={handleOpenInAppBrowser}
                />
              )}

              {activeTab === 'programs' &&
                (isGtstDetail ? (
                  <GtstDetailScreen
                    onNavigate={navigate}
                    onOpenInAppBrowser={handleOpenInAppBrowser}
                  />
                ) : isBeauticianDetail ? (
                  <BeauticianDetailScreen
                    onOpenInAppBrowser={handleOpenInAppBrowser}
                  />
                ) : isRangavallikaFromPrograms ? (
                  <RangavallikaDetailScreen
                    onOpenInAppBrowser={handleOpenInAppBrowser}
                  />
                ) : isTeachersDetail ? (
                  <TeachersAcademyDetailScreen
                    onNavigate={navigate}
                    onBackToPrograms={closeProgramDetail}
                  />
                ) : isScienceProjectDetail ? (
                  <ScienceProjectDetailScreen />
                ) : isFashionDesigningDetail && activeProgram ? (
                  <FashionDesigningDetailScreen
                    program={activeProgram}
                    onBack={closeProgramDetail}
                  />
                ) : activeProgram ? (
                  <ProgramDetailScreen
                    program={activeProgram}
                    onBack={closeProgramDetail}
                    onOpenInAppBrowser={handleOpenInAppBrowser}
                  />
                ) : (
                  <ProgramsScreen
                    onOpenProgramDetail={handleOpenProgram}
                    onOpenInAppBrowser={handleOpenInAppBrowser}
                  />
                ))}

              {activeTab === 'events' &&
                (isRangavallikaFromEvents ? (
                  <RangavallikaDetailScreen
                    onOpenInAppBrowser={handleOpenInAppBrowser}
                  />
                ) : (
                  <EventsScreen
                    onNavigate={navigate}
                    onOpenEventDetail={openEventDetail}
                    onOpenProgramDetail={handleOpenProgram}
                    onOpenInAppBrowser={handleOpenInAppBrowser}
                    isGtstAuthenticated={gtstDashboard.isAuthenticated}
                    onOpenGtstPortal={() =>
                      openGtstAuthScreen(
                        gtstDashboard.isAuthenticated ? 'dashboard' : 'login',
                      )
                    }
                  />
                ))}

              {activeTab === 'updates' &&
                (activeUpdate ? (
                  <AnnouncementDetailScreen
                    update={activeUpdate}
                    onBack={closeUpdateDetail}
                    onNavigate={navigate}
                  />
                ) : (
                  <UpdatesScreen
                    onNavigate={navigate}
                    onOpenUpdateDetail={openUpdateDetail}
                    onOpenProgramDetail={handleOpenProgram}
                    onOpenEventDetail={openEventDetail}
                    onOpenInAppBrowser={handleOpenInAppBrowser}
                  />
                ))}

              {activeTab === 'impact' && (
                <ImpactScreen
                  onNavigate={navigate}
                  onOpenProgramDetail={openProgramDetail}
                  onOpenEventDetail={openEventDetail}
                />
              )}

              {activeTab === 'csr' && (
                <CsrScreen
                  onNavigate={navigate}
                  onOpenProgramDetail={openProgramDetail}
                  onOpenEventDetail={openEventDetail}
                  isAuthenticated={authState.authStatus === 'authenticated'}
                />
              )}
            </>
          )}
        </Suspense>
      </MobileAppShell>

      <InAppBrowserModal
        request={inAppBrowserRequest}
        onClose={handleCloseInAppBrowser}
      />
    </>
  );
}
