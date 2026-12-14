import { GTST_AUTH_CONFIG } from '../data/gtstAuth.ts';
import { resolveProductionHttpsAssetUrl } from '../data/isoCertifications.ts';
import type { GtstDashboardScreen } from '../types/foundation.ts';
import {
  sanitizeAadhaarDigits,
  validateIndianMobile,
} from './gtstAuthService.ts';

/**
 * Authenticated GTST+ Student Profile returned exclusively by the backend.
 * Never populated with hardcoded or sample student records.
 */
export interface GtstStudentProfile {
  fullName: string;
  registrationId: string;
  dob?: string;
  gender?: string;
  email?: string;
  mobile?: string;
  studentClass?: string;
  school?: string;
  schoolType?: string;
  medium?: string;
  parentName?: string;
  /** Strictly masked as XXXX-XXXX-1234 — never stores full Aadhaar in dashboard UI */
  aadhaarMasked: string;
  profileImageUrl?: string;
  /** Explicit list of editable field keys supported by the backend, if any */
  editableFields?: readonly GtstEditableProfileField[];
}

export type GtstEditableProfileField =
  | 'fullName'
  | 'email'
  | 'mobile'
  | 'gender'
  | 'studentClass'
  | 'school'
  | 'schoolType'
  | 'medium'
  | 'parentName';

export interface GtstProfileUpdateInput {
  fullName?: string;
  email?: string;
  mobile?: string;
  gender?: string;
  studentClass?: string;
  school?: string;
  schoolType?: string;
  medium?: string;
  parentName?: string;
}

export interface GtstProfileUpdateValidationErrors {
  fullName?: string;
  email?: string;
  mobile?: string;
  school?: string;
  parentName?: string;
}

export interface GtstRegistrationPaymentStatus {
  registrationComplete: boolean;
  /** True ONLY when backend explicitly confirms registration & enrollment are active */
  enrolledActive: boolean;
  registrationStatusLabel: string;
  applicationStatusLabel: string;
  detailsSaved?: boolean;
  /** True only when backend explicitly indicates document uploads are part of workflow */
  documentsSupported?: boolean;
  /** True only when backend explicitly verifies uploaded document records */
  documentsUploaded?: boolean;
  paymentStatus: 'paid' | 'pending' | 'failed' | 'exempt' | 'unknown';
  paymentStatusLabel: string;
  paymentRawStatus?: string;
  paymentReference?: string;
  amountPaidDisplay?: string;
  paymentDateIso?: string;
  paymentDateDisplay?: string;
  lastUpdatedIso?: string;
  submittedAt?: string;
}

export interface GtstHallTicketRecord {
  available: boolean;
  eligible: boolean;
  /** Used to verify ownership against authenticated student's registrationId */
  studentRegistrationId?: string;
  hallTicketNumber?: string;
  studentName?: string;
  studentClass?: string;
  examName?: string;
  examTime?: string;
  reason?: string;
  rollNumber?: string;
  examCenter?: string;
  reportingTime?: string;
  examDateIso?: string;
  viewUrl?: string;
  downloadUrl?: string;
}

export interface GtstStudyMaterialItem {
  id: string;
  title: string;
  subject?: string;
  category?: string;
  studentClass?: string;
  classNumber?: 6 | 7 | 8 | 9;
  allowAllClasses?: boolean;
  medium?: string;
  fileType?: string;
  fileSizeDisplay?: string;
  publishedDateDisplay?: string;
  resourceUrl?: string;
  downloadUrl?: string;
}

export interface GtstExamScheduleItem {
  id: string;
  title: string;
  startIso: string;
  endIso?: string;
  displayWindow: string;
  classNumber?: 6 | 7 | 8 | 9;
  sessionPeriod?: 'morning' | 'afternoon';
  checkInDisplay?: string;
  examTimeDisplay?: string;
  questionSummary?: string;
  durationDisplay?: string;
  mode?: string;
  status?: 'upcoming' | 'live' | 'completed';
}

export type GtstOnlineExamState =
  | 'upcoming'
  | 'checkin_open'
  | 'live'
  | 'completed'
  | 'results_published';

export interface GtstOnlineExamStatus {
  eligible: boolean;
  canStartNow: boolean;
  examState: GtstOnlineExamState;
  examTitle?: string;
  examType?: string;
  examDateDisplay?: string;
  examStartIso?: string;
  examEndIso?: string;
  checkInStartIso?: string;
  checkInTimeDisplay?: string;
  examTimeDisplay?: string;
  durationMinutes?: number;
  sectionsSummary?: string;
  windowDisplay?: string;
  portalUrl?: string;
  serverTimeIso?: string;
  /** Server clock minus local clock in ms, used for authoritative countdown */
  clockOffsetMs: number;
  reason?: string;
  securityRules: readonly string[];
}

export interface GtstResultSubjectScore {
  subject: string;
  scoreDisplay?: string;
  correct?: number;
  incorrect?: number;
  attempted?: number;
  total?: number;
}

export interface GtstResultMistakeItem {
  questionNumber?: string | number;
  subject?: string;
  questionText?: string;
  selectedAnswer?: string;
  correctAnswer?: string;
  explanation?: string;
}

export interface GtstResultRecord {
  id: string;
  examTitle: string;
  published: boolean;
  studentRegistrationId?: string;
  publishedAt?: string;
  scoreDisplay?: string;
  totalQuestions?: number;
  attempted?: number;
  unattempted?: number;
  correct?: number;
  incorrect?: number;
  rankDisplay?: string;
  stateRankDisplay?: string;
  proctoringSummary?: string;
  subjectBreakdown?: readonly GtstResultSubjectScore[];
  mistakeReview?: readonly GtstResultMistakeItem[];
  scorecardPdfUrl?: string;
  remarks?: string;
}

export interface GtstCertificateRecord {
  id: string;
  title: string;
  available: boolean;
  studentRegistrationId?: string;
  certificateNumber?: string;
  credentialId?: string;
  verificationStatus?: 'verified' | 'pending';
  issuedAt?: string;
  viewUrl?: string;
  downloadUrl?: string;
  reason?: string;
}

export interface GtstStudentNotificationItem {
  id: string;
  title: string;
  message: string;
  category?: 'alert' | 'result' | 'exam' | 'general';
  badgeLabel?: string;
  publishedAt?: string;
  eventDateIso?: string;
  highlights?: readonly string[];
  actionLabel?: string;
  targetSection?: GtstDashboardScreen;
  requiresHallTicketAvailable?: boolean;
  unread?: boolean;
}

export interface GtstAuthenticatedSession {
  /** Confirmed via server login or backend session validation endpoint */
  authenticatedAt: string;
  /** Optional bearer token kept strictly in memory (never persisted to localStorage) */
  accessToken?: string;
  /** Initial student profile if returned directly by login/session endpoint */
  profile: GtstStudentProfile | null;
}

export type GtstResourceOutcome<T> =
  | { status: 'loaded'; data: T }
  | { status: 'empty'; message: string }
  | { status: 'pending_backend'; message: string }
  | { status: 'unauthorized'; message: string }
  | { status: 'error'; message: string };

export type GtstSessionValidationOutcome =
  | { status: 'valid'; session: GtstAuthenticatedSession }
  | { status: 'unauthenticated'; message: string }
  | { status: 'backend_not_configured'; message: string }
  | { status: 'error'; message: string };

export interface GtstTimetableSlotReference {
  classNumber: 6 | 7 | 8 | 9;
  classLabel: string;
  ordinalLabel: string;
  sessionPeriod: 'morning' | 'afternoon';
  sessionLabel: string;
  checkInTime: string;
  examWindow: string;
  questionSummary: string;
  durationLabel: string;
}

/**
 * Official GTST+ Mock-2 Reference Timetable structure (Classes 6–9).
 * Treated strictly as reference schedule guidance unless verified as active
 * or upcoming by the backend exam schedule service.
 */
