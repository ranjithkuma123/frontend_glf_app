import { describe, expect, it, vi } from 'vitest';
import {
  BEAUTICIAN_ABOUT_HIGHLIGHTS,
  BEAUTICIAN_CONTENT,
  BEAUTICIAN_COURSE_FACTS,
  BEAUTICIAN_TRAINING_MODULES,
} from '../data/beautician.ts';
import {
  CONTACT_OFFICES,
  CONTACT_PHONES,
  CONTACT_US_COPY,
} from '../data/contact.ts';
import { CSR_INITIATIVE_IDS, CSR_VERIFIED_CONTACT } from '../data/csr.ts';
import { FOUNDATION_EVENTS } from '../data/events.ts';
import { FOUNDATION_PROGRAMS } from '../data/foundation.ts';
import {
  GTST_CLASS_SYLLABI,
  GTST_CONTENT,
  GTST_ELIGIBILITY_CARDS,
  GTST_EXAM_HIGHLIGHTS,
  GTST_PARTICIPATING_STATES,
  GTST_REGISTRATION_CLOSE_MS,
  GTST_SCHOLARSHIP_TIERS,
  GTST_SYLLABUS_SUBJECTS,
  GTST_TIMELINE,
  GTST_WHY_CHOOSE_CARDS,
  calculateGtstCountdown,
} from '../data/gtst.ts';
import { GTST_AUTH_CONFIG } from '../data/gtstAuth.ts';
import { HOME_ABOUT_INITIATIVES, HOME_ABOUT_US } from '../data/home.ts';
import {
  ISO_CERTIFICATIONS,
  ISO_CERTIFICATIONS_COPY,
  resolveProductionHttpsAssetUrl,
} from '../data/isoCertifications.ts';
import {
  FOUNDATION_NOTIFICATIONS,
  resolveValidatedDestination,
} from '../data/notifications.ts';
import {
  FOUNDATION_UPDATES,
  deriveAvailableUpdateFilters,
  type FoundationUpdateRecord,
} from '../data/updates.ts';
import { APP_ROUTES, resolveTabFromLocation } from '../navigation/routes.ts';
import {
  GTST_AUTH_PATHS,
  resolveGtstAuthScreenFromLocation,
  resolvePreviousGtstAuthScreen,
} from '../navigation/useAppRouter.ts';
import { formatPrivacyEmail } from '../services/authProfileService.ts';
import {
  buildContactFallbackMailtoUrl,
  submitContactMessage,
  validateContactForm,
  type ContactFormValues,
} from '../services/contactService.ts';
import {
  buildCsrEnquiryMailtoUrl,
  validateCsrEnquiry,
  type CsrEnquiryPayload,
} from '../services/csrService.ts';
import {
  CSR_SPONSORSHIP_CATEGORY_OPTIONS,
  normalizeIndianMobile,
  parseContributionAmountInr,
  validateCsrSponsorshipForm,
  type CsrSponsorshipFormValues,
} from '../services/csrSponsorshipService.ts';
import {
  formatAadhaarDisplay,
  formatDobAutoSlashes,
  maskIndianMobileDisplay,
  parseStrictDob,
  requestGtstForgotPasswordOtp,
  requestGtstSignupOtp,
  sanitizeAadhaarDigits,
  submitGtstCreateAccount,
  submitGtstPasswordReset,
  submitGtstStudentLogin,
  validateGtstForgotDetails,
  validateGtstLoginInput,
  validateGtstResetPasswords,
  validateGtstSignupInput,
  validateIndianMobile,
  validateStudentDob,
  verifyGtstForgotPasswordOtp,
  verifyGtstSignupOtp,
} from '../services/gtstAuthService.ts';
import {
  calculateExamCountdown,
  classifyExamSchedules,
  computeOnlineExamState,
  fetchGtstCertificates,
  fetchGtstHallTicket,
  fetchGtstOnlineExamStatus,
  fetchGtstRegistrationStatus,
  fetchGtstResults,
  fetchGtstStudentProfile,
  fetchGtstStudyMaterials,
  filterStudyMaterialsForStudentClass,
  formatLocalDateTime,
  getOfficialSyllabusPdfUrlForClass,
  getTimeAppropriateGreeting,
  GTST_MOCK2_REFERENCE_TIMETABLE,
  logoutGtstStudentSession,
  maskAadhaarStrict,
  normalizeGtstClassNumber,
  normalizeStudentAnnouncements,
  parseBackendStudentProfile,
  retrieveGtstResultByAadhaar,
  updateGtstStudentProfile,
  validateGtstStudentSession,
  verifyRecordOwnership,
} from '../services/gtstDashboardService.ts';
import {
  createInitialReadinessChecks,
  runExamSystemReadinessChecks,
} from '../services/examReadinessService.ts';
import {
  detectCapacitorAndroidWebView,
  evaluateExamPortalEligibility,
  parseIframeFramingHeaders,
  probeExamPortalPreflight,
  requestGtstExamLaunchAuthorization,
  validateExamPortalLaunchUrl,
  verifyExamPortalOrigin,
} from '../services/gtstExamPortalHandoff.ts';
import {
  createGtstStudentLoginRequest,
  isInAppBrowserProgram,
  validateInAppBrowserUrl,
} from '../services/inAppBrowserPolicy.ts';

