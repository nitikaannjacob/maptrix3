import test from 'node:test';
import assert from 'node:assert/strict';
import { getMapPalette, getNextTheme, normalizeTheme } from './theme';

test('normalizeTheme defaults unknown values to dark and preserves light', () => {
  assert.equal(normalizeTheme('light'), 'light');
  assert.equal(normalizeTheme('dark'), 'dark');
  assert.equal(normalizeTheme(undefined), 'dark');
  assert.equal(normalizeTheme('sepia'), 'dark');
});

test('getNextTheme toggles between dark and light', () => {
  assert.equal(getNextTheme('dark'), 'light');
  assert.equal(getNextTheme('light'), 'dark');
});

test('getMapPalette returns distinct high-contrast palettes for light and dark modes', () => {
  const darkPalette = getMapPalette('dark', false);
  const lightPalette = getMapPalette('light', false);
  const lightHcPalette = getMapPalette('light', true);

  assert.equal(darkPalette.background, '#070E1D');
  assert.equal(lightPalette.background, '#E8EFF7');
  assert.notEqual(darkPalette.gpsTrail, lightPalette.gpsTrail);
  assert.notEqual(lightPalette.grid, lightHcPalette.grid);
});