export const GTST_MOCK2_REFERENCE_TIMETABLE: readonly GtstTimetableSlotReference[] = [
  {
    classNumber: 6,
    classLabel: 'Class 6',
    ordinalLabel: '6th Class',
    sessionPeriod: 'morning',
    sessionLabel: 'Morning Session',
    checkInTime: '09:50 AM IST',
    examWindow: '10:00 AM – 11:00 AM',
    questionSummary: '60 Questions (60 Min)',
    durationLabel: '1 Hour (60 Min)',
  },
  {
    classNumber: 7,
    classLabel: 'Class 7',
    ordinalLabel: '7th Class',
    sessionPeriod: 'morning',
    sessionLabel: 'Morning Session',
    checkInTime: '11:50 AM IST',
    examWindow: '12:00 PM – 01:00 PM',
    questionSummary: '60 Questions (60 Min)',
    durationLabel: '1 Hour (60 Min)',
  },
  {
    classNumber: 8,
    classLabel: 'Class 8',
    ordinalLabel: '8th Class',
    sessionPeriod: 'afternoon',
    sessionLabel: 'Afternoon Session',
    checkInTime: '01:50 PM IST',
    examWindow: '02:00 PM – 03:00 PM',
    questionSummary: '60 Questions (60 Min)',
    durationLabel: '1 Hour (60 Min)',
  },
  {
    classNumber: 9,
    classLabel: 'Class 9',
    ordinalLabel: '9th Class',
    sessionPeriod: 'afternoon',
    sessionLabel: 'Afternoon Session',
    checkInTime: '03:50 PM IST',
    examWindow: '04:00 PM – 05:00 PM',
    questionSummary: '60 Questions (60 Min)',
    durationLabel: '1 Hour (60 Min)',
  },
] as const;

export const GTST_ONLINE_EXAM_INSTRUCTIONS: readonly string[] = [
  'Allow all required permissions (camera, microphone, location, etc.).',
  'Do not switch tabs or use right click.',
  'Fullscreen mode is required during the exam.',
  'Once a section is completed, you cannot go back to the previous section.',
  'Do not use remote desktop or any screen-sharing software. This exam is monitored for fair conduct.',
] as const;

export const GTST_EXAM_SUBJECTS_SUMMARY = [
  'English',
  'Reasoning',
  'Science',
  'Mathematics',
] as const;

/**
 * Masks any Aadhaar number strictly as `XXXX-XXXX-1234`, showing ONLY the last
 * 4 digits. Never returns the full 12-digit Aadhaar number.
 */
export function maskAadhaarStrict(rawAadhaar?: string | null): string {
  if (!rawAadhaar) return 'XXXX-XXXX-XXXX';
  const trimmed = rawAadhaar.trim();
  const lastFourMatch = /(\d{4})\s*$/.exec(trimmed);
  if (lastFourMatch) {
    return `XXXX-XXXX-${lastFourMatch[1]}`;
  }
  const digits = sanitizeAadhaarDigits(trimmed);
  if (digits.length >= 4) {
    return `XXXX-XXXX-${digits.slice(-4)}`;
  }
  return 'XXXX-XXXX-XXXX';
}

/**
 * Extracts a normalized GTST+ class number (6 | 7 | 8 | 9) from backend strings
 * such as "Class 6", "6th", "6", "VI", "Grade 8", etc.
 */
export function normalizeGtstClassNumber(
  rawClass?: string | number | null,
): 6 | 7 | 8 | 9 | null {
  if (typeof rawClass === 'number') {
    if (rawClass === 6 || rawClass === 7 || rawClass === 8 || rawClass === 9) {
      return rawClass;
    }
    return null;
  }
  if (!rawClass) return null;
  const normalized = rawClass.trim().toUpperCase();
  const digitMatch = /\b([6-9])\b/.exec(normalized) ?? /([6-9])(?:TH)?/.exec(normalized);
  if (digitMatch) {
    return Number(digitMatch[1]) as 6 | 7 | 8 | 9;
  }
  if (/\bIX\b/.test(normalized)) return 9;
  if (/\bVIII\b/.test(normalized)) return 8;
  if (/\bVII\b/.test(normalized)) return 7;
  if (/\bVI\b/.test(normalized)) return 6;
  return null;
}

/**
 * Returns the verified HTTPS official syllabus PDF URL for a student's class.
 * Uses the supplied official URL for Class 6 and optional verified env URLs
 * for Classes 7–9 without inventing unverified links.
 */
export function getOfficialSyllabusPdfUrlForClass(
  classNumber: 6 | 7 | 8 | 9 | null,
): string | undefined {
  if (classNumber === 6) {
    return (
      resolveProductionHttpsAssetUrl(
        import.meta.env?.VITE_GTST_SYLLABUS_CLASS_6_URL,
      ) ?? GTST_AUTH_CONFIG.officialClass6SyllabusPdfUrl
    );
  }
  if (classNumber === 7) {
    return resolveProductionHttpsAssetUrl(
      import.meta.env?.VITE_GTST_SYLLABUS_CLASS_7_URL,
    );
  }
  if (classNumber === 8) {
    return resolveProductionHttpsAssetUrl(
      import.meta.env?.VITE_GTST_SYLLABUS_CLASS_8_URL,
    );
  }
  if (classNumber === 9) {
    return resolveProductionHttpsAssetUrl(
      import.meta.env?.VITE_GTST_SYLLABUS_CLASS_9_URL,
    );
  }
  return undefined;
}

/**
 * Strictly filters study materials so students can only access resources for
 * their registered class (unless a record explicitly allows all classes).
 */
export function filterStudyMaterialsForStudentClass(
  materials: readonly GtstStudyMaterialItem[],
  studentClass?: string | null,
): GtstStudyMaterialItem[] {
  const targetClass = normalizeGtstClassNumber(studentClass);
  if (!targetClass) {
    return materials.filter((item) => Boolean(item.allowAllClasses));
  }

  return materials.filter((item) => {
    if (item.allowAllClasses) return true;
    const itemClass =
      item.classNumber ?? normalizeGtstClassNumber(item.studentClass);
    return itemClass === targetClass;
  });
}

/**
 * Formats an ISO timestamp in the user's local timezone (e.g. "17 Sept 2026, 11:10 AM").
 * If input is already a human-readable date string that cannot be parsed as ISO,
 * returns the trimmed string cleanly.
 */
export function formatLocalDateTime(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    return trimmed;
  }

  try {
    return new Intl.DateTimeFormat(undefined, {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(parsed);
  } catch {
    return parsed.toLocaleString();
  }
}

/**
 * Computes a time-appropriate greeting based on the device's local clock.
 */
export function getTimeAppropriateGreeting(now: Date = new Date()): string {
  const hour = now.getHours();
  if (hour >= 5 && hour < 12) return 'Good Morning';
  if (hour >= 12 && hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

/**
 * Returns true if an ISO date/time has NOT expired relative to `now`.
 * Used to guarantee expired exam dates are never presented as upcoming events.
 */
export function isUpcomingEventDate(
  isoDate?: string | null,
  now: Date = new Date(),
): boolean {
  if (!isoDate) return true;
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return false;
  return parsed.getTime() >= now.getTime();
}

/**
 * Computes the authoritative GTST+ Online Exam state using backend timestamps
 * and server-adjusted current time. Never marks an exam live or upcoming from
 * hardcoded copy.
 */
export function computeOnlineExamState(params: {
  backendState?: GtstOnlineExamState;
  resultsPublished?: boolean;
  checkInStartIso?: string;
  examStartIso?: string;
  examEndIso?: string;
  nowMs?: number;
}): GtstOnlineExamState {
  if (params.resultsPublished || params.backendState === 'results_published') {
    return 'results_published';
  }

  const nowMs = params.nowMs ?? Date.now();
  const startMs = params.examStartIso ? Date.parse(params.examStartIso) : NaN;
  const endMs = params.examEndIso ? Date.parse(params.examEndIso) : NaN;
  const checkInMs = params.checkInStartIso
    ? Date.parse(params.checkInStartIso)
    : Number.isFinite(startMs)
      ? startMs - 10 * 60 * 1000
      : NaN;

  if (Number.isFinite(endMs) && nowMs >= endMs) {
    return 'completed';
  }
  if (Number.isFinite(startMs) && nowMs >= startMs) {
    return 'live';
  }
  if (Number.isFinite(checkInMs) && nowMs >= checkInMs) {
    return 'checkin_open';
  }
  if (Number.isFinite(startMs) && nowMs < startMs) {
    return 'upcoming';
  }

  return params.backendState ?? 'completed';
}

export interface ExamCountdownSnapshot {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  shouldDisplay: boolean;
}

/**
 * Calculates live countdown until exam start using server-adjusted timestamp.
 * Automatically hides (`shouldDisplay: false`) once exam has started or ended.
 */
export function calculateExamCountdown(
  examStartIso?: string | null,
  nowMs: number = Date.now(),
): ExamCountdownSnapshot {
  if (!examStartIso) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, shouldDisplay: false };
  }
  const startMs = Date.parse(examStartIso);
  if (!Number.isFinite(startMs)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, shouldDisplay: false };
  }
  const diffMs = startMs - nowMs;
  if (diffMs <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, shouldDisplay: false };
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds, shouldDisplay: true };
}

