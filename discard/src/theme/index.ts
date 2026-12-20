export interface AppColors {
  primary: string;
  primaryDark: string;
  primarySoft: string;
  secondary: string;
  secondarySoft: string;
  background: string;
  surface: string;
  surfaceAlt: string;
  card: string;
  border: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  textOnPrimary: string;
  textOnDark: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  dangerSoft: string;
  info: string;
  infoSoft: string;
  tabBar: string;
  shadow: string;
}

export const LIGHT_COLORS: AppColors = {
  primary: '#E53935',
  primaryDark: '#B71C1C',
  primarySoft: '#FDECEC',
  secondary: '#101B2D',
  secondarySoft: '#E8EDF5',
  background: '#F5F7FA',
  surface: '#FFFFFF',
  surfaceAlt: '#EEF2F6',
  card: '#FFFFFF',
  border: '#DCE3EC',
  text: '#263238',
  textSecondary: '#455A64',
  textMuted: '#607D8B',
  textOnPrimary: '#FFFFFF',
  textOnDark: '#FFFFFF',
  success: '#2EAD65',
  successSoft: '#E7F7EE',
  warning: '#FF9800',
  warningSoft: '#FFF3E0',
  danger: '#E53935',
  dangerSoft: '#FDECEC',
  info: '#1E88E5',
  infoSoft: '#E3F2FD',
  tabBar: '#FFFFFF',
  shadow: '#0B1626',
};

export const DARK_COLORS: AppColors = {
  primary: '#EF5350',
  primaryDark: '#C62828',
  primarySoft: '#3B191B',
  secondary: '#101B2D',
  secondarySoft: '#1B2A44',
  background: '#0B1220',
  surface: '#131E33',
  surfaceAlt: '#1A2740',
  card: '#131E33',
  border: '#243452',
  text: '#F1F5F9',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  textOnPrimary: '#FFFFFF',
  textOnDark: '#FFFFFF',
  success: '#34C77B',
  successSoft: '#123322',
  warning: '#FFA726',
  warningSoft: '#3A280E',
  danger: '#EF5350',
  dangerSoft: '#3B191B',
  info: '#42A5F5',
  infoSoft: '#112944',
  tabBar: '#0F1829',
  shadow: '#000000',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  pill: 999,
};

export const TYPOGRAPHY = {
  xs: 12,
  sm: 13,
  base: 15,
  md: 16,
  lg: 18,
  xl: 21,
  xxl: 26,
  hero: 32,
};

export function getSeverityColor(
  severity: 'low' | 'medium' | 'high' | 'critical',
  colors: AppColors
): string {
  switch (severity) {
    case 'critical':
      return colors.danger;
    case 'high':
      return '#F4511E';
    case 'medium':
      return colors.warning;
    case 'low':
      return colors.success;
  }
}

export function getSeverityBg(
  severity: 'low' | 'medium' | 'high' | 'critical',
  colors: AppColors
): string {
  switch (severity) {
    case 'critical':
      return colors.dangerSoft;
    case 'high':
      return colors.warningSoft;
    case 'medium':
      return colors.warningSoft;
    case 'low':
      return colors.successSoft;
  }
}
