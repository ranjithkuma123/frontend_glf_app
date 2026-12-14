/**
 * Give Laurels Foundation of India — Central Design System Tokens
 *
 * Official Deep Teal + Coral + Amber + Mint Green + Off White visual identity.
 * Single source of truth for colour palette, program accents, gradients,
 * typography scale, spacing rhythm, border radii, shadows, and touch targets.
 */

export const colors = {
  background: {
    primary: '#FFFDF6', // Off White main application canvas
    secondary: '#E8F9F1', // Mint Green soft section surfaces
    ambient: '#F2FBF7', // Subtle mint-tinted ambient surface
    card: '#FFFFFF', // Pure white cards & content panels
  },
  brand: {
    primary: '#00695C', // Deep Teal — primary buttons, navigation, headers
    deep: '#004D40', // Dark Teal — strong text, pressed states, hero depth
    medium: '#00796B', // Medium Teal — gradient highlight
    softTeal: '#26A69A', // Soft Teal — subtle active accents
    light: '#E8F9F1', // Mint Green — soft tinted surface
    mintBorder: '#B7DFD1', // Crisp mint highlight border
    coral: '#FF6B6B', // Coral — notifications, secondary highlights, alerts
    coralSoft: '#FFF0F0', // Soft Coral tint
    amber: '#FFC107', // Amber — active indicators, important actions, badges
    amberSoft: '#FFF8E1', // Soft Amber tint
    amberInk: '#926000', // High-contrast Amber text on light surfaces
  },
  pastel: {
    violet: '#E8F9F1', // Mapped to Mint Green for legacy key compatibility
    pink: '#FFF0F0', // Mapped to Soft Coral
    blue: '#E6F5F3', // Mapped to Soft Teal
    peach: '#FFF8E1', // Mapped to Soft Amber
    mint: '#E8F9F1', // Mint Green
  },
  text: {
    primary: '#172B27', // Deep forest-slate main text
    secondary: '#667873', // Balanced muted teal-gray secondary text
    onBrand: '#FFFFFF',
    onBrandMuted: '#D6F5EA',
    onAmber: '#004D40',
  },
  border: {
    default: '#DDEBE5', // Clean light teal-gray border
    strong: '#B7DFD1', // Emphasized mint-teal border
  },
  semantic: {
    success: '#16834A',
    successSoft: '#E8F9F1',
    warning: '#E69A16',
    warningSoft: '#FFF8E1',
    error: '#D94343',
    errorSoft: '#FFF0F0',
    info: '#00695C',
    infoSoft: '#E6F5F3',
  },
  programAccents: {
    gtst: {
      main: '#00695C',
      dark: '#004D40',
      soft: '#E8F9F1',
      border: '#B7DFD1',
      text: '#004D40',
    },
    teachers: {
      main: '#16834A',
      dark: '#116337',
      soft: '#E8F9F1',
      border: '#B8E6CB',
      text: '#116337',
    },
    science: {
      main: '#FFC107',
      dark: '#B47B00',
      soft: '#FFF8E1',
      border: '#F7DF94',
      text: '#7A5200',
    },
    scienceware: {
      main: '#009688',
      dark: '#00695C',
      soft: '#E6F5F3',
      border: '#B2DFDB',
      text: '#004D40',
    },
    fashion: {
      main: '#E83E8C',
      dark: '#B8256B',
      soft: '#FDECF5',
      border: '#F5C6DE',
      text: '#9B1D58',
    },
    beautician: {
      main: '#FF6B6B',
      dark: '#D94343',
      soft: '#FFF0F0',
      border: '#FAD0D0',
      text: '#B32D2D',
    },
    rangavallika: {
      main: '#F47B20',
      dark: '#C45B0B',
      soft: '#FFF3E8',
      border: '#FAD7B8',
      text: '#9E4606',
    },
    csr: {
      main: '#16834A',
      dark: '#116337',
      soft: '#E8F9F1',
      border: '#B8E6CB',
      text: '#116337',
    },
  },
} as const;

export const gradients = {
  primaryButton: 'linear-gradient(135deg, #00796B 0%, #00695C 55%, #004D40 100%)',
  heroCard: 'linear-gradient(140deg, #00796B 0%, #00695C 52%, #004D40 100%)',
  mintSoft: 'linear-gradient(180deg, #FFFDF6 0%, #E8F9F1 100%)',
  amberHighlight: 'linear-gradient(135deg, #FFD54F 0%, #FFC107 100%)',
  coralAccent: 'linear-gradient(135deg, #FF7E7E 0%, #FF6B6B 100%)',
} as const;

export const typography = {
  fontFamily: {
    display: '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif',
    body: '"DM Sans", system-ui, -apple-system, sans-serif',
  },
  scale: {
    heroTitle: { size: '1.5rem', lineHeight: '1.22', weight: 700 },
    screenTitle: { size: '1.25rem', lineHeight: '1.28', weight: 700 },
    sectionTitle: { size: '1.0625rem', lineHeight: '1.35', weight: 700 },
    cardTitle: { size: '0.96875rem', lineHeight: '1.35', weight: 600 },
    body: { size: '0.875rem', lineHeight: '1.55', weight: 400 },
    caption: { size: '0.75rem', lineHeight: '1.4', weight: 500 },
    tabLabel: { size: '0.625rem', lineHeight: '1.15', weight: 600 },
  },
} as const;

export const spacing = {
  screenPaddingX: '1.125rem', // 18px consistent mobile horizontal gutter
  sectionGap: '1.375rem', // 22px vertical rhythm between sections
  cardPadding: '1.125rem', // 18px comfortable internal card padding
  cardGap: '0.75rem', // 12px gap between cards
  headerHeight: '3.75rem', // 60px compact mobile top bar
  bottomNavHeight: '4.25rem', // 68px touch-friendly bottom bar
  minTouchTarget: '2.75rem', // 44px minimum touch target
} as const;

export const radii = {
  sm: '0.75rem', // 12px
  md: '1rem', // 16px (buttons, icon tiles)
  lg: '1.25rem', // 20px (compact cards)
  xl: '1.5rem', // 24px (primary cards, sheets)
  full: '9999px',
} as const;

export const shadows = {
  card: '0 10px 28px -14px rgba(0, 77, 64, 0.14), 0 2px 6px -2px rgba(23, 43, 39, 0.05)',
  cardSoft: '0 6px 20px -12px rgba(0, 77, 64, 0.1)',
  primaryButton: '0 10px 22px -8px rgba(0, 105, 92, 0.44)',
  amberPill: '0 6px 16px -6px rgba(255, 193, 7, 0.55)',
  bottomNav: '0 -8px 28px -12px rgba(0, 77, 64, 0.22)',
} as const;

export const theme = {
  colors,
  gradients,
  typography,
  spacing,
  radii,
  shadows,
} as const;

export type Theme = typeof theme;
export type PastelAccent = keyof typeof colors.pastel;
export type ProgramAccentKey = keyof typeof colors.programAccents;
