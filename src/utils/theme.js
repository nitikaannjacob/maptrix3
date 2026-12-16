export function normalizeTheme(value) {
  return value === 'light' ? 'light' : 'dark';
}

export function getNextTheme(current) {
  return current === 'dark' ? 'light' : 'dark';
}

export function getMapPalette(theme, highContrast) {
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
