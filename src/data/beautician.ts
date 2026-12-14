import type { PastelAccent } from '../theme/tokens.ts';

/**
 * Complete official Free Beautician Training Course data for Give Laurels Foundation of India.
 * Preserves exact supplied course details, eligibility, curriculum modules, equipment notice,
 * and verified official URLs without inventing extra topics, fees, or unverified certificates.
 */

export interface BeauticianCourseFact {
  id: string;
  label: string;
  value: string;
  ctaLabel: string;
  ctaValue: string;
  iconKey: 'duration' | 'fee' | 'seats' | 'age' | 'qualification';
  accent: PastelAccent;
}

export interface BeauticianAboutHighlight {
  id: string;
  title: string;
  iconKey: 'skill' | 'empowerment' | 'jobs' | 'community';
  accent: PastelAccent;
}

export interface BeauticianTrainingModule {
  id: string;
  number: string;
  title: string;
  topics: readonly string[];
  iconKey: 'hair' | 'skin' | 'facials';
  accent: PastelAccent;
}

export const BEAUTICIAN_CONTENT = {
  headerTitle: 'Beautician Training',
  headerSubtitle: 'Women Empowerment',
  category: 'Women Empowerment',
  title: 'FREE BEAUTICIAN TRAINING COURSE',
  heroHeading: 'Learn Basic Beauty Skills & Build Your Future',
  heroCtaLabel: 'Register for Free Training',
  heroImageUrl: 'https://www.beautician.givelaurelsfoundation.com/beautician-hero.png',
  fallbackImagePath: '/src/assets/images/hero_women_empowerment_1797140502449.jpg',
  heroImageAlt: 'Beautician applying makeup to a bride',
  aboutHeading: 'About Us',
  aboutSubheading: 'Give Laurels Foundation of India',
  aboutParagraph1:
    'Give Laurels Foundation of India is A Section 8 Company & Non-Profitable Organization - ISO Certified, Committed to Education, Skill Development, Youth Empowerment and Community Welfare.',
  aboutParagraph2Prefix: 'We are providing a ',
  aboutParagraph2Emphasis: 'Free Basic Beautician Training Course',
  aboutParagraph2Suffix:
    ' to help young women learn essential beauty care skills, gain practical knowledge and build employment and self-employment opportunities.',
  aboutParagraph3:
    'This programme is designed for beginners and focuses on basic beautician skills. Our aim is to create opportunities, build confidence and support financial independence.',
  programmeKicker: 'OUR TRAINING PROGRAMME',
  programmeHeading: 'Basic Beautician Course Details',
  programmeIntro:
    'Learn essential beauty skills through beginner-friendly training in hair care and styling, skin care, and basic facials.',
  noticeLabel: 'IMPORTANT NOTICE – PLEASE READ',
  noticeHeading: 'BRING YOUR OWN EQUIPMENT',
  noticeBody:
    'All Users must bring their own basic beautician tools and personal practice materials for the training sessions.',
  noticeEmphasis: 'Equipment will NOT be provided.',
  ctaHeading: 'Start Your Beauty Skills Journey Today!',
  ctaSupportText:
    'Join the Free Basic Beautician Training Course and take your first step towards learning beauty care skills.',
  ctaButtonLabel: 'Register for Free Training',
  registrationUrl: 'https://www.beautician.givelaurelsfoundation.com/register',
  websiteUrl: 'https://www.beautician.givelaurelsfoundation.com/',
} as const;

export const BEAUTICIAN_COURSE_FACTS: readonly BeauticianCourseFact[] = [
  {
    id: 'duration',
    label: 'Course Duration',
    value: '1 Month',
    ctaLabel: 'Course Duration',
    ctaValue: '1 Month',
    iconKey: 'duration',
    accent: 'violet',
  },
  {
    id: 'fee',
    label: 'Course is',
    value: 'FREE',
    ctaLabel: 'Course Fee',
    ctaValue: 'FREE',
    iconKey: 'fee',
    accent: 'pink',
  },
  {
    id: 'seats',
    label: 'Only',
    value: '25 Seats',
    ctaLabel: 'Available Seats',
    ctaValue: '25',
    iconKey: 'seats',
    accent: 'blue',
  },
  {
    id: 'age',
    label: 'Age',
    value: '18–28 Years',
    ctaLabel: 'Age',
    ctaValue: '18–28 Years',
    iconKey: 'age',
    accent: 'peach',
  },
  {
    id: 'qualification',
    label: 'Qualification',
    value: '10th and Above Eligible',
    ctaLabel: 'Qualification',
    ctaValue: '10th and Above',
    iconKey: 'qualification',
    accent: 'mint',
  },
] as const;

export const BEAUTICIAN_ABOUT_HIGHLIGHTS: readonly BeauticianAboutHighlight[] = [
  {
    id: 'skill-development',
    title: 'Skill Development',
    iconKey: 'skill',
    accent: 'violet',
  },
  {
    id: 'empowerment',
    title: 'Empowerment',
    iconKey: 'empowerment',
    accent: 'pink',
  },
  {
    id: 'job-opportunities',
    title: 'Job Opportunities',
    iconKey: 'jobs',
    accent: 'blue',
  },
  {
    id: 'community-support',
    title: 'Community Support',
    iconKey: 'community',
    accent: 'peach',
  },
] as const;

export const BEAUTICIAN_TRAINING_MODULES: readonly BeauticianTrainingModule[] = [
  {
    id: 'basic-hair-care-styling',
    number: '01',
    title: 'Basic Hair Care & Styling',
    iconKey: 'hair',
    accent: 'violet',
    topics: [
      'Understanding different hair types',
      'Basic hair washing techniques',
      'Hair conditioning and care',
      'Simple everyday hairstyles',
      'Basic hair styling techniques',
    ],
  },
  {
    id: 'basic-skin-care',
    number: '02',
    title: 'Basic Skin Care',
    iconKey: 'skin',
    accent: 'pink',
    topics: [
      'Understanding different skin types',
      'Basic skin cleansing techniques',
      'Daily skin care routine',
      'Basic skin care products',
      'Skin care practices',
    ],
  },
  {
    id: 'basic-facials',
    number: '03',
    title: 'Basic Facials',
    iconKey: 'facials',
    accent: 'blue',
    topics: [
      'Introduction to basic facials',
      'Facial preparation and cleansing',
      'Basic facial steps',
      'Facial massage techniques',
      'Post-facial skin care',
    ],
  },
] as const;
