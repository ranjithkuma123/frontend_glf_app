import type { PastelAccent } from '../theme/tokens.ts';

/**
 * Complete official GTST+ 2026 (Global Talent Scholarship Test Plus) data model
 * for Give Laurels Foundation of India.
 *
 * Strictly preserves all supplied dates, scholarship amounts, participating
 * South India states, syllabus classes, eligibility criteria, and highlights.
 * Never invents registration URLs or syllabus PDF links when not configured.
 */

export interface GtstTimelineMilestone {
  id: string;
  label: string;
  date: string;
  description: string;
  highlighted: boolean;
}

export interface GtstParticipatingState {
  id: string;
  name: string;
  uppercaseName: string;
  nativeName: string;
  accent: PastelAccent;
}

export interface GtstScholarshipTier {
  id: string;
  level: string;
  tierLabel: string;
  amount: string;
  benefits: string;
  medal: 'gold' | 'silver' | 'bronze';
  accent: PastelAccent;
}

export interface GtstExamHighlightItem {
  id: string;
  title: string;
  description: string;
  iconKey: 'online' | 'levels' | 'concept' | 'analytical' | 'competitive';
  accent: PastelAccent;
}

export type GtstClassLevel = 6 | 7 | 8 | 9;

export interface GtstClassSyllabusItem {
  classNumber: GtstClassLevel;
  label: string;
  title: string;
  description: string;
  pdfUrl?: string;
}

export interface GtstEligibilityItem {
  id: string;
  title: string;
  description: string;
  iconKey: 'students' | 'ncert' | 'online' | 'awards';
  accent: PastelAccent;
}

export interface GtstWhyChooseItem {
  id: string;
  title: string;
  description: string;
  iconKey:
    | 'confidence'
    | 'spirit'
    | 'excellence'
    | 'future'
    | 'scholarship'
    | 'insights';
  accent: PastelAccent;
}

export interface GtstBenefitItem {
  id: string;
  title: string;
  description: string;
  illustrationKey: 'talent' | 'scholarship' | 'assessment' | 'development';
}

export interface GtstFaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface GtstCountdownSnapshot {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
}

function resolveVerifiedHttpsEnvUrl(raw?: string): string | undefined {
  const trimmed = raw?.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' ? parsed.toString() : undefined;
  } catch {
    return undefined;
  }
}

const ENV_GTST_REGISTRATION_URL = resolveVerifiedHttpsEnvUrl(
  import.meta.env?.VITE_GTST_REGISTRATION_URL,
);
const ENV_GTST_WEBSITE_URL = resolveVerifiedHttpsEnvUrl(
  import.meta.env?.VITE_GTST_WEBSITE_URL,
);

/**
 * Registration closing deadline: end of 10 December 2026 (IST, UTC+05:30).
 */
export const GTST_REGISTRATION_CLOSE_ISO = '2026-12-10T23:59:59+05:30';
export const GTST_REGISTRATION_CLOSE_MS = Date.parse(GTST_REGISTRATION_CLOSE_ISO);

/**
 * Pure countdown calculator based on actual current timestamp vs closing date.
 * Stops cleanly at 00:00:00:00 with isExpired=true once the deadline passes.
 */
export function calculateGtstCountdown(
  nowMs: number = Date.now(),
  deadlineMs: number = GTST_REGISTRATION_CLOSE_MS,
): GtstCountdownSnapshot {
  const diffMs = deadlineMs - nowMs;
  if (!Number.isFinite(diffMs) || diffMs <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isExpired: true,
    };
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    days,
    hours,
    minutes,
    seconds,
    isExpired: false,
  };
}

