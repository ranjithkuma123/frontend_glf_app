import type { PastelAccent } from '../theme/tokens.ts';

/**
 * Verified Science Project Program data for Give Laurels Foundation of India.
 * Preserves exact verified copy, highlights, eligibility, recognition, and email link.
 * No prize amounts, team-size rules, or unverified selection criteria are invented.
 */

export interface ScienceHighlightCard {
  id: string;
  title: string;
  points: readonly string[];
  iconKey: 'explore' | 'innovate' | 'create' | 'showcase';
  accent: PastelAccent;
}

export const SCIENCE_PROJECT_CONTENT = {
  headerTitle: 'Program Details',
  headerSubtitle: 'Science Project Program',
  categoryLabel: 'SCIENCE & INNOVATION',
  title: 'SCIENCE PROJECT PROGRAM',
  subtitle: 'Explore · Innovate · Create',
  intro:
    'A platform that encourages students to explore scientific ideas, develop innovative models, and present creative solutions to real-world problems.',
  aboutHeading: 'About the Program',
  aboutBody:
    'The Science Project Program encourages students to develop scientific curiosity, practical thinking, creativity, and problem-solving skills by presenting science projects, working models, and innovative ideas.',
  eligibilityText: 'Students from Classes 6–10',
  imagePath: '/src/assets/images/initiative_scienceware_1797140500149.jpg',
  imageAlt:
    'Indian school students conducting hands-on science experiments and preparing project models in a laboratory',
  contactEmail: 'info@givelaurelsfoundation.com',
  registerMailtoHref:
    'mailto:info@givelaurelsfoundation.com?subject=Science%20Project%20Program%20Registration',
  contactMailtoHref:
    'mailto:info@givelaurelsfoundation.com?subject=Science%20Project%20Program%20Enquiry',
  statusLabel: 'Upcoming',
} as const;

export const SCIENCE_HIGHLIGHTS: readonly ScienceHighlightCard[] = [
  {
    id: 'explore',
    title: 'Explore',
    points: [
      'Discover scientific concepts.',
      'Identify interesting problems.',
      'Develop curiosity through learning.',
    ],
    iconKey: 'explore',
    accent: 'blue',
  },
  {
    id: 'innovate',
    title: 'Innovate',
    points: [
      'Think creatively.',
      'Develop project ideas.',
      'Explore possible solutions.',
    ],
    iconKey: 'innovate',
    accent: 'violet',
  },
  {
    id: 'create',
    title: 'Create',
    points: [
      'Build science models.',
      'Demonstrate project concepts.',
      'Present innovative work.',
    ],
    iconKey: 'create',
    accent: 'pink',
  },
  {
    id: 'showcase',
    title: 'Showcase',
    points: [
      'Present projects.',
      'Explain scientific concepts.',
      'Participate in project evaluation, according to the actual event rules.',
    ],
    iconKey: 'showcase',
    accent: 'violet',
  },
] as const;

export const SCIENCE_RECOGNITION: readonly string[] = [
  'Project exhibition and evaluation.',
  'Certificates and awards, subject to actual program rules.',
  'Opportunity to present innovative ideas.',
] as const;
