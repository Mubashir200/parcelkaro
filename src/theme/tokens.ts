export const Colors = {
  primaryPurple: '#6135D5',
  deepPurple: '#4720B6',
  orangeAccent: '#FF8A00',
  orangeSoft: '#FFF3E5',
  lightLavender: '#F2EDFF',
  lavenderBorder: '#DFD6FA',
  background: '#F7F6FC',
  white: '#FFFFFF',
  mainText: '#15152C',
  secondaryText: '#68677E',
  mutedText: '#9291A6',
  border: '#E5E2F2',
  success: '#20B957',
  successSoft: '#E8F8EE',
  warning: '#E58A00',
  warningSoft: '#FFF5E0',
  error: '#D93848',
  errorSoft: '#FDECEF',
  info: '#2F6FED',
  infoSoft: '#EAF1FE',
  overlay: 'rgba(21, 21, 44, 0.5)',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  pill: 999,
} as const;

export const Typography = {
  display: {
    fontSize: 28,
    lineHeight: 35,
    fontWeight: '800' as const,
    letterSpacing: -0.4,
  },
  title: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '700' as const,
    letterSpacing: -0.3,
  },
  heading: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '700' as const,
  },
  subheading: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600' as const,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400' as const,
  },
  bodyMedium: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '500' as const,
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400' as const,
  },
  label: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600' as const,
  },
  micro: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600' as const,
  },
} as const;

export const Shadows = {
  card: {
    shadowColor: '#4720B6',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.07,
    shadowRadius: 16,
    elevation: 3,
  },
  button: {
    shadowColor: '#6135D5',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.24,
    shadowRadius: 12,
    elevation: 4,
  },
  subtle: {
    shadowColor: '#15152C',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
} as const;

export const Theme = {
  colors: Colors,
  spacing: Spacing,
  radius: Radius,
  typography: Typography,
  shadows: Shadows,
} as const;

export type AppTheme = typeof Theme;