describe('Give Laurels Foundation App — Stage 14 Integration & Security Suite', () => {
  it('enforces the exact 6-tab bottom navigation structure and safe route fallback', () => {
    expect(APP_ROUTES.map((route) => route.id)).toEqual([
      'home',
      'programs',
      'events',
      'updates',
      'impact',
      'csr',
    ]);

    expect(resolveTabFromLocation('/programs', '')).toBe('programs');
    expect(resolveTabFromLocation('/', '#/events/rangavallika')).toBe('events');
    expect(resolveTabFromLocation('/csr', '')).toBe('csr');
    expect(resolveTabFromLocation('/unknown-path', '')).toBe('home');
    expect(resolveTabFromLocation('/', '#/javascript:alert(1)')).toBe('home');
  });

  it('registers all 6 foundation initiatives in exact required order without duplicates and with safe URLs', () => {
    const programIds = FOUNDATION_PROGRAMS.map((program) => program.id);
    expect(programIds).toEqual([
      'gtst-plus',
      'beautician-training',
      'rangavallika',
      'teachers-academy',
      'science-project-program',
      'fashion-designing',
    ]);
    expect(new Set(programIds).size).toBe(FOUNDATION_PROGRAMS.length);

    for (const program of FOUNDATION_PROGRAMS) {
      if (program.registrationAction.type === 'external_url') {
        expect(program.registrationAction.url.startsWith('https://')).toBe(true);
        expect(program.registrationAction.url).not.toMatch(
          /localhost|127\.0\.0\.1|javascript:/i,
        );
      } else if (program.registrationAction.type === 'mailto') {
        expect(program.registrationAction.email).toContain('@');
      } else {
        expect(program.registrationAction.routePath.startsWith('/')).toBe(true);
      }

      if (program.viewMoreAction.type === 'external_url') {
        expect(program.viewMoreAction.url.startsWith('https://')).toBe(true);
        expect(program.viewMoreAction.url).not.toMatch(
          /localhost|127\.0\.0\.1|javascript:/i,
        );
      } else {
        expect(program.viewMoreAction.routePath.startsWith('/')).toBe(true);
      }
    }
  });

  it('keeps CSR featured initiative IDs aligned with registered foundation programs', () => {
    const validIds = new Set(FOUNDATION_PROGRAMS.map((program) => program.id));
    expect(CSR_INITIATIVE_IDS.length).toBeGreaterThan(0);
    for (const id of CSR_INITIATIVE_IDS) {
      expect(validIds.has(id)).toBe(true);
    }
  });

  it('strictly validates notification deep-link destinations and blocks unknown targets', () => {
    expect(
      resolveValidatedDestination({ type: 'program', programId: 'gtst-plus' }),
    ).toEqual({ type: 'program', programId: 'gtst-plus' });

    expect(
      resolveValidatedDestination({
        type: 'event',
        eventId: FOUNDATION_EVENTS[0].id,
      }),
    ).toEqual({ type: 'event', eventId: FOUNDATION_EVENTS[0].id });

    expect(resolveValidatedDestination({ type: 'tab', tab: 'csr' })).toEqual({
      type: 'tab',
      tab: 'csr',
    });

    expect(resolveValidatedDestination({ type: 'profile' })).toEqual({
      type: 'profile',
    });

    // Unknown IDs must fail closed to null
    expect(
      resolveValidatedDestination({ type: 'program', programId: 'nonexistent' }),
    ).toBeNull();
    expect(
      resolveValidatedDestination({ type: 'event', eventId: 'fake-event' }),
    ).toBeNull();
    expect(
      resolveValidatedDestination({ type: 'update', updateId: 'unverified-id' }),
    ).toBeNull();
    expect(resolveValidatedDestination(undefined)).toBeNull();
  });

  it('validates CSR sponsorship enquiry inputs and builds safe encoded mailto URLs', () => {
    const invalidPayload: CsrEnquiryPayload = {
      organizationName: 'A',
      contactPerson: '',
      officialEmail: 'invalid-email',
      phoneNumber: '123',
      areaOfInterest: 'Education & Scholarships',
      message: 'Hi',
    };

    const errors = validateCsrEnquiry(invalidPayload);
    expect(errors.organizationName).toBeDefined();
    expect(errors.contactPerson).toBeDefined();
    expect(errors.officialEmail).toBeDefined();
    expect(errors.phoneNumber).toBeDefined();
    expect(errors.message).toBeDefined();

    const validPayload: CsrEnquiryPayload = {
      organizationName: 'Acme Foundation Partners',
      contactPerson: 'Priya Sharma',
      officialEmail: 'priya@acmepartners.org',
      phoneNumber: '+91 98765 43210',
      areaOfInterest: 'Science & Innovation',
      message:
        'We would like to discuss CSR collaboration opportunities for student science initiatives.',
    };

    expect(validateCsrEnquiry(validPayload)).toEqual({});

    const mailtoUrl = buildCsrEnquiryMailtoUrl(validPayload);
    expect(mailtoUrl.startsWith(`mailto:${CSR_VERIFIED_CONTACT.email}?`)).toBe(
      true,
    );
    expect(mailtoUrl).toContain('Acme%20Foundation%20Partners');
    expect(mailtoUrl).toContain('Science%20%26%20Innovation');
  });

  it('derives update filter chips strictly from genuine loaded records without fabricating items', () => {
    expect(FOUNDATION_UPDATES).toEqual([]);
    expect(FOUNDATION_NOTIFICATIONS).toEqual([]);
    expect(deriveAvailableUpdateFilters([])).toEqual([]);

    const verifiedSample: FoundationUpdateRecord = {
      id: 'sample-test-notice',
      title: 'Test Notice',
      summary: 'Summary for unit test verification.',
      content: ['Body paragraph for unit test verification.'],
      category: 'Programs',
      important: true,
    };

    expect(deriveAvailableUpdateFilters([verifiedSample])).toEqual([
      'All',
      'Important',
      'Programs',
    ]);
  });

  it('masks user emails softly for privacy display', () => {
    expect(formatPrivacyEmail('ananya@example.com')).toBe('an••••@example.com');
    expect(formatPrivacyEmail('ab@example.com')).toBe('a*@example.com');
    expect(formatPrivacyEmail('not-an-email')).toBe('not-an-email');
  });

  it('scopes embedded in-app browser strictly to GTST+, Beautician Training, and Rangavallika', () => {
    expect(isInAppBrowserProgram('gtst-plus')).toBe(true);
    expect(isInAppBrowserProgram('beautician-training')).toBe(true);
    expect(isInAppBrowserProgram('rangavallika')).toBe(true);

    expect(isInAppBrowserProgram('teachers-academy')).toBe(false);
    expect(isInAppBrowserProgram('science-project-program')).toBe(false);
    expect(isInAppBrowserProgram('scienceware')).toBe(false);
  });

  it('enforces HTTPS-only and approved domains in the embedded in-app browser policy', () => {
    // Verified Beautician & Rangavallika URLs + GTST+ subdomain approved
    const beauticianReg = validateInAppBrowserUrl(
      'https://www.beautician.givelaurelsfoundation.com/register',
    );
    expect(beauticianReg.status).toBe('approved');

    const beauticianHome = validateInAppBrowserUrl(
      'https://www.beautician.givelaurelsfoundation.com/',
    );
    expect(beauticianHome.status).toBe('approved');

    const rangoliReg = validateInAppBrowserUrl(
      'https://rangoli.givelaurelsfoundation.com/register',
    );
    expect(rangoliReg.status).toBe('approved');

    const rangoliHome = validateInAppBrowserUrl(
      'https://rangoli.givelaurelsfoundation.com/#home',
    );
    expect(rangoliHome.status).toBe('approved');

    const gtstPortal = validateInAppBrowserUrl(
      'https://gtst.givelaurelsfoundation.com/login',
    );
    expect(gtstPortal.status).toBe('approved');

    // Legitimate auth/payment flow redirect host approved
    const razorpay = validateInAppBrowserUrl('https://checkout.razorpay.com/v1/checkout');
    expect(razorpay.status).toBe('approved');

    // Unapproved external HTTPS host requires explicit confirmation
    const externalHttps = validateInAppBrowserUrl('https://example.org/other');
    expect(externalHttps.status).toBe('unapproved_external');

    // Insecure schemes and localhost hard-blocked
    expect(
      validateInAppBrowserUrl('http://rangoli.givelaurelsfoundation.com/register').status,
    ).toBe('blocked_insecure');
    expect(validateInAppBrowserUrl('javascript:alert(1)').status).toBe(
      'blocked_insecure',
    );
    expect(validateInAppBrowserUrl('file:///etc/passwd').status).toBe(
      'blocked_insecure',
    );
    expect(validateInAppBrowserUrl('https://localhost:5173/register').status).toBe(
      'blocked_insecure',
    );
  });

  it('includes complete official GTST+ 2026 South India content without fabricating URLs', () => {
    expect(GTST_CONTENT.levelLabel).toBe('South India Level Exam');
    expect(GTST_CONTENT.registrationUrl).toBeUndefined();

    // 5 Participating South India states with native scripts
    expect(
      GTST_PARTICIPATING_STATES.map((state) => ({
        name: state.uppercaseName,
        native: state.nativeName,
      })),
    ).toEqual([
      { name: 'ANDHRA PRADESH', native: 'ఆంధ్రప్రదేశ్' },
      { name: 'TELANGANA', native: 'తెలంగాణ' },
      { name: 'KARNATAKA', native: 'ಕರ್ನಾಟಕ' },
      { name: 'KERALA', native: 'കേരളം' },
      { name: 'TAMIL NADU', native: 'தமிழ்நாடு' },
    ]);

    // 3 Scholarship tiers with exact amounts and benefits
    expect(
      GTST_SCHOLARSHIP_TIERS.map((tier) => ({
        level: tier.level,
        amount: tier.amount,
        benefits: tier.benefits,
      })),
    ).toEqual([
      {
        level: 'South India-Level Toppers',
        amount: 'Up to ₹1,00,000',
        benefits: 'Scholarship + Memento + Certificate',
      },
      {
        level: 'State-Level Toppers',
        amount: 'Up to ₹50,000',
        benefits: 'Scholarship + Memento + Certificate',
      },
      {
        level: 'District-Level Toppers',
        amount: 'Up to ₹25,000',
        benefits: 'Scholarship + Memento + Certificate',
      },
    ]);

    // 5 Important dates
    expect(
      GTST_TIMELINE.map((milestone) => ({
        label: milestone.label,
        date: milestone.date,
      })),
    ).toEqual([
      { label: 'Registration Opens', date: '15 July 2026' },
      { label: 'Registration Closes', date: '10 December 2026' },
      { label: 'Mock Exam 1', date: '11 October 2026' },
      { label: 'Mock Exam 2', date: '15 November 2026' },
      { label: 'Main Exam', date: '20 December 2026' },
    ]);

    // Syllabus subjects, Class 6–9 items, Exam Highlights, Eligibility, and Why Choose
    expect(GTST_SYLLABUS_SUBJECTS.map((s) => s.label)).toEqual([
      'English',
      'Science',
      'Mathematics',
      'Reasoning',
    ]);
    expect(GTST_CLASS_SYLLABI.map((item) => item.classNumber)).toEqual([
      6, 7, 8, 9,
    ]);
    for (const item of GTST_CLASS_SYLLABI) {
      expect(item.title).toBe(
        `Class ${item.classNumber} Syllabus - GTST+ Competitive Exam`,
      );
      expect(item.pdfUrl).toBeUndefined();
    }
    expect(GTST_EXAM_HIGHLIGHTS).toHaveLength(5);
    expect(GTST_ELIGIBILITY_CARDS).toHaveLength(4);
    expect(GTST_WHY_CHOOSE_CARDS).toHaveLength(6);
  });

  it('computes dynamic GTST+ registration countdown and stops cleanly after 10 December 2026', () => {
    // 2 days, 3 hours, 4 minutes, 5 seconds before closing deadline
    const deltaMs = (((2 * 24 + 3) * 60 + 4) * 60 + 5) * 1000;
    const activeSnapshot = calculateGtstCountdown(
      GTST_REGISTRATION_CLOSE_MS - deltaMs,
      GTST_REGISTRATION_CLOSE_MS,
    );
    expect(activeSnapshot).toEqual({
      days: 2,
      hours: 3,
      minutes: 4,
      seconds: 5,
      isExpired: false,
    });

    // At exact closing moment
    expect(
      calculateGtstCountdown(
        GTST_REGISTRATION_CLOSE_MS,
        GTST_REGISTRATION_CLOSE_MS,
      ),
    ).toEqual({
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isExpired: true,
    });

    // After closing date (11 December 2026)
    const afterDeadlineMs = Date.parse('2026-12-11T00:00:01+05:30');
    expect(
      calculateGtstCountdown(afterDeadlineMs, GTST_REGISTRATION_CLOSE_MS),
    ).toEqual({
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isExpired: true,
    });
  });

  it('includes complete official Free Basic Beautician Training Course content and verified URLs', () => {
    expect(BEAUTICIAN_CONTENT.title).toBe('FREE BEAUTICIAN TRAINING COURSE');
    expect(BEAUTICIAN_CONTENT.heroHeading).toBe(
      'Learn Basic Beauty Skills & Build Your Future',
    );
    expect(BEAUTICIAN_CONTENT.heroImageUrl).toBe(
      'https://www.beautician.givelaurelsfoundation.com/beautician-hero.png',
    );
    expect(BEAUTICIAN_CONTENT.registrationUrl).toBe(
      'https://www.beautician.givelaurelsfoundation.com/register',
    );
    expect(
      validateInAppBrowserUrl(BEAUTICIAN_CONTENT.registrationUrl).status,
    ).toBe('approved');
    expect(isInAppBrowserProgram('beautician-training')).toBe(true);

    // All 5 course information details
    expect(
      BEAUTICIAN_COURSE_FACTS.map((fact) => ({
        label: fact.label,
        value: fact.value,
        ctaLabel: fact.ctaLabel,
        ctaValue: fact.ctaValue,
      })),
    ).toEqual([
      {
        label: 'Course Duration',
        value: '1 Month',
        ctaLabel: 'Course Duration',
        ctaValue: '1 Month',
      },
      {
        label: 'Course is',
        value: 'FREE',
        ctaLabel: 'Course Fee',
        ctaValue: 'FREE',
      },
      {
        label: 'Only',
        value: '25 Seats',
        ctaLabel: 'Available Seats',
        ctaValue: '25',
      },
      {
        label: 'Age',
        value: '18–28 Years',
        ctaLabel: 'Age',
        ctaValue: '18–28 Years',
      },
      {
        label: 'Qualification',
        value: '10th and Above Eligible',
        ctaLabel: 'Qualification',
        ctaValue: '10th and Above',
      },
    ]);

    // 4 About Us highlights
    expect(BEAUTICIAN_ABOUT_HIGHLIGHTS.map((item) => item.title)).toEqual([
      'Skill Development',
      'Empowerment',
      'Job Opportunities',
      'Community Support',
    ]);

    // 3 Training modules × 5 exact bullet points each
    expect(
      BEAUTICIAN_TRAINING_MODULES.map((mod) => ({
        title: mod.title,
        topics: mod.topics,
      })),
    ).toEqual([
      {
        title: 'Basic Hair Care & Styling',
        topics: [
          'Understanding different hair types',
          'Basic hair washing techniques',
          'Hair conditioning and care',
          'Simple everyday hairstyles',
          'Basic hair styling techniques',
        ],
      },
      {
        title: 'Basic Skin Care',
        topics: [
          'Understanding different skin types',
          'Basic skin cleansing techniques',
          'Daily skin care routine',
          'Basic skin care products',
          'Skin care practices',
        ],
      },
      {
        title: 'Basic Facials',
        topics: [
          'Introduction to basic facials',
          'Facial preparation and cleansing',
          'Basic facial steps',
          'Facial massage techniques',
          'Post-facial skin care',
        ],
      },
    ]);

    // Prominent Equipment Notice copy
    expect(BEAUTICIAN_CONTENT.noticeLabel).toBe(
      'IMPORTANT NOTICE – PLEASE READ',
    );
    expect(BEAUTICIAN_CONTENT.noticeHeading).toBe('BRING YOUR OWN EQUIPMENT');
    expect(BEAUTICIAN_CONTENT.noticeEmphasis).toBe(
      'Equipment will NOT be provided.',
    );
  });

  it('excludes removed Scienceware program and preserves Fashion Designing and Teachers Academy with valid detail routes', () => {
    const scienceware = FOUNDATION_PROGRAMS.find((p) => p.id === 'scienceware');
    const fashion = FOUNDATION_PROGRAMS.find((p) => p.id === 'fashion-designing');
    const teachers = FOUNDATION_PROGRAMS.find((p) => p.id === 'teachers-academy');

    expect(scienceware).toBeUndefined();
    expect(fashion).toBeDefined();
    expect(teachers).toBeDefined();

    expect(fashion?.name).toBe('FASHION DESIGNING');
    expect(fashion?.registrationAvailable).toBe(false);
    expect(fashion?.status).toBe('info');
    expect(fashion?.viewMoreAction).toEqual({
      type: 'route',
      routePath: '/programs/fashion-designing',
    });
    expect(fashion?.imagePath).not.toContain('give-laurels-logo');

    // Teachers Academy must not invent certification claims
    expect(
      teachers?.details.some((d) => d.value.toLowerCase().includes('certified')),
    ).toBe(false);
    expect(teachers?.registrationAvailable).toBe(false);
  });

  it('provides complete Home About Us content with corrected legal wording and all four initiatives', () => {
    expect(HOME_ABOUT_US.sectionLabel).toBe('ABOUT US');
    expect(HOME_ABOUT_US.organizationName).toBe(
      'GIVE LAURELS FOUNDATION OF INDIA',
    );
    expect(HOME_ABOUT_US.tagline).toBe(
      'Empowering the next generation through education and opportunity',
    );
    expect(HOME_ABOUT_US.identityLine).toBe(
      'A Section 8 Company & Non-Profitable Organization - ISO Certified',
    );
    expect(HOME_ABOUT_US.commitmentLine).toBe(
      'Committed to Education, Skill Development, Youth Empowerment and Community Welfare.',
    );
    expect(HOME_ABOUT_US.paragraphs).toHaveLength(2);
    expect(HOME_ABOUT_INITIATIVES.map((item) => item.title)).toEqual([
      'Talent Search',
      'Digital Assessment Platform',
      'Merit Scholarships',
      'Career Development',
    ]);
  });

  it('includes exact ISO 9001:2015 and ISO 21001:2018 records and blocks localhost URLs', () => {
    expect(ISO_CERTIFICATIONS_COPY.heading).toBe('Our ISO Certifications');
    expect(ISO_CERTIFICATIONS).toHaveLength(2);

    const [iso9001, iso21001] = ISO_CERTIFICATIONS;

    expect(iso9001).toMatchObject({
      categoryLabel: 'QUALITY MANAGEMENT',
      heading: 'ISO 9001:2015 Certified',
      title: 'Quality Management System (QMS)',
      standardCode: 'ISO 9001:2015',
      certificateNumber: '3050260623151Q',
      issueDate: '23 June 2026',
      validUntil: '22 June 2029',
      certifiedLabel: '★ ISO Certified',
    });

    expect(iso21001).toMatchObject({
      categoryLabel: 'EDUCATIONAL ORGANIZATIONS MANAGEMENT',
      heading: 'ISO 21001:2018 Certified',
      title: 'Educational Organizations Management System (EOMS)',
      standardCode: 'ISO 21001:2018',
      certificateNumber: 'EMSEO2506-SHFS/404',
      issueDate: '25 June 2026',
      validUntil: '24 June 2029',
      certifiedLabel: '★ ISO Certified',
    });

    // Official uploaded ISO PDFs are wired by default and approved by in-app policy
    expect(iso9001.pdfUrl).toBe('/assets/aistudio/GLF_ISO_9001_c0c6c57f.pdf');
    expect(iso21001.pdfUrl).toBe('/assets/aistudio/GLF_ISO_21001_570688f2.pdf');
    expect(validateInAppBrowserUrl(iso9001.pdfUrl!).status).toBe('approved');
    expect(validateInAppBrowserUrl(iso21001.pdfUrl!).status).toBe('approved');
    expect(validateInAppBrowserUrl('/assets/../etc/passwd.pdf').status).toBe(
      'blocked_insecure',
    );
    expect(validateInAppBrowserUrl('/assets/aistudio/script.html').status).toBe(
      'blocked_insecure',
    );
    for (const cert of ISO_CERTIFICATIONS) {
      expect(cert.imageUrl).toBeUndefined();
      expect(cert.sealUrl).toBeUndefined();
    }

    // Strict production URL validator blocks localhost & insecure HTTP
    expect(
      resolveProductionHttpsAssetUrl('http://localhost:3000/GLF_ISO_9001.pdf'),
    ).toBeUndefined();
    expect(
      resolveProductionHttpsAssetUrl('https://localhost:3000/iso-9001.png'),
    ).toBeUndefined();
    expect(
      resolveProductionHttpsAssetUrl('https://127.0.0.1/RQC.png'),
    ).toBeUndefined();
    expect(
      resolveProductionHttpsAssetUrl(
        'http://givelaurelsfoundation.com/GLF_ISO_9001.pdf',
      ),
    ).toBeUndefined();
    expect(
      resolveProductionHttpsAssetUrl(
        'https://givelaurelsfoundation.com/certificates/GLF_ISO_9001.pdf',
      ),
    ).toBe('https://givelaurelsfoundation.com/certificates/GLF_ISO_9001.pdf');
  });

  it('preserves exact Contact Us addresses, phone numbers, WhatsApp, email, and Google Maps URLs', () => {
    expect(CONTACT_US_COPY.heading).toBe('Contact Us');
    expect(CONTACT_US_COPY.subtitle).toBe(
      "We're here to help! Get in touch with Give Laurels Foundation of India for collaborations, partnerships, programs, or general inquiries.",
    );

    expect(CONTACT_OFFICES).toHaveLength(2);
    expect(CONTACT_OFFICES[0]).toMatchObject({
      id: 'administrative-office',
      heading: 'Administrative Office',
      address:
        '#306, 3RD FLOOR SPACE TREE, UNITON I HUB, HUDA TECHNO ENCLAVE, BESIDE RAIDURG METRO STATION, HI TECH CITY, MADHAPUR, HYDERABAD- 500 081',
    });
    expect(CONTACT_OFFICES[1]).toMatchObject({
      id: 'registered-office',
      heading: 'Registered Office',
      address:
        'H NO 8-369/2/4, M N REDDY NAGAR, CHINTAL, HMT TOWNSHIP, TIRUMALAGIRI, HYDERABAD - 500054, TELANGANA',
    });

    expect(CONTACT_PHONES).toEqual([
      { display: '+91 9347813942', telHref: 'tel:+919347813942' },
      { display: '+91 9347813943', telHref: 'tel:+919347813943' },
    ]);

    expect(CONTACT_US_COPY.whatsappUrl).toBe('https://wa.me/919347813942');
    expect(CONTACT_US_COPY.emailAddress).toBe('info@givelaurelsfoundation.com');
    expect(CONTACT_US_COPY.emailHref).toBe(
      'mailto:info@givelaurelsfoundation.com',
    );
    expect(CONTACT_US_COPY.directionsUrl).toBe(
      'https://maps.google.com/?q=17.441746,78.373897',
    );
    expect(CONTACT_US_COPY.mapEmbedUrl).toBe(
      'https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d3806.375220258812!2d78.37389787516615!3d17.441746083454696!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zMTfCsDI2JzMwLjMiTiA3OMKwMjInMzUuMyJF!5e0!3m2!1sen!2sin!4v1783144851049!5m2!1sen!2sin',
    );
  });

  it('validates Contact Us form inputs, blocks honeypot spam, and never fakes success without a configured backend', async () => {
    const invalidValues: ContactFormValues = {
      name: 'A',
      email: 'bad-email',
      subject: 'Hi',
      message: 'Too short',
    };
    const errors = validateContactForm(invalidValues);
    expect(errors.name).toBeDefined();
    expect(errors.email).toBeDefined();
    expect(errors.subject).toBeDefined();
    expect(errors.message).toBeDefined();

    const validValues: ContactFormValues = {
      name: 'Ananya Rao',
      email: 'ananya@example.org',
      subject: 'School Collaboration Inquiry',
      message:
        'Hello team, we would like to collaborate with Give Laurels Foundation on student scholarship awareness.',
    };
    expect(validateContactForm(validValues)).toEqual({});

    // Prefilled mailto fallback targets info@givelaurelsfoundation.com
    const mailtoUrl = buildContactFallbackMailtoUrl(validValues);
    expect(
      mailtoUrl.startsWith('mailto:info@givelaurelsfoundation.com?'),
    ).toBe(true);
    expect(mailtoUrl).toContain('School%20Collaboration%20Inquiry');
    expect(mailtoUrl).toContain('Ananya%20Rao');

    // No backend endpoint configured => honest backend_not_configured status (never fake success)
    const unconfigured = await submitContactMessage(validValues, undefined);
    expect(unconfigured.status).toBe('backend_not_configured');
    if (unconfigured.status === 'backend_not_configured') {
      expect(unconfigured.fallbackMailtoUrl).toBe(mailtoUrl);
    }

    // Filled honeypot => rejected safely
    const honeypotResult = await submitContactMessage(
      { ...validValues, honeypot: 'http://spam.example' },
      'https://api.givelaurelsfoundation.com/api/public/contact',
    );
    expect(honeypotResult.status).toBe('error');

    // Confirmed HTTP 2xx from configured backend => submitted
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    try {
      const successResult = await submitContactMessage(
        validValues,
        'https://api.givelaurelsfoundation.com/api/public/contact',
      );
      expect(successResult.status).toBe('submitted');
    } finally {
      fetchSpy.mockRestore();
    }
  });

  it('configures GTST+ Student Login branding, exact signup URL, Aadhaar masking/validation, and secure HTTPS authentication', async () => {
    expect(GTST_AUTH_CONFIG.logoUrl).toBe(
      'https://www.givelaurelsfoundation.com/images/gtst-logo1.png',
    );
    expect(GTST_AUTH_CONFIG.heading).toBe('Student Login');
    expect(GTST_AUTH_CONFIG.subtitle).toBe(
      'Enter your credentials to access your account.',
    );
    expect(GTST_AUTH_CONFIG.passwordSupportText).toBe('(Your custom password)');
    expect(GTST_AUTH_CONFIG.defaultPasswordGuidance).toBe(
      'Your Date of Birth (DD/MM/YYYY) is your default password',
    );
    expect(GTST_AUTH_CONFIG.signupUrl).toBe(
      'https://www.givelaurelsfoundation.com/signup',
    );
    expect(validateInAppBrowserUrl(GTST_AUTH_CONFIG.signupUrl).status).toBe(
      'approved',
    );

    // Canonical GTST+ Register Now request opens Student Login in-app
    const loginRequest = createGtstStudentLoginRequest();
    expect(loginRequest.programId).toBe('gtst-plus');
    expect(loginRequest.initialView).toBe('gtst-student-login');

    // Aadhaar sanitization & privacy masking
    expect(sanitizeAadhaarDigits('1234 ab 5678-901299')).toBe('123456789012');
    expect(formatAadhaarDisplay('123456789012', false)).toBe('1234 5678 9012');
    expect(formatAadhaarDisplay('123456789012', true)).toBe('•••• •••• 9012');

    // Validation blocks letters, short Aadhaar, and empty password without leaking values
    const alphaErrors = validateGtstLoginInput('1234ABCD9012', '');
    expect(alphaErrors.aadhaar).toBeDefined();
    expect(alphaErrors.aadhaar).not.toContain('1234');
    expect(alphaErrors.password).toBeDefined();

    const shortErrors = validateGtstLoginInput('1234 5678', '01/01/2012');
    expect(shortErrors.aadhaar).toContain('12 digits');
    expect(shortErrors.password).toBeUndefined();

    expect(validateGtstLoginInput('1234 5678 9012', '01/01/2012')).toEqual({});

    // Never fakes successful login when backend API is unconfigured or insecure
    const unconfigured = await submitGtstStudentLogin(
      { aadhaar: '1234 5678 9012', password: '01/01/2012' },
      { loginApiUrl: undefined },
    );
    expect(unconfigured.status).toBe('backend_not_configured');

    const insecureHttp = await submitGtstStudentLogin(
      { aadhaar: '123456789012', password: '01/01/2012' },
      { loginApiUrl: 'http://www.givelaurelsfoundation.com/api/login' },
    );
    expect(insecureHttp.status).toBe('backend_not_configured');

    // Verified HTTPS backend responses (401 invalid, 429 rate-limited, 200 authenticated with safe redirect)
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      .mockResolvedValueOnce(new Response(null, { status: 429 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            dashboardUrl: 'https://www.givelaurelsfoundation.com/student/dashboard',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      );

    try {
      const apiUrl = 'https://www.givelaurelsfoundation.com/api/student/login';

      const invalidResp = await submitGtstStudentLogin(
        { aadhaar: '123456789012', password: 'wrong' },
        { loginApiUrl: apiUrl },
      );
      expect(invalidResp.status).toBe('invalid_credentials');

      const rateLimitedResp = await submitGtstStudentLogin(
        { aadhaar: '123456789012', password: 'wrong' },
        { loginApiUrl: apiUrl },
      );
      expect(rateLimitedResp.status).toBe('rate_limited');

      const okResp = await submitGtstStudentLogin(
        { aadhaar: '1234 5678 9012', password: '01/01/2012' },
        { loginApiUrl: apiUrl },
      );
      expect(okResp).toMatchObject({
        status: 'authenticated',
        dashboardUrl: 'https://www.givelaurelsfoundation.com/student/dashboard',
      });

      // Ensure credentials were sent in POST body with cookies included and NEVER in the request URL
      const [calledUrl, calledInit] = fetchSpy.mock.calls[2];
      expect(String(calledUrl)).toBe(apiUrl);
      expect(String(calledUrl)).not.toContain('123456789012');
      expect(String(calledUrl)).not.toContain('01/01/2012');
      expect(calledInit?.credentials).toBe('include');
      expect(calledInit?.method).toBe('POST');
    } finally {
      fetchSpy.mockRestore();
    }
  });

  it('validates GTST+ Create Account fields (DOB auto-slashes, age 8-20, Aadhaar, +91 mobile) and enforces backend OTP verification', async () => {
    expect(GTST_AUTH_CONFIG.signupHeading).toBe('Create Account');
    expect(GTST_AUTH_CONFIG.signupSubtitle).toBe(
      'Register for GTST+ Scholarship Exam',
    );
    expect(GTST_AUTH_CONFIG.signupUrl).toBe(
      'https://www.givelaurelsfoundation.com/signup',
    );
    expect(GTST_AUTH_CONFIG.loginUrl).toBe(
      'https://www.givelaurelsfoundation.com/login',
    );
    expect(validateInAppBrowserUrl(GTST_AUTH_CONFIG.loginUrl).status).toBe(
      'approved',
    );
    expect(GTST_AUTH_CONFIG.sendOtpButtonLabel).toBe('🇮🇳 +91 📤 Send OTP');
    expect(GTST_AUTH_CONFIG.verifyMobileNotice).toBe('🔒 Verify Mobile First');
    expect(GTST_AUTH_CONFIG.defaultPasswordNotice).toBe(
      '⚠️ Your Date of Birth will be used as your password',
    );

    // Date of Birth auto-slash formatting
    expect(formatDobAutoSlashes('15')).toBe('15');
    expect(formatDobAutoSlashes('1508')).toBe('15/08');
    expect(formatDobAutoSlashes('15082012')).toBe('15/08/2012');
    expect(formatDobAutoSlashes('15ab08cd201299')).toBe('15/08/2012');

    // Strict calendar & leap-year validation
    expect(parseStrictDob('31/02/2012')).toBeNull();
    expect(parseStrictDob('29/02/2011')).toBeNull();
    expect(parseStrictDob('29/02/2012')).toEqual({
      day: 29,
      month: 2,
      year: 2012,
    });

    // Age 8–20 eligibility & future date rejection (reference date: 12 Dec 2026)
    const refDate = new Date(2026, 11, 12);
    expect(validateStudentDob('15/12/2026', refDate)).toContain('future');
    expect(validateStudentDob('13/12/2018', refDate)).toContain('8–20'); // 7 years old
    expect(validateStudentDob('12/12/2018', refDate)).toBeUndefined(); // exactly 8
    expect(validateStudentDob('12/12/2006', refDate)).toBeUndefined(); // exactly 20
    expect(validateStudentDob('11/12/2005', refDate)).toContain('8–20'); // 21 years old

    // Indian mobile validation
    expect(validateIndianMobile('9347813942')).toBeUndefined();
    expect(validateIndianMobile('5123456789')).toBeDefined();
    expect(validateIndianMobile('93478')).toBeDefined();
    expect(validateIndianMobile('93478abc42')).toBeDefined();

    // Full signup payload validation
    const validSignup = {
      fullName: 'Aarav Reddy',
      dob: '15/08/2012',
      aadhaar: '1234 5678 9012',
      mobile: '9347813942',
    };
    expect(validateGtstSignupInput(validSignup, refDate)).toEqual({});

    // Never simulates OTP or bypasses backend when unconfigured
    expect(
      (await requestGtstSignupOtp('9347813942', { sendOtpApiUrl: undefined }))
        .status,
    ).toBe('backend_not_configured');
    expect(
      (
        await verifyGtstSignupOtp('9347813942', '123456', {
          verifyOtpApiUrl: undefined,
        })
      ).status,
    ).toBe('backend_not_configured');

    // Blocks account creation whenever mobileVerified is false
    const unverifiedSubmit = await submitGtstCreateAccount(
      { ...validSignup, mobileVerified: false },
      {
        signupApiUrl: 'https://www.givelaurelsfoundation.com/api/signup',
        today: refDate,
      },
    );
    expect(unverifiedSubmit.status).toBe('mobile_not_verified');

    // Verified end-to-end HTTPS Send OTP -> Verify OTP -> Create Account flow
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ resendAfterSeconds: 45 }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ verificationToken: 'tok_verified_1' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ok: true }), {
          status: 201,
          headers: { 'Content-Type': 'application/json' },
        }),
      );

    try {
      const sendRes = await requestGtstSignupOtp('9347813942', {
        sendOtpApiUrl: 'https://www.givelaurelsfoundation.com/api/otp/send',
      });
      expect(sendRes).toMatchObject({ status: 'sent', resendAfterSeconds: 45 });

      const verifyRes = await verifyGtstSignupOtp('9347813942', '654321', {
        verifyOtpApiUrl: 'https://www.givelaurelsfoundation.com/api/otp/verify',
      });
      expect(verifyRes).toMatchObject({
        status: 'verified',
        verificationToken: 'tok_verified_1',
      });

      const createRes = await submitGtstCreateAccount(
        {
          ...validSignup,
          mobileVerified: true,
          verificationToken:
            verifyRes.status === 'verified'
              ? verifyRes.verificationToken
              : undefined,
        },
        {
          signupApiUrl: 'https://www.givelaurelsfoundation.com/api/signup',
          today: refDate,
        },
      );
      expect(createRes).toMatchObject({
        status: 'created',
        loginUrl: 'https://www.givelaurelsfoundation.com/login',
      });

      // Verify zero PII/OTP appeared in any request URL
      for (const [url, init] of fetchSpy.mock.calls) {
        expect(String(url)).not.toContain('123456789012');
        expect(String(url)).not.toContain('15/08/2012');
        expect(String(url)).not.toContain('654321');
        expect(init?.credentials).toBe('include');
      }
    } finally {
      fetchSpy.mockRestore();
    }
  });

  it('validates GTST+ Forgot Password 3-step copy, anti-enumeration, OTP errors/cooldowns, reset gate, and HTTPS flow', async () => {
    // Exact Forgot Password copy & 3-step labels
    expect(GTST_AUTH_CONFIG.forgotHeading).toBe('Forgot Password');
    expect(GTST_AUTH_CONFIG.forgotSubtitle).toBe(
      'Enter your details to receive OTP',
    );
    expect(GTST_AUTH_CONFIG.forgotStepLabels).toEqual([
      'Enter Details',
      'Verify OTP',
      'Reset Password',
    ]);
    expect(GTST_AUTH_CONFIG.forgotAadhaarPlaceholder).toBe(
      'Enter your 12-digit Aadhaar number',
    );
    expect(GTST_AUTH_CONFIG.forgotMobilePlaceholder).toBe(
      'Enter your registered mobile number',
    );
    expect(GTST_AUTH_CONFIG.forgotMobileHelper).toBe(
      'OTP will be sent to this mobile number.',
    );
    expect(GTST_AUTH_CONFIG.forgotSuccessHeading).toBe(
      'Password Reset Successful',
    );
    expect(GTST_AUTH_CONFIG.forgotBackToLoginLabel).toBe(
      'Back to Student Login',
    );

    // Masked mobile display for Step 2
    expect(maskIndianMobileDisplay('9347813942')).toBe('+91 ••••• ••942');

    // Scenarios 2 & 3: Invalid Aadhaar & invalid mobile rejected
    expect(
      validateGtstForgotDetails('12345', '9347813942').aadhaar,
    ).toBeDefined();
    expect(
      validateGtstForgotDetails('1234ABCD9012', '9347813942').aadhaar,
    ).toBeDefined();
    expect(
      validateGtstForgotDetails('123456789012', '12345').mobile,
    ).toBeDefined();
    expect(
      validateGtstForgotDetails('123456789012', '5123456789').mobile,
    ).toBeDefined();
    expect(validateGtstForgotDetails('123456789012', '9347813942')).toEqual({});

    // Never fakes OTP or bypasses backend when unconfigured
    expect(
      (
        await requestGtstForgotPasswordOtp(
          { aadhaar: '123456789012', mobile: '9347813942' },
          { forgotOtpSendApiUrl: undefined },
        )
      ).status,
    ).toBe('backend_not_configured');
    expect(
      (
        await verifyGtstForgotPasswordOtp(
          { aadhaar: '123456789012', mobile: '9347813942', otp: '123456' },
          { forgotOtpVerifyApiUrl: undefined },
        )
      ).status,
    ).toBe('backend_not_configured');
    expect(
      (
        await submitGtstPasswordReset(
          {
            aadhaar: '123456789012',
            mobile: '9347813942',
            newPassword: 'NewPass2026',
            confirmPassword: 'NewPass2026',
            otpVerified: true,
          },
          { resetPasswordApiUrl: undefined },
        )
      ).status,
    ).toBe('backend_not_configured');

    // Scenario 10: Password policy & mismatch validation + strict OTP-verified gate
    expect(validateGtstResetPasswords('short1', 'short1').newPassword).toBeDefined();
    expect(validateGtstResetPasswords('onlyletters', 'onlyletters').newPassword).toBeDefined();
    expect(validateGtstResetPasswords('12345678', '12345678').newPassword).toBeDefined();
    expect(validateGtstResetPasswords('StrongPass1', 'Different1').confirmPassword).toBeDefined();
    expect(validateGtstResetPasswords('StrongPass1', 'StrongPass1')).toEqual({});

    const blockedReset = await submitGtstPasswordReset(
      {
        aadhaar: '123456789012',
        mobile: '9347813942',
        newPassword: 'StrongPass1',
        confirmPassword: 'StrongPass1',
        otpVerified: false,
      },
      {
        resetPasswordApiUrl:
          'https://www.givelaurelsfoundation.com/api/forgot-password/reset',
      },
    );
    expect(blockedReset.status).toBe('otp_not_verified');

    const sendUrl =
      'https://www.givelaurelsfoundation.com/api/forgot-password/send-otp';
    const verifyUrl =
      'https://www.givelaurelsfoundation.com/api/forgot-password/verify-otp';
    const resetUrl =
      'https://www.givelaurelsfoundation.com/api/forgot-password/reset';
    const loginUrl =
      'https://www.givelaurelsfoundation.com/api/student/login';

    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      // Scenario 4: Aadhaar + mobile mismatch -> generic anti-enumeration error
      .mockResolvedValueOnce(new Response(null, { status: 404 }))
      // Scenario 5: OTP delivery failure (500)
      .mockResolvedValueOnce(new Response(null, { status: 500 }))
      // Scenario 8: Resend OTP rate-limit (429 + Retry-After)
      .mockResolvedValueOnce(
        new Response(null, { status: 429, headers: { 'Retry-After': '45' } }),
      )
      // Scenario 6: Incorrect OTP (400)
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ message: 'Invalid OTP' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      // Scenario 7a: Expired OTP (410)
      .mockResolvedValueOnce(new Response(null, { status: 410 }))
      // Scenario 7b: Expired OTP via JSON code (400 + OTP_EXPIRED)
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ code: 'OTP_EXPIRED' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      // End-to-end Step 1 (200 sent with cooldown)
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ resendAfterSeconds: 30 }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      // End-to-end Step 2 (200 verified with resetToken)
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ resetToken: 'reset_tok_999' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      // End-to-end Step 3 (200 password reset)
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      // Scenario 12: Student Login with newly updated password (200 authenticated)
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            dashboardUrl: 'https://www.givelaurelsfoundation.com/dashboard',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      );

    try {
      // Scenario 4: Mismatch does NOT reveal Aadhaar account existence
      const mismatchRes = await requestGtstForgotPasswordOtp(
        { aadhaar: '123456789012', mobile: '9347813942' },
        { forgotOtpSendApiUrl: sendUrl },
      );
      expect(mismatchRes.status).toBe('mismatch');
      if (mismatchRes.status === 'mismatch') {
        expect(mismatchRes.errorMessage.toLowerCase()).not.toContain(
          'account not found',
        );
        expect(mismatchRes.errorMessage.toLowerCase()).not.toContain(
          'does not exist',
        );
      }

      // Scenario 5: Server failure handled gracefully
      const failRes = await requestGtstForgotPasswordOtp(
        { aadhaar: '123456789012', mobile: '9347813942' },
        { forgotOtpSendApiUrl: sendUrl },
      );
      expect(failRes.status).toBe('error');

      // Scenario 8: Rate-limit returns Retry-After seconds
      const rateLimitRes = await requestGtstForgotPasswordOtp(
        { aadhaar: '123456789012', mobile: '9347813942' },
        { forgotOtpSendApiUrl: sendUrl },
      );
      expect(rateLimitRes).toMatchObject({
        status: 'rate_limited',
        retryAfterSeconds: 45,
      });

      // Scenario 6: Incorrect OTP
      const wrongOtpRes = await verifyGtstForgotPasswordOtp(
        { aadhaar: '123456789012', mobile: '9347813942', otp: '000000' },
        { forgotOtpVerifyApiUrl: verifyUrl },
      );
      expect(wrongOtpRes.status).toBe('invalid_otp');

      // Scenario 7a & 7b: Expired OTP
      const expired410 = await verifyGtstForgotPasswordOtp(
        { aadhaar: '123456789012', mobile: '9347813942', otp: '111111' },
        { forgotOtpVerifyApiUrl: verifyUrl },
      );
      expect(expired410.status).toBe('expired');

      const expiredJson = await verifyGtstForgotPasswordOtp(
        { aadhaar: '123456789012', mobile: '9347813942', otp: '111111' },
        { forgotOtpVerifyApiUrl: verifyUrl },
      );
      expect(expiredJson.status).toBe('expired');

      // Scenarios 1, 9, 11, 12: Complete 3-step reset + login with new password
      const step1 = await requestGtstForgotPasswordOtp(
        { aadhaar: '123456789012', mobile: '9347813942' },
        { forgotOtpSendApiUrl: sendUrl },
      );
      expect(step1).toMatchObject({ status: 'sent', resendAfterSeconds: 30 });

      const step2 = await verifyGtstForgotPasswordOtp(
        { aadhaar: '123456789012', mobile: '9347813942', otp: '482910' },
        { forgotOtpVerifyApiUrl: verifyUrl },
      );
      expect(step2).toMatchObject({
        status: 'verified',
        resetToken: 'reset_tok_999',
      });

      const step3 = await submitGtstPasswordReset(
        {
          aadhaar: '123456789012',
          mobile: '9347813942',
          newPassword: 'UpdatedPass2026',
          confirmPassword: 'UpdatedPass2026',
          otpVerified: true,
          resetToken:
            step2.status === 'verified' ? step2.resetToken : undefined,
        },
        { resetPasswordApiUrl: resetUrl },
      );
      expect(step3.status).toBe('reset_success');

      const loginWithNewPw = await submitGtstStudentLogin(
        { aadhaar: '123456789012', password: 'UpdatedPass2026' },
        { loginApiUrl: loginUrl },
      );
      expect(loginWithNewPw).toMatchObject({
        status: 'authenticated',
        dashboardUrl: 'https://www.givelaurelsfoundation.com/dashboard',
      });

      // Security check: ZERO sensitive values in any URL, credentials: 'include' on every request
      for (const [url, init] of fetchSpy.mock.calls) {
        const urlStr = String(url);
        expect(urlStr.startsWith('https://')).toBe(true);
        expect(urlStr).not.toContain('123456789012');
        expect(urlStr).not.toContain('9347813942');
        expect(urlStr).not.toContain('482910');
        expect(urlStr).not.toContain('UpdatedPass2026');
        expect(init?.credentials).toBe('include');
      }
    } finally {
      fetchSpy.mockRestore();
    }
  });

  it('keeps GTST+ Login, Sign Up, Forgot Password, OTP Verify, Reset Password, and Student Dashboard strictly as internal app routes with deterministic Android back steps', () => {
    // All GTST+ auth & dashboard routes resolve internally within the single WebView
    expect(GTST_AUTH_PATHS.login).toBe('/gtst/login');
    expect(GTST_AUTH_PATHS.signup).toBe('/gtst/signup');
    expect(GTST_AUTH_PATHS['forgot-password']).toBe('/gtst/forgot-password');
    expect(GTST_AUTH_PATHS['forgot-verify-otp']).toBe(
      '/gtst/forgot-password/verify-otp',
    );
    expect(GTST_AUTH_PATHS['forgot-reset-password']).toBe(
      '/gtst/forgot-password/reset-password',
    );
    expect(GTST_AUTH_PATHS['forgot-success']).toBe(
      '/gtst/forgot-password/success',
    );
    expect(GTST_AUTH_PATHS.dashboard).toBe('/gtst/dashboard');
    expect(GTST_AUTH_PATHS['dashboard-profile']).toBe('/gtst/dashboard/profile');
    expect(GTST_AUTH_PATHS['dashboard-edit-profile']).toBe(
      '/gtst/dashboard/edit-profile',
    );
    expect(GTST_AUTH_PATHS['dashboard-hall-ticket']).toBe(
      '/gtst/dashboard/hall-ticket',
    );
    expect(GTST_AUTH_PATHS['dashboard-results']).toBe('/gtst/dashboard/results');

    expect(resolveGtstAuthScreenFromLocation('/gtst/login', '')).toBe('login');
    expect(resolveGtstAuthScreenFromLocation('/gtst/signup', '')).toBe('signup');
    expect(resolveGtstAuthScreenFromLocation('/gtst/forgot-password', '')).toBe(
      'forgot-password',
    );
    expect(
      resolveGtstAuthScreenFromLocation('/gtst/forgot-password/verify-otp', ''),
    ).toBe('forgot-verify-otp');
    expect(
      resolveGtstAuthScreenFromLocation(
        '/gtst/forgot-password/reset-password',
        '',
      ),
    ).toBe('forgot-reset-password');
    expect(
      resolveGtstAuthScreenFromLocation('/gtst/forgot-password/success', ''),
    ).toBe('forgot-success');
    expect(resolveGtstAuthScreenFromLocation('/gtst/dashboard', '')).toBe(
      'dashboard',
    );
    expect(
      resolveGtstAuthScreenFromLocation('/gtst/dashboard/edit-profile', ''),
    ).toBe('dashboard-edit-profile');
    // Anti-IDOR check: arbitrary student registration IDs in URL path are ignored
    expect(
      resolveGtstAuthScreenFromLocation('/gtst/dashboard/GTST99999999', ''),
    ).toBe('dashboard');
    expect(resolveGtstAuthScreenFromLocation('/home', '')).toBeNull();

    // Android hardware back steps cleanly across internal screens without exiting app
    expect(resolvePreviousGtstAuthScreen('forgot-success')).toBe('login');
    expect(resolvePreviousGtstAuthScreen('forgot-reset-password')).toBe(
      'forgot-verify-otp',
    );
    expect(resolvePreviousGtstAuthScreen('forgot-verify-otp')).toBe(
      'forgot-password',
    );
    expect(resolvePreviousGtstAuthScreen('forgot-password')).toBe('login');
    expect(resolvePreviousGtstAuthScreen('signup')).toBe('login');
    expect(resolvePreviousGtstAuthScreen('dashboard-edit-profile')).toBe(
      'dashboard-profile',
    );
    expect(resolvePreviousGtstAuthScreen('dashboard-profile')).toBe('dashboard');
    expect(resolvePreviousGtstAuthScreen('dashboard-hall-ticket')).toBe(
      'dashboard',
    );
    expect(resolvePreviousGtstAuthScreen('dashboard')).toBeNull();
    expect(resolvePreviousGtstAuthScreen('login')).toBeNull();
  });

  it('validates GTST+ Student Dashboard masking, dynamic greetings, deduplicated non-expired announcements, published-only results, profile update protection, and session expiry', async () => {
    // Strict XXXX-XXXX-1234 Aadhaar masking (never exposes full 12 digits)
    expect(maskAadhaarStrict('123456789012')).toBe('XXXX-XXXX-9012');
    expect(maskAadhaarStrict('1234 5678 4321')).toBe('XXXX-XXXX-4321');
    expect(maskAadhaarStrict(undefined)).toBe('XXXX-XXXX-XXXX');

    // Time-appropriate local greetings
    expect(getTimeAppropriateGreeting(new Date(2026, 5, 1, 9, 0))).toBe(
      'Good Morning',
    );
    expect(getTimeAppropriateGreeting(new Date(2026, 5, 1, 14, 0))).toBe(
      'Good Afternoon',
    );
    expect(getTimeAppropriateGreeting(new Date(2026, 5, 1, 19, 0))).toBe(
      'Good Evening',
    );

    // Deduplicate announcements and strip expired event alerts
    const now = new Date('2026-12-01T10:00:00Z');
    const cleanedNotices = normalizeStudentAnnouncements(
      [
        {
          id: 'n1',
          title: 'Exam Update',
          message: 'Admit card instructions updated.',
          eventDateIso: '2026-12-20T10:00:00Z',
        },
        {
          id: 'n1',
          title: 'Exam Update',
          message: 'Admit card instructions updated.',
          eventDateIso: '2026-12-20T10:00:00Z',
        },
        {
          id: 'n-expired',
          title: 'Old Mock Exam',
          message: 'Expired date should not show as upcoming.',
          eventDateIso: '2026-11-15T10:00:00Z',
        },
      ],
      now,
    );
    expect(cleanedNotices).toHaveLength(1);
    expect(cleanedNotices[0].id).toBe('n1');

    // Exam schedule splits upcoming vs completed accurately
    const classified = classifyExamSchedules(
      [
        {
          id: 's1',
          title: 'Final Exam',
          startIso: '2026-12-27T04:30:00Z',
          displayWindow: '27 Dec 2026',
        },
        {
          id: 's2',
          title: 'Past Mock',
          startIso: '2026-11-01T04:30:00Z',
          displayWindow: '01 Nov 2026',
        },
      ],
      now,
    );
    expect(classified.upcoming.map((s) => s.id)).toEqual(['s1']);
    expect(classified.completed.map((s) => s.id)).toEqual(['s2']);

    // Parses backend student profile safely with masked Aadhaar
    const parsedProfile = parseBackendStudentProfile({
      student: {
        fullName: 'Aarav Sharma',
        registrationId: 'GTST26000101',
        aadhaar: '123456789012',
        school: 'National Public School',
        profileImageUrl: 'https://www.givelaurelsfoundation.com/avatars/a.jpg',
      },
    });
    expect(parsedProfile).toMatchObject({
      fullName: 'Aarav Sharma',
      registrationId: 'GTST26000101',
      aadhaarMasked: 'XXXX-XXXX-9012',
      school: 'National Public School',
    });

    // Pending backend integration when endpoints are unconfigured (never fakes success)
    expect(
      (await fetchGtstStudentProfile({ profileApiUrl: undefined })).status,
    ).toBe('pending_backend');
    expect(
      (await validateGtstStudentSession({ sessionApiUrl: undefined })).status,
    ).toBe('backend_not_configured');

    // Mocked HTTPS backend session, published-only results, profile update, 401 expiry & logout
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            student: {
              fullName: 'Aarav Sharma',
              registrationId: 'GTST26000101',
              aadhaarNumber: '999988887777',
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            results: [
              { id: 'r1', examTitle: 'Mock 1', published: true, score: '88/100' },
              { id: 'r2', examTitle: 'Draft Result', published: false, score: '0' },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            available: false,
            eligible: true,
            reason: 'Hall ticket releases 7 days prior to exam.',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            student: {
              fullName: 'Aarav S.',
              registrationId: 'GTST26000101',
              aadhaarMasked: 'XXXX-XXXX-7777',
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      .mockResolvedValueOnce(new Response(null, { status: 200 }));

    try {
      const sessionRes = await validateGtstStudentSession({
        sessionApiUrl: 'https://www.givelaurelsfoundation.com/api/student/session',
      });
      expect(sessionRes.status).toBe('valid');
      if (sessionRes.status === 'valid') {
        expect(sessionRes.session.profile?.aadhaarMasked).toBe('XXXX-XXXX-7777');
      }

      // Only published results are returned
      const resultsRes = await fetchGtstResults({
        resultsApiUrl: 'https://www.givelaurelsfoundation.com/api/student/results',
      });
      expect(resultsRes.status).toBe('loaded');
      if (resultsRes.status === 'loaded') {
        expect(resultsRes.data).toHaveLength(1);
        expect(resultsRes.data[0].id).toBe('r1');
      }

      // Unavailable hall ticket stays gated
      const ticketRes = await fetchGtstHallTicket({
        hallTicketApiUrl:
          'https://www.givelaurelsfoundation.com/api/student/hall-ticket',
      });
      expect(ticketRes.status).toBe('loaded');
      if (ticketRes.status === 'loaded') {
        expect(ticketRes.data.available).toBe(false);
      }

      // Profile update strips protected fields and sends PATCH over HTTPS with cookies
      const updateRes = await updateGtstStudentProfile(
        {
          fullName: 'Aarav S.',
          // @ts-expect-error verifying protected fields are stripped even if injected
          registrationId: 'TAMPERED_ID',
          aadhaar: '000000000000',
        },
        {
          profileUpdateApiUrl:
            'https://www.givelaurelsfoundation.com/api/student/profile',
        },
      );
      expect(updateRes.status).toBe('loaded');
      const patchCallBody = String(fetchSpy.mock.calls[3]?.[1]?.body ?? '');
      expect(patchCallBody).not.toContain('TAMPERED_ID');
      expect(patchCallBody).not.toContain('000000000000');

      // 401 session expiration cleanly returns unauthorized
      const expiredRes = await fetchGtstStudentProfile({
        profileApiUrl: 'https://www.givelaurelsfoundation.com/api/student/profile',
      });
      expect(expiredRes.status).toBe('unauthorized');

      // Logout notifies backend with credentials: include
      const logoutRes = await logoutGtstStudentSession({
        logoutApiUrl: 'https://www.givelaurelsfoundation.com/api/student/logout',
      });
      expect(logoutRes.serverNotified).toBe(true);
    } finally {
      fetchSpy.mockRestore();
    }
  });

  it('enforces complete GTST+ dashboard tab rules: enrollment, ownership, class-scoped materials, IST exam countdown/state, real readiness checks, timetable, Aadhaar results, certificates, and in-app URLs', async () => {
    // 1. Official supplied URLs approved strictly in-app (never Chrome)
    expect(GTST_AUTH_CONFIG.officialClass6SyllabusPdfUrl).toBe(
      'https://www.givelaurelsfoundation.com/6th_class_Syllabus.pdf',
    );
    expect(GTST_AUTH_CONFIG.officialTimetableImageUrl).toBe(
      'https://www.givelaurelsfoundation.com/mock2_exam_timetable.jpg',
    );
    expect(GTST_AUTH_CONFIG.onlineExamPortalUrl).toBe(
      'https://13.235.49.247.sslip.io/',
    );
    expect(
      validateInAppBrowserUrl(GTST_AUTH_CONFIG.officialClass6SyllabusPdfUrl)
        .status,
    ).toBe('approved');
    expect(
      validateInAppBrowserUrl(GTST_AUTH_CONFIG.onlineExamPortalUrl),
    ).toMatchObject({
      status: 'approved',
      category: 'exam_portal',
    });

    // 2. Class normalization & strict class-scoped Study Materials filtering
    expect(normalizeGtstClassNumber('Class 6')).toBe(6);
    expect(normalizeGtstClassNumber('7th')).toBe(7);
    expect(normalizeGtstClassNumber('VIII')).toBe(8);
    expect(normalizeGtstClassNumber('IX')).toBe(9);
    expect(getOfficialSyllabusPdfUrlForClass(6)).toBe(
      'https://www.givelaurelsfoundation.com/6th_class_Syllabus.pdf',
    );

    const mixedMaterials = [
      { id: 'm6a', title: 'Reasoning Notes', subject: 'Reasoning', studentClass: 'Class 6' },
      { id: 'm6b', title: 'Syllabus Guide', subject: 'Syllabus', classNumber: 6 as const },
      { id: 'm7', title: 'Class 7 Science', subject: 'Science', studentClass: 'Class 7' },
      { id: 'm9', title: 'Class 9 Math', subject: 'Mathematics', classNumber: 9 as const },
    ];
    const class6Only = filterStudyMaterialsForStudentClass(
      mixedMaterials,
      'Class 6',
    );
    expect(class6Only.map((m) => m.id)).toEqual(['m6a', 'm6b']);

    // 3. Ownership verification blocks cross-student access
    expect(verifyRecordOwnership('GTST26000101', 'GTST26000101')).toBe(true);
    expect(verifyRecordOwnership('GTST26000999', 'GTST26000101')).toBe(false);
    expect(verifyRecordOwnership('GTST26000101', undefined)).toBe(false);

    // 4. Authoritative Online Exam state & IST countdown (hides once started/ended)
    const examStart = '2026-11-15T10:00:00+05:30';
    const examEnd = '2026-11-15T11:00:00+05:30';
    const checkInStart = '2026-11-15T09:50:00+05:30';

    expect(
      computeOnlineExamState({
        checkInStartIso: checkInStart,
        examStartIso: examStart,
        examEndIso: examEnd,
        nowMs: Date.parse('2026-11-15T09:00:00+05:30'),
      }),
    ).toBe('upcoming');
    expect(
      computeOnlineExamState({
        checkInStartIso: checkInStart,
        examStartIso: examStart,
        examEndIso: examEnd,
        nowMs: Date.parse('2026-11-15T09:55:00+05:30'),
      }),
    ).toBe('checkin_open');
    expect(
      computeOnlineExamState({
        checkInStartIso: checkInStart,
        examStartIso: examStart,
        examEndIso: examEnd,
        nowMs: Date.parse('2026-11-15T10:15:00+05:30'),
      }),
    ).toBe('live');
    expect(
      computeOnlineExamState({
        checkInStartIso: checkInStart,
        examStartIso: examStart,
        examEndIso: examEnd,
        nowMs: Date.parse('2026-11-15T11:05:00+05:30'),
      }),
    ).toBe('completed');
    expect(
      computeOnlineExamState({
        resultsPublished: true,
        examStartIso: examStart,
        examEndIso: examEnd,
        nowMs: Date.parse('2026-11-15T11:05:00+05:30'),
      }),
    ).toBe('results_published');

    const beforeStartCountdown = calculateExamCountdown(
      examStart,
      Date.parse('2026-11-15T09:00:00+05:30'),
    );
    expect(beforeStartCountdown).toMatchObject({
      days: 0,
      hours: 1,
      minutes: 0,
      seconds: 0,
      shouldDisplay: true,
    });
    expect(
      calculateExamCountdown(examStart, Date.parse('2026-11-15T10:00:01+05:30'))
        .shouldDisplay,
    ).toBe(false);

    // 5. Real 7-point System Readiness checks (never blindly marks all 7 ready in headless env)
    expect(createInitialReadinessChecks()).toHaveLength(7);
    const readiness = await runExamSystemReadinessChecks({
      requestPermissions: false,
    });
    expect(readiness).toHaveLength(7);
    expect(readiness.map((r) => r.id)).toEqual([
      'camera',
      'microphone',
      'location',
      'fullscreen',
      'internet',
      'battery',
      'browser',
    ]);
    expect(readiness.every((r) => r.status === 'ready')).toBe(false);

    // 6. Reference timetable covers Classes 6-9 with exact sessions
    expect(GTST_MOCK2_REFERENCE_TIMETABLE.map((s) => s.classNumber)).toEqual([
      6, 7, 8, 9,
    ]);
    expect(formatLocalDateTime('2026-09-17T05:40:00Z')).toBeDefined();

    // 7. Notifications gate Hall Ticket Released notices when hall ticket is not yet available
    const gatedNotices = normalizeStudentAnnouncements(
      [
        {
          id: 'ht-1',
          title: 'Hall Ticket Released',
          message: 'Your official hall ticket is now ready for download.',
          unread: true,
        },
        {
          id: 'welcome-1',
          title: 'Welcome to GTST+ Portal',
          message: 'Your enrollment details are verified.',
          unread: true,
        },
      ],
      new Date('2026-11-01T10:00:00Z'),
      { hallTicketAvailable: false },
    );
    expect(gatedNotices.map((n) => n.id)).toEqual(['welcome-1']);

    // 8. Backend integration checks: Registration, Hall Ticket ownership mismatch, Online Exam, Aadhaar Results, Certificates
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      // Registration unpaid -> enrolledActive must be false
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            registrationComplete: true,
            enrolledActive: false,
            paymentStatus: 'pending',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      // Hall Ticket belonging to a DIFFERENT student -> must reject!
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            available: true,
            eligible: true,
            studentRegistrationId: 'OTHER_STUDENT_999',
            rollNumber: '9999',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      // Study materials filtered strictly by studentClass
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            materials: [
              { id: 'c6', title: 'Class 6 Reasoning', subject: 'Reasoning', studentClass: 'Class 6', resourceUrl: 'https://www.givelaurelsfoundation.com/r6.pdf' },
              { id: 'c8', title: 'Class 8 Reasoning', subject: 'Reasoning', studentClass: 'Class 8', resourceUrl: 'https://www.givelaurelsfoundation.com/r8.pdf' },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      // Online exam status -> ineligible student cannot start even if live
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            eligible: false,
            canStartNow: true,
            examState: 'live',
            examTitle: 'GTST+ Mock Exam 2',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      // Aadhaar result retrieval -> sends POST body, never in URL, filters ownership + published
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            results: [
              {
                id: 'm2-own',
                examTitle: 'GTST+ Mock Exam 2',
                published: true,
                studentRegistrationId: 'GTST26000101',
                scoreDisplay: '52/60',
                correct: 52,
                incorrect: 6,
                attempted: 58,
                unattempted: 2,
                stateRank: '#14',
                subjectBreakdown: [{ subject: 'Reasoning', correct: 14, total: 15, score: '14/15' }],
              },
              {
                id: 'm2-other',
                examTitle: 'GTST+ Mock Exam 2',
                published: true,
                studentRegistrationId: 'OTHER_STUDENT_999',
                scoreDisplay: '60/60',
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      // Certificates -> ownership + available filter + credentialId
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            certificates: [
              {
                id: 'cert-1',
                title: 'GTST+ Merit Certificate',
                available: true,
                verified: true,
                studentRegistrationId: 'GTST26000101',
                credentialId: 'GLF-CRED-2026-001',
                downloadUrl: 'https://www.givelaurelsfoundation.com/cert/001.pdf',
              },
              {
                id: 'cert-other',
                title: 'Other Student Cert',
                available: true,
                studentRegistrationId: 'OTHER_STUDENT_999',
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      );

    try {
      const regRes = await fetchGtstRegistrationStatus({
        registrationStatusApiUrl: 'https://www.givelaurelsfoundation.com/api/reg',
      });
      expect(regRes.status).toBe('loaded');
      if (regRes.status === 'loaded') {
        expect(regRes.data.enrolledActive).toBe(false);
      }

      const mismatchTicket = await fetchGtstHallTicket({
        hallTicketApiUrl: 'https://www.givelaurelsfoundation.com/api/hall-ticket',
        expectedRegistrationId: 'GTST26000101',
      });
      expect(mismatchTicket.status).toBe('error');

      const scopedMatRes = await fetchGtstStudyMaterials({
        studyMaterialsApiUrl: 'https://www.givelaurelsfoundation.com/api/materials',
        studentClass: 'Class 6',
      });
      expect(scopedMatRes.status).toBe('loaded');
      if (scopedMatRes.status === 'loaded') {
        expect(scopedMatRes.data.map((m) => m.id)).toEqual(['c6']);
      }

      const examRes = await fetchGtstOnlineExamStatus({
        onlineExamApiUrl: 'https://www.givelaurelsfoundation.com/api/online-exam',
      });
      expect(examRes.status).toBe('loaded');
      if (examRes.status === 'loaded') {
        expect(examRes.data.canStartNow).toBe(false);
      }

      const aadhaarRes = await retrieveGtstResultByAadhaar({
        aadhaarInput: '1234 5678 9012',
        resultRetrieveApiUrl: 'https://www.givelaurelsfoundation.com/api/results/retrieve',
        expectedRegistrationId: 'GTST26000101',
      });
      expect(aadhaarRes.status).toBe('loaded');
      if (aadhaarRes.status === 'loaded') {
        expect(aadhaarRes.data).toHaveLength(1);
        expect(aadhaarRes.data[0].id).toBe('m2-own');
        expect(aadhaarRes.data[0].stateRankDisplay).toBe('#14');
      }
      // Aadhaar MUST NOT appear in URL
      expect(String(fetchSpy.mock.calls[4]?.[0])).not.toContain('123456789012');
      expect(fetchSpy.mock.calls[4]?.[1]?.method).toBe('POST');

      const certRes = await fetchGtstCertificates({
        certificateApiUrl: 'https://www.givelaurelsfoundation.com/api/certificates',
        expectedRegistrationId: 'GTST26000101',
      });
      expect(certRes.status).toBe('loaded');
      if (certRes.status === 'loaded') {
        expect(certRes.data).toHaveLength(1);
        expect(certRes.data[0].credentialId).toBe('GLF-CRED-2026-001');
      }
    } finally {
      fetchSpy.mockRestore();
    }
  });

  it('enforces GTST Main Exam Portal eligibility, blocks unpaid/GitHub/credential URLs, and validates single-use launch ticket handoff', async () => {
    const sampleProfile = {
      fullName: 'Test Candidate',
      registrationId: 'GTST26000999',
      studentClass: 'Class 6',
      aadhaarMasked: 'XXXX-XXXX-1234',
    };
    const paidRegistration = {
      registrationComplete: true,
      enrolledActive: true,
      registrationStatusLabel: 'Registration Complete',
      applicationStatusLabel: 'Enrolled & Active',
      paymentStatus: 'paid' as const,
      paymentStatusLabel: 'Completed (Paid)',
    };
    const baseExam = {
      eligible: true,
      canStartNow: true,
      examState: 'live' as const,
      examTitle: 'GTST+ 2026 Main Examination',
      examType: 'Online Proctored Scholarship Examination',
      clockOffsetMs: 0,
      securityRules: [],
    };

    // 1. Eligible paid student is allowed
    expect(
      evaluateExamPortalEligibility({
        isAuthenticated: true,
        profile: sampleProfile,
        registrationStatus: paidRegistration,
        exam: baseExam,
        liveState: 'live',
      }),
    ).toMatchObject({ allowed: true });

    // 2. Unpaid student is strictly blocked
    expect(
      evaluateExamPortalEligibility({
        isAuthenticated: true,
        profile: sampleProfile,
        registrationStatus: { ...paidRegistration, paymentStatus: 'pending' },
        exam: baseExam,
        liveState: 'live',
      }),
    ).toMatchObject({ allowed: false, code: 'payment_unverified' });

    // 3. Incomplete registration, unauthenticated, ineligible & completed exams are blocked
    expect(
      evaluateExamPortalEligibility({
        isAuthenticated: true,
        profile: sampleProfile,
        registrationStatus: { ...paidRegistration, registrationComplete: false },
        exam: baseExam,
        liveState: 'live',
      }),
    ).toMatchObject({ allowed: false, code: 'registration_incomplete' });

    expect(
      evaluateExamPortalEligibility({
        isAuthenticated: false,
        profile: null,
        registrationStatus: paidRegistration,
        exam: baseExam,
        liveState: 'live',
      }),
    ).toMatchObject({ allowed: false, code: 'unauthenticated' });

    expect(
      evaluateExamPortalEligibility({
        isAuthenticated: true,
        profile: sampleProfile,
        registrationStatus: paidRegistration,
        exam: { ...baseExam, eligible: false },
        liveState: 'live',
      }),
    ).toMatchObject({ allowed: false, code: 'ineligible' });

    expect(
      evaluateExamPortalEligibility({
        isAuthenticated: true,
        profile: sampleProfile,
        registrationStatus: paidRegistration,
        exam: baseExam,
        liveState: 'completed',
      }),
    ).toMatchObject({ allowed: false, code: 'exam_completed' });

    // 4. URL validation: approves deployed HTTPS portal, rejects GitHub, HTTP, localhost, private IP, and credential URLs
    expect(validateExamPortalLaunchUrl('https://13.235.49.247.sslip.io/')).toMatchObject({
      valid: true,
      origin: 'https://13.235.49.247.sslip.io',
    });
    expect(
      validateExamPortalLaunchUrl(
        'https://github.com/yaminikavya2003-byte/gtst-main-exam-code.git',
      ).valid,
    ).toBe(false);
    expect(validateExamPortalLaunchUrl('http://13.235.49.247.sslip.io/').valid).toBe(false);
    expect(validateExamPortalLaunchUrl('https://localhost:5173/').valid).toBe(false);
    expect(validateExamPortalLaunchUrl('https://192.168.1.5/').valid).toBe(false);
    expect(
      validateExamPortalLaunchUrl('https://13.235.49.247.sslip.io/?jwt=abc').valid,
    ).toBe(false);
    expect(
      validateExamPortalLaunchUrl('https://13.235.49.247.sslip.io/?aadhaar=123456789012')
        .valid,
    ).toBe(false);
    expect(
      verifyExamPortalOrigin(
        'https://13.235.49.247.sslip.io',
        'https://13.235.49.247.sslip.io/',
      ),
    ).toBe(true);
    expect(
      verifyExamPortalOrigin(
        'https://evil.example.com',
        'https://13.235.49.247.sslip.io/',
      ),
    ).toBe(false);

    // 5. Single-use launch ticket handoff via backend POST (never exposes ticket in URL)
    const mockFetch = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            eligible: true,
            ticket: 'opaque-single-use-ticket-1234567890',
            expiresAt: '2026-12-20T04:31:00.000Z',
            launchUrl: 'https://13.235.49.247.sslip.io/',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            eligible: false,
            message: 'Fee payment is pending verification.',
          }),
          { status: 402, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            eligible: true,
            launchUrl: 'https://github.com/yaminikavya2003-byte/gtst-main-exam-code',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      );

    const okAuth = await requestGtstExamLaunchAuthorization({
      profile: sampleProfile,
      exam: baseExam,
      ticketEndpointUrl: 'https://www.givelaurelsfoundation.com/api/exam/launch-ticket',
      fetchImpl: mockFetch,
    });
    expect(okAuth).toMatchObject({
      status: 'authorized',
      handoffMode: 'single_use_ticket',
      launchUrl: 'https://13.235.49.247.sslip.io/',
      expectedOrigin: 'https://13.235.49.247.sslip.io',
    });

    const unpaidAuth = await requestGtstExamLaunchAuthorization({
      profile: sampleProfile,
      exam: baseExam,
      ticketEndpointUrl: 'https://www.givelaurelsfoundation.com/api/exam/launch-ticket',
      fetchImpl: mockFetch,
    });
    expect(unpaidAuth).toEqual({
      status: 'ineligible',
      message: 'Fee payment is pending verification.',
    });

    const badUrlAuth = await requestGtstExamLaunchAuthorization({
      profile: sampleProfile,
      exam: baseExam,
      ticketEndpointUrl: 'https://www.givelaurelsfoundation.com/api/exam/launch-ticket',
      fetchImpl: mockFetch,
    });
    expect(badUrlAuth.status).toBe('error');

    // Without ticket endpoint configured, falls back honestly to portal_session_login (no fake ticket)
    const unconfiguredAuth = await requestGtstExamLaunchAuthorization({
      profile: sampleProfile,
      exam: baseExam,
      ticketEndpointUrl: undefined,
    });
    expect(unconfiguredAuth).toMatchObject({
      status: 'authorized',
      handoffMode: 'portal_session_login',
    });
    if (unconfiguredAuth.status === 'authorized') {
      expect(unconfiguredAuth.ticket).toBeUndefined();
    }

    // 6. Dedicated internal native Exam Portal route resolves cleanly & steps back to Online Exam tab
    expect(GTST_AUTH_PATHS['dashboard-exam-portal']).toBe(
      '/gtst/dashboard/exam-portal',
    );
    expect(
      resolveGtstAuthScreenFromLocation('/gtst/dashboard/exam-portal', ''),
    ).toBe('dashboard-exam-portal');
    expect(resolvePreviousGtstAuthScreen('dashboard-exam-portal')).toBe(
      'dashboard-online-exam',
    );

    // 7. Native Capacitor Android WebView detection (routes top-level inside same WebView without iframe)
    expect(detectCapacitorAndroidWebView(null)).toBe(false);
    expect(
      detectCapacitorAndroidWebView({
        Capacitor: { isNativePlatform: () => false, getPlatform: () => 'web' },
      } as unknown as Window),
    ).toBe(false);
    expect(
      detectCapacitorAndroidWebView({
        Capacitor: { isNativePlatform: () => true, getPlatform: () => 'ios' },
      } as unknown as Window),
    ).toBe(false);
    expect(
      detectCapacitorAndroidWebView({
        Capacitor: { isNativePlatform: () => true, getPlatform: () => 'android' },
      } as unknown as Window),
    ).toBe(true);

    // 8. X-Frame-Options & CSP frame-ancestors header parser detects iframe blocks before mounting broken grey frames
    expect(parseIframeFramingHeaders('DENY', null)).toMatchObject({
      iframeAllowed: false,
      diagnosticCode: 'XFO_DENY',
    });
    expect(parseIframeFramingHeaders('SAMEORIGIN', null)).toMatchObject({
      iframeAllowed: false,
      diagnosticCode: 'XFO_SAMEORIGIN',
    });
    expect(
      parseIframeFramingHeaders(null, "default-src 'self'; frame-ancestors 'none'"),
    ).toMatchObject({
      iframeAllowed: false,
      diagnosticCode: 'CSP_FRAME_ANCESTORS_NONE',
    });
    expect(
      parseIframeFramingHeaders(
        null,
        "frame-ancestors 'self'",
        'https://www.givelaurelsfoundation.com',
      ),
    ).toMatchObject({
      iframeAllowed: false,
      diagnosticCode: 'CSP_FRAME_ANCESTORS_SELF',
    });
    expect(
      parseIframeFramingHeaders(
        null,
        "frame-ancestors 'self' https://www.givelaurelsfoundation.com",
        'https://www.givelaurelsfoundation.com',
      ),
    ).toMatchObject({
      iframeAllowed: true,
      diagnosticCode: 'OK',
    });

    // 9. Server-side exam portal preflight prevents broken iframe rendering across embeddable, XFO_DENY, unreachable, and invalid URL cases
    const preflightFetch = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            reachable: true,
            statusCode: 200,
            host: '13.235.49.247.sslip.io',
            iframeEmbeddable: true,
            xFrameOptions: null,
            frameAncestors: "frame-ancestors 'self' https://www.givelaurelsfoundation.com",
            diagnosticCode: 'OK',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            reachable: true,
            statusCode: 200,
            host: '13.235.49.247.sslip.io',
            iframeEmbeddable: false,
            xFrameOptions: 'DENY',
            frameAncestors: null,
            diagnosticCode: 'XFO_DENY',
            reason: 'Blocked by X-Frame-Options: DENY',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            reachable: false,
            statusCode: null,
            host: '13.235.49.247.sslip.io',
            iframeEmbeddable: false,
            xFrameOptions: null,
            frameAncestors: null,
            diagnosticCode: 'UPSTREAM_UNREACHABLE',
            reason: 'Exam server is unreachable.',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      );

    expect(
      await probeExamPortalPreflight('https://13.235.49.247.sslip.io/', {
        fetchImpl: preflightFetch,
      }),
    ).toMatchObject({
      status: 'embeddable',
      host: '13.235.49.247.sslip.io',
      statusCode: 200,
    });

    expect(
      await probeExamPortalPreflight('https://13.235.49.247.sslip.io/', {
        fetchImpl: preflightFetch,
      }),
    ).toMatchObject({
      status: 'blocked_by_frame_headers',
      diagnosticCode: 'XFO_DENY',
      xFrameOptions: 'DENY',
    });

    expect(
      await probeExamPortalPreflight('https://13.235.49.247.sslip.io/', {
        fetchImpl: preflightFetch,
      }),
    ).toMatchObject({
      status: 'unreachable',
      diagnosticCode: 'UPSTREAM_UNREACHABLE',
    });

    // Invalid/GitHub URL rejected immediately without invoking fetch
    const callsBeforeInvalid = preflightFetch.mock.calls.length;
    expect(
      await probeExamPortalPreflight('https://github.com/yaminikavya2003-byte/gtst-main-exam-code', {
        fetchImpl: preflightFetch,
      }),
    ).toMatchObject({
      status: 'unreachable',
      diagnosticCode: 'INVALID_LAUNCH_URL',
    });
    expect(preflightFetch.mock.calls.length).toBe(callsBeforeInvalid);
  });

  it('validates official CSR Sponsorship Registration Form inputs including Indian mobile numbers and positive INR contributions', () => {
    expect(CSR_SPONSORSHIP_CATEGORY_OPTIONS).toEqual([
      'Education & Scholarships',
      'Skill Development',
      'Women Empowerment',
      'Science & Innovation',
      'Teacher Development',
      'Community Welfare',
      'Other',
    ]);

    expect(normalizeIndianMobile('9876543210')).toBe('+91 9876543210');
    expect(normalizeIndianMobile('+91 85200 97369')).toBe('+91 8520097369');
    expect(normalizeIndianMobile('09347813942')).toBe('+91 9347813942');
    expect(normalizeIndianMobile('5123456789')).toBeNull();
    expect(normalizeIndianMobile('12345')).toBeNull();

    expect(parseContributionAmountInr('2,50,000')).toBe(250000);
    expect(parseContributionAmountInr('₹50000')).toBe(50000);
    expect(parseContributionAmountInr('0')).toBeNull();
    expect(parseContributionAmountInr('-1000')).toBeNull();
    expect(parseContributionAmountInr('abc')).toBeNull();

    const invalidForm: CsrSponsorshipFormValues = {
      organizationName: '',
      contactPerson: 'A',
      designation: '',
      mobileNumber: '1234567890',
      emailAddress: 'invalid-email',
      organizationAddress: 'Hyd',
      sponsorshipCategory: 'Education & Scholarships',
      contributionAmount: '-500',
      sponsorshipProposal: 'Too short',
    };

    const invalidErrors = validateCsrSponsorshipForm(invalidForm);
    expect(invalidErrors.organizationName).toBeDefined();
    expect(invalidErrors.contactPerson).toBeDefined();
    expect(invalidErrors.designation).toBeDefined();
    expect(invalidErrors.mobileNumber).toBeDefined();
    expect(invalidErrors.emailAddress).toBeDefined();
    expect(invalidErrors.organizationAddress).toBeDefined();
    expect(invalidErrors.contributionAmount).toBeDefined();
    expect(invalidErrors.sponsorshipProposal).toBeDefined();

    const validForm: CsrSponsorshipFormValues = {
      organizationName: 'Laurel Tech India Pvt Ltd',
      contactPerson: 'Srinivas Rao',
      designation: 'Head of CSR',
      mobileNumber: '+91 85200 97369',
      emailAddress: 'csr@laureltech.in',
      organizationAddress: 'Madhapur, Hi-Tech City, Hyderabad - 500081',
      sponsorshipCategory: 'Women Empowerment',
      contributionAmount: '5,00,000',
      sponsorshipProposal:
        'Sponsoring vocational skill training cohorts and scholarships for youth and women.',
    };

    expect(validateCsrSponsorshipForm(validForm)).toEqual({});
  });
});



