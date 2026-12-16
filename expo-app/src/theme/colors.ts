import { Platform } from 'react-native';
import type { ThemeMode } from '../types/maptrix';

export interface ThemeColors {
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  onSecondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  tertiary: string;
  onTertiary: string;
  tertiaryContainer: string;
  onTertiaryContainer: string;
  error: string;
  onError: string;
  errorContainer: string;
  onErrorContainer: string;
  errorBright: string;
  onErrorBright: string;
  background: string;
  onBackground: string;
  surface: string;
  surfaceDim: string;
  surfaceBright: string;
  surfaceContainerLowest: string;
  surfaceContainerLow: string;
  surfaceContainer: string;
  surfaceContainerHigh: string;
  surfaceContainerHighest: string;
  onSurface: string;
  surfaceVariant: string;
  onSurfaceVariant: string;
  outline: string;
  outlineVariant: string;
  inverseSurface: string;
  inverseOnSurface: string;
  inversePrimary: string;
  gps: string;
  onGps: string;
  gpsContainer: string;
  onGpsContainer: string;
  deadReckoning: string;
  onDeadReckoning: string;
  deadReckoningContainer: string;
  onDeadReckoningContainer: string;
  fusion: string;
  onFusion: string;
  fusionContainer: string;
  onFusionContainer: string;
}

export interface MapPalette {
  background: string;
  grid: string;
  road: string;
  tunnelFill: string;
  tunnelStroke: string;
  activeRoute: string;
  upcomingRoute: string;
  gpsTrail: string;
  drTrail: string;
  fusionHalo: string;
  markerStroke: string;
}

export const LIGHT_COLORS: ThemeColors = {
  primary: '#00687B',
  onPrimary: '#FFFFFF',
  primaryContainer: '#007C92',
  onPrimaryContainer: '#FFFFFF',
  secondary: '#1D4ED8',
  onSecondary: '#FFFFFF',
  secondaryContainer: '#DBEAFE',
  onSecondaryContainer: '#1E3A8A',
  tertiary: '#9A5B00',
  onTertiary: '#FFFFFF',
  tertiaryContainer: '#FEF3C7',
  onTertiaryContainer: '#78350F',
  error: '#C62828',
  onError: '#FFFFFF',
  errorContainer: '#FEE2E2',
  onErrorContainer: '#7F1D1D',
  errorBright: '#DC2626',
  onErrorBright: '#FFFFFF',
  background: '#F5F7FB',
  onBackground: '#0F172A',
  surface: '#F5F7FB',
  surfaceDim: '#E9EEF6',
  surfaceBright: '#E2E8F0',
  surfaceContainerLowest: '#E9EEF6',
  surfaceContainerLow: '#FFFFFF',
  surfaceContainer: '#FFFFFF',
  surfaceContainerHigh: '#EBF0F7',
  surfaceContainerHighest: '#DCE4F0',
  onSurface: '#0F172A',
  surfaceVariant: '#E2E8F0',
  onSurfaceVariant: '#475569',
  outline: '#64748B',
  outlineVariant: '#CBD5E1',
  inverseSurface: '#0F172A',
  inverseOnSurface: '#F8FAFC',
  inversePrimary: '#00D8FF',
  gps: '#15803D',
  onGps: '#FFFFFF',
  gpsContainer: '#DCFCE7',
  onGpsContainer: '#14532D',
  deadReckoning: '#C2410C',
  onDeadReckoning: '#FFFFFF',
  deadReckoningContainer: '#FFEDD5',
  onDeadReckoningContainer: '#7C2D12',
  fusion: '#1D4ED8',
  onFusion: '#FFFFFF',
  fusionContainer: '#DBEAFE',
  onFusionContainer: '#1E3A8A',
};

export const DARK_COLORS: ThemeColors = {
  primary: '#AEECFF',
  onPrimary: '#003641',
  primaryContainer: '#00D8FF',
  onPrimaryContainer: '#005A6C',
  secondary: '#B6C4FF',
  onSecondary: '#05297A',
  secondaryContainer: '#264191',
  onSecondaryContainer: '#9DB2FF',
  tertiary: '#FFDDA7',
  onTertiary: '#422D00',
  tertiaryContainer: '#FEBA29',
  onTertiaryContainer: '#6D4C00',
  error: '#FFB3AD',
  onError: '#68000A',
  errorContainer: '#930013',
  onErrorContainer: '#FFDAD7',
  errorBright: '#DD3739',
  onErrorBright: '#060606',
  background: '#0C1322',
  onBackground: '#DCE2F8',
  surface: '#0C1322',
  surfaceDim: '#0C1322',
  surfaceBright: '#32394A',
  surfaceContainerLowest: '#070E1D',
  surfaceContainerLow: '#151B2B',
  surfaceContainer: '#191F2F',
  surfaceContainerHigh: '#232A3A',
  surfaceContainerHighest: '#2E3545',
  onSurface: '#DCE2F8',
  surfaceVariant: '#3C494D',
  onSurfaceVariant: '#BBC9CE',
  outline: '#859398',
  outlineVariant: '#3C494D',
  inverseSurface: '#DCE2F8',
  inverseOnSurface: '#293041',
  inversePrimary: '#00687B',
  gps: '#4AE176',
  onGps: '#003915',
  gpsContainer: '#005321',
  onGpsContainer: '#6BFF8F',
  deadReckoning: '#FFB690',
  onDeadReckoning: '#552100',
  deadReckoningContainer: '#783200',
  onDeadReckoningContainer: '#FFDBCA',
  fusion: '#ADC6FF',
  onFusion: '#002E6A',
  fusionContainer: '#004395',
  onFusionContainer: '#D8E2FF',
};

export function normalizeTheme(value: unknown): ThemeMode {
  return value === 'light' ? 'light' : 'dark';
}

export function getNextTheme(current: ThemeMode): ThemeMode {
  return current === 'dark' ? 'light' : 'dark';
}

export function getThemeColors(theme: ThemeMode): ThemeColors {
  return theme === 'light' ? LIGHT_COLORS : DARK_COLORS;
}

export function getMapPalette(theme: ThemeMode, highContrast: boolean): MapPalette {
  if (theme === 'light') {
    return {
      background: '#E8EFF7',
      grid: highContrast ? '#C4D2E3' : '#D5E0EC',
      road: highContrast ? '#AEBFD4' : '#C3D1E2',
      tunnelFill: '#D4DFEC',
      tunnelStroke: '#64748B',
      activeRoute: '#0284C7',
      upcomingRoute: '#64748B',
      gpsTrail: '#15803D',
      drTrail: '#C2410C',
      fusionHalo: '#1D4ED8',
      markerStroke: '#FFFFFF',
    };
  }

  return {
    background: '#070E1D',
    grid: highContrast ? '#1B253B' : '#151B2B',
    road: highContrast ? '#2A3347' : '#232A3A',
    tunnelFill: '#151B2B',
    tunnelStroke: '#3C494D',
    activeRoute: '#00D8FF',
    upcomingRoute: '#264191',
    gpsTrail: '#4AE176',
    drTrail: '#FFB690',
    fusionHalo: '#ADC6FF',
    markerStroke: '#FFFFFF',
  };
}

export const MONO_FONT = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'monospace',
});
