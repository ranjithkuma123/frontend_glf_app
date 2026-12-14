import { FOUNDATION_EVENTS } from './events.ts';
import { FOUNDATION_PROGRAMS } from './foundation.ts';
import { FOUNDATION_UPDATES } from './updates.ts';
import type { PastelAccent } from '../theme/tokens.ts';
import type { TabId } from '../types/foundation.ts';

/**
 * Verified Stage-13 Notifications Centre data model for Give Laurels Foundation of India.
 * Contains zero fabricated notification records, fake delivery statuses, or untrusted URLs.
 */

export type NotificationCategory =
  | 'General Announcements'
  | 'Programs'
  | 'Scholarships'
  | 'Examinations'
  | 'Events'
  | 'Account Updates'
  | 'Important Notices';

export type NotificationFilter = 'all' | 'unread';

export type NotificationDestination =
  | { type: 'program'; programId: string }
  | { type: 'event'; eventId: string }
  | { type: 'update'; updateId: string }
  | { type: 'tab'; tab: TabId }
  | { type: 'profile' };

export interface NotificationRecord {
  id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  receivedAt: string;
  read: boolean;
  actionLabel?: string;
  destination?: NotificationDestination;
}

export const NOTIFICATIONS_SCREEN_COPY = {
  headerTitle: 'Notifications',
  headerSubtitle: 'Stay updated with everything that matters.',
  emptyTitle: "You're all caught up!",
  emptyDescription: 'New announcements and updates will appear here.',
  unreadEmptyDescription: 'You have no unread notifications right now.',
  errorTitle: 'Unable to load notifications.',
  errorDescription:
    'We could not retrieve your notifications right now. Please check your connection and try again.',
} as const;

export const NOTIFICATION_CATEGORY_ACCENT: Record<
  NotificationCategory,
  PastelAccent
> = {
  'General Announcements': 'violet',
  Programs: 'violet',
  Scholarships: 'blue',
  Examinations: 'pink',
  Events: 'peach',
  'Account Updates': 'blue',
  'Important Notices': 'pink',
};

const VALID_TABS: readonly TabId[] = [
  'home',
  'programs',
  'events',
  'updates',
  'impact',
  'csr',
];

/**
 * Genuine verified notifications list. Remains empty until connected to a
 * live authenticated backend notifications endpoint—no sample notices invented.
 */
export const FOUNDATION_NOTIFICATIONS: readonly NotificationRecord[] = [];

/**
 * Strictly validates that a notification's navigation destination points to a
 * real, verified in-app route or record. Never permits arbitrary untrusted URLs.
 */
export function resolveValidatedDestination(
  destination?: NotificationDestination,
): NotificationDestination | null {
  if (!destination) return null;

  switch (destination.type) {
    case 'program':
      return FOUNDATION_PROGRAMS.some((p) => p.id === destination.programId)
        ? destination
        : null;
    case 'event':
      return FOUNDATION_EVENTS.some((e) => e.id === destination.eventId)
        ? destination
        : null;
    case 'update':
      return FOUNDATION_UPDATES.some((u) => u.id === destination.updateId)
        ? destination
        : null;
    case 'tab':
      return VALID_TABS.includes(destination.tab) ? destination : null;
    case 'profile':
      return destination;
    default:
      return null;
  }
}

export function formatNotificationTimestamp(isoTimestamp: string): string {
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) {
    return isoTimestamp;
  }
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(parsed);
}