export const GTST_CONTENT = {
  shortTitle: 'GTST+',
  fullTitle: 'GTST+ Global Talent Scholarship Test',
  levelLabel: 'South India Level Exam',
  editionLabel: 'GTST+ 2026',
  eligibilityLabel: 'Classes 6–9',
  logoPath: '/assets/PROGRAM_GTST.png',
  fallbackHeroImage:
    '/src/assets/images/initiative_merit_scholarships_1797140500846.jpg',
  heroImageAlt:
    'GTST+ Global Talent Scholarship Test trophy and student academic excellence award',
  heroHeadline: 'Unlock Potential. Inspire Excellence.',
  heroSubtitle:
    'A Premier Talent Scholarship Exam for 6th to 9th Class Students.',
  heroClosingLine1: 'Be the best,',
  heroClosingLine2: 'Be the future leader!',
  girlsEmpowermentHighlight:
    "30 Special Prizes for Girls in Each State to Promote Women's Empowerment.",
  tabletsHighlight:
    'The Top 100 Performers from each State will be honoured with TABLETS.',
  registrationClosesLabel: '10 December 2026',
  mainExamDateLabel: '20 December 2026',
  /**
   * Uses the verified HTTPS GTST+ registration portal URL when configured via
   * VITE_GTST_REGISTRATION_URL; remains undefined otherwise (never invented).
   */
  registrationUrl: ENV_GTST_REGISTRATION_URL,
  websiteUrl: ENV_GTST_WEBSITE_URL,
} as const;

export const GTST_HERO_HIGHLIGHTS: readonly string[] = [
  'Recognize Talent',
  'Build Confidence',
  'Shape the Future',
  'Scholarship Awards',
] as const;

export const GTST_TRUST_INDICATORS: readonly string[] = [
  'Trusted by Thousands of Students',
  'ISO Certified Foundation',
  'Across South India States',
  'Secure | Fair | Transparent',
] as const;

export const GTST_TIMELINE: readonly GtstTimelineMilestone[] = [
  {
    id: 'reg-opens',
    label: 'Registration Opens',
    date: '15 July 2026',
    description: 'Start your journey towards excellence.',
    highlighted: true,
  },
  {
    id: 'reg-closes',
    label: 'Registration Closes',
    date: '10 December 2026',
    description: 'Last date to register for the examination.',
    highlighted: false,
  },
  {
    id: 'mock-1',
    label: 'Mock Exam 1',
    date: '11 October 2026',
    description: 'Practice examination for all eligible classes.',
    highlighted: false,
  },
  {
    id: 'mock-2',
    label: 'Mock Exam 2',
    date: '15 November 2026',
    description: 'Final practice examination before the main exam.',
    highlighted: false,
  },
  {
    id: 'main-exam',
    label: 'Main Exam',
    date: '20 December 2026',
    description: 'Online examination across South India.',
    highlighted: true,
  },
] as const;

export const GTST_PARTICIPATING_STATES: readonly GtstParticipatingState[] = [
  {
    id: 'andhra-pradesh',
    name: 'Andhra Pradesh',
    uppercaseName: 'ANDHRA PRADESH',
    nativeName: 'ఆంధ్రప్రదేశ్',
    accent: 'violet',
  },
  {
    id: 'telangana',
    name: 'Telangana',
    uppercaseName: 'TELANGANA',
    nativeName: 'తెలంగాణ',
    accent: 'pink',
  },
  {
    id: 'karnataka',
    name: 'Karnataka',
    uppercaseName: 'KARNATAKA',
    nativeName: 'ಕರ್ನಾಟಕ',
    accent: 'blue',
  },
  {
    id: 'kerala',
    name: 'Kerala',
    uppercaseName: 'KERALA',
    nativeName: 'കേരളം',
    accent: 'mint',
  },
  {
    id: 'tamil-nadu',
    name: 'Tamil Nadu',
    uppercaseName: 'TAMIL NADU',
    nativeName: 'தமிழ்நாடு',
    accent: 'peach',
  },
] as const;

