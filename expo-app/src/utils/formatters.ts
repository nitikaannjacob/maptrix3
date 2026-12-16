import type { ThemeMode } from '../types/maptrix';

export function formatCoord(lat: number, lng: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lngDir = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lng).toFixed(4)}° ${lngDir}`;
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

export function formatCompass(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const idx = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  return `${String(Math.round(deg)).padStart(3, '0')}° ${dirs[idx]}`;
}

export function formatIstTime(date: Date = new Date()): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const mins = String(date.getMinutes()).padStart(2, '0');
  const secs = String(date.getSeconds()).padStart(2, '0');
  return `${hours}:${mins}:${secs} IST`;
}

export function formatSpeedValue(kmh: number, units: 'metric' | 'imperial'): { value: string; unit: string } {
  if (units === 'imperial') {
    return { value: String(Math.round(kmh * 0.621371)), unit: 'mph' };
  }
  return { value: String(Math.round(kmh)), unit: 'km/h' };
}

export function formatDistanceKm(km: number, units: 'metric' | 'imperial'): string {
  if (units === 'imperial') {
    return `${(km * 0.621371).toFixed(2)} mi`;
  }
  return `${km.toFixed(2)} km`;
}

export function formatUncertaintyMeters(meters: number, units: 'metric' | 'imperial'): string {
  if (units === 'imperial') {
    return `±${Math.round(meters * 3.28084)} ft`;
  }
  return `±${Math.round(meters)} m`;
}

export function getNextThemeMode(current: ThemeMode): ThemeMode {
  return current === 'dark' ? 'light' : 'dark';
}
