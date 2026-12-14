import type {
  FoundationNotification,
  FoundationProgram,
  MissionPillar,
  ProgramFilterCategory,
} from '../types/foundation.ts';

/**
 * Verified brand metadata and six-program directory for Give Laurels Foundation of India.
 * Preserves all verified dates, eligibility criteria, external registration URLs,
 * email registration actions, and in-app detail routes without inventing dummy URLs
 * or unverified program facts.
 */

export const FOUNDATION_IDENTITY = {
  organizationName: 'Give Laurels Foundation of India',
  shortName: 'Give Laurels',
  legalIdentity: 'A Section 8 Company & Non-Profitable Organization - ISO Certified',
  commitmentLine:
    'Committed to Education, Skill Development, Youth Empowerment and Community Welfare.',
  tagline: 'Honoring Excellence, Inspiring Future.',
  officialLogoPath: '/assets/aistudio/image_0f145565.png',
} as const;

export const MISSION_PILLARS: readonly MissionPillar[] = [
  { id: 'education', title: 'Empowering Education', accent: 'violet' },
  { id: 'skills', title: 'Skill Development', accent: 'blue' },
  { id: 'women', title: 'Women Empowerment', accent: 'pink' },
  { id: 'talent', title: 'Talent Identification', accent: 'peach' },
  { id: 'scholarships', title: 'Merit Scholarships', accent: 'violet' },
  { id: 'welfare', title: 'Community Welfare', accent: 'blue' },
  { id: 'opportunities', title: 'Opportunities for Underprivileged Students', accent: 'peach' },
] as const;

export const PROGRAM_FILTER_CATEGORIES: readonly ProgramFilterCategory[] = [
  'All',
  'Education',
  'Scholarships',
  'Women Empowerment',
  'Events',
  'Innovation',
] as const;

