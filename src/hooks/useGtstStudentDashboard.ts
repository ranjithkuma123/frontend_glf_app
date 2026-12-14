import { useCallback, useEffect, useRef, useState } from 'react';
import type { GtstDashboardDataBundle } from '../components/gtst/GtstStudentDashboardView.tsx';
import {
  fetchGtstCertificates,
  fetchGtstExamSchedule,
  fetchGtstHallTicket,
  fetchGtstOnlineExamStatus,
  fetchGtstRegistrationStatus,
  fetchGtstResults,
  fetchGtstStudentNotifications,
  fetchGtstStudentProfile,
  fetchGtstStudyMaterials,
  filterStudyMaterialsForStudentClass,
  logoutGtstStudentSession,
  normalizeStudentAnnouncements,
  parseBackendStudentProfile,
  validateGtstStudentSession,
  type GtstAuthenticatedSession,
  type GtstResourceOutcome,
  type GtstStudentProfile,
} from '../services/gtstDashboardService.ts';
import {
  createGtstPreviewDashboardData,
  createGtstPreviewSession,
  isGtstPreviewModeAvailable,
} from '../data/gtstPreviewFixture.ts';
import type { GtstAuthScreen } from '../types/foundation.ts';
import { isGtstDashboardRoute } from '../navigation/useAppRouter.ts';

function initialPending<T>(label: string): GtstResourceOutcome<T> {
  return {
    status: 'pending_backend',
    message: `${label} is loading from the backend.`,
  };
}

function createInitialDataBundle(): GtstDashboardDataBundle {
  return {
    loading: false,
    profile: initialPending('Student Profile'),
    registrationStatus: initialPending('Registration & Payment Status'),
    hallTicket: initialPending('Hall Ticket'),
    studyMaterials: initialPending('Study Materials'),
    examSchedule: initialPending('Exam Schedule'),
    onlineExam: initialPending('Online Exam'),
    results: initialPending('Results'),
    certificates: initialPending('Certificates'),
    notifications: initialPending('Notifications'),
  };
}

export interface UseGtstStudentDashboardOptions {
  activeGtstAuthScreen: GtstAuthScreen | null;
  openGtstAuthScreen: (screen: GtstAuthScreen) => void;
}

