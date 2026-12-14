import type { GtstDashboardDataBundle } from '../components/gtst/GtstStudentDashboardView.tsx';
import { GTST_AUTH_CONFIG } from './gtstAuth.ts';
import {
  GTST_ONLINE_EXAM_INSTRUCTIONS,
  type GtstAuthenticatedSession,
} from '../services/gtstDashboardService.ts';

/**
 * Preview mode is strictly available ONLY when no production GTST+ backend
 * authentication URLs are configured in the environment. Once production
 * VITE_GTST_LOGIN_API_URL or VITE_GTST_SESSION_API_URL is set, preview mode
 * disables automatically and live backend authentication is strictly enforced.
 */
export function isGtstPreviewModeAvailable(): boolean {
  return !GTST_AUTH_CONFIG.loginApiUrl && !GTST_AUTH_CONFIG.sessionApiUrl;
}

const PREVIEW_REGISTRATION_ID = 'GTST-PREV-2026-001';

export function createGtstPreviewSession(): GtstAuthenticatedSession {
  const nowIso = new Date().toISOString();
  return {
    authenticatedAt: nowIso,
    profile: {
      fullName: 'Aarav Sharma',
      registrationId: PREVIEW_REGISTRATION_ID,
      dob: '14/05/2014',
      gender: 'Male',
      email: 'aarav.student@example.org',
      mobile: '+91 •••••• 7312',
      studentClass: 'Class 6',
      school: 'Model Public School, Hyderabad',
      schoolType: 'Private Aided',
      medium: 'English',
      parentName: 'Rajesh Sharma',
      aadhaarMasked: 'XXXX-XXXX-4821',
    },
  };
}