/**
 * Verifies that a backend record belongs to the authenticated student whenever
 * the record carries a studentRegistrationId. Prevents cross-student exposure.
 */
export function verifyRecordOwnership(
  recordRegistrationId: string | undefined,
  authenticatedRegistrationId: string | undefined,
): boolean {
  if (!recordRegistrationId) return true;
  if (!authenticatedRegistrationId) return false;
  return (
    recordRegistrationId.trim().toUpperCase() ===
    authenticatedRegistrationId.trim().toUpperCase()
  );
}

/**
 * Removes duplicate announcements/notifications by ID and normalized title+message,
 * filters out expired event alerts so students never see outdated dates as upcoming,
 * and filters out hall-ticket-released notices when the hall ticket is not yet available.
 */
export function normalizeStudentAnnouncements(
  items: readonly GtstStudentNotificationItem[],
  now: Date = new Date(),
  options: { hallTicketAvailable?: boolean } = {},
): GtstStudentNotificationItem[] {
  const seenIds = new Set<string>();
  const seenSignatures = new Set<string>();
  const result: GtstStudentNotificationItem[] = [];

  for (const item of items) {
    const title = item.title?.trim();
    const message = item.message?.trim();
    if (!title && !message) continue;

    if (item.eventDateIso && !isUpcomingEventDate(item.eventDateIso, now)) {
      continue;
    }

    const mentionsHallTicketReleased =
      item.requiresHallTicketAvailable ||
      /hall\s*ticket\s*(is\s*)?(released|ready|available)/i.test(
        `${title ?? ''} ${message ?? ''}`,
      );
    if (mentionsHallTicketReleased && options.hallTicketAvailable === false) {
      continue;
    }

    const idKey = item.id?.trim();
    const sigKey = `${(title ?? '').toLowerCase()}::${(message ?? '').toLowerCase()}`;

    if ((idKey && seenIds.has(idKey)) || seenSignatures.has(sigKey)) {
      continue;
    }

    if (idKey) seenIds.add(idKey);
    seenSignatures.add(sigKey);
    result.push({
      ...item,
      id: idKey || `notice-${result.length + 1}`,
      title: title || 'GTST+ Notice',
      message: message || '',
    });
  }

  return result;
}

/**
 * Filters exam schedules so expired dates are never labelled as upcoming events.
 */
export function classifyExamSchedules(
  schedules: readonly GtstExamScheduleItem[],
  now: Date = new Date(),
): {
  upcoming: GtstExamScheduleItem[];
  completed: GtstExamScheduleItem[];
} {
  const upcoming: GtstExamScheduleItem[] = [];
  const completed: GtstExamScheduleItem[] = [];

  for (const item of schedules) {
    const cutoffIso = item.endIso || item.startIso;
    if (isUpcomingEventDate(cutoffIso, now)) {
      upcoming.push({ ...item, status: item.status === 'live' ? 'live' : 'upcoming' });
    } else {
      completed.push({ ...item, status: 'completed' });
    }
  }

  return { upcoming, completed };
}

function readOptionalString(
  obj: Record<string, unknown>,
  keys: readonly string[],
): string | undefined {
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === 'string' && val.trim().length > 0) {
      return val.trim();
    }
  }
  return undefined;
}

function readOptionalBoolean(
  obj: Record<string, unknown>,
  keys: readonly string[],
): boolean | undefined {
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === 'boolean') return val;
  }
  return undefined;
}

function readOptionalNumber(
  obj: Record<string, unknown>,
  keys: readonly string[],
): number | undefined {
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === 'number' && Number.isFinite(val)) return val;
  }
  return undefined;
}

const ALLOWED_EDITABLE_FIELDS: ReadonlySet<GtstEditableProfileField> = new Set([
  'fullName',
  'email',
  'mobile',
  'gender',
  'studentClass',
  'school',
  'schoolType',
  'medium',
  'parentName',
]);

const ALLOWED_NOTIFICATION_SECTIONS: ReadonlySet<GtstDashboardScreen> = new Set([
  'dashboard',
  'dashboard-profile',
  'dashboard-registration',
  'dashboard-payment-status',
  'dashboard-hall-ticket',
  'dashboard-study-materials',
  'dashboard-online-exam',
  'dashboard-exam-schedule',
  'dashboard-results',
  'dashboard-certificate',
  'dashboard-notifications',
]);

function inferNotificationTargetSection(
  rawTarget: string | undefined,
  category: GtstStudentNotificationItem['category'],
  titleAndMessage: string,
): GtstDashboardScreen {
  if (rawTarget && ALLOWED_NOTIFICATION_SECTIONS.has(rawTarget as GtstDashboardScreen)) {
    return rawTarget as GtstDashboardScreen;
  }
  const lower = titleAndMessage.toLowerCase();
  if (category === 'result' || lower.includes('result') || lower.includes('scorecard')) {
    return 'dashboard-results';
  }
  if (lower.includes('hall ticket') || lower.includes('admit card')) {
    return 'dashboard-hall-ticket';
  }
  if (lower.includes('syllabus') || lower.includes('study material')) {
    return 'dashboard-study-materials';
  }
  if (lower.includes('certificate')) {
    return 'dashboard-certificate';
  }
  if (lower.includes('timetable') || lower.includes('schedule')) {
    return 'dashboard-exam-schedule';
  }
  if (category === 'exam' || lower.includes('mock exam') || lower.includes('online exam')) {
    return 'dashboard-online-exam';
  }
  if (lower.includes('payment') || lower.includes('application')) {
    return 'dashboard-payment-status';
  }
  return 'dashboard-profile';
}

/**
 * Safely parses a backend student profile JSON payload into a strict, masked
 * `GtstStudentProfile`. Automatically strips full Aadhaar digits and never
 * reads or retains passwords/OTPs.
 */
