import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FOUNDATION_NOTIFICATIONS,
  type NotificationRecord,
} from '../data/notifications.ts';

export type NotificationsLoadStatus = 'loading' | 'success' | 'error';

export type PushInfrastructureStatus =
  | 'not_configured'
  | 'unsupported'
  | 'ready';

export interface PushReadinessInfo {
  status: PushInfrastructureStatus;
  browserPermission: NotificationPermission | 'unsupported';
  hasServiceWorkerSupport: boolean;
  hasVapidKeyConfigured: boolean;
  hasBackendRegistrationEndpoint: boolean;
  summary: string;
}

let inFlightNotificationsRequest: Promise<NotificationRecord[]> | null = null;

/**
 * Deduplicates notification records by ID preserving the latest verified entry.
 */
function deduplicateNotifications(
  records: readonly NotificationRecord[],
): NotificationRecord[] {
  const seen = new Map<string, NotificationRecord>();
  for (const item of records) {
    if (item.id && !seen.has(item.id)) {
      seen.set(item.id, item);
    }
  }
  return Array.from(seen.values());
}

/**
 * Loads verified foundation notifications with in-flight request deduplication
 * and AbortController cancellation support.
 */
export async function fetchFoundationNotifications(
  signal?: AbortSignal,
): Promise<NotificationRecord[]> {
  if (signal?.aborted) {
    throw new DOMException('Request aborted', 'AbortError');
  }

  if (inFlightNotificationsRequest) {
    return inFlightNotificationsRequest;
  }

  inFlightNotificationsRequest = new Promise<NotificationRecord[]>(
    (resolve, reject) => {
      const handleAbort = () => {
        reject(new DOMException('Request aborted', 'AbortError'));
      };

      if (signal) {
        signal.addEventListener('abort', handleAbort, { once: true });
      }

      Promise.resolve(deduplicateNotifications(FOUNDATION_NOTIFICATIONS))
        .then((records) => {
          if (signal?.aborted) {
            handleAbort();
            return;
          }
          resolve(records);
        })
        .catch(reject)
        .finally(() => {
          if (signal) {
            signal.removeEventListener('abort', handleAbort);
          }
          inFlightNotificationsRequest = null;
        });
    },
  );

  return inFlightNotificationsRequest;
}

/**
 * Inspects actual browser and project push notification readiness without
 * prompting for permission on launch or pretending push delivery is active.
 */
export function inspectPushInfrastructure(): PushReadinessInfo {
  const hasNotificationApi =
    typeof window !== 'undefined' && 'Notification' in window;
  const hasServiceWorkerSupport =
    typeof navigator !== 'undefined' && 'serviceWorker' in navigator;
  const browserPermission: NotificationPermission | 'unsupported' =
    hasNotificationApi ? window.Notification.permission : 'unsupported';

  const hasVapidKeyConfigured = Boolean(
    import.meta.env.VITE_FIREBASE_VAPID_KEY?.trim(),
  );
  // No Give Laurels push token registration endpoint is provisioned in backend/src/app.ts
  const hasBackendRegistrationEndpoint = false;

  if (!hasNotificationApi || !hasServiceWorkerSupport) {
    return {
      status: 'unsupported',
      browserPermission,
      hasServiceWorkerSupport,
      hasVapidKeyConfigured,
      hasBackendRegistrationEndpoint,
      summary:
        'This browser environment does not support background push notifications. In-app notifications will still appear here.',
    };
  }

  if (!hasVapidKeyConfigured || !hasBackendRegistrationEndpoint) {
    return {
      status: 'not_configured',
      browserPermission,
      hasServiceWorkerSupport,
      hasVapidKeyConfigured,
      hasBackendRegistrationEndpoint,
      summary:
        'Push delivery requires a configured Firebase Cloud Messaging VAPID key, messaging service worker, and backend device-token registration endpoint.',
    };
  }

  return {
    status: 'ready',
    browserPermission,
    hasServiceWorkerSupport,
    hasVapidKeyConfigured,
    hasBackendRegistrationEndpoint,
    summary: 'Push notification infrastructure is configured.',
  };
}

export interface UseNotificationsCenterResult {
  status: NotificationsLoadStatus;
  notifications: readonly NotificationRecord[];
  unreadCount: number;
  errorMessage: string | null;
  pushInfo: PushReadinessInfo;
  reload: () => Promise<void>;
  markAsRead: (notificationId: string) => void;
  markAllAsRead: () => void;
}

/**
 * Shared Notifications Centre state hook so the header bell unread badge and
 * the Notifications Centre screen stay synchronized across all tabs.
 */
export function useNotificationsCenter(): UseNotificationsCenterResult {
  const [status, setStatus] = useState<NotificationsLoadStatus>('loading');
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const pushInfo = useMemo(() => inspectPushInfrastructure(), []);

  const reload = useCallback(async () => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setStatus('loading');
    setErrorMessage(null);

    try {
      const records = await fetchFoundationNotifications(controller.signal);
      if (controller.signal.aborted) return;
      setNotifications(records);
      setStatus('success');
    } catch (error) {
      if (controller.signal.aborted) return;
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to load notifications right now. Please try again.';
      setErrorMessage(message);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    void reload();
    return () => {
      abortControllerRef.current?.abort();
    };
  }, [reload]);

  const markAsRead = useCallback((notificationId: string) => {
    setNotifications((prev) =>
      prev.map((item) =>
        item.id === notificationId && !item.read
          ? { ...item, read: true }
          : item,
      ),
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) =>
      prev.some((item) => !item.read)
        ? prev.map((item) => (item.read ? item : { ...item, read: true }))
        : prev,
    );
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.read).length,
    [notifications],
  );

  return {
    status,
    notifications,
    unreadCount,
    errorMessage,
    pushInfo,
    reload,
    markAsRead,
    markAllAsRead,
  };
}
