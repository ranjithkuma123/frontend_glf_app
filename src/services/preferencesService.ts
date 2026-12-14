import { useCallback, useEffect, useState } from 'react';

const PREFERENCES_STORAGE_KEY = 'glf_app_preferences_v1';
const PREFERENCES_EVENT = 'glf-preferences-changed';

export interface AppPreferences {
  showNotificationIndicator: boolean;
}

const DEFAULT_PREFERENCES: AppPreferences = {
  showNotificationIndicator: true,
};

function readStoredPreferences(): AppPreferences {
  if (typeof window === 'undefined') return DEFAULT_PREFERENCES;
  try {
    const raw = window.localStorage.getItem(PREFERENCES_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<AppPreferences>;
    return {
      showNotificationIndicator:
        typeof parsed.showNotificationIndicator === 'boolean'
          ? parsed.showNotificationIndicator
          : DEFAULT_PREFERENCES.showNotificationIndicator,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function saveAppPreferences(next: AppPreferences): AppPreferences {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new CustomEvent(PREFERENCES_EVENT, { detail: next }));
    } catch {
      // Storage unavailable (private browsing / quota); keep in-memory state
    }
  }
  return next;
}

/**
 * Clears transient session-only keys on logout without touching unrelated
 * user preferences or foundation content caches.
 */
export function clearLocalAuthSessionArtifacts(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem('glf_auth_redirect');
    window.sessionStorage.removeItem('glf_profile_cache');
  } catch {
    // Ignore storage access restrictions
  }
}

/**
 * Reactive hook backed by localStorage so preference toggles immediately save
 * and apply across the mobile app shell.
 */
export function useAppPreferences(): {
  preferences: AppPreferences;
  setShowNotificationIndicator: (enabled: boolean) => void;
} {
  const [preferences, setPreferences] = useState<AppPreferences>(() =>
    readStoredPreferences(),
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleCustomSync = (event: Event) => {
      const detail = (event as CustomEvent<AppPreferences>).detail;
      if (detail) {
        setPreferences(detail);
      } else {
        setPreferences(readStoredPreferences());
      }
    };

    const handleStorageSync = (event: StorageEvent) => {
      if (event.key === PREFERENCES_STORAGE_KEY) {
        setPreferences(readStoredPreferences());
      }
    };

    window.addEventListener(PREFERENCES_EVENT, handleCustomSync);
    window.addEventListener('storage', handleStorageSync);
    return () => {
      window.removeEventListener(PREFERENCES_EVENT, handleCustomSync);
      window.removeEventListener('storage', handleStorageSync);
    };
  }, []);

  const setShowNotificationIndicator = useCallback((enabled: boolean) => {
    setPreferences((prev) => {
      const next: AppPreferences = {
        ...prev,
        showNotificationIndicator: enabled,
      };
      return saveAppPreferences(next);
    });
  }, []);

  return {
    preferences,
    setShowNotificationIndicator,
  };
}