export const GTST_SCHOLARSHIP_TIERS: readonly GtstScholarshipTier[] = [
  {
    id: 'south-india-toppers',
    level: 'South India-Level Toppers',
    tierLabel: 'Top Tier',
    amount: 'Up to ₹1,00,000',
    benefits: 'Scholarship + Memento + Certificate',
    medal: 'gold',
    accent: 'violet',
  },
  {
    id: 'state-toppers',
    level: 'State-Level Toppers',
    tierLabel: 'State Tier',
    amount: 'Up to ₹50,000',
    benefits: 'Scholarship + Memento + Certificate',
    medal: 'silver',
    accent: 'blue',
  },
  {
    id: 'district-toppers',
    level: 'District-Level Toppers',
    tierLabel: 'District Tier',
    amount: 'Up to ₹25,000',
    benefits: 'Scholarship + Memento + Certificate',
    medal: 'bronze',
    accent: 'pink',
  },
] as const;

export const GTST_EXAM_HIGHLIGHTS: readonly GtstExamHighlightItem[] = [
  {
    id: 'complete-online-exam',
    title: 'Complete Online Exam',
    description: 'Completely Online Examination.',
    iconKey: 'online',
    accent: 'violet',
  },
  {
    id: 'three-level-competition',
    title: 'South India, State & District Levels',
    description:
      'Competition and recognition across South India, state and district levels.',
    iconKey: 'levels',
    accent: 'blue',
  },
  {
    id: 'concept-based-learning',
    title: 'Concept-Based Learning',
    description: 'Concept-Based Learning.',
    iconKey: 'concept',
    accent: 'pink',
  },
  {
    id: 'analytical-thinking',
    title: 'Enhance Analytical Thinking',
    description: 'Enhance Analytical Thinking.',
    iconKey: 'analytical',
    accent: 'peach',
  },
  {
    id: 'higher-competitive-exams',
    title: 'Prepare for Higher-Level Competitive Exams',
    description: 'Prepare for Higher-Level Competitive Exams.',
    iconKey: 'competitive',
    accent: 'mint',
  },
] as const;

export const GTST_SYLLABUS_SUBJECTS = [
  { id: 'english', label: 'English', accent: 'violet' as PastelAccent },
  { id: 'science', label: 'Science', accent: 'blue' as PastelAccent },
  { id: 'mathematics', label: 'Mathematics', accent: 'pink' as PastelAccent },
  { id: 'reasoning', label: 'Reasoning', accent: 'peach' as PastelAccent },
] as const;

export const GTST_CLASS_SYLLABI: readonly GtstClassSyllabusItem[] = [
  {
    classNumber: 6,
    label: 'Class 6',
    title: 'Class 6 Syllabus - GTST+ Competitive Exam',
    description:
      'Based on NCERT Curriculum & Related ACADEMIC SYLLABUS for all students.',
    pdfUrl: resolveVerifiedHttpsEnvUrl(
      import.meta.env?.VITE_GTST_SYLLABUS_CLASS_6_URL,
    ),
  },
  {
    classNumber: 7,
    label: 'Class 7',
    title: 'Class 7 Syllabus - GTST+ Competitive Exam',
    description:
      'Based on NCERT Curriculum & Related ACADEMIC SYLLABUS for all students.',
    pdfUrl: resolveVerifiedHttpsEnvUrl(
      import.meta.env?.VITE_GTST_SYLLABUS_CLASS_7_URL,
    ),
  },
  {
    classNumber: 8,
    label: 'Class 8',
    title: 'Class 8 Syllabus - GTST+ Competitive Exam',
    description:
      'Based on NCERT Curriculum & Related ACADEMIC SYLLABUS for all students.',
    pdfUrl: resolveVerifiedHttpsEnvUrl(
      import.meta.env?.VITE_GTST_SYLLABUS_CLASS_8_URL,
    ),
  },
  {
    classNumber: 9,
    label: 'Class 9',
    title: 'Class 9 Syllabus - GTST+ Competitive Exam',
    description:
      'Based on NCERT Curriculum & Related ACADEMIC SYLLABUS for all students.',
    pdfUrl: resolveVerifiedHttpsEnvUrl(
      import.meta.env?.VITE_GTST_SYLLABUS_CLASS_9_URL,
    ),
  },
] as const;

