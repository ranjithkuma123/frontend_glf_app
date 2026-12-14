import type { PastelAccent } from '../theme/tokens.ts';

/**
 * Verified Teachers Academy program data for Give Laurels Foundation of India.
 * Preserves exact verified learning areas, participant groups, and benefits.
 * No external URLs, course durations, fees, or unverified certifications are invented.
 */

export interface TeachersLearningArea {
  id: string;
  title: string;
  points: readonly string[];
  iconKey: 'pedagogy' | 'digital' | 'development' | 'leadership';
  accent: PastelAccent;
}

export const TEACHERS_ACADEMY_CONTENT = {
  headerTitle: 'Program Details',
  headerSubtitle: 'Teachers Academy',
  categoryLabel: 'TEACHER DEVELOPMENT',
  title: 'TEACHERS ACADEMY',
  subtitle: 'Educator Upskilling & Mentorship',
  intro:
    'Empowering educators with modern teaching practices, digital skills, professional development, and leadership mentorship.',
  aboutHeading: 'About the Program',
  aboutBody:
    'Teachers Academy is an initiative focused on strengthening teaching capabilities through professional development, effective pedagogy, digital teaching tools, and mentorship.',
  primaryImagePath: '/assets/PROGRAM_TEACHERS_ACADEMY.png',
  fallbackImagePath:
    '/src/assets/images/initiative_teacher_academy_1797140500386.jpg',
  imageAlt:
    'Indian female educator guiding students with modern teaching practices in a sunlit classroom',
  statusLabel: 'Active',
  /**
   * Populate with verified external URLs when published by the foundation.
   * Left undefined so no misleading active registration link is shown.
   */
  registrationUrl: undefined as string | undefined,
  learnMoreUrl: undefined as string | undefined,
} as const;

export const TEACHERS_LEARNING_AREAS: readonly TeachersLearningArea[] = [
  {
    id: 'modern-pedagogy',
    title: 'Modern Pedagogy',
    points: [
      'Effective teaching strategies.',
      'Student-centred learning.',
      'Classroom engagement.',
    ],
    iconKey: 'pedagogy',
    accent: 'violet',
  },
  {
    id: 'digital-teaching-skills',
    title: 'Digital Teaching Skills',
    points: [
      'Digital learning tools.',
      'Technology-assisted teaching.',
      'Modern educational resources.',
    ],
    iconKey: 'digital',
    accent: 'blue',
  },
  {
    id: 'professional-development',
    title: 'Professional Development',
    points: [
      'Continuous teacher learning.',
      'Communication and collaboration.',
      'Professional growth.',
    ],
    iconKey: 'development',
    accent: 'pink',
  },
  {
    id: 'leadership-mentorship',
    title: 'Leadership & Mentorship',
    points: [
      'Educator leadership.',
      'Mentorship opportunities.',
      'Professional guidance.',
    ],
    iconKey: 'leadership',
    accent: 'violet',
  },
] as const;

export const TEACHERS_PARTICIPANTS: readonly string[] = [
  'Aspiring teachers.',
  'In-service teachers.',
  'Educators interested in professional development.',
] as const;

export const TEACHERS_BENEFITS: readonly string[] = [
  'Improve teaching capabilities.',
  'Explore modern educational tools.',
  'Develop professional skills.',
  'Learn through mentorship.',
  'Strengthen classroom practices.',
] as const;
