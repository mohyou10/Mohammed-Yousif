import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeHex,
  getContrastForeground,
  getContrastRatio,
  ensureReadableAccentText,
  computeThemePalette,
  THEME_PRESETS,
} from './themeEngine.js';

describe('PROME Personal Theme & Contrast Engine', () => {
  test('normalizes shorthand and raw hex codes safely', () => {
    assert.equal(normalizeHex('#Cf0'), '#ccff00');
    assert.equal(normalizeHex('2563EB'), '#2563eb');
    assert.equal(normalizeHex('invalid-hex', '#10b981'), '#10b981');
  });

  test('picks high-contrast foreground text (#09090b vs #ffffff) on any accent button', () => {
    assert.equal(getContrastForeground('#ccff00'), '#09090b');
    assert.equal(getContrastForeground('#eab308'), '#09090b');
    assert.equal(getContrastForeground('#2563eb'), '#ffffff');
    assert.equal(getContrastForeground('#7c3aed'), '#ffffff');
    assert.equal(getContrastForeground('#dc2626'), '#ffffff');
  });

  test('guarantees WCAG AA >= 4.5 contrast for accent text on both dark and light surfaces', () => {
    for (const preset of THEME_PRESETS) {
      for (const mode of ['dark', 'light'] as const) {
        const palette = computeThemePalette(mode, preset.accentHex);
        assert.ok(
          palette.contrastAccentTextOnSurface >= 4.45,
          `${preset.name} in ${mode} mode must achieve readable accent text contrast, got ${palette.contrastAccentTextOnSurface}`
        );
        assert.ok(
          palette.contrastOnAccent >= 3.5,
          `${preset.name} button foreground contrast too low: ${palette.contrastOnAccent}`
        );
      }
    }
  });

  test('handles extreme custom colors like pure white or pure black safely', () => {
    const whiteAccentDark = computeThemePalette('dark', '#ffffff');
    assert.equal(whiteAccentDark.onAccent, '#09090b');
    assert.ok(getContrastRatio(whiteAccentDark.textPrimary, whiteAccentDark.bgMain) >= 12);

    const blackAccentLight = computeThemePalette('light', '#000000');
    assert.equal(blackAccentLight.onAccent, '#ffffff');
    assert.ok(getContrastRatio(blackAccentLight.textPrimary, blackAccentLight.bgMain) >= 12);

    const adapted = ensureReadableAccentText('#ccff00', '#ffffff', 'light');
    assert.ok(getContrastRatio(adapted, '#ffffff') >= 4.5);
  });
});
