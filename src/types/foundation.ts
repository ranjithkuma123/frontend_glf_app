import type { PastelAccent } from '../theme/tokens.ts';

export type TabId = 'home' | 'programs' | 'events' | 'updates' | 'impact' | 'csr';

export type SubViewId = 'about' | 'profile' | 'notifications';

export type GtstDashboardScreen =
  | 'dashboard'
  | 'dashboard-profile'
  | 'dashboard-edit-profile'
  | 'dashboard-registration'
  | 'dashboard-payment-status'
  | 'dashboard-hall-ticket'
  | 'dashboard-study-materials'
  | 'dashboard-online-exam'
  | 'dashboard-exam-portal'
  | 'dashboard-exam-schedule'
  | 'dashboard-results'
  | 'dashboard-certificate'
  | 'dashboard-notifications';

export type GtstAuthScreen =
  | 'login'
  | 'signup'
  | 'forgot-password'
  | 'forgot-verify-otp'
  | 'forgot-reset-password'
  | 'forgot-success'
  | GtstDashboardScreen;

export type StatusVariant =
  | 'registration_open'
  | 'active'
  | 'coming_soon'
  | 'closed'
  | 'upcoming'
  | 'completed'
  | 'announcement'
  | 'info';

export type ProgramFilterCategory =
  | 'All'
  | 'Education'
  | 'Scholarships'
  | 'Women Empowerment'
  | 'Events'
  | 'Innovation';

export type ProgramIconKey =
  | 'gtst'
  | 'beautician'
  | 'rangavallika'
  | 'teachers'
  | 'science'
  | 'fashion';

export type QuickAccessIconKey = 'graduation' | 'flask' | 'award' | 'users';

export interface RouteDefinition {
  id: TabId;
  path: string;
  label: string;
  screenTitle: string;
  subtitle: string;
}

export interface ProgramDetailItem {
  label: string;
  value: string;
}

export interface FoundationProgram {
  id: string;
  name: string;
  subtitle?: string;
  category: string;
  filterCategories: readonly Exclude<ProgramFilterCategory, 'All'>[];
  summary: string;
  focusArea: string;
  accent: PastelAccent;
  iconKey: ProgramIconKey;
  status: StatusVariant;
  statusLabel: string;
  highlightBadge?: string;
  imagePath: string;
  fallbackImagePath: string;
  imageAlt: string;
  details: readonly ProgramDetailItem[];
  registrationAvailable?: boolean;
  registrationAction:
    | { type: 'external_url'; url: string; label?: string }
    | { type: 'mailto'; email: string; subject: string; label?: string }
    | { type: 'route'; routePath: string; note: string; label?: string };
  viewMoreAction:
    | { type: 'external_url'; url: string }
    | { type: 'route'; routePath: string };
}

export interface HeroSlide {
  id: string;
  title: string;
  description: string;
  imagePath: string;
  imageAlt: string;
  targetTab: TabId;
  targetProgramId?: string;
}

export interface QuickAccessCardItem {
  id: string;
  title: string;
  iconKey: QuickAccessIconKey;
  accent: PastelAccent;
  targetTab: TabId;
  targetProgramId?: string;
}

export interface InitiativeCardItem {
  id: string;
  title: string;
  description: string;
  imagePath: string;
  imageAlt: string;
  accent: PastelAccent;
  targetTab: TabId;
  targetProgramId?: string;
}

export interface FoundationAnnouncement {
  id: string;
  title: string;
  category: string;
  summary: string;
  publishedDate?: string;
  targetTab?: TabId;
}

export interface FoundationEvent {
  id: string;
  title: string;
  dateLabel: string;
  location?: string;
  imagePath?: string;
  imageAlt?: string;
  registrationUrl?: string;
}

export interface MissionPillar {
  id: string;
  title: string;
  accent: PastelAccent;
}

export interface FoundationNotification {
  id: string;
  title: string;
  summary: string;
  category: string;
  publishedLabel: string;
  unread: boolean;
}

export type AsyncViewStatus = 'idle' | 'loading' | 'success' | 'empty' | 'error';

export interface SectionDataState<T> {
  status: AsyncViewStatus;
  data: T[];
  errorMessage?: string;
}
