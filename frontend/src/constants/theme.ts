export const COLORS = {
  primary: '#1D4ED8',
  primaryLight: '#3B82F6',
  primarySoft: '#EFF6FF',
  accent: '#F59E0B',
  accentSoft: '#FEF3C7',
  background: '#F1F5F9',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  text: '#0F172A',
  textSecondary: '#64748B',
  textMuted: '#94A3B8',
  border: '#E2E8F0',
  borderLight: '#F1F5F9',
  error: '#DC2626',
  errorSoft: '#FEE2E2',
  success: '#059669',
  successSoft: '#D1FAE5',
  warning: '#D97706',
  warningSoft: '#FEF3C7',
  whatsapp: '#25D366',
  star: '#F59E0B',
  overlay: 'rgba(15, 23, 42, 0.45)',
  gradientStart: '#1E40AF',
  gradientEnd: '#2563EB',
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
} as const;

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
} as const;

export const SHADOWS = {
  sm: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  lg: {
    shadowColor: '#1D4ED8',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 8,
  },
} as const;

export const TYPOGRAPHY = {
  hero: { fontSize: 28, fontWeight: '800' as const, letterSpacing: -0.5 },
  title: { fontSize: 22, fontWeight: '700' as const },
  subtitle: { fontSize: 15, fontWeight: '400' as const },
  body: { fontSize: 15, fontWeight: '400' as const },
  caption: { fontSize: 13, fontWeight: '500' as const },
  label: { fontSize: 14, fontWeight: '600' as const },
} as const;

export const CATEGORY_COLORS: Record<string, { bg: string; icon: string }> = {
  electrician: { bg: '#FEF9C3', icon: '#CA8A04' },
  plumber: { bg: '#DBEAFE', icon: '#2563EB' },
  mechanic: { bg: '#FEE2E2', icon: '#DC2626' },
  'ac-technician': { bg: '#E0F2FE', icon: '#0284C7' },
  carpenter: { bg: '#FFEDD5', icon: '#EA580C' },
  painter: { bg: '#F3E8FF', icon: '#9333EA' },
  cleaner: { bg: '#D1FAE5', icon: '#059669' },
  gardener: { bg: '#DCFCE7', icon: '#16A34A' },
  tailor: { bg: '#FCE7F3', icon: '#DB2777' },
  mason: { bg: '#E7E5E4', icon: '#57534E' },
  welder: { bg: '#FFEDD5', icon: '#EA580C' },
  'pest-control': { bg: '#FEF3C7', icon: '#D97706' },
  'home-appliance': { bg: '#E0E7FF', icon: '#4F46E5' },
  locksmith: { bg: '#FEF9C3', icon: '#A16207' },
  driver: { bg: '#DBEAFE', icon: '#1D4ED8' },
  tutor: { bg: '#EDE9FE', icon: '#7C3AED' },
  photographer: { bg: '#F3E8FF', icon: '#9333EA' },
  default: { bg: '#EFF6FF', icon: '#1D4ED8' },
};
