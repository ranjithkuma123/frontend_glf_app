import type {
  FoundationAnnouncement,
  FoundationEvent,
  HeroSlide,
  InitiativeCardItem,
  QuickAccessCardItem,
} from '../types/foundation.ts';

/**
 * Verified Home screen content structures for Give Laurels Foundation of India.
 * Live announcements and upcoming events remain empty until bound to verified
 * backend feeds—no dates, locations, results, or statuses are invented.
 */

export const HOME_HERO_SLIDES: readonly HeroSlide[] = [
  {
    id: 'slide-empowering-communities',
    title: 'Empowering Students, Teachers & Communities.',
    description: 'Creating opportunities through education and talent development.',
    imagePath: '/src/assets/images/initiative_teacher_academy_1797140500386.jpg',
    imageAlt: 'Indian school teacher guiding students in a sunlit classroom',
    targetTab: 'programs',
  },
  {
    id: 'slide-discover-potential',
    title: 'Discover Your Potential.',
    description: 'Identify talent and achieve excellence through GTST+.',
    imagePath: '/src/assets/images/initiative_merit_scholarships_1797140500846.jpg',
    imageAlt: 'Academic merit trophy, diploma certificate, and textbooks on a desk',
    targetTab: 'programs',
    targetProgramId: 'gtst-plus',
  },
  {
    id: 'slide-empowering-women',
    title: 'Empowering Women.',
    description: 'Free beautician training and professional skill development.',
    imagePath: '/src/assets/images/hero_women_empowerment_1797140502449.jpg',
    imageAlt: 'Women participating in a professional beauty vocational training workshop',
    targetTab: 'programs',
    targetProgramId: 'beautician-training',
  },
  {
    id: 'slide-talent-culture',
    title: 'Celebrating Talent & Culture.',
    description: 'Promoting creativity, innovation and Indian cultural heritage.',
    imagePath: '/src/assets/images/initiative_talent_programs_1797140500536.jpg',
    imageAlt: 'Indian school students celebrating creative and academic achievements together',
    targetTab: 'programs',
    targetProgramId: 'rangavallika',
  },
] as const;

export const HOME_QUICK_ACCESS: readonly QuickAccessCardItem[] = [
  {
    id: 'qa-teacher-academy',
    title: 'Teacher Academy',
    iconKey: 'graduation',
    accent: 'violet',
    targetTab: 'programs',
    targetProgramId: 'teachers-academy',
  },
  {
    id: 'qa-scholarships',
    title: 'Scholarships',
    iconKey: 'award',
    accent: 'peach',
    targetTab: 'impact',
  },
  {
    id: 'qa-talent-search',
    title: 'Talent Search',
    iconKey: 'users',
    accent: 'blue',
    targetTab: 'programs',
    targetProgramId: 'gtst-plus',
  },
] as const;

export const HOME_INITIATIVES: readonly InitiativeCardItem[] = [
  {
    id: 'init-teacher-academy',
    title: 'Teacher Academy',
    description: 'Teacher training and professional development.',
    imagePath: '/src/assets/images/initiative_teacher_academy_1797140500386.jpg',
    imageAlt: 'Indian female teacher teaching students in a bright classroom',
    accent: 'violet',
    targetTab: 'programs',
    targetProgramId: 'teachers-academy',
  },
  {
    id: 'init-merit-scholarships',
    title: 'Merit Scholarships',
    description: 'Supporting deserving students.',
    imagePath: '/src/assets/images/initiative_merit_scholarships_1797140500846.jpg',
    imageAlt: 'Scholarship trophy, certificate, and academic books',
    accent: 'peach',
    targetTab: 'programs',
    targetProgramId: 'gtst-plus',
  },
  {
    id: 'init-talent-programs',
    title: 'Talent Programs',
    description: 'Discovering and encouraging young talent.',
    imagePath: '/src/assets/images/initiative_talent_programs_1797140500536.jpg',
    imageAlt: 'Indian school students celebrating academic achievements',
    accent: 'blue',
    targetTab: 'programs',
    targetProgramId: 'rangavallika',
  },
] as const;

export const HOME_ANNOUNCEMENTS: readonly FoundationAnnouncement[] = [];

export const HOME_UPCOMING_EVENTS: readonly FoundationEvent[] = [];

export interface HomeAboutInitiative {
  id: string;
  title: string;
  description: string;
  iconKey: 'talent' | 'assessment' | 'scholarships' | 'career';
  accent: 'violet' | 'blue' | 'pink' | 'emerald';
}

export const HOME_ABOUT_US = {
  sectionLabel: 'ABOUT US',
  organizationName: 'GIVE LAURELS FOUNDATION OF INDIA',
  tagline: 'Empowering the next generation through education and opportunity',
  identityLine:
    'A Section 8 Company & Non-Profitable Organization - ISO Certified',
  commitmentLine:
    'Committed to Education, Skill Development, Youth Empowerment and Community Welfare.',
  paragraphs: [
    'Our mission is to identify hidden talent and provide equal opportunities for every learner. We are equally dedicated to women empowerment by promoting access to quality education, leadership development, digital literacy, and scholarship opportunities.',
    'We also strive to support orphaned and underprivileged children by providing educational assistance, mentorship, scholarships, learning resources, and opportunities.',
  ] as readonly string[],
} as const;

export const HOME_ABOUT_INITIATIVES: readonly HomeAboutInitiative[] = [
  {
    id: 'talent-search',
    title: 'Talent Search',
    description:
      'Identify and recognize hidden talent and encourage students to achieve their potential.',
    iconKey: 'talent',
    accent: 'violet',
  },
  {
    id: 'digital-assessment-platform',
    title: 'Digital Assessment Platform',
    description:
      'Promote digital assessment opportunities that support learning and talent evaluation.',
    iconKey: 'assessment',
    accent: 'blue',
  },
  {
    id: 'merit-scholarships',
    title: 'Merit Scholarships',
    description:
      'Support deserving and talented learners through merit-based scholarship opportunities.',
    iconKey: 'scholarships',
    accent: 'pink',
  },
  {
    id: 'career-development',
    title: 'Career Development',
    description:
      'Encourage career awareness, skill development and opportunities for future growth.',
    iconKey: 'career',
    accent: 'emerald',
  },
] as const;

