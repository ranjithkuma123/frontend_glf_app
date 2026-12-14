import type { PastelAccent } from '../theme/tokens.ts';

/**
 * Verified Rangavallika Cultural Event data for Give Laurels Foundation of India.
 * Strictly preserves exact verified copy, highlights, and official external URLs.
 * No event dates, venues, prize amounts, or registration deadlines are invented.
 */

export interface RangavallikaHighlight {
  id: string;
  label: string;
  value: string;
  iconKey: 'theme' | 'activity' | 'participation' | 'recognition' | 'certificate';
  accent: PastelAccent;
  fullWidth?: boolean;
}

export const RANGAVALLIKA_CONTENT = {
  headerTitle: 'Event Details',
  headerSubtitle: 'Rangavallika',
  categoryLabel: 'TRADITIONAL ART & CULTURE',
  title: 'RANGAVALLIKA',
  subtitle: 'Grand Rangoli & Cultural Art Festival',
  intro:
    "Celebrate India's traditional artistic heritage through creativity, colours, and beautiful Rangoli designs. Rangavallika provides a platform for participants to express their creativity and preserve traditional art.",
  aboutHeading: 'About Rangavallika',
  aboutBody:
    'Rangavallika is a cultural initiative celebrating the beauty of traditional Indian Rangoli and Muggulu art. It encourages creativity, artistic expression, cultural awareness, and participation across age groups.',
  ctaHeading: 'Be Part of Rangavallika',
  ctaDescription:
    'Showcase your creativity and celebrate the colours of tradition!',
  primaryImagePath: '/assets/PROGRAM_RANGAVALLIKA.png',
  fallbackImagePath:
    '/src/assets/images/event_rangavallika_rangoli_1797141651473.jpg',
  imageAlt:
    'Intricate traditional Indian Rangoli and Muggulu cultural art made with natural coloured powders and fresh petals',
  registrationUrl: 'https://rangoli.givelaurelsfoundation.com/register',
  websiteUrl: 'https://rangoli.givelaurelsfoundation.com/#home',
  statusLabel: 'Upcoming',
} as const;

export const RANGAVALLIKA_HIGHLIGHTS: readonly RangavallikaHighlight[] = [
  {
    id: 'theme',
    label: 'Theme',
    value: 'Traditional Art',
    iconKey: 'theme',
    accent: 'violet',
  },
  {
    id: 'activity',
    label: 'Activity',
    value: 'Rangoli / Muggulu',
    iconKey: 'activity',
    accent: 'pink',
  },
  {
    id: 'participation',
    label: 'Participation',
    value: 'All age groups',
    iconKey: 'participation',
    accent: 'blue',
  },
  {
    id: 'recognition',
    label: 'Recognition',
    value: 'Prizes and Awards',
    iconKey: 'recognition',
    accent: 'violet',
  },
  {
    id: 'certificate',
    label: 'Certificate',
    value: 'Participation Certificates',
    iconKey: 'certificate',
    accent: 'pink',
    fullWidth: true,
  },
] as const;

export const RANGAVALLIKA_BENEFITS: readonly string[] = [
  'Showcase your artistic creativity.',
  'Celebrate traditional Indian art.',
  'Participate in a cultural community event.',
  'Get an opportunity for recognition and awards.',
  "Receive a participation certificate, subject to the event's actual certificate policy.",
] as const;
