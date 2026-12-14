import type { PastelAccent } from '../theme/tokens.ts';

/**
 * Verified Stage-11 CSR Sponsorship & Corporate Partnerships content for
 * Give Laurels Foundation of India.
 * Contains zero fabricated backend endpoints, sponsorship tiers, tax/80G/12A/CSR-1
 * claims, corporate logos, or unverified contact details.
 */

export type CsrFocusIconKey =
  | 'education'
  | 'skills'
  | 'women'
  | 'science'
  | 'teachers'
  | 'community';

export interface CsrBenefitItem {
  id: string;
  title: string;
  description: string;
  accent: PastelAccent;
}

export interface CsrFocusAreaItem {
  id: string;
  title: string;
  description: string;
  accent: PastelAccent;
  iconKey: CsrFocusIconKey;
}

export interface CsrProcessStep {
  stepNumber: string;
  title: string;
  description: string;
}

export type CsrAreaOfInterest =
  | 'Education & Scholarships'
  | 'Skill Development'
  | 'Women Empowerment'
  | 'Science & Innovation'
  | 'Teacher Development'
  | 'Community Welfare'
  | 'Other';

export const CSR_AREA_OF_INTEREST_OPTIONS: readonly CsrAreaOfInterest[] = [
  'Education & Scholarships',
  'Skill Development',
  'Women Empowerment',
  'Science & Innovation',
  'Teacher Development',
  'Community Welfare',
  'Other',
] as const;

export const CSR_VERIFIED_CONTACT = {
  email: 'info@givelaurelsfoundation.com',
  directMailtoHref:
    'mailto:info@givelaurelsfoundation.com?subject=CSR%20Sponsorship%20Enquiry',
} as const;

export const CSR_SCREEN_COPY = {
  headerTitle: 'CSR Sponsorship',
  headerSubtitle: 'Partner With Us. Create Lasting Impact.',
  intro:
    'Collaborate with Give Laurels Foundation of India to support meaningful initiatives in education, skill development, women empowerment, innovation, and community development.',
  heroImagePath:
    '/src/assets/images/initiative_talent_programs_1797140500536.jpg',
  heroImageAlt:
    'Students celebrating educational and creative opportunities supported by Give Laurels Foundation',
  heroHeading: 'Together, We Can Make a Difference',
  heroDescription:
    'Build meaningful partnerships that create opportunities, empower communities, and inspire future generations.',
  heroButtonLabel: 'Explore Partnership Opportunities',
  whyHeading: 'Why Partner With Us?',
  whyDescription:
    'Give Laurels Foundation of India welcomes responsible collaborations with organizations that wish to contribute to education, talent development, skill-building, women empowerment, and community-focused initiatives.',
  initiativesHeading: 'Initiatives You Can Support',
  initiativesSubtitle:
    'Explore active foundation programs and events. Specific collaboration scope and eligibility are discussed directly with the foundation.',
  processHeading: 'How Partnership Works',
  processDisclaimer:
    'Submitting an enquiry initiates an introductory conversation and does not automatically establish a partnership or sponsorship commitment.',
  formHeading: 'Start a Partnership Conversation',
  formSubtitle:
    'Share your organization details and area of interest to connect with Give Laurels Foundation of India.',
  contactHeading: "Let's Connect",
} as const;

export const CSR_BENEFITS: readonly CsrBenefitItem[] = [
  {
    id: 'purpose-driven',
    title: 'Purpose-Driven Initiatives',
    description: 'Support meaningful educational and social programs.',
    accent: 'violet',
  },
  {
    id: 'community-development',
    title: 'Community Development',
    description: 'Contribute to opportunities that benefit communities.',
    accent: 'blue',
  },
  {
    id: 'collaborative-impact',
    title: 'Collaborative Impact',
    description: 'Explore partnerships aligned with shared objectives.',
    accent: 'pink',
  },
] as const;

export const CSR_FOCUS_AREAS: readonly CsrFocusAreaItem[] = [
  {
    id: 'education-scholarships',
    title: 'Education & Scholarships',
    description:
      'Support educational opportunities, scholarship initiatives, and student development.',
    accent: 'violet',
    iconKey: 'education',
  },
  {
    id: 'skill-development',
    title: 'Skill Development',
    description:
      'Encourage practical skills, vocational learning, and professional development.',
    accent: 'blue',
    iconKey: 'skills',
  },
  {
    id: 'women-empowerment',
    title: 'Women Empowerment',
    description:
      'Support opportunities that help women develop skills and pursue greater independence.',
    accent: 'pink',
    iconKey: 'women',
  },
  {
    id: 'science-innovation',
    title: 'Science & Innovation',
    description:
      'Encourage scientific thinking, student projects, and innovative ideas.',
    accent: 'blue',
    iconKey: 'science',
  },
  {
    id: 'teacher-development',
    title: 'Teacher Development',
    description:
      'Support educator training, mentorship, and teaching capabilities.',
    accent: 'peach',
    iconKey: 'teachers',
  },
  {
    id: 'community-welfare',
    title: 'Community Welfare',
    description:
      'Encourage initiatives that address community needs and promote positive social participation.',
    accent: 'pink',
    iconKey: 'community',
  },
] as const;

export const CSR_INITIATIVE_IDS: readonly string[] = [
  'gtst-plus',
  'beautician-training',
  'rangavallika',
  'teachers-academy',
  'science-project-program',
] as const;

export const CSR_PARTNERSHIP_STEPS: readonly CsrProcessStep[] = [
  {
    stepNumber: '01',
    title: 'Connect',
    description: 'Submit a partnership enquiry to the foundation.',
  },
  {
    stepNumber: '02',
    title: 'Discuss',
    description:
      "Share your organization's objectives and areas of interest.",
  },
  {
    stepNumber: '03',
    title: 'Plan',
    description:
      'Discuss possible initiatives and collaboration arrangements.',
  },
  {
    stepNumber: '04',
    title: 'Collaborate',
    description:
      'Proceed based on mutually agreed terms and applicable requirements.',
  },
] as const;
