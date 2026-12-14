import { useCallback, useEffect, useRef, useState } from 'react';
import { FOUNDATION_EVENTS } from '../data/events.ts';
import { FOUNDATION_PROGRAMS } from '../data/foundation.ts';
import { FOUNDATION_UPDATES } from '../data/updates.ts';
import type {
  GtstAuthScreen,
  RouteDefinition,
  SubViewId,
  TabId,
} from '../types/foundation.ts';
import { resolveTabFromLocation, ROUTE_MAP } from './routes.ts';

export const GTST_AUTH_PATHS: Record<GtstAuthScreen, string> = {
  login: '/gtst/login',
  signup: '/gtst/signup',
  'forgot-password': '/gtst/forgot-password',
  'forgot-verify-otp': '/gtst/forgot-password/verify-otp',
  'forgot-reset-password': '/gtst/forgot-password/reset-password',
  'forgot-success': '/gtst/forgot-password/success',
  dashboard: '/gtst/dashboard',
  'dashboard-profile': '/gtst/dashboard/profile',
  'dashboard-edit-profile': '/gtst/dashboard/edit-profile',
  'dashboard-registration': '/gtst/dashboard/registration',
  'dashboard-payment-status': '/gtst/dashboard/payment-status',
  'dashboard-hall-ticket': '/gtst/dashboard/hall-ticket',
  'dashboard-study-materials': '/gtst/dashboard/study-materials',
  'dashboard-online-exam': '/gtst/dashboard/online-exam',
  'dashboard-exam-portal': '/gtst/dashboard/exam-portal',
  'dashboard-exam-schedule': '/gtst/dashboard/exam-schedule',
  'dashboard-results': '/gtst/dashboard/results',
  'dashboard-certificate': '/gtst/dashboard/certificate',
  'dashboard-notifications': '/gtst/dashboard/notifications',
};

export function isGtstDashboardRoute(
  screen: GtstAuthScreen | null,
): boolean {
  return screen !== null && screen.startsWith('dashboard');
}

interface CapacitorAppPluginLike {
  addListener?: (
    eventName: 'backButton',
    listenerFunc: (data: { canGoBack?: boolean }) => void,
  ) => Promise<{ remove: () => Promise<void> }> | { remove: () => void };
}

interface CapacitorWindowLike extends Window {
  Capacitor?: {
    Plugins?: {
      App?: CapacitorAppPluginLike;
    };
  };
}

export interface AppRouterState {
  activeTab: TabId;
  activeSubView: SubViewId | null;
  activeProgramId: string | null;
  activeEventId: string | null;
  activeUpdateId: string | null;
  activeGtstAuthScreen: GtstAuthScreen | null;
  activeRoute: RouteDefinition;
  navigate: (tab: TabId) => void;
  openProgramDetail: (programId: string) => void;
  closeProgramDetail: () => void;
  openEventDetail: (eventId: string) => void;
  closeEventDetail: () => void;
  openUpdateDetail: (updateId: string) => void;
  closeUpdateDetail: () => void;
  openSubView: (view: SubViewId) => void;
  closeSubView: () => void;
  openGtstAuthScreen: (screen: GtstAuthScreen) => void;
  stepBackGtstAuth: () => void;
  closeGtstAuth: () => void;
}

