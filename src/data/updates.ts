import type { PastelAccent } from '../theme/tokens.ts';
import type { TabId } from '../types/foundation.ts';

/**
 * Verified Updates & Announcements data model for Give Laurels Foundation of India.
 * Contains zero fabricated announcements, deadlines, exam dates, or results.
 */

export type UpdateCategory =
  | 'General Announcement'
  | 'Programs'
  | 'Scholarships'
  | 'Examinations'
  | 'Events'
  | 'Education'
  | 'Foundation News';

export type UpdateFilterChip =
  | 'All'
  | 'General'
  | 'Programs'
  | 'Events'
  | 'Education'
  | 'Important';

export interface FoundationUpdateRecord {
  id: string;
  title: string;
  summary: string;
  content: readonly string[];
  category: UpdateCategory;
  publishedAt?: string;
  imageUrl?: string;
  imageAlt?: string;
  featured?: boolean;
  important?: boolean;
  isNew?: boolean;
  externalActionUrl?: string;
  externalActionLabel?: string;
  internalTargetTab?: TabId;
  internalTargetLabel?: string;
}

export const UPDATES_SCREEN_COPY = {
  headerTitle: 'Updates',
  headerSubtitle: 'Stay informed. Stay connected.',
  detailHeaderTitle: 'Announcement',
  intro:
    'Get the latest announcements, important notices, program updates, and opportunities from Give Laurels Foundation.',
  emptyTitle: 'No updates available right now.',
  emptyDescription:
    'Official announcements, examination notices, scholarship updates, and program opportunities from Give Laurels Foundation will appear here once published.',
} as const;

export const UPDATE_CATEGORY_ACCENT: Record<UpdateCategory, PastelAccent> = {
  'General Announcement': 'violet',
  Programs: 'violet',
  Scholarships: 'blue',
  Examinations: 'pink',
  Events: 'pink',
  Education: 'blue',
  'Foundation News': 'violet',
};

/**
 * Genuine verified announcements list. Remains empty until connected to
 * verified backend announcements—no placeholder notices are invented.
 */
export const FOUNDATION_UPDATES: readonly FoundationUpdateRecord[] = [];

export function matchesUpdateFilter(
  update: FoundationUpdateRecord,
  filter: UpdateFilterChip,
): boolean {
  if (filter === 'All') return true;
  if (filter === 'Important') return Boolean(update.important);
  if (filter === 'General') {
    return (
      update.category === 'General Announcement' ||
      update.category === 'Foundation News'
    );
  }
  if (filter === 'Programs') {
    return (
      update.category === 'Programs' || update.category === 'Scholarships'
    );
  }
  if (filter === 'Events') return update.category === 'Events';
  if (filter === 'Education') {
    return (
      update.category === 'Education' || update.category === 'Examinations'
    );
  }
  return true;
}

/**
 * Returns only filter chips backed by actual loaded announcements so empty
 * categories are never displayed merely to fill the screen.
 */
export function deriveAvailableUpdateFilters(
  updates: readonly FoundationUpdateRecord[],
): UpdateFilterChip[] {
  if (updates.length === 0) return [];

  const candidateFilters: readonly Exclude<UpdateFilterChip, 'All'>[] = [
    'Important',
    'General',
    'Programs',
    'Events',
    'Education',
  ];

  const activeChips = candidateFilters.filter((chip) =>
    updates.some((item) => matchesUpdateFilter(item, chip)),
  );

  return activeChips.length > 0 ? ['All', ...activeChips] : [];
}

/**
 * Formats an ISO or verified date string cleanly for Indian mobile readers.
 * Returns undefined if no verified date exists.
 */
export function formatUpdateDate(dateValue?: string): string | undefined {
  if (!dateValue) return undefined;
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) {
    return dateValue;
  }
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}
