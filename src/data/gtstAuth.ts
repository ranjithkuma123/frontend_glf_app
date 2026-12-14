import { resolveProductionHttpsAssetUrl } from './isoCertifications.ts';

/**
 * Official GTST+ Student Login & Create Account branding, exact copy,
 * verified portal URLs, and optional production HTTPS backend endpoints.
 *
 * Never fabricates login API endpoints, OTP APIs, forgot-password reset APIs,
 * or dashboard URLs when not configured via verified production HTTPS env vars.
 */
export const GTST_AUTH_CONFIG = {
  logoUrl: 'https://www.givelaurelsfoundation.com/images/gtst-logo1.png',
  fallbackLogoPath: '/assets/PROGRAM_GTST.png',
  browserTitle: 'GTST+ Student Login',
  portalDisplayHost: 'www.givelaurelsfoundation.com',
  loginUrl: 'https://www.givelaurelsfoundation.com/login',
  signupUrl: 'https://www.givelaurelsfoundation.com/signup',

  // Student Login copy
  heading: 'Student Login',
  subtitle: 'Enter your credentials to access your account.',
  aadhaarLabel: 'Aadhaar Number',
  aadhaarPlaceholder: 'Enter 12-digit Aadhaar number',
  passwordLabel: 'Password',
  passwordSupportText: '(Your custom password)',
  passwordPlaceholder: 'Enter your password',
  defaultPasswordGuidance:
    'Your Date of Birth (DD/MM/YYYY) is your default password',
  passwordSecurityRecommendation:
    'For stronger account security, set a custom password after your first login if supported by the portal.',
  forgotPasswordLabel: 'Forgot Password?',
  loginButtonLabel: 'Login',
  signupPrompt: "Don't have an account?",
  signupLinkLabel: 'Sign Up',
  signupBrowserTitle: 'GTST+ Create Account',
  forgotPasswordBrowserTitle: 'GTST+ Forgot Password',
  dashboardBrowserTitle: 'GTST+ Student Dashboard',

  // Create Account (Sign Up) copy
  signupHeading: 'Create Account',
  signupSubtitle: 'Register for GTST+ Scholarship Exam',
  fullNameLabel: 'Full Name',
  fullNamePlaceholder: 'Enter your full name as per Aadhaar',
  dobLabel: 'Date of Birth',
  dobPlaceholder: 'DD/MM/YYYY',
  dobAgeRequirement: 'Student must be aged 8–20 years.',
  minAgeYears: 8,
  maxAgeYears: 20,
  signupAadhaarPlaceholder: '12-digit Aadhaar number',
  mobileLabel: 'Mobile Number',
  mobileCountryFlag: '🇮🇳',
  mobileCountryCode: '+91',
  mobilePlaceholder: '10-digit mobile number',
  sendOtpButtonLabel: '🇮🇳 +91 📤 Send OTP',
  sendOtpSupportText: 'OTP will be sent to this number via SMS.',
  verifyMobileNotice: '🔒 Verify Mobile First',
  verifyMobileDescription:
    'Mobile number OTP verification is required before completing account creation.',
  defaultPasswordNotice:
    '⚠️ Your Date of Birth will be used as your password',
  alreadyHaveAccountPrompt: 'Already have an account?',
  alreadyHaveAccountLinkLabel: 'Login',
  createAccountButtonLabel: 'Create Account',

  // Forgot Password flow copy
  forgotHeading: 'Forgot Password',
  forgotSubtitle: 'Enter your details to receive OTP',
  forgotStepLabels: ['Enter Details', 'Verify OTP', 'Reset Password'] as const,
  forgotAadhaarPlaceholder: 'Enter your 12-digit Aadhaar number',
  forgotMobileLabel: 'Registered Mobile Number',
  forgotMobilePlaceholder: 'Enter your registered mobile number',
  forgotMobileHelper: 'OTP will be sent to this mobile number.',
  forgotSendOtpButtonLabel: 'Send OTP',
  forgotVerifyOtpButtonLabel: 'Verify OTP',
  forgotResetButtonLabel: 'Reset Password',
  forgotSuccessHeading: 'Password Reset Successful',
  forgotBackToLoginLabel: 'Back to Student Login',

  // Student Dashboard branding & static header copy (never hardcodes any student record)
  dashboardProgramHeading: 'Scholarship Exam 2026',
  dashboardTagline: 'Your Talent. Our Support. A Brighter Future.',
  dashboardWelcomeSubtitle:
    'Here is your profile information and exam journey details.',
  dashboardProfileHeading: 'GTST+ – Scholarship Exam 2026',
  dashboardProfileWelcomeSubtitle:
    'View and manage your registered profile information here.',
  dashboardPersonalInfoTitle: 'Personal Information',
  dashboardPersonalInfoSubtitle:
    'Your registered details for GTST+ Scholarship Examination.',

  // Verified official GTST+ resource URLs supplied by Give Laurels Foundation
  officialClass6SyllabusPdfUrl:
    'https://www.givelaurelsfoundation.com/6th_class_Syllabus.pdf',
  officialTimetableImageUrl:
    'https://www.givelaurelsfoundation.com/mock2_exam_timetable.jpg',
  onlineExamPortalUrl:
    resolveProductionHttpsAssetUrl(
      import.meta.env?.VITE_GTST_ONLINE_EXAM_PORTAL_URL,
    ) ?? 'https://13.235.49.247.sslip.io/',

  supportEmail: 'info@givelaurelsfoundation.com',
  supportPhoneDisplay: '+91 9347813942',
  supportPhoneSecondaryDisplay: '+91 9347813943',
  supportPhoneHref: 'tel:+919347813942',
  supportPhoneSecondaryHref: 'tel:+919347813943',

  /**
   * Optional verified production HTTPS endpoints configured via environment.
   * Strictly reject HTTP and localhost/loopback addresses.
   */
  loginApiUrl: resolveProductionHttpsAssetUrl(
    import.meta.env?.VITE_GTST_LOGIN_API_URL,
  ),
  studentLoginPortalUrl: resolveProductionHttpsAssetUrl(
    import.meta.env?.VITE_GTST_STUDENT_LOGIN_URL,
  ),
  forgotPasswordUrl: resolveProductionHttpsAssetUrl(
    import.meta.env?.VITE_GTST_FORGOT_PASSWORD_URL,
  ),
  forgotOtpSendApiUrl: resolveProductionHttpsAssetUrl(
    import.meta.env?.VITE_GTST_FORGOT_OTP_SEND_API_URL,
  ),
  forgotOtpVerifyApiUrl: resolveProductionHttpsAssetUrl(
    import.meta.env?.VITE_GTST_FORGOT_OTP_VERIFY_API_URL,
  ),
  resetPasswordApiUrl: resolveProductionHttpsAssetUrl(
    import.meta.env?.VITE_GTST_RESET_PASSWORD_API_URL,
  ),
  dashboardUrl: resolveProductionHttpsAssetUrl(
    import.meta.env?.VITE_GTST_DASHBOARD_URL,
  ),
  sendOtpApiUrl: resolveProductionHttpsAssetUrl(
    import.meta.env?.VITE_GTST_SEND_OTP_API_URL,
  ),
  verifyOtpApiUrl: resolveProductionHttpsAssetUrl(
    import.meta.env?.VITE_GTST_VERIFY_OTP_API_URL,
  ),
  signupApiUrl: resolveProductionHttpsAssetUrl(
    import.meta.env?.VITE_GTST_SIGNUP_API_URL,
  ),
  sessionApiUrl: resolveProductionHttpsAssetUrl(
    import.meta.env?.VITE_GTST_SESSION_API_URL,
  ),
  logoutApiUrl: resolveProductionHttpsAssetUrl(
    import.meta.env?.VITE_GTST_LOGOUT_API_URL,
  ),
  studentProfileApiUrl: resolveProductionHttpsAssetUrl(
    import.meta.env?.VITE_GTST_STUDENT_PROFILE_API_URL,
  ),
  profileUpdateApiUrl: resolveProductionHttpsAssetUrl(
    import.meta.env?.VITE_GTST_PROFILE_UPDATE_API_URL,
  ),
  registrationStatusApiUrl: resolveProductionHttpsAssetUrl(
    import.meta.env?.VITE_GTST_REGISTRATION_STATUS_API_URL,
  ),
  hallTicketApiUrl: resolveProductionHttpsAssetUrl(
    import.meta.env?.VITE_GTST_HALL_TICKET_API_URL,
  ),
  studyMaterialsApiUrl: resolveProductionHttpsAssetUrl(
    import.meta.env?.VITE_GTST_STUDY_MATERIALS_API_URL,
  ),
  examScheduleApiUrl: resolveProductionHttpsAssetUrl(
    import.meta.env?.VITE_GTST_EXAM_SCHEDULE_API_URL,
  ),
  onlineExamApiUrl: resolveProductionHttpsAssetUrl(
    import.meta.env?.VITE_GTST_ONLINE_EXAM_API_URL,
  ),
  examLaunchTicketApiUrl: resolveProductionHttpsAssetUrl(
    import.meta.env?.VITE_GTST_EXAM_LAUNCH_TICKET_API_URL,
  ),
  resultsApiUrl: resolveProductionHttpsAssetUrl(
    import.meta.env?.VITE_GTST_RESULTS_API_URL,
  ),
  resultRetrieveApiUrl: resolveProductionHttpsAssetUrl(
    import.meta.env?.VITE_GTST_RESULT_RETRIEVE_API_URL,
  ),
  certificateApiUrl: resolveProductionHttpsAssetUrl(
    import.meta.env?.VITE_GTST_CERTIFICATE_API_URL,
  ),
  notificationsApiUrl: resolveProductionHttpsAssetUrl(
    import.meta.env?.VITE_GTST_NOTIFICATIONS_API_URL,
  ),
} as const;