function getNormalizedSegments(pathname: string, hash: string): string[] {
  const cleanHash = hash.replace(/^#\/?/, '').trim().toLowerCase();
  const cleanPath = pathname.replace(/^\/+/, '').trim().toLowerCase();
  const raw = cleanHash || cleanPath;
  return raw ? raw.split('/').filter(Boolean) : [];
}

export function resolveGtstAuthScreenFromLocation(
  pathname: string,
  hash: string,
): GtstAuthScreen | null {
  const segments = getNormalizedSegments(pathname, hash);
  if (segments[0] !== 'gtst') return null;

  if (segments[1] === 'login') return 'login';
  if (segments[1] === 'signup') return 'signup';
  if (segments[1] === 'forgot-password') {
    if (segments[2] === 'verify-otp') return 'forgot-verify-otp';
    if (segments[2] === 'reset-password') return 'forgot-reset-password';
    if (segments[2] === 'success') return 'forgot-success';
    return 'forgot-password';
  }
  if (segments[1] === 'dashboard') {
    // Strictly allow only known internal dashboard section names — never accept
    // student IDs or registration numbers from URL paths (prevents IDOR tampering).
    switch (segments[2]) {
      case 'profile':
        return 'dashboard-profile';
      case 'edit-profile':
        return 'dashboard-edit-profile';
      case 'registration':
        return 'dashboard-registration';
      case 'payment-status':
        return 'dashboard-payment-status';
      case 'hall-ticket':
        return 'dashboard-hall-ticket';
      case 'study-materials':
        return 'dashboard-study-materials';
      case 'online-exam':
        return 'dashboard-online-exam';
      case 'exam-portal':
        return 'dashboard-exam-portal';
      case 'exam-schedule':
        return 'dashboard-exam-schedule';
      case 'results':
        return 'dashboard-results';
      case 'certificate':
        return 'dashboard-certificate';
      case 'notifications':
        return 'dashboard-notifications';
      default:
        return 'dashboard';
    }
  }
  return null;
}

/**
 * Computes the deterministic previous internal screen when pressing Back inside
 * the GTST+ authentication & dashboard flow (ensuring Android hardware back
 * always steps cleanly between internal screens without leaving the app).
 */
export function resolvePreviousGtstAuthScreen(
  current: GtstAuthScreen,
): GtstAuthScreen | null {
  switch (current) {
    case 'forgot-success':
      return 'login';
    case 'forgot-reset-password':
      return 'forgot-verify-otp';
    case 'forgot-verify-otp':
      return 'forgot-password';
    case 'forgot-password':
      return 'login';
    case 'signup':
      return 'login';
    case 'dashboard-edit-profile':
      return 'dashboard-profile';
    case 'dashboard-exam-portal':
      return 'dashboard-online-exam';
    case 'dashboard-profile':
    case 'dashboard-registration':
    case 'dashboard-payment-status':
    case 'dashboard-hall-ticket':
    case 'dashboard-study-materials':
    case 'dashboard-online-exam':
    case 'dashboard-exam-schedule':
    case 'dashboard-results':
    case 'dashboard-certificate':
    case 'dashboard-notifications':
      return 'dashboard';
    case 'dashboard':
    case 'login':
      return null;
  }
}

function resolveSubViewFromLocation(
  pathname: string,
  hash: string,
): SubViewId | null {
  const segments = getNormalizedSegments(pathname, hash);
  if (segments[0] === 'profile') return 'profile';
  if (segments[0] === 'notifications') return 'notifications';
  return segments[0] === 'about' ? 'about' : null;
}

function resolveProgramIdFromLocation(
  pathname: string,
  hash: string,
): string | null {
  const segments = getNormalizedSegments(pathname, hash);
  if (segments[0] === 'programs' && segments[1]) {
    const matched = FOUNDATION_PROGRAMS.find((p) => p.id === segments[1]);
    return matched ? matched.id : null;
  }
  return null;
}

function resolveEventIdFromLocation(
  pathname: string,
  hash: string,
): string | null {
  const segments = getNormalizedSegments(pathname, hash);
  if (segments[0] === 'events' && segments[1]) {
    const matched = FOUNDATION_EVENTS.find((e) => e.id === segments[1]);
    return matched ? matched.id : null;
  }
  return null;
}

function resolveUpdateIdFromLocation(
  pathname: string,
  hash: string,
): string | null {
  const segments = getNormalizedSegments(pathname, hash);
  if (segments[0] === 'updates' && segments[1]) {
    const matched = FOUNDATION_UPDATES.find((u) => u.id === segments[1]);
    return matched ? matched.id : null;
  }
  return null;
}

/**
 * Lightweight, zero-dependency client router synchronized with browser history
 * and Capacitor Android hardware back navigation.
 *
 * Preserves the exact six bottom-tab routes while supporting deep-linked program
 * detail routes (/programs/:id), event detail routes (/events/:id), announcement
 * detail routes (/updates/:id), /profile, /notifications, and 100% internal
 * GTST+ authentication screens (/gtst/login, /gtst/signup, /gtst/forgot-password,
 * /gtst/forgot-password/verify-otp, /gtst/forgot-password/reset-password,
 * /gtst/forgot-password/success).
 */
export function useAppRouter(): AppRouterState {
  const [activeTab, setActiveTab] = useState<TabId>(() => {
    if (typeof window === 'undefined') return 'home';
    return resolveTabFromLocation(window.location.pathname, window.location.hash);
  });

  const [activeSubView, setActiveSubView] = useState<SubViewId | null>(() => {
    if (typeof window === 'undefined') return null;
    return resolveSubViewFromLocation(
      window.location.pathname,
      window.location.hash,
    );
  });

  const [activeProgramId, setActiveProgramId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return resolveProgramIdFromLocation(
      window.location.pathname,
      window.location.hash,
    );
  });

  const [activeEventId, setActiveEventId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return resolveEventIdFromLocation(
      window.location.pathname,
      window.location.hash,
    );
  });

  const [activeUpdateId, setActiveUpdateId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return resolveUpdateIdFromLocation(
      window.location.pathname,
      window.location.hash,
    );
  });

  const [activeGtstAuthScreen, setActiveGtstAuthScreen] =
    useState<GtstAuthScreen | null>(() => {
      if (typeof window === 'undefined') return null;
      return resolveGtstAuthScreenFromLocation(
        window.location.pathname,
        window.location.hash,
      );
    });

  // Remember the internal app path before entering GTST+ auth so closing returns cleanly
  const returnPathRef = useRef<string>('/home');

  useEffect(() => {
    const syncFromWindow = () => {
      const gtstScreen = resolveGtstAuthScreenFromLocation(
        window.location.pathname,
        window.location.hash,
      );
      setActiveGtstAuthScreen(gtstScreen);
      if (gtstScreen) {
        return;
      }

      const subView = resolveSubViewFromLocation(
        window.location.pathname,
        window.location.hash,
      );
      const programId = resolveProgramIdFromLocation(
        window.location.pathname,
        window.location.hash,
      );
      const eventId = resolveEventIdFromLocation(
        window.location.pathname,
        window.location.hash,
      );
      const updateId = resolveUpdateIdFromLocation(
        window.location.pathname,
        window.location.hash,
      );

      setActiveSubView(subView);
      setActiveProgramId(programId);
      setActiveEventId(eventId);
      setActiveUpdateId(updateId);

      if (programId) {
        setActiveTab('programs');
      } else if (eventId) {
        setActiveTab('events');
      } else if (updateId) {
        setActiveTab('updates');
      } else if (!subView) {
        setActiveTab(
          resolveTabFromLocation(window.location.pathname, window.location.hash),
        );
      }
    };

    window.addEventListener('popstate', syncFromWindow);
    window.addEventListener('hashchange', syncFromWindow);

    return () => {
      window.removeEventListener('popstate', syncFromWindow);
      window.removeEventListener('hashchange', syncFromWindow);
    };
  }, []);

  const navigate = useCallback((nextTab: TabId) => {
    const targetRoute = ROUTE_MAP[nextTab];
    setActiveGtstAuthScreen(null);
    setActiveSubView(null);
    setActiveProgramId(null);
    setActiveEventId(null);
    setActiveUpdateId(null);
    setActiveTab(nextTab);

    if (typeof window !== 'undefined') {
      if (window.location.pathname !== targetRoute.path) {
        window.history.pushState({ tab: nextTab }, '', targetRoute.path);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const openProgramDetail = useCallback((programId: string) => {
    setActiveGtstAuthScreen(null);
    setActiveSubView(null);
    setActiveEventId(null);
    setActiveUpdateId(null);
    setActiveTab('programs');
    setActiveProgramId(programId);

    if (typeof window !== 'undefined') {
      const targetPath = `/programs/${programId}`;
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ tab: 'programs', programId }, '', targetPath);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const closeProgramDetail = useCallback(() => {
    setActiveProgramId(null);
    if (typeof window !== 'undefined') {
      if (window.location.pathname !== '/programs') {
        window.history.pushState({ tab: 'programs' }, '', '/programs');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const openEventDetail = useCallback((eventId: string) => {
    setActiveGtstAuthScreen(null);
    setActiveSubView(null);
    setActiveProgramId(null);
    setActiveUpdateId(null);
    setActiveTab('events');
    setActiveEventId(eventId);

    if (typeof window !== 'undefined') {
      const targetPath = `/events/${eventId}`;
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ tab: 'events', eventId }, '', targetPath);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const closeEventDetail = useCallback(() => {
    setActiveEventId(null);
    if (typeof window !== 'undefined') {
      if (window.location.pathname !== '/events') {
        window.history.pushState({ tab: 'events' }, '', '/events');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const openUpdateDetail = useCallback((updateId: string) => {
    setActiveGtstAuthScreen(null);
    setActiveSubView(null);
    setActiveProgramId(null);
    setActiveEventId(null);
    setActiveTab('updates');
    setActiveUpdateId(updateId);

    if (typeof window !== 'undefined') {
      const targetPath = `/updates/${updateId}`;
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ tab: 'updates', updateId }, '', targetPath);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const closeUpdateDetail = useCallback(() => {
    setActiveUpdateId(null);
    if (typeof window !== 'undefined') {
      if (window.location.pathname !== '/updates') {
        window.history.pushState({ tab: 'updates' }, '', '/updates');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const openSubView = useCallback((view: SubViewId) => {
    setActiveGtstAuthScreen(null);
    setActiveSubView(view);
    setActiveProgramId(null);
    setActiveEventId(null);
    setActiveUpdateId(null);
    if (typeof window !== 'undefined') {
      const targetPath = `/${view}`;
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ subView: view }, '', targetPath);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const closeSubView = useCallback(() => {
    setActiveSubView(null);
    if (typeof window !== 'undefined') {
      const targetPath = ROUTE_MAP[activeTab].path;
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ tab: activeTab }, '', targetPath);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [activeTab]);

  const openGtstAuthScreen = useCallback(
    (screen: GtstAuthScreen) => {
      if (typeof window !== 'undefined' && !activeGtstAuthScreen) {
        const currentPath = window.location.pathname;
        if (!currentPath.startsWith('/gtst/')) {
          returnPathRef.current = currentPath || ROUTE_MAP[activeTab].path;
        }
      }

      setActiveGtstAuthScreen(screen);

      if (typeof window !== 'undefined') {
        const targetPath = GTST_AUTH_PATHS[screen];
        if (window.location.pathname !== targetPath) {
          window.history.pushState({ gtstAuthScreen: screen }, '', targetPath);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [activeGtstAuthScreen, activeTab],
  );

  const closeGtstAuth = useCallback(() => {
    setActiveGtstAuthScreen(null);

    if (typeof window !== 'undefined') {
      const fallbackPath = activeProgramId
        ? `/programs/${activeProgramId}`
        : activeEventId
          ? `/events/${activeEventId}`
          : activeUpdateId
            ? `/updates/${activeUpdateId}`
            : activeSubView
              ? `/${activeSubView}`
              : returnPathRef.current && !returnPathRef.current.startsWith('/gtst/')
                ? returnPathRef.current
                : ROUTE_MAP[activeTab].path;

      if (window.location.pathname !== fallbackPath) {
        window.history.pushState({ tab: activeTab }, '', fallbackPath);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [activeEventId, activeProgramId, activeSubView, activeTab, activeUpdateId]);

  const stepBackGtstAuth = useCallback(() => {
    if (!activeGtstAuthScreen) return;
    const previousScreen = resolvePreviousGtstAuthScreen(activeGtstAuthScreen);
    if (previousScreen) {
      openGtstAuthScreen(previousScreen);
    } else {
      closeGtstAuth();
    }
  }, [activeGtstAuthScreen, closeGtstAuth, openGtstAuthScreen]);

  // Global Android hardware back button handling (Capacitor + Cordova) inside the single WebView
  useEffect(() => {
    const handleHardwareBack = () => {
      // Yield if a secondary overlay modal (e.g. Beautician/ISO modal) is open
      if (
        typeof document !== 'undefined' &&
        document.querySelector('[data-inapp-modal-open="true"]')
      ) {
        return;
      }

      if (activeGtstAuthScreen) {
        stepBackGtstAuth();
        return;
      }
      if (activeSubView) {
        closeSubView();
        return;
      }
      if (activeProgramId) {
        closeProgramDetail();
        return;
      }
      if (activeEventId) {
        closeEventDetail();
        return;
      }
      if (activeUpdateId) {
        closeUpdateDetail();
        return;
      }
      if (activeTab !== 'home') {
        navigate('home');
      }
    };

    const handleCordovaBack = (event: Event) => {
      event.preventDefault();
      handleHardwareBack();
    };

    document.addEventListener('backbutton', handleCordovaBack);

    let capacitorHandle: { remove: () => void | Promise<void> } | null = null;
    const capApp = (window as CapacitorWindowLike).Capacitor?.Plugins?.App;
    if (capApp?.addListener) {
      const maybePromise = capApp.addListener('backButton', () => {
        handleHardwareBack();
      });
      if (maybePromise && 'then' in maybePromise) {
        void maybePromise.then((handle) => {
          capacitorHandle = handle;
        });
      } else if (maybePromise) {
        capacitorHandle = maybePromise;
      }
    }

    return () => {
      document.removeEventListener('backbutton', handleCordovaBack);
      if (capacitorHandle) {
        void capacitorHandle.remove();
      }
    };
  }, [
    activeEventId,
    activeGtstAuthScreen,
    activeProgramId,
    activeSubView,
    activeTab,
    activeUpdateId,
    closeEventDetail,
    closeProgramDetail,
    closeSubView,
    closeUpdateDetail,
    navigate,
    stepBackGtstAuth,
  ]);

  return {
    activeTab,
    activeSubView,
    activeProgramId,
    activeEventId,
    activeUpdateId,
    activeGtstAuthScreen,
    activeRoute: ROUTE_MAP[activeTab],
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
    closeGtstAuth,
  };
}