export function parseBackendStudentProfile(
  raw: unknown,
): GtstStudentProfile | null {
  if (!raw || typeof raw !== 'object') return null;
  const container = raw as Record<string, unknown>;
  const record =
    container.student && typeof container.student === 'object'
      ? (container.student as Record<string, unknown>)
      : container.profile && typeof container.profile === 'object'
        ? (container.profile as Record<string, unknown>)
        : container.data && typeof container.data === 'object'
          ? (container.data as Record<string, unknown>)
          : container;

  const fullName = readOptionalString(record, [
    'fullName',
    'full_name',
    'name',
    'studentName',
    'student_name',
  ]);
  const registrationId = readOptionalString(record, [
    'registrationId',
    'registration_id',
    'regId',
    'reg_id',
    'registrationNumber',
  ]);

  if (!fullName && !registrationId) {
    return null;
  }

  const rawAadhaar = readOptionalString(record, [
    'aadhaarMasked',
    'aadhaar_masked',
    'aadhaarLast4',
    'aadhaar_last4',
    'aadhaarNumber',
    'aadhaar_number',
    'aadhaar',
  ]);

  const rawPhoto = readOptionalString(record, [
    'profileImageUrl',
    'profile_image_url',
    'photoUrl',
    'photo_url',
    'avatarUrl',
  ]);

  const rawEditable = Array.isArray(record.editableFields)
    ? record.editableFields.filter(
        (field): field is GtstEditableProfileField =>
          typeof field === 'string' &&
          ALLOWED_EDITABLE_FIELDS.has(field as GtstEditableProfileField),
      )
    : undefined;

  return {
    fullName: fullName ?? 'GTST+ Student',
    registrationId: registrationId ?? 'Unavailable',
    dob: readOptionalString(record, ['dob', 'dateOfBirth', 'date_of_birth']),
    gender: readOptionalString(record, ['gender']),
    email: readOptionalString(record, ['email']),
    mobile: readOptionalString(record, [
      'mobile',
      'mobileNumber',
      'mobile_number',
      'phone',
    ]),
    studentClass: readOptionalString(record, [
      'studentClass',
      'class',
      'className',
      'grade',
    ]),
    school: readOptionalString(record, ['school', 'schoolName', 'school_name']),
    schoolType: readOptionalString(record, ['schoolType', 'school_type']),
    medium: readOptionalString(record, ['medium', 'studyMedium']),
    parentName: readOptionalString(record, [
      'parentName',
      'parent_name',
      'fatherName',
      'father_name',
      'guardianName',
    ]),
    aadhaarMasked: maskAadhaarStrict(rawAadhaar),
    profileImageUrl: resolveProductionHttpsAssetUrl(rawPhoto),
    editableFields:
      rawEditable && rawEditable.length > 0 ? rawEditable : undefined,
  };
}

/**
 * Validates student profile edits before submitting to the backend update API.
 */
export function validateGtstProfileUpdate(
  input: GtstProfileUpdateInput,
): GtstProfileUpdateValidationErrors {
  const errors: GtstProfileUpdateValidationErrors = {};

  if (input.fullName !== undefined) {
    const trimmed = input.fullName.trim();
    if (trimmed.length < 2) {
      errors.fullName = 'Full name must be at least 2 characters.';
    } else if (trimmed.length > 120) {
      errors.fullName = 'Full name must be under 120 characters.';
    }
  }

  if (input.email !== undefined && input.email.trim().length > 0) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
  }

  if (input.mobile !== undefined && input.mobile.trim().length > 0) {
    const mobileErr = validateIndianMobile(input.mobile);
    if (mobileErr) {
      errors.mobile = mobileErr;
    }
  }

  if (input.school !== undefined && input.school.trim().length > 180) {
    errors.school = 'School name must be under 180 characters.';
  }

  if (input.parentName !== undefined && input.parentName.trim().length > 120) {
    errors.parentName = 'Parent name must be under 120 characters.';
  }

  return errors;
}

function buildAuthHeaders(accessToken?: string): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }
  return headers;
}

async function fetchAuthenticatedJson(
  endpointCandidate: string | undefined,
  pendingLabel: string,
  accessToken?: string,
): Promise<GtstResourceOutcome<unknown>> {
  const verifiedEndpoint = resolveProductionHttpsAssetUrl(endpointCandidate);
  if (!verifiedEndpoint) {
    return {
      status: 'pending_backend',
      message: `${pendingLabel} requires backend API configuration in this app build. No placeholder data is shown.`,
    };
  }

  try {
    const response = await fetch(verifiedEndpoint, {
      method: 'GET',
      credentials: 'include',
      headers: buildAuthHeaders(accessToken),
    });

    if (response.status === 401 || response.status === 403) {
      return {
        status: 'unauthorized',
        message: 'Your session has expired. Please log in again.',
      };
    }

    if (response.status === 404) {
      return {
        status: 'empty',
        message: `${pendingLabel} is not available for your account yet.`,
      };
    }

    if (!response.ok) {
      return {
        status: 'error',
        message: `Unable to load ${pendingLabel.toLowerCase()} (server status ${response.status}). Please retry.`,
      };
    }

    const json: unknown = await response.json();
    return { status: 'loaded', data: json };
  } catch {
    return {
      status: 'error',
      message: `Network error while loading ${pendingLabel.toLowerCase()}. Please check your connection and tap Retry.`,
    };
  }
}

/**
 * Restores/validates the GTST+ student session strictly through the backend
 * session validation endpoint (never relies on a frontend-only boolean flag).
 */
export async function validateGtstStudentSession(
  options: { sessionApiUrl?: string; accessToken?: string } = {},
): Promise<GtstSessionValidationOutcome> {
  const endpointCandidate =
    options.sessionApiUrl !== undefined
      ? options.sessionApiUrl
      : GTST_AUTH_CONFIG.sessionApiUrl;
  const verifiedEndpoint = resolveProductionHttpsAssetUrl(endpointCandidate);

  if (!verifiedEndpoint) {
    return {
      status: 'backend_not_configured',
      message:
        'Session validation endpoint (VITE_GTST_SESSION_API_URL) is not configured in this build.',
    };
  }

  try {
    const response = await fetch(verifiedEndpoint, {
      method: 'GET',
      credentials: 'include',
      headers: buildAuthHeaders(options.accessToken),
    });

    if (response.status === 401 || response.status === 403) {
      return {
        status: 'unauthenticated',
        message: 'Your session has expired. Please log in to continue.',
      };
    }

    if (!response.ok) {
      return {
        status: 'error',
        message: `Unable to verify your session right now (server status ${response.status}).`,
      };
    }

    const body: unknown = await response.json().catch(() => null);
    const profile = parseBackendStudentProfile(body);
    return {
      status: 'valid',
      session: {
        authenticatedAt: new Date().toISOString(),
        accessToken: options.accessToken,
        profile,
      },
    };
  } catch {
    return {
      status: 'error',
      message: 'Unable to reach the authentication server to verify your session.',
    };
  }
}

/**
 * Fetches the authenticated student's profile strictly from the server session.
 * Never accepts a registrationId parameter to prevent unauthorized cross-student access.
 */
export async function fetchGtstStudentProfile(
  options: { profileApiUrl?: string; accessToken?: string } = {},
): Promise<GtstResourceOutcome<GtstStudentProfile>> {
  const raw = await fetchAuthenticatedJson(
    options.profileApiUrl !== undefined
      ? options.profileApiUrl
      : GTST_AUTH_CONFIG.studentProfileApiUrl,
    'Student Profile',
    options.accessToken,
  );
  if (raw.status !== 'loaded') return raw;

  const profile = parseBackendStudentProfile(raw.data);
  if (!profile) {
    return {
      status: 'empty',
      message: 'Student profile details are not available yet.',
    };
  }
  return { status: 'loaded', data: profile };
}

/**
 * Updates editable profile fields through the existing backend profile update API.
 * Strictly strips protected identity fields (registrationId, aadhaar, password)
 * so they can never be modified from the client.
 */