export function createGtstPreviewDashboardData(): GtstDashboardDataBundle {
  const session = createGtstPreviewSession();
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const examStartMs = nowMs + ((3 * 24 + 4) * 60 + 22) * 60 * 1000;
  const examEndMs = examStartMs + 2 * 60 * 60 * 1000;
  const checkInStartMs = examStartMs - 15 * 60 * 1000;
  const upcomingDateDisplay = new Date(examStartMs).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return {
    loading: false,
    profile: {
      status: 'loaded',
      data: session.profile!,
    },
    registrationStatus: {
      status: 'loaded',
      data: {
        registrationComplete: true,
        enrolledActive: true,
        registrationStatusLabel: 'Registration Complete',
        applicationStatusLabel: 'Enrolled & Active',
        detailsSaved: true,
        documentsSupported: true,
        documentsUploaded: true,
        paymentStatus: 'paid',
        paymentStatusLabel: 'Completed (Paid)',
        paymentRawStatus: 'SUCCESS',
        paymentReference: 'TXN-PREV-2026-8841',
        amountPaidDisplay: '₹250',
        paymentDateIso: '2026-08-18T05:45:00.000Z',
        paymentDateDisplay: '18 Aug 2026, 11:15 AM',
        lastUpdatedIso: nowIso,
        submittedAt: '18 Aug 2026',
      },
    },
    hallTicket: {
      status: 'loaded',
      data: {
        eligible: true,
        available: true,
        studentRegistrationId: PREVIEW_REGISTRATION_ID,
        hallTicketNumber: 'HT-PREV-6042',
        studentName: 'Aarav Sharma',
        studentClass: 'Class 6',
        examName: 'GTST+ 2026 Mock Exam 2',
        examTime: '10:00 AM – 12:00 PM IST',
        rollNumber: 'GTST-6-0421',
        examCenter: 'Online Proctored Exam Portal (In-App)',
        reportingTime: '09:45 AM IST',
        examDateIso: new Date(examStartMs).toISOString(),
        viewUrl: GTST_AUTH_CONFIG.officialClass6SyllabusPdfUrl,
        downloadUrl: GTST_AUTH_CONFIG.officialClass6SyllabusPdfUrl,
      },
    },
    studyMaterials: {
      status: 'loaded',
      data: [
        {
          id: 'mat-class6-syllabus',
          title: 'Class 6 Official Syllabus – GTST+ 2026',
          subject: 'Syllabus',
          category: 'Official Syllabus',
          studentClass: 'Class 6',
          classNumber: 6,
          medium: 'English',
          fileType: 'PDF',
          fileSizeDisplay: '1.2 MB',
          publishedDateDisplay: 'Updated 2026',
          resourceUrl: GTST_AUTH_CONFIG.officialClass6SyllabusPdfUrl,
          downloadUrl: GTST_AUTH_CONFIG.officialClass6SyllabusPdfUrl,
        },
        {
          id: 'mat-class6-reasoning',
          title: 'Logical Reasoning & Pattern Practice Set',
          subject: 'Reasoning',
          category: 'Practice Pack',
          studentClass: 'Class 6',
          classNumber: 6,
          medium: 'English',
          fileType: 'PDF',
          fileSizeDisplay: '840 KB',
          publishedDateDisplay: 'Class 6 Module',
          resourceUrl: GTST_AUTH_CONFIG.officialClass6SyllabusPdfUrl,
          downloadUrl: GTST_AUTH_CONFIG.officialClass6SyllabusPdfUrl,
        },
        {
          id: 'mat-class6-mathematics',
          title: 'Class 6 Core Mathematics Concept Sheet',
          subject: 'Mathematics',
          category: 'Revision Notes',
          studentClass: 'Class 6',
          classNumber: 6,
          medium: 'English',
          fileType: 'PDF',
          fileSizeDisplay: '960 KB',
          publishedDateDisplay: 'Class 6 Module',
          resourceUrl: GTST_AUTH_CONFIG.officialClass6SyllabusPdfUrl,
          downloadUrl: GTST_AUTH_CONFIG.officialClass6SyllabusPdfUrl,
        },
        {
          id: 'mat-class6-science',
          title: 'Class 6 General Science Quick Revision',
          subject: 'Science',
          category: 'Revision Notes',
          studentClass: 'Class 6',
          classNumber: 6,
          medium: 'English',
          fileType: 'PDF',
          fileSizeDisplay: '1.1 MB',
          publishedDateDisplay: 'Class 6 Module',
          resourceUrl: GTST_AUTH_CONFIG.officialClass6SyllabusPdfUrl,
          downloadUrl: GTST_AUTH_CONFIG.officialClass6SyllabusPdfUrl,
        },
      ],
    },
    onlineExam: {
      status: 'loaded',
      data: {
        eligible: true,
        canStartNow: true,
        examState: 'upcoming',
        examTitle: 'GTST+ 2026 Main Examination',
        examType: 'Online Proctored Scholarship Examination',
        examDateDisplay: upcomingDateDisplay,
        examStartIso: new Date(examStartMs).toISOString(),
        examEndIso: new Date(examEndMs).toISOString(),
        checkInStartIso: new Date(checkInStartMs).toISOString(),
        checkInTimeDisplay: '09:45 AM – 10:00 AM IST',
        examTimeDisplay: '10:00 AM – 12:00 PM IST',
        durationMinutes: 120,
        sectionsSummary: 'English · Mathematics · Science · Reasoning (50 Questions)',
        windowDisplay: `${upcomingDateDisplay} · 10:00 AM – 12:00 PM IST`,
        portalUrl: GTST_AUTH_CONFIG.onlineExamPortalUrl,
        serverTimeIso: nowIso,
        clockOffsetMs: 0,
        securityRules: GTST_ONLINE_EXAM_INSTRUCTIONS,
      },
    },
    examSchedule: {
      status: 'loaded',
      data: [
        {
          id: 'sched-mock-2-class6',
          title: 'GTST+ Mock Exam 2 – Morning Session',
          startIso: new Date(examStartMs).toISOString(),
          endIso: new Date(examEndMs).toISOString(),
          displayWindow: `${upcomingDateDisplay} · 10:00 AM – 12:00 PM IST`,
          classNumber: 6,
          sessionPeriod: 'morning',
          checkInDisplay: '09:45 AM – 10:00 AM IST',
          examTimeDisplay: '10:00 AM – 12:00 PM IST',
          questionSummary: '50 Objective MCQs · No Negative Marking',
          durationDisplay: '2 Hours (120 mins)',
          mode: 'Online Proctored (In-App)',
          status: 'upcoming',
        },
        {
          id: 'sched-mock-1-class6',
          title: 'GTST+ Mock Exam 1 – Morning Session',
          startIso: '2026-10-11T04:30:00.000Z',
          endIso: '2026-10-11T06:30:00.000Z',
          displayWindow: '11 October 2026 · 10:00 AM – 12:00 PM IST',
          classNumber: 6,
          sessionPeriod: 'morning',
          checkInDisplay: '09:45 AM – 10:00 AM IST',
          examTimeDisplay: '10:00 AM – 12:00 PM IST',
          questionSummary: '50 Objective MCQs',
          durationDisplay: '2 Hours (120 mins)',
          mode: 'Online Proctored (In-App)',
          status: 'completed',
        },
      ],
    },
    results: {
      status: 'loaded',
      data: [
        {
          id: 'res-mock-2-preview',
          examTitle: 'GTST+ 2026 Mock Exam 2',
          published: true,
          studentRegistrationId: PREVIEW_REGISTRATION_ID,
          publishedAt: nowIso,
          scoreDisplay: '86 / 100 (86%)',
          totalQuestions: 50,
          attempted: 48,
          unattempted: 2,
          correct: 43,
          incorrect: 5,
          rankDisplay: '#14 Overall',
          stateRankDisplay: 'Telangana State Rank #14',
          proctoringSummary: 'Verified · Clear Proctoring Session',
          scorecardPdfUrl: GTST_AUTH_CONFIG.officialClass6SyllabusPdfUrl,
          remarks: 'Qualified for Merit Recognition Round',
          subjectBreakdown: [
            {
              subject: 'Mathematics',
              scoreDisplay: '23 / 25',
              correct: 11,
              incorrect: 1,
              attempted: 12,
              total: 13,
            },
            {
              subject: 'Science',
              scoreDisplay: '22 / 25',
              correct: 11,
              incorrect: 1,
              attempted: 12,
              total: 12,
            },
            {
              subject: 'Reasoning',
              scoreDisplay: '21 / 25',
              correct: 11,
              incorrect: 2,
              attempted: 13,
              total: 13,
            },
            {
              subject: 'English',
              scoreDisplay: '20 / 25',
              correct: 10,
              incorrect: 1,
              attempted: 11,
              total: 12,
            },
          ],
          mistakeReview: [
            {
              questionNumber: 14,
              subject: 'Reasoning',
              questionText:
                'Find the next term in the number sequence: 3, 7, 15, 31, ?',
              selectedAnswer: '59',
              correctAnswer: '63',
              explanation:
                'Each step doubles the previous term and adds 1 (31 × 2 + 1 = 63).',
            },
            {
              questionNumber: 32,
              subject: 'Science',
              questionText:
                'Which simple machine changes only the direction of an applied force?',
              selectedAnswer: 'Movable pulley',
              correctAnswer: 'Single fixed pulley',
              explanation:
                'A single fixed pulley redirects force without multiplying its magnitude.',
            },
          ],
        },
      ],
    },
    certificates: {
      status: 'loaded',
      data: [
        {
          id: 'cert-preview-2026',
          title: 'GTST+ 2026 Certificate of Merit & Participation',
          available: true,
          studentRegistrationId: PREVIEW_REGISTRATION_ID,
          certificateNumber: 'GLF-GTST-2026-6042',
          credentialId: 'CERT-GTST-PREV-2026-001',
          verificationStatus: 'verified',
          issuedAt: '22 November 2026',
          viewUrl: GTST_AUTH_CONFIG.officialClass6SyllabusPdfUrl,
          downloadUrl: GTST_AUTH_CONFIG.officialClass6SyllabusPdfUrl,
        },
      ],
    },
    notifications: {
      status: 'loaded',
      data: [
        {
          id: 'notif-hall-ticket',
          title: 'Hall Ticket Released for GTST+ 2026',
          message:
            'Your verified Hall Ticket (HT-PREV-6042) is ready to view and download inside the app.',
          category: 'alert',
          badgeLabel: 'Hall Ticket',
          publishedAt: nowIso,
          eventDateIso: new Date(examStartMs).toISOString(),
          highlights: ['Morning Session · 10:00 AM – 12:00 PM IST', 'Class 6'],
          actionLabel: 'View Hall Ticket',
          targetSection: 'dashboard-hall-ticket',
          requiresHallTicketAvailable: true,
          unread: true,
        },
        {
          id: 'notif-mock2-schedule',
          title: 'Mock Exam 2 Timetable Published',
          message:
            'Class 6 students are allotted the Morning Session (10:00 AM – 12:00 PM IST). Check full instructions and timetable.',
          category: 'exam',
          badgeLabel: 'Exam Schedule',
          publishedAt: nowIso,
          eventDateIso: new Date(examStartMs).toISOString(),
          highlights: ['Check-in: 09:45 AM IST', 'Duration: 2 Hours'],
          actionLabel: 'View Timetable',
          targetSection: 'dashboard-exam-schedule',
          unread: true,
        },
        {
          id: 'notif-class6-materials',
          title: 'Class 6 Official Syllabus & Study Pack Ready',
          message:
            'Download your Class 6 syllabus PDF and Reasoning practice sheets directly in Study Materials.',
          category: 'general',
          badgeLabel: 'Study Materials',
          publishedAt: nowIso,
          actionLabel: 'Open Materials',
          targetSection: 'dashboard-study-materials',
          unread: true,
        },
      ],
    },
  };
}
