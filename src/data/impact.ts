import type { PastelAccent } from '../theme/tokens.ts';

/**
 * Verified Stage-10 Foundation Impact data model for Give Laurels Foundation of India.
 * Contains zero fabricated statistics, achievements, milestones, testimonials, or stock photos.
 */

export type ImpactFocusIconKey =
  | 'education'
  | 'skills'
  | 'women'
  | 'talent'
  | 'scholarships'
  | 'science'
  | 'teachers'
  | 'community';

export interface ImpactFocusArea {
  id: string;
  title: string;
  description: string;
  accent: PastelAccent;
  iconKey: ImpactFocusIconKey;
}

export interface ImpactStatRecord {
  id: string;
  value: string;
  label: string;
  iconKey: ImpactFocusIconKey;
  accent: PastelAccent;
}

export interface ImpactMilestoneRecord {
  id: string;
  dateLabel: string;
  title: string;
  description: string;
  imageUrl?: string;
  imageAlt?: string;
}

export interface ImpactGalleryItem {
  id: string;
  imageUrl: string;
  alt: string;
  caption?: string;
  category?: string;
}

export const IMPACT_SCREEN_COPY = {
  headerTitle: 'Our Impact',
  headerSubtitle: 'Making a Difference, Together',
  intro:
    'Every initiative creates an opportunity to learn, grow, and contribute to a better society. Explore the work and impact of Give Laurels Foundation of India.',
  overviewHeading: 'Creating Positive Change',
  overviewDescription:
    'Give Laurels Foundation works to encourage education, talent development, skill-building, women empowerment, innovation, and community welfare.',
  missionHeading: 'Our Mission',
  missionStatement:
    'To create meaningful opportunities through education, talent development, skill-building, innovation, and community-focused initiatives.',
  visionHeading: 'Our Vision',
  visionStatement:
    'To inspire individuals, encourage excellence, and contribute to a more empowered and educated society.',
  ctaHeading: 'Be Part of the Change',
  ctaDescription:
    'Your support and participation can help create more opportunities and inspire positive change.',
} as const;

export const IMPACT_FOCUS_AREAS: readonly ImpactFocusArea[] = [
  {
    id: 'education',
    title: 'Education',
    description: 'Supporting learning opportunities and educational development.',
    accent: 'violet',
    iconKey: 'education',
  },
  {
    id: 'skill-development',
    title: 'Skill Development',
    description: 'Encouraging practical skills and professional growth.',
    accent: 'blue',
    iconKey: 'skills',
  },
  {
    id: 'women-empowerment',
    title: 'Women Empowerment',
    description:
      'Creating opportunities for women through training and skill development.',
    accent: 'pink',
    iconKey: 'women',
  },
  {
    id: 'talent-identification',
    title: 'Talent Identification',
    description:
      'Encouraging students to discover and demonstrate their abilities.',
    accent: 'peach',
    iconKey: 'talent',
  },
  {
    id: 'scholarships',
    title: 'Scholarships',
    description:
      'Supporting deserving and talented students through scholarship initiatives.',
    accent: 'violet',
    iconKey: 'scholarships',
  },
  {
    id: 'science-innovation',
    title: 'Science & Innovation',
    description:
      'Promoting scientific curiosity, creativity, and innovative thinking.',
    accent: 'blue',
    iconKey: 'science',
  },
  {
    id: 'teacher-development',
    title: 'Teacher Development',
    description:
      'Supporting educators through professional learning and mentorship.',
    accent: 'peach',
    iconKey: 'teachers',
  },
  {
    id: 'community-welfare',
    title: 'Community Welfare',
    description:
      'Encouraging positive social contributions and community participation.',
    accent: 'pink',
    iconKey: 'community',
  },
] as const;

/**
 * Verified impact statistics list. Remains empty until official verified
 * foundation metrics are published—no arbitrary or placeholder numbers are shown.
 */
export const IMPACT_STATISTICS: readonly ImpactStatRecord[] = [];

/**
 * Verified foundation milestones list. Remains empty until official verified
 * historical milestone records exist—no achievements are fabricated.
 */
export const IMPACT_MILESTONES: readonly ImpactMilestoneRecord[] = [];

/**
 * Genuine foundation gallery photographs. Remains empty until verified
 * documentary foundation event/activity photographs are supplied.
 */
export const IMPACT_GALLERY_ITEMS: readonly ImpactGalleryItem[] = [];