export async function updateGtstStudentProfile(
  input: GtstProfileUpdateInput,
  options: {
    profileUpdateApiUrl?: string;
    accessToken?: string;
    allowedFields?: readonly GtstEditableProfileField[];
  } = {},
): Promise<GtstResourceOutcome<GtstStudentProfile>> {
  const validationErrors = validateGtstProfileUpdate(input);
  const firstError =
    validationErrors.fullName ??
    validationErrors.email ??
    validationErrors.mobile ??
    validationErrors.school ??
    validationErrors.parentName;
  if (firstError) {
    return { status: 'error', message: firstError };
  }

  const endpointCandidate =
    options.profileUpdateApiUrl !== undefined
      ? options.profileUpdateApiUrl
      : GTST_AUTH_CONFIG.profileUpdateApiUrl;
  const verifiedEndpoint = resolveProductionHttpsAssetUrl(endpointCandidate);
  if (!verifiedEndpoint) {
    return {
      status: 'pending_backend',
      message:
        'Profile editing endpoint (VITE_GTST_PROFILE_UPDATE_API_URL) is pending backend integration.',
    };
  }

  const permittedSet = options.allowedFields
    ? new Set<GtstEditableProfileField>(options.allowedFields)
    : ALLOWED_EDITABLE_FIELDS;

  const sanitizedBody: Record<string, string> = {};
  for (const [key, value] of Object.entries(input)) {
    if (
      permittedSet.has(key as GtstEditableProfileField) &&
      typeof value === 'string'
    ) {
      sanitizedBody[key] = value.trim();
    }
  }

  try {
    const response = await fetch(verifiedEndpoint, {
      method: 'PATCH',
      credentials: 'include',
      headers: {
        ...buildAuthHeaders(options.accessToken),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(sanitizedBody),
    });

    if (response.status === 401 || response.status === 403) {
      return {
        status: 'unauthorized',
        message: 'Your session has expired. Please log in again.',
      };
    }

    if (!response.ok) {
      return {
        status: 'error',
        message: `Unable to save profile changes (server status ${response.status}). Please retry.`,
      };
    }

    const body: unknown = await response.json().catch(() => null);
    const updated = parseBackendStudentProfile(body);
    if (!updated) {
      return {
        status: 'empty',
        message: 'Profile saved. Refreshing student details...',
      };
    }
    return { status: 'loaded', data: updated };
  } catch {
    return {
      status: 'error',
      message: 'Network error while updating your profile. Please retry.',
    };
  }
}

export async function fetchGtstRegistrationStatus(
  options: { registrationStatusApiUrl?: string; accessToken?: string } = {},
): Promise<GtstResourceOutcome<GtstRegistrationPaymentStatus>> {
  const raw = await fetchAuthenticatedJson(
    options.registrationStatusApiUrl !== undefined
      ? options.registrationStatusApiUrl
      : GTST_AUTH_CONFIG.registrationStatusApiUrl,
    'Registration & Payment Status',
    options.accessToken,
  );
  if (raw.status !== 'loaded') return raw;

  const obj = (raw.data ?? {}) as Record<string, unknown>;
  const paymentRawStr = readOptionalString(obj, [
    'paymentStatus',
    'payment_status',
    'transactionStatus',
    'status',
  ]);
  const paymentLower = (paymentRawStr ?? 'unknown').toLowerCase();
  const paymentStatus: GtstRegistrationPaymentStatus['paymentStatus'] =
    paymentLower === 'paid' || paymentLower === 'success' || paymentLower === 'completed'
      ? 'paid'
      : paymentLower === 'pending' || paymentLower === 'processing'
        ? 'pending'
        : paymentLower === 'failed'
          ? 'failed'
          : paymentLower === 'exempt'
            ? 'exempt'
            : 'unknown';

  const registrationComplete = Boolean(
    obj.registrationComplete ?? obj.registration_complete,
  );
  const enrolledFlag = readOptionalBoolean(obj, [
    'enrolledActive',
    'enrolled_active',
    'isEnrolled',
    'enrolled',
  ]);
  const enrolledActive =
    enrolledFlag !== undefined
      ? Boolean(registrationComplete && enrolledFlag)
      : Boolean(registrationComplete && (paymentStatus === 'paid' || paymentStatus === 'exempt'));

  const paymentDateIso = readOptionalString(obj, [
    'paymentDateIso',
    'payment_date',
    'paidAt',
    'paid_at',
  ]);
  const lastUpdatedIso = readOptionalString(obj, [
    'lastUpdatedIso',
    'updatedAt',
    'updated_at',
    'paymentDateIso',
    'paidAt',
  ]);

  const rawAmount = obj.amountPaid ?? obj.amount;
  const amountPaidDisplay =
    readOptionalString(obj, ['amountPaidDisplay', 'amountDisplay']) ??
    (typeof rawAmount === 'number'
      ? `₹${rawAmount}`
      : typeof rawAmount === 'string' && rawAmount.trim()
        ? rawAmount.trim()
        : undefined);

  return {
    status: 'loaded',
    data: {
      registrationComplete,
      enrolledActive,
      registrationStatusLabel:
        readOptionalString(obj, ['registrationStatusLabel', 'registration_status']) ??
        (registrationComplete ? 'Registration Complete' : 'Registration Incomplete'),
      applicationStatusLabel:
        readOptionalString(obj, ['applicationStatusLabel', 'application_status']) ??
        (registrationComplete ? 'Verified' : 'In Progress'),
      detailsSaved: readOptionalBoolean(obj, ['detailsSaved', 'details_saved']),
      documentsSupported: readOptionalBoolean(obj, [
        'documentsSupported',
        'documents_supported',
        'documentsRequired',
      ]),
      documentsUploaded: readOptionalBoolean(obj, [
        'documentsUploaded',
        'documents_uploaded',
      ]),
      paymentStatus,
      paymentStatusLabel:
        readOptionalString(obj, ['paymentStatusLabel', 'payment_status_label']) ??
        (paymentStatus === 'paid' ? 'Completed (Paid)' : paymentStatus.toUpperCase()),
      paymentRawStatus:
        readOptionalString(obj, ['paymentRawStatus', 'transactionStatus']) ??
        (paymentStatus === 'paid' ? 'SUCCESS' : paymentRawStr?.toUpperCase()),
      paymentReference: readOptionalString(obj, [
        'paymentReference',
        'transactionId',
        'transaction_id',
        'payment_id',
      ]),
      amountPaidDisplay,
      paymentDateIso,
      paymentDateDisplay:
        readOptionalString(obj, ['paymentDateDisplay']) ??
        formatLocalDateTime(paymentDateIso),
      lastUpdatedIso,
      submittedAt: readOptionalString(obj, ['submittedAt', 'submitted_at']),
    },
  };
}

export async function fetchGtstHallTicket(
  options: {
    hallTicketApiUrl?: string;
    accessToken?: string;
    expectedRegistrationId?: string;
  } = {},
): Promise<GtstResourceOutcome<GtstHallTicketRecord>> {
  const raw = await fetchAuthenticatedJson(
    options.hallTicketApiUrl !== undefined
      ? options.hallTicketApiUrl
      : GTST_AUTH_CONFIG.hallTicketApiUrl,
    'Hall Ticket',
    options.accessToken,
  );
  if (raw.status !== 'loaded') return raw;

  const obj = (raw.data ?? {}) as Record<string, unknown>;
  const studentRegistrationId = readOptionalString(obj, [
    'studentRegistrationId',
    'registrationId',
    'registration_id',
  ]);

  if (
    !verifyRecordOwnership(
      studentRegistrationId,
      options.expectedRegistrationId,
    )
  ) {
    return {
      status: 'error',
      message:
        'Hall ticket verification failed: record does not match the authenticated student account.',
    };
  }

  return {
    status: 'loaded',
    data: {
      available: Boolean(obj.available),
      eligible: Boolean(obj.eligible),
      studentRegistrationId,
      hallTicketNumber: readOptionalString(obj, [
        'hallTicketNumber',
        'hall_ticket_number',
        'rollNumber',
        'roll_number',
      ]),
      studentName: readOptionalString(obj, ['studentName', 'student_name']),
      studentClass: readOptionalString(obj, ['studentClass', 'class']),
      examName: readOptionalString(obj, ['examName', 'exam_name']),
      examTime: readOptionalString(obj, ['examTime', 'exam_time']),
      reason: readOptionalString(obj, ['reason', 'message']),
      rollNumber: readOptionalString(obj, ['rollNumber', 'roll_number']),
      examCenter: readOptionalString(obj, ['examCenter', 'exam_center']),
      reportingTime: readOptionalString(obj, ['reportingTime', 'reporting_time']),
      examDateIso: readOptionalString(obj, ['examDateIso', 'exam_date']),
      viewUrl: resolveProductionHttpsAssetUrl(
        readOptionalString(obj, ['viewUrl', 'view_url', 'pdfUrl', 'url']),
      ),
      downloadUrl: resolveProductionHttpsAssetUrl(
        readOptionalString(obj, ['downloadUrl', 'download_url', 'pdfUrl', 'url']),
      ),
    },
  };
}

export async function fetchGtstStudyMaterials(
  options: {
    studyMaterialsApiUrl?: string;
    accessToken?: string;
    studentClass?: string;
  } = {},
): Promise<GtstResourceOutcome<GtstStudyMaterialItem[]>> {
  const raw = await fetchAuthenticatedJson(
    options.studyMaterialsApiUrl !== undefined
      ? options.studyMaterialsApiUrl
      : GTST_AUTH_CONFIG.studyMaterialsApiUrl,
    'Study Materials',
    options.accessToken,
  );
  if (raw.status !== 'loaded') return raw;

  const obj = raw.data as Record<string, unknown> | unknown[];
  const list = Array.isArray(obj)
    ? obj
    : Array.isArray(obj?.materials)
      ? obj.materials
      : Array.isArray(obj?.items)
        ? obj.items
        : [];

  const parsed: GtstStudyMaterialItem[] = list
    .filter((entry): entry is Record<string, unknown> => Boolean(entry && typeof entry === 'object'))
    .map((entry, idx) => {
      const studentClass = readOptionalString(entry, ['studentClass', 'class']);
      const classNumber =
        normalizeGtstClassNumber(
          readOptionalNumber(entry, ['classNumber', 'class_number']) ??
            studentClass,
        ) ?? undefined;

      const resourceUrl = resolveProductionHttpsAssetUrl(
        readOptionalString(entry, ['resourceUrl', 'fileUrl', 'viewUrl', 'url']),
      );
      const downloadUrl =
        resolveProductionHttpsAssetUrl(
          readOptionalString(entry, ['downloadUrl', 'download_url']),
        ) ?? resourceUrl;

      return {
        id: readOptionalString(entry, ['id']) ?? `material-${idx + 1}`,
        title: readOptionalString(entry, ['title', 'name']) ?? 'Study Material',
        subject: readOptionalString(entry, ['subject', 'category']),
        category: readOptionalString(entry, ['category', 'subject']),
        studentClass,
        classNumber,
        allowAllClasses: Boolean(entry.allowAllClasses ?? entry.allow_all_classes),
        medium: readOptionalString(entry, ['medium']),
        fileType: readOptionalString(entry, ['fileType', 'type']),
        fileSizeDisplay: readOptionalString(entry, [
          'fileSizeDisplay',
          'fileSize',
          'file_size',
          'size',
        ]),
        publishedDateDisplay:
          readOptionalString(entry, [
            'publishedDateDisplay',
            'uploadDate',
            'uploadedAt',
            'date',
          ]) ??
          formatLocalDateTime(readOptionalString(entry, ['publishedAt'])),
        resourceUrl,
        downloadUrl,
      };
    });

  // Strictly scope materials to the student's registered class whenever class is known
  const scoped = options.studentClass
    ? filterStudyMaterialsForStudentClass(parsed, options.studentClass)
    : parsed;

  if (scoped.length === 0) {
    return {
      status: 'empty',
      message: 'No study materials have been published for your class yet.',
    };
  }
  return { status: 'loaded', data: scoped };
}

export async function fetchGtstExamSchedule(
  options: { examScheduleApiUrl?: string; accessToken?: string } = {},
): Promise<GtstResourceOutcome<GtstExamScheduleItem[]>> {
  const raw = await fetchAuthenticatedJson(
    options.examScheduleApiUrl !== undefined
      ? options.examScheduleApiUrl
      : GTST_AUTH_CONFIG.examScheduleApiUrl,
    'Exam Schedule',
    options.accessToken,
  );
  if (raw.status !== 'loaded') return raw;

  const obj = raw.data as Record<string, unknown> | unknown[];
  const list = Array.isArray(obj)
    ? obj
    : Array.isArray(obj?.schedules)
      ? obj.schedules
      : Array.isArray(obj?.exams)
        ? obj.exams
        : [];

  const parsed: GtstExamScheduleItem[] = list
    .filter((entry): entry is Record<string, unknown> => Boolean(entry && typeof entry === 'object'))
    .map((entry, idx) => {
      const classNumber =
        normalizeGtstClassNumber(
          readOptionalNumber(entry, ['classNumber', 'class_number']) ??
            readOptionalString(entry, ['studentClass', 'class']),
        ) ?? undefined;
      const periodRaw = readOptionalString(entry, [
        'sessionPeriod',
        'session_period',
        'session',
      ])?.toLowerCase();

      return {
        id: readOptionalString(entry, ['id']) ?? `exam-${idx + 1}`,
        title: readOptionalString(entry, ['title', 'examName', 'name']) ?? 'GTST+ Exam',
        startIso: readOptionalString(entry, ['startIso', 'startTime', 'date']) ?? '',
        endIso: readOptionalString(entry, ['endIso', 'endTime']),
        displayWindow:
          readOptionalString(entry, ['displayWindow', 'scheduleText']) ??
          readOptionalString(entry, ['startIso', 'date']) ??
          'Schedule announced by coordinator',
        classNumber,
        sessionPeriod:
          periodRaw === 'morning' || periodRaw === 'afternoon'
            ? periodRaw
            : undefined,
        checkInDisplay: readOptionalString(entry, ['checkInDisplay', 'checkInTime']),
        examTimeDisplay: readOptionalString(entry, ['examTimeDisplay', 'examWindow']),
        questionSummary: readOptionalString(entry, ['questionSummary', 'questions']),
        durationDisplay: readOptionalString(entry, ['durationDisplay', 'duration']),
        mode: readOptionalString(entry, ['mode']),
        status:
          entry.status === 'live' || entry.status === 'completed' || entry.status === 'upcoming'
            ? entry.status
            : undefined,
      };
    });

  if (parsed.length === 0) {
    return {
      status: 'empty',
      message: 'No exam schedule entries are currently available.',
    };
  }
  return { status: 'loaded', data: parsed };
}

export async function fetchGtstOnlineExamStatus(
  options: { onlineExamApiUrl?: string; accessToken?: string; nowMs?: number } = {},
): Promise<GtstResourceOutcome<GtstOnlineExamStatus>> {
  const raw = await fetchAuthenticatedJson(
    options.onlineExamApiUrl !== undefined
      ? options.onlineExamApiUrl
      : GTST_AUTH_CONFIG.onlineExamApiUrl,
    'Online Exam',
    options.accessToken,
  );
  if (raw.status !== 'loaded') return raw;

  const obj = (raw.data ?? {}) as Record<string, unknown>;
  const rules = Array.isArray(obj.securityRules)
    ? obj.securityRules.filter((r): r is string => typeof r === 'string')
    : [];

  const serverTimeIso = readOptionalString(obj, ['serverTimeIso', 'serverTime', 'server_time']);
  const localNowMs = options.nowMs ?? Date.now();
  const parsedServerMs = serverTimeIso ? Date.parse(serverTimeIso) : NaN;
  const clockOffsetMs = Number.isFinite(parsedServerMs)
    ? parsedServerMs - localNowMs
    : 0;

  const checkInStartIso = readOptionalString(obj, [
    'checkInStartIso',
    'check_in_start_iso',
  ]);
  const examStartIso = readOptionalString(obj, [
    'examStartIso',
    'exam_start_iso',
    'startIso',
  ]);
  const examEndIso = readOptionalString(obj, [
    'examEndIso',
    'exam_end_iso',
    'endIso',
  ]);

  const rawState = readOptionalString(obj, ['examState', 'state']) as
    | GtstOnlineExamState
    | undefined;
  const validBackendState: GtstOnlineExamState | undefined =
    rawState === 'upcoming' ||
    rawState === 'checkin_open' ||
    rawState === 'live' ||
    rawState === 'completed' ||
    rawState === 'results_published'
      ? rawState
      : undefined;

  const computedState = computeOnlineExamState({
    backendState: validBackendState,
    resultsPublished: Boolean(obj.resultsPublished ?? obj.results_published),
    checkInStartIso,
    examStartIso,
    examEndIso,
    nowMs: localNowMs + clockOffsetMs,
  });

  const eligible = Boolean(obj.eligible);
  const canStartNow = Boolean(
    eligible &&
      (obj.canStartNow === true || obj.isLive === true) &&
      computedState === 'live',
  );

  return {
    status: 'loaded',
    data: {
      eligible,
      canStartNow,
      examState: computedState,
      examTitle: readOptionalString(obj, ['examTitle', 'examName', 'title']),
      examDateDisplay: readOptionalString(obj, ['examDateDisplay', 'examDate']),
      examStartIso,
      examEndIso,
      checkInStartIso,
      checkInTimeDisplay: readOptionalString(obj, ['checkInTimeDisplay', 'checkInTime']),
      examTimeDisplay: readOptionalString(obj, ['examTimeDisplay', 'examWindow']),
      durationMinutes: readOptionalNumber(obj, ['durationMinutes', 'duration_minutes']),
      sectionsSummary: readOptionalString(obj, ['sectionsSummary', 'sections']),
      windowDisplay: readOptionalString(obj, ['windowDisplay', 'scheduleWindow']),
      portalUrl: resolveProductionHttpsAssetUrl(
        readOptionalString(obj, ['portalUrl', 'examPortalUrl', 'portal_url']),
      ),
      serverTimeIso,
      clockOffsetMs,
      reason: readOptionalString(obj, ['reason', 'message']),
      securityRules: rules,
    },
  };
}

function parseResultRecordsFromPayload(
  payload: unknown,
  expectedRegistrationId?: string,
): GtstResultRecord[] {
  const obj = payload as Record<string, unknown> | unknown[];
  const list = Array.isArray(obj)
    ? obj
    : Array.isArray(obj?.results)
      ? obj.results
      : obj && typeof obj === 'object' && obj.result && typeof obj.result === 'object'
        ? [obj.result]
        : obj && typeof obj === 'object' && obj.published === true
          ? [obj]
          : [];

  return list
    .filter(
      (entry): entry is Record<string, unknown> =>
        Boolean(entry && typeof entry === 'object' && entry.published === true),
    )
    .filter((entry) => {
      const recordRegId = readOptionalString(entry, [
        'studentRegistrationId',
        'registrationId',
        'registration_id',
      ]);
      return verifyRecordOwnership(recordRegId, expectedRegistrationId);
    })
    .map((entry, idx) => {
      const rawSubjects = Array.isArray(entry.subjectBreakdown)
        ? entry.subjectBreakdown
        : Array.isArray(entry.subjects)
          ? entry.subjects
          : [];
      const subjectBreakdown: GtstResultSubjectScore[] = rawSubjects
        .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
        .map((s) => ({
          subject: readOptionalString(s, ['subject', 'name']) ?? 'Subject',
          scoreDisplay: readOptionalString(s, ['scoreDisplay', 'score']),
          correct: readOptionalNumber(s, ['correct']),
          incorrect: readOptionalNumber(s, ['incorrect', 'wrong']),
          attempted: readOptionalNumber(s, ['attempted']),
          total: readOptionalNumber(s, ['total', 'totalQuestions']),
        }));

      const rawMistakes = Array.isArray(entry.mistakeReview)
        ? entry.mistakeReview
        : Array.isArray(entry.mistakes)
          ? entry.mistakes
          : [];
      const mistakeReview: GtstResultMistakeItem[] = rawMistakes
        .filter((m): m is Record<string, unknown> => Boolean(m && typeof m === 'object'))
        .map((m) => ({
          questionNumber:
            readOptionalNumber(m, ['questionNumber', 'qNo']) ??
            readOptionalString(m, ['questionNumber', 'qNo']),
          subject: readOptionalString(m, ['subject']),
          questionText: readOptionalString(m, ['questionText', 'question', 'prompt']),
          selectedAnswer: readOptionalString(m, ['selectedAnswer', 'studentAnswer']),
          correctAnswer: readOptionalString(m, ['correctAnswer']),
          explanation: readOptionalString(m, ['explanation']),
        }));

      return {
        id: readOptionalString(entry, ['id']) ?? `result-${idx + 1}`,
        examTitle: readOptionalString(entry, ['examTitle', 'title']) ?? 'GTST+ Result',
        published: true,
        studentRegistrationId: readOptionalString(entry, [
          'studentRegistrationId',
          'registrationId',
          'registration_id',
        ]),
        publishedAt: readOptionalString(entry, ['publishedAt', 'published_at']),
        scoreDisplay: readOptionalString(entry, ['scoreDisplay', 'aggregateScore', 'score']),
        totalQuestions: readOptionalNumber(entry, ['totalQuestions', 'total_questions']),
        attempted: readOptionalNumber(entry, ['attempted']),
        unattempted: readOptionalNumber(entry, ['unattempted']),
        correct: readOptionalNumber(entry, ['correct']),
        incorrect: readOptionalNumber(entry, ['incorrect', 'wrong']),
        rankDisplay: readOptionalString(entry, ['rankDisplay', 'rank']),
        stateRankDisplay: readOptionalString(entry, ['stateRankDisplay', 'stateRank', 'state_rank']),
        proctoringSummary: readOptionalString(entry, [
          'proctoringSummary',
          'proctoringReport',
          'proctoring_summary',
        ]),
        subjectBreakdown: subjectBreakdown.length > 0 ? subjectBreakdown : undefined,
        mistakeReview: mistakeReview.length > 0 ? mistakeReview : undefined,
        scorecardPdfUrl: resolveProductionHttpsAssetUrl(
          readOptionalString(entry, ['scorecardPdfUrl', 'pdfUrl', 'downloadUrl']),
        ),
        remarks: readOptionalString(entry, ['remarks']),
      };
    });
}

export async function fetchGtstResults(
  options: {
    resultsApiUrl?: string;
    accessToken?: string;
    expectedRegistrationId?: string;
  } = {},
): Promise<GtstResourceOutcome<GtstResultRecord[]>> {
  const raw = await fetchAuthenticatedJson(
    options.resultsApiUrl !== undefined
      ? options.resultsApiUrl
      : GTST_AUTH_CONFIG.resultsApiUrl,
    'Results',
    options.accessToken,
  );
  if (raw.status !== 'loaded') return raw;

  const publishedResults = parseResultRecordsFromPayload(
    raw.data,
    options.expectedRegistrationId,
  );

  if (publishedResults.length === 0) {
    return {
      status: 'empty',
      message: 'No published results are available for your account yet.',
    };
  }
  return { status: 'loaded', data: publishedResults };
}

/**
 * Retrieves the authenticated student's Mock-2 result via the existing secure
 * result retrieval endpoint. Prefers verified session identity; if Aadhaar
 * confirmation is required by the backend, sends sanitized 12 digits strictly
 * inside the HTTPS POST body (never in URL, never logged).
 */
export async function retrieveGtstResultByAadhaar(options: {
  aadhaarInput?: string;
  resultRetrieveApiUrl?: string;
  accessToken?: string;
  expectedRegistrationId?: string;
} = {}): Promise<GtstResourceOutcome<GtstResultRecord[]>> {
  const endpointCandidate =
    options.resultRetrieveApiUrl !== undefined
      ? options.resultRetrieveApiUrl
      : GTST_AUTH_CONFIG.resultRetrieveApiUrl ?? GTST_AUTH_CONFIG.resultsApiUrl;

  const verifiedEndpoint = resolveProductionHttpsAssetUrl(endpointCandidate);
  if (!verifiedEndpoint) {
    return {
      status: 'pending_backend',
      message:
        'Result retrieval endpoint (VITE_GTST_RESULT_RETRIEVE_API_URL / VITE_GTST_RESULTS_API_URL) requires backend configuration.',
    };
  }

  const trimmedAadhaar = options.aadhaarInput?.trim() ?? '';
  let digits: string | undefined;
  if (trimmedAadhaar.length > 0) {
    digits = sanitizeAadhaarDigits(trimmedAadhaar);
    if (digits.length !== 12) {
      return {
        status: 'error',
        message: 'Please enter a valid 12-digit Aadhaar number.',
      };
    }
  }

  try {
    const response = await fetch(verifiedEndpoint, {
      method: digits ? 'POST' : 'GET',
      credentials: 'include',
      headers: {
        ...buildAuthHeaders(options.accessToken),
        ...(digits ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(digits ? { body: JSON.stringify({ aadhaarNumber: digits }) } : {}),
    });

    if (response.status === 401 || response.status === 403) {
      return {
        status: 'unauthorized',
        message: 'Your session has expired. Please log in again.',
      };
    }

    if (response.status === 404) {
      return {
        status: 'empty',
        message: 'No published Mock-2 scorecard was found for your account yet.',
      };
    }

    if (!response.ok) {
      return {
        status: 'error',
        message: `Unable to retrieve result right now (server status ${response.status}). Please retry.`,
      };
    }

    const body: unknown = await response.json();
    const published = parseResultRecordsFromPayload(
      body,
      options.expectedRegistrationId,
    );
    if (published.length === 0) {
      return {
        status: 'empty',
        message:
          'Official results have not been published for your verified account yet.',
      };
    }
    return { status: 'loaded', data: published };
  } catch {
    return {
      status: 'error',
      message: 'Network error while retrieving your result. Please retry.',
    };
  }
}

export async function fetchGtstCertificates(
  options: {
    certificateApiUrl?: string;
    accessToken?: string;
    expectedRegistrationId?: string;
  } = {},
): Promise<GtstResourceOutcome<GtstCertificateRecord[]>> {
  const raw = await fetchAuthenticatedJson(
    options.certificateApiUrl !== undefined
      ? options.certificateApiUrl
      : GTST_AUTH_CONFIG.certificateApiUrl,
    'Certificates',
    options.accessToken,
  );
  if (raw.status !== 'loaded') return raw;

  const obj = raw.data as Record<string, unknown> | unknown[];
  const list = Array.isArray(obj)
    ? obj
    : Array.isArray(obj?.certificates)
      ? obj.certificates
      : [];

  const availableCerts: GtstCertificateRecord[] = list
    .filter(
      (entry): entry is Record<string, unknown> =>
        Boolean(entry && typeof entry === 'object' && entry.available === true),
    )
    .filter((entry) => {
      const recordRegId = readOptionalString(entry, [
        'studentRegistrationId',
        'registrationId',
        'registration_id',
      ]);
      return verifyRecordOwnership(recordRegId, options.expectedRegistrationId);
    })
    .map((entry, idx) => {
      const credentialId = readOptionalString(entry, [
        'credentialId',
        'credential_id',
        'certificateNumber',
        'certificate_no',
      ]);
      const viewUrl = resolveProductionHttpsAssetUrl(
        readOptionalString(entry, ['viewUrl', 'view_url', 'pdfUrl', 'url']),
      );
      const downloadUrl =
        resolveProductionHttpsAssetUrl(
          readOptionalString(entry, ['downloadUrl', 'download_url', 'pdfUrl', 'url']),
        ) ?? viewUrl;

      return {
        id: readOptionalString(entry, ['id']) ?? `cert-${idx + 1}`,
        title: readOptionalString(entry, ['title', 'name']) ?? 'GTST+ Certificate',
        available: true,
        studentRegistrationId: readOptionalString(entry, [
          'studentRegistrationId',
          'registrationId',
          'registration_id',
        ]),
        certificateNumber: readOptionalString(entry, [
          'certificateNumber',
          'certificate_no',
        ]),
        credentialId,
        verificationStatus:
          entry.verified === true || entry.verificationStatus === 'verified'
            ? 'verified'
            : 'pending',
        issuedAt: readOptionalString(entry, ['issuedAt', 'issued_at']),
        viewUrl,
        downloadUrl,
        reason: readOptionalString(entry, ['reason']),
      };
    });

  if (availableCerts.length === 0) {
    return {
      status: 'empty',
      message: 'No issued certificates are available for your account yet.',
    };
  }
  return { status: 'loaded', data: availableCerts };
}

export async function fetchGtstStudentNotifications(
  options: {
    notificationsApiUrl?: string;
    accessToken?: string;
    now?: Date;
    hallTicketAvailable?: boolean;
  } = {},
): Promise<GtstResourceOutcome<GtstStudentNotificationItem[]>> {
  const raw = await fetchAuthenticatedJson(
    options.notificationsApiUrl !== undefined
      ? options.notificationsApiUrl
      : GTST_AUTH_CONFIG.notificationsApiUrl,
    'Notifications',
    options.accessToken,
  );
  if (raw.status !== 'loaded') return raw;

  const obj = raw.data as Record<string, unknown> | unknown[];
  const list = Array.isArray(obj)
    ? obj
    : Array.isArray(obj?.notifications)
      ? obj.notifications
      : Array.isArray(obj?.announcements)
        ? obj.announcements
        : [];

  const rawItems: GtstStudentNotificationItem[] = list
    .filter((entry): entry is Record<string, unknown> => Boolean(entry && typeof entry === 'object'))
    .map((entry, idx) => {
      const title = readOptionalString(entry, ['title', 'heading']) ?? 'GTST+ Update';
      const message = readOptionalString(entry, ['message', 'body', 'description']) ?? '';
      const category: GtstStudentNotificationItem['category'] =
        entry.category === 'alert' ||
        entry.category === 'result' ||
        entry.category === 'exam' ||
        entry.category === 'general'
          ? entry.category
          : 'general';
      const highlights = Array.isArray(entry.highlights)
        ? entry.highlights.filter((h): h is string => typeof h === 'string' && h.trim().length > 0)
        : undefined;

      return {
        id: readOptionalString(entry, ['id']) ?? `notif-${idx + 1}`,
        title,
        message,
        category,
        badgeLabel: readOptionalString(entry, ['badgeLabel', 'badge', 'tag']),
        publishedAt: readOptionalString(entry, ['publishedAt', 'createdAt', 'dateLabel']),
        eventDateIso: readOptionalString(entry, ['eventDateIso', 'expiresAt']),
        highlights,
        actionLabel: readOptionalString(entry, ['actionLabel', 'ctaLabel']),
        targetSection: inferNotificationTargetSection(
          readOptionalString(entry, ['targetSection', 'routeSection']),
          category,
          `${title} ${message}`,
        ),
        requiresHallTicketAvailable: Boolean(
          entry.requiresHallTicketAvailable ?? entry.requires_hall_ticket_available,
        ),
        unread: Boolean(entry.unread),
      };
    });

  const normalized = normalizeStudentAnnouncements(rawItems, options.now, {
    hallTicketAvailable: options.hallTicketAvailable,
  });
  if (normalized.length === 0) {
    return {
      status: 'empty',
      message: 'No active GTST+ announcements or notifications at this time.',
    };
  }
  return { status: 'loaded', data: normalized };
}

/**
 * Logs out the student via the backend session invalidation endpoint (when
 * configured) and always succeeds in clearing local in-memory state.
 */
export async function logoutGtstStudentSession(
  options: { logoutApiUrl?: string; accessToken?: string } = {},
): Promise<{ serverNotified: boolean }> {
  const endpointCandidate =
    options.logoutApiUrl !== undefined
      ? options.logoutApiUrl
      : GTST_AUTH_CONFIG.logoutApiUrl;
  const verifiedEndpoint = resolveProductionHttpsAssetUrl(endpointCandidate);

  if (!verifiedEndpoint) {
    return { serverNotified: false };
  }

  try {
    const response = await fetch(verifiedEndpoint, {
      method: 'POST',
      credentials: 'include',
      headers: buildAuthHeaders(options.accessToken),
    });
    return { serverNotified: response.ok };
  } catch {
    return { serverNotified: false };
  }
}