export const FOUNDATION_PROGRAMS: readonly FoundationProgram[] = [
  {
    id: 'gtst-plus',
    name: 'GTST+ 2026',
    subtitle: 'Global Talent Scholarship Test Plus',
    category: 'South India Level Exam',
    filterCategories: ['Education', 'Scholarships'],
    summary:
      'A premier South India Level Talent Scholarship Exam for Classes 6–9 students with scholarships up to ₹1,00,000.',
    focusArea: 'Classes 6–9 Merit Exam',
    accent: 'violet',
    iconKey: 'gtst',
    status: 'registration_open',
    statusLabel: 'Registration Open',
    highlightBadge: 'Active',
    imagePath: '/assets/PROGRAM_GTST.png',
    fallbackImagePath: '/src/assets/images/initiative_merit_scholarships_1797140500846.jpg',
    imageAlt: 'GTST+ 2026 Global Talent Scholarship Test Plus trophy and certificate',
    details: [
      { label: 'Registration Opens', value: '15 July 2026' },
      { label: 'Registration Closes', value: '10 December 2026' },
      { label: 'Mock Exam 1', value: '11 October 2026' },
      { label: 'Mock Exam 2', value: '15 November 2026' },
      { label: 'Main Exam', value: '20 December 2026' },
    ],
    registrationAvailable: true,
    registrationAction: {
      type: 'route',
      routePath: '/programs/gtst-plus',
      label: 'Register Now',
      note: 'Opens the GTST+ Student Login page inside the Give Laurels Foundation app.',
    },
    viewMoreAction: {
      type: 'route',
      routePath: '/programs/gtst-plus',
    },
  },
  {
    id: 'beautician-training',
    name: 'FREE BEAUTICIAN TRAINING COURSE',
    subtitle: 'Learn Basic Beauty Skills & Build Your Future',
    category: 'Women Empowerment',
    filterCategories: ['Women Empowerment'],
    summary:
      'Learn essential beauty skills through beginner-friendly training in hair care and styling, skin care, and basic facials.',
    focusArea: 'Women Skill Development',
    accent: 'pink',
    iconKey: 'beautician',
    status: 'active',
    statusLabel: 'Active',
    highlightBadge: 'FREE',
    imagePath: 'https://www.beautician.givelaurelsfoundation.com/beautician-hero.png',
    fallbackImagePath: '/src/assets/images/hero_women_empowerment_1797140502449.jpg',
    imageAlt: 'Beautician applying makeup to a bride',
    details: [
      { label: 'Duration', value: '1 Month' },
      { label: 'Course Fee', value: 'FREE' },
      { label: 'Seats', value: '25' },
      { label: 'Age', value: '18–28 Years' },
      { label: 'Qualification', value: '10th and Above' },
    ],
    registrationAvailable: true,
    registrationAction: {
      type: 'external_url',
      url: 'https://www.beautician.givelaurelsfoundation.com/register',
      label: 'Register Now',
    },
    viewMoreAction: {
      type: 'external_url',
      url: 'https://www.beautician.givelaurelsfoundation.com/',
    },
  },
  {
    id: 'rangavallika',
    name: 'RANGAVALLIKA',
    subtitle: 'Traditional Rangoli & Cultural Art',
    category: 'Cultural Event',
    filterCategories: ['Events'],
    summary:
      'Celebrate Indian heritage, creativity and artistry through traditional Rangoli and Muggulu competitions.',
    focusArea: 'Heritage & Cultural Art',
    accent: 'peach',
    iconKey: 'rangavallika',
    status: 'upcoming',
    statusLabel: 'Upcoming',
    imagePath: '/assets/PROGRAM_RANGAVALLIKA.png',
    fallbackImagePath: '/src/assets/images/event_rangavallika_rangoli_1797141651473.jpg',
    imageAlt: 'Rangavallika traditional Rangoli and cultural art celebration',
    details: [
      { label: 'Theme', value: 'Traditional Art' },
      { label: 'Open For', value: 'All Ages' },
      { label: 'Rewards', value: 'Prizes & Awards' },
      { label: 'Recognition', value: 'Certificates' },
    ],
    registrationAvailable: true,
    registrationAction: {
      type: 'external_url',
      url: 'https://rangoli.givelaurelsfoundation.com/register',
      label: 'Register Now',
    },
    viewMoreAction: {
      type: 'external_url',
      url: 'https://rangoli.givelaurelsfoundation.com/#home',
    },
  },
  {
    id: 'teachers-academy',
    name: 'TEACHERS ACADEMY',
    subtitle: 'Educator Upskilling & Mentorship',
    category: 'Educator Training',
    filterCategories: ['Education'],
    summary:
      'Empowering educators with modern teaching practices, digital teaching tools, workshops, and leadership mentorship.',
    focusArea: 'Educator Development',
    accent: 'blue',
    iconKey: 'teachers',
    status: 'active',
    statusLabel: 'Active',
    imagePath: '/assets/PROGRAM_TEACHERS_ACADEMY.png',
    fallbackImagePath: '/src/assets/images/initiative_teacher_academy_1797140500386.jpg',
    imageAlt: 'Indian female educator mentoring students in a sunlit classroom',
    details: [
      { label: 'Focus', value: 'Pedagogy & Digital Skills' },
      { label: 'Open For', value: 'Aspiring & In-Service Teachers' },
      { label: 'Format', value: 'Workshops & Mentorship' },
    ],
    registrationAvailable: false,
    registrationAction: {
      type: 'route',
      routePath: '/programs/teachers-academy',
      label: 'View Details',
      note: 'Existing Teachers Academy overview and mentorship details are available inside the program screen.',
    },
    viewMoreAction: {
      type: 'route',
      routePath: '/programs/teachers-academy',
    },
  },
  {
    id: 'science-project-program',
    name: 'SCIENCE PROJECT PROGRAM',
    subtitle: 'Explore · Innovate · Create',
    category: 'Student Innovation',
    filterCategories: ['Education', 'Innovation'],
    summary:
      'A platform for students to present innovative science projects, models and real-world solutions.',
    focusArea: 'STEM Project Exhibit',
    accent: 'violet',
    iconKey: 'science',
    status: 'upcoming',
    statusLabel: 'Upcoming',
    imagePath: '/src/assets/images/initiative_scienceware_1797140500149.jpg',
    fallbackImagePath: '/src/assets/images/initiative_scienceware_1797140500149.jpg',
    imageAlt: 'Indian students conducting science experiments and building innovative project models',
    details: [
      { label: 'Focus', value: 'Science & Innovation' },
      { label: 'Open For', value: 'Classes 6–10' },
      { label: 'Format', value: 'Project Exhibit & Evaluation' },
      { label: 'Recognition', value: 'Certificates & Awards' },
    ],
    registrationAvailable: true,
    registrationAction: {
      type: 'mailto',
      email: 'info@givelaurelsfoundation.com',
      subject: 'Science Project Program Registration',
      label: 'Register Now',
    },
    viewMoreAction: {
      type: 'route',
      routePath: '/programs/science-project-program',
    },
  },
  {
    id: 'fashion-designing',
    name: 'FASHION DESIGNING',
    subtitle: 'Discover Creativity. Learn Fashion Design. Shape Your Style.',
    category: 'Creative Skill Development',
    filterCategories: ['Women Empowerment', 'Education'],
    summary:
      'A creative skill-development initiative introducing fashion design, garment creativity, styling concepts and design exploration.',
    focusArea: 'Fashion & Garment Creativity',
    accent: 'pink',
    iconKey: 'fashion',
    status: 'info',
    statusLabel: 'Initiative',
    imagePath: '/src/assets/images/program_fashion_designing_1797145376644.jpg',
    fallbackImagePath: '/src/assets/images/program_fashion_designing_1797145376644.jpg',
    imageAlt: 'Fashion design educational studio workspace with garment sketches, textile swatches, and dressmaker mannequin',
    details: [
      { label: 'Focus', value: 'Fashion Creativity' },
      { label: 'Learning', value: 'Design Skills & Garment Concepts' },
      { label: 'Goal', value: 'Creative Expression' },
    ],
    registrationAvailable: false,
    registrationAction: {
      type: 'route',
      routePath: '/programs/fashion-designing',
      label: 'View Details',
      note: 'Registration details and enrollment portal for Fashion Designing have not yet been published by Give Laurels Foundation of India.',
    },
    viewMoreAction: {
      type: 'route',
      routePath: '/programs/fashion-designing',
    },
  },
] as const;

export const INITIAL_NOTIFICATIONS: readonly FoundationNotification[] = [];