export function useGtstStudentDashboard({
  activeGtstAuthScreen,
  openGtstAuthScreen,
}: UseGtstStudentDashboardOptions) {
  const previewAvailable = isGtstPreviewModeAvailable();
  const [isPreviewMode, setIsPreviewMode] = useState<boolean>(previewAvailable);
  const [session, setSession] = useState<GtstAuthenticatedSession | null>(() =>
    previewAvailable ? createGtstPreviewSession() : null,
  );
  const [isValidatingSession, setIsValidatingSession] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);
  const [dashboardData, setDashboardData] = useState<GtstDashboardDataBundle>(() =>
    previewAvailable ? createGtstPreviewDashboardData() : createInitialDataBundle(),
  );

  const sessionValidationInFlightRef = useRef(false);

  const clearSessionAndRedirectToLogin = useCallback(
    (notice?: string) => {
      setIsPreviewMode(false);
      setSession(null);
      setDashboardData(createInitialDataBundle());
      if (notice) {
        setSessionNotice(notice);
      }
      openGtstAuthScreen('login');
    },
    [openGtstAuthScreen],
  );

  const refreshDashboardData = useCallback(
    async (activeSession: GtstAuthenticatedSession | null) => {
      if (!activeSession) return;

      setDashboardData((prev) => ({
        ...prev,
        loading: true,
        profile:
          activeSession.profile && prev.profile.status !== 'loaded'
            ? { status: 'loaded', data: activeSession.profile }
            : prev.profile,
      }));

      const knownRegistrationId = activeSession.profile?.registrationId;
      const knownStudentClass = activeSession.profile?.studentClass;

      const [
        profileRes,
        regRes,
        hallRes,
        materialsRes,
        scheduleRes,
        onlineExamRes,
        resultsRes,
        certsRes,
        notifsRes,
      ] = await Promise.all([
        fetchGtstStudentProfile({ accessToken: activeSession.accessToken }),
        fetchGtstRegistrationStatus({ accessToken: activeSession.accessToken }),
        fetchGtstHallTicket({
          accessToken: activeSession.accessToken,
          expectedRegistrationId: knownRegistrationId,
        }),
        fetchGtstStudyMaterials({
          accessToken: activeSession.accessToken,
          studentClass: knownStudentClass,
        }),
        fetchGtstExamSchedule({ accessToken: activeSession.accessToken }),
        fetchGtstOnlineExamStatus({ accessToken: activeSession.accessToken }),
        fetchGtstResults({
          accessToken: activeSession.accessToken,
          expectedRegistrationId: knownRegistrationId,
        }),
        fetchGtstCertificates({
          accessToken: activeSession.accessToken,
          expectedRegistrationId: knownRegistrationId,
        }),
        fetchGtstStudentNotifications({ accessToken: activeSession.accessToken }),
      ]);

      const allResponses = [
        profileRes,
        regRes,
        hallRes,
        materialsRes,
        scheduleRes,
        onlineExamRes,
        resultsRes,
        certsRes,
        notifsRes,
      ];

      if (allResponses.some((r) => r.status === 'unauthorized')) {
        clearSessionAndRedirectToLogin(
          'Your session has expired. Please log in again.',
        );
        return;
      }

      const resolvedProfile: GtstResourceOutcome<GtstStudentProfile> =
        profileRes.status === 'loaded'
          ? profileRes
          : activeSession.profile
            ? { status: 'loaded', data: activeSession.profile }
            : profileRes;

      const activeStudentClass =
        resolvedProfile.status === 'loaded'
          ? resolvedProfile.data.studentClass
          : knownStudentClass;

      // Re-scope study materials once fresh profile class is confirmed
      const scopedMaterials =
        materialsRes.status === 'loaded' && activeStudentClass
          ? (() => {
              const filtered = filterStudyMaterialsForStudentClass(
                materialsRes.data,
                activeStudentClass,
              );
              return filtered.length > 0
                ? ({ status: 'loaded', data: filtered } as const)
                : ({
                    status: 'empty',
                    message:
                      'No study materials have been published for your class yet.',
                  } as const);
            })()
          : materialsRes;

      // Filter out Hall Ticket Released announcements if hall ticket is not yet available
      const hallTicketAvailable =
        hallRes.status === 'loaded' &&
        hallRes.data.eligible &&
        hallRes.data.available;
      const gatedNotifs =
        notifsRes.status === 'loaded'
          ? (() => {
              const filtered = normalizeStudentAnnouncements(
                notifsRes.data,
                new Date(),
                { hallTicketAvailable },
              );
              return filtered.length > 0
                ? ({ status: 'loaded', data: filtered } as const)
                : ({
                    status: 'empty',
                    message: 'No active GTST+ announcements at this time.',
                  } as const);
            })()
          : notifsRes;

      if (profileRes.status === 'loaded') {
        setSession((prev) =>
          prev ? { ...prev, profile: profileRes.data } : prev,
        );
      }

      setDashboardData({
        loading: false,
        profile: resolvedProfile,
        registrationStatus: regRes,
        hallTicket: hallRes,
        studyMaterials: scopedMaterials,
        examSchedule: scheduleRes,
        onlineExam: onlineExamRes,
        results: resultsRes,
        certificates: certsRes,
        notifications: gatedNotifs,
      });
    },
    [clearSessionAndRedirectToLogin],
  );

  // Protect all /gtst/dashboard* routes: restore session ONLY via backend validation,
  // never via frontend-only flags. For /gtst/dashboard/hall-ticket when unauthenticated,
  // allow the dedicated "Hall Ticket unavailable — Student authentication required" view.
  useEffect(() => {
    if (!isGtstDashboardRoute(activeGtstAuthScreen)) return;
    if (session) return;
    if (sessionValidationInFlightRef.current) return;

    sessionValidationInFlightRef.current = true;
    setIsValidatingSession(true);

    void validateGtstStudentSession()
      .then((result) => {
        if (result.status === 'valid') {
          setSession(result.session);
          setSessionNotice(null);
          void refreshDashboardData(result.session);
        } else if (activeGtstAuthScreen !== 'dashboard-hall-ticket') {
          clearSessionAndRedirectToLogin(
            result.status === 'unauthenticated'
              ? result.message
              : 'Please log in with your GTST+ student credentials to access your dashboard.',
          );
        }
      })
      .finally(() => {
        sessionValidationInFlightRef.current = false;
        setIsValidatingSession(false);
      });
  }, [
    activeGtstAuthScreen,
    clearSessionAndRedirectToLogin,
    refreshDashboardData,
    session,
  ]);

  const handleLoginAuthenticated = useCallback(
    (payload: { accessToken?: string; rawProfilePayload?: unknown }) => {
      const parsedProfile = parseBackendStudentProfile(
        payload.rawProfilePayload,
      );
      const nextSession: GtstAuthenticatedSession = {
        authenticatedAt: new Date().toISOString(),
        accessToken: payload.accessToken,
        profile: parsedProfile,
      };
      setSession(nextSession);
      setSessionNotice(null);
      openGtstAuthScreen('dashboard');
      void refreshDashboardData(nextSession);
    },
    [openGtstAuthScreen, refreshDashboardData],
  );

  const handleProfileUpdated = useCallback(
    (updatedProfile: GtstStudentProfile | null) => {
      if (updatedProfile) {
        setSession((prev) =>
          prev ? { ...prev, profile: updatedProfile } : prev,
        );
        setDashboardData((prev) => ({
          ...prev,
          profile: { status: 'loaded', data: updatedProfile },
        }));
      }
      if (session) {
        void refreshDashboardData(
          updatedProfile ? { ...session, profile: updatedProfile } : session,
        );
      }
      openGtstAuthScreen('dashboard-profile');
    },
    [openGtstAuthScreen, refreshDashboardData, session],
  );

  const handleMarkNotificationRead = useCallback((id: string) => {
    setDashboardData((prev) => {
      if (prev.notifications.status !== 'loaded') return prev;
      return {
        ...prev,
        notifications: {
          status: 'loaded',
          data: prev.notifications.data.map((item) =>
            item.id === id ? { ...item, unread: false } : item,
          ),
        },
      };
    });
  }, []);

  const handleLogout = useCallback(async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      if (!isPreviewMode) {
        await logoutGtstStudentSession({ accessToken: session?.accessToken });
      }
    } finally {
      setIsLoggingOut(false);
      clearSessionAndRedirectToLogin('You have been logged out securely.');
    }
  }, [clearSessionAndRedirectToLogin, isLoggingOut, isPreviewMode, session?.accessToken]);

  const handleEnterPreviewMode = useCallback(() => {
    if (!isGtstPreviewModeAvailable()) return;
    const previewSession = createGtstPreviewSession();
    setIsPreviewMode(true);
    setSession(previewSession);
    setSessionNotice(null);
    setDashboardData(createGtstPreviewDashboardData());
    openGtstAuthScreen('dashboard');
  }, [openGtstAuthScreen]);

  const handleRefresh = useCallback(() => {
    if (isPreviewMode) {
      setDashboardData(createGtstPreviewDashboardData());
      return;
    }
    void refreshDashboardData(session);
  }, [isPreviewMode, refreshDashboardData, session]);

  return {
    session,
    isAuthenticated: session !== null,
    isPreviewMode,
    canEnterPreviewMode: isGtstPreviewModeAvailable(),
    isValidatingSession,
    isLoggingOut,
    sessionNotice,
    clearSessionNotice: () => setSessionNotice(null),
    dashboardData,
    handleLoginAuthenticated,
    handleEnterPreviewMode,
    handleProfileUpdated,
    handleMarkNotificationRead,
    handleLogout,
    handleRefresh,
    handleUnauthorized: () =>
      clearSessionAndRedirectToLogin(
        'Your session has expired. Please log in again.',
      ),
  };
}
