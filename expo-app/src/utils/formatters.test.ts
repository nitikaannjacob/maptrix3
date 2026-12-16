import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatCompass,
  formatCoord,
  formatDistanceKm,
  formatDuration,
  formatSpeedValue,
  formatUncertaintyMeters,
  getNextThemeMode,
} from './formatters.ts';

test('formatCoord formats positive and negative coordinates cleanly', () => {
  assert.equal(formatCoord(12.9716, 77.5946), '12.9716° N, 77.5946° E');
  assert.equal(formatCoord(-33.8688, -151.2093), '33.8688° S, 151.2093° W');
});

test('formatDuration formats zero-padded minutes and seconds', () => {
  assert.equal(formatDuration(84), '01m 24s');
  assert.equal(formatDuration(5), '00m 05s');
});

test('formatCompass wraps negative and 360+ headings', () => {
  assert.equal(formatCompass(42), '042° NE');
  assert.equal(formatCompass(0), '000° N');
  assert.equal(formatCompass(359), '359° N');
});

test('metric and imperial unit converters produce expected labels', () => {
  assert.deepEqual(formatSpeedValue(64, 'metric'), { value: '64', unit: 'km/h' });
  assert.deepEqual(formatSpeedValue(64, 'imperial'), { value: '40', unit: 'mph' });
  assert.equal(formatDistanceKm(10, 'metric'), '10.00 km');
  assert.equal(formatDistanceKm(10, 'imperial'), '6.21 mi');
  assert.equal(formatUncertaintyMeters(42, 'metric'), '±42 m');
  assert.equal(formatUncertaintyMeters(42, 'imperial'), '±138 ft');
});

test('getNextThemeMode toggles between dark and light', () => {
  assert.equal(getNextThemeMode('dark'), 'light');
  assert.equal(getNextThemeMode('light'), 'dark');
});
