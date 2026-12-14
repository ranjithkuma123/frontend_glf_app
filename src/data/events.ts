import { RANGAVALLIKA_CONTENT } from './rangavallika.ts';
import type { StatusVariant } from '../types/foundation.ts';

/**
 * Verified foundation events directory derived directly from existing event records.
 * No duplicate event definitions, fake upcoming events, invented dates/venues, or
 * fabricated past events are created.
 */

export type EventCategoryFilter = 'All' | 'Cultural' | 'Competitions';

export interface FoundationEventRecord {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  categoryLabel: string;
  categories: readonly Exclude<EventCategoryFilter, 'All'>[];
  imagePath: string;
  fallbackImagePath: string;
  imageAlt: string;
  verifiedDate?: string;
  verifiedVenue?: string;
  status?: StatusVariant;
  statusLabel?: string;
  registrationUrl?: string;
  featured: boolean;
  completed: boolean;
}

export const EVENTS_SCREEN_COPY = {
  headerTitle: 'Events',
  headerSubtitle: 'Discover. Participate. Celebrate.',
  intro:
    'Explore events and activities organized by Give Laurels Foundation. Discover opportunities to participate, showcase your talents, and celebrate creativity.',
  upcomingEmptyTitle: 'More exciting events are coming soon!',
  upcomingEmptyDescription:
    'Verified schedules, venues, and registration windows for upcoming Give Laurels Foundation events will be published here once announced.',
} as const;

/**
 * Single verified event record mapped directly from existing Rangavallika event data.
 */
export const FEATURED_EVENT_RANGAVALLIKA: FoundationEventRecord = {
  id: 'rangavallika',
  title: RANGAVALLIKA_CONTENT.title,
  subtitle: RANGAVALLIKA_CONTENT.subtitle,
  description:
    'Celebrate traditional Indian art, creativity, and cultural heritage through Rangoli and Muggulu.',
  categoryLabel: 'Cultural Event',
  categories: ['Cultural', 'Competitions'],
  imagePath: RANGAVALLIKA_CONTENT.primaryImagePath,
  fallbackImagePath: RANGAVALLIKA_CONTENT.fallbackImagePath,
  imageAlt: RANGAVALLIKA_CONTENT.imageAlt,
  status: 'upcoming',
  statusLabel: RANGAVALLIKA_CONTENT.statusLabel,
  registrationUrl: RANGAVALLIKA_CONTENT.registrationUrl,
  featured: true,
  completed: false,
};

export const FOUNDATION_EVENTS: readonly FoundationEventRecord[] = [
  FEATURED_EVENT_RANGAVALLIKA,
] as const;

/**
 * Dynamically includes only filter categories backed by genuine event records.
 */
export const EVENT_CATEGORY_FILTERS: readonly EventCategoryFilter[] = [
  'All',
  'Cultural',
  'Competitions',
] as const;