export const GTST_ELIGIBILITY_CARDS: readonly GtstEligibilityItem[] = [
  {
    id: 'eligible-students',
    title: 'Eligible Students',
    description:
      'Students currently studying in Classes VI to IX from any recognized board can apply.',
    iconKey: 'students',
    accent: 'violet',
  },
  {
    id: 'ncert-curriculum',
    title: 'NCERT Curriculum',
    description:
      'The examination is based on the latest NCERT curriculum and concepts.',
    iconKey: 'ncert',
    accent: 'blue',
  },
  {
    id: 'online-examination',
    title: 'Online Examination',
    description:
      'Attend the examination online using a mobile phone, tablet, laptop, or desktop computer.',
    iconKey: 'online',
    accent: 'pink',
  },
  {
    id: 'scholarship-awards',
    title: 'Scholarship Awards',
    description:
      'Top-performing students receive scholarships, awards, certificates, and recognition.',
    iconKey: 'awards',
    accent: 'peach',
  },
] as const;

export const GTST_WHY_CHOOSE_CARDS: readonly GtstWhyChooseItem[] = [
  {
    id: 'confidence-builder',
    title: 'Confidence Builder',
    description:
      'Builds confidence for future competitive exams such as JEE, NEET, and Olympiads.',
    iconKey: 'confidence',
    accent: 'violet',
  },
  {
    id: 'competitive-spirit',
    title: 'Competitive Spirit',
    description:
      'Creates a healthy competitive spirit through state- and district-level recognition.',
    iconKey: 'spirit',
    accent: 'blue',
  },
  {
    id: 'academic-excellence',
    title: 'Academic Excellence',
    description:
      'Encourages deeper subject understanding and rewards excellence.',
    iconKey: 'excellence',
    accent: 'pink',
  },
  {
    id: 'future-ready',
    title: 'Future Ready',
    description:
      'Prepares students for future scholastic challenges through time-bound, high-stakes online assessments.',
    iconKey: 'future',
    accent: 'peach',
  },
  {
    id: 'up-to-1-lakh',
    title: 'Up to ₹1 Lakh in Scholarships',
    description:
      'Scholarships up to ₹1,00,000 for top performers across South India.',
    iconKey: 'scholarship',
    accent: 'violet',
  },
  {
    id: 'performance-insights',
    title: 'Performance Insights',
    description:
      'Provides detailed score analysis and performance reports, enabling students, parents, and teachers to identify strengths, improve weak areas, and plan future learning effectively.',
    iconKey: 'insights',
    accent: 'mint',
  },
] as const;

export const GTST_FAQS: readonly GtstFaqItem[] = [
  {
    id: 'faq-what-is-gtst',
    question: 'What is GTST+?',
    answer:
      'GTST+ (Global Talent Scholarship Test) is a South India Level scholarship examination by Give Laurels Foundation of India for Classes 6 to 9 students to recognize talent, build confidence, and award merit scholarships.',
  },
  {
    id: 'faq-eligibility',
    question: 'Which classes and states are eligible?',
    answer:
      'Students currently studying in Classes VI to IX from any recognized board across Andhra Pradesh, Telangana, Karnataka, Kerala, and Tamil Nadu can apply.',
  },
  {
    id: 'faq-how-to-register',
    question: 'How can students register?',
    answer:
      'Registration opens on 15 July 2026 and closes on 10 December 2026 through the official Give Laurels Foundation GTST+ registration portal opened directly inside this app.',
  },
  {
    id: 'faq-mock-exams',
    question: 'When are the mock examinations and main exam?',
    answer:
      'Mock Exam 1 is on 11 October 2026, Mock Exam 2 is on 15 November 2026, and the online Main Exam across South India is scheduled for 20 December 2026.',
  },
  {
    id: 'faq-rewards',
    question: 'What scholarships and awards are offered?',
    answer:
      'South India-Level Toppers receive up to ₹1,00,000, State-Level Toppers up to ₹50,000, and District-Level Toppers up to ₹25,000 (each with Scholarship + Memento + Certificate), plus Tablets for the Top 100 Performers per State, 30 Special Prizes for Girls in each State, and E-Certificates for all participants.',
  },
] as const;
