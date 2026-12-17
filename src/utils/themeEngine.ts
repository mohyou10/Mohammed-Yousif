export type BaseThemeMode = 'dark' | 'light';

export interface ThemePreset {
  id: string;
  name: string;
  accentHex: string;
  description: string;
}

export interface ThemePreference {
  mode: BaseThemeMode;
  accentColor: string;
  presetId: string;
}

export interface ComputedThemePalette {
  mode: BaseThemeMode;
  accent: string;
  accentHover: string;
  accentSoft: string;
  accentBorder: string;
  accentText: string;
  onAccent: '#09090b' | '#ffffff';
  bgMain: string;
  surfaceCard: string;
  surfaceElevated: string;
  surfaceBorder: string;
  surfaceBorderSubtle: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  contrastOnAccent: number;
  contrastAccentTextOnSurface: number;
}

export const DEFAULT_ACCENT_COLOR = '#ccff00';

export const THEME_PRESETS: ThemePreset[] = [
  { id: 'prome-lime', name: 'PROME Volt', accentHex: '#ccff00', description: 'High-visibility stadium volt' },
  { id: 'pitch-green', name: 'Pitch Green', accentHex: '#10b981', description: 'Classic turf emerald' },
  { id: 'electric-blue', name: 'Electric Blue', accentHex: '#2563eb', description: 'Match-night cobalt' },
  { id: 'royal-purple', name: 'Royal Purple', accentHex: '#7c3aed', description: 'Deep academy violet' },
  { id: 'crimson-red', name: 'Crimson Red', accentHex: '#dc2626', description: 'Striker match red' },
  { id: 'solar-orange', name: 'Solar Orange', accentHex: '#f97316', description: 'High-tempo sprint orange' },
  { id: 'neon-pink', name: 'Pulse Pink', accentHex: '#ec4899', description: 'Vibrant magenta contrast' },
  { id: 'gold-yellow', name: 'Trophy Gold', accentHex: '#eab308', description: 'Championship amber gold' },
  { id: 'cyan-pulse', name: 'Cyan Pulse', accentHex: '#06b6d4', description: 'Tactical radar cyan' },
  { id: 'turquoise', name: 'Turquoise', accentHex: '#14b8a6', description: 'Crisp coastal teal' },
];

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export function normalizeHex(input: string, fallback: string = DEFAULT_ACCENT_COLOR): string {
  if (typeof input !== 'string') return fallback;
  const trimmed = input.trim();
  const clean = trimmed.startsWith('#') ? trimmed.slice(1) : trimmed;
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    const expanded = clean
      .split('')
      .map((ch) => ch + ch)
      .join('');
    return `#${expanded.toLowerCase()}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return `#${clean.toLowerCase()}`;
  }
  return fallback;
}

export function hexToRgb(hex: string): RGB {
  const norm = normalizeHex(hex);
  const n = parseInt(norm.slice(1), 16);
  return {
    r: (n >> 16) & 255,
    g: (n >> 8) & 255,
    b: n & 255,
  };
}

export function rgbToHex({ r, g, b }: RGB): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

export function mixHex(hexA: string, hexB: string, weightA: number): string {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const w = Math.max(0, Math.min(1, weightA));
  return rgbToHex({
    r: a.r * w + b.r * (1 - w),
    g: a.g * w + b.g * (1 - w),
    b: a.b * w + b.b * (1 - w),
  });
}

export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function getContrastRatio(hex1: string, hex2: string): number {
  const l1 = getRelativeLuminance(hex1);
  const l2 = getRelativeLuminance(hex2);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return (bright + 0.05) / (dark + 0.05);
}

/**
 * Returns crisp #09090b or #ffffff for maximum WCAG legibility on any accent button/chip.
 */
export function getContrastForeground(bgHex: string): '#09090b' | '#ffffff' {
  const darkTextContrast = getContrastRatio(bgHex, '#09090b');
  const lightTextContrast = getContrastRatio(bgHex, '#ffffff');
  return darkTextContrast >= lightTextContrast ? '#09090b' : '#ffffff';
}

/**
 * Adjusts an accent hex until it achieves at least `minRatio` (default 4.5:1 WCAG AA)
 * against the active surface background while staying faithful to the user's chosen hue.
 */
export function ensureReadableAccentText(accentHex: string, surfaceHex: string, mode: BaseThemeMode, minRatio = 4.5): string {
  const norm = normalizeHex(accentHex);
  if (getContrastRatio(norm, surfaceHex) >= minRatio) {
    return norm;
  }

  const targetAnchor = mode === 'dark' ? '#ffffff' : '#09090b';
  let best = norm;
  for (let step = 1; step <= 20; step++) {
    const candidate = mixHex(targetAnchor, norm, step / 20);
    best = candidate;
    if (getContrastRatio(candidate, surfaceHex) >= minRatio) {
      return candidate;
    }
  }
  return best;
}

export function computeThemePalette(mode: BaseThemeMode, rawAccentHex: string): ComputedThemePalette {
  const accent = normalizeHex(rawAccentHex, DEFAULT_ACCENT_COLOR);
  const onAccent = getContrastForeground(accent);
  const { r, g, b } = hexToRgb(accent);

  const isDark = mode === 'dark';

  // Subtle ambient tinting of surfaces using 2-4% of the chosen accent hue
  const bgMain = isDark ? mixHex(accent, '#090a0d', 0.025) : mixHex(accent, '#f8fafc', 0.03);
  const surfaceCard = isDark ? mixHex(accent, '#111318', 0.035) : '#ffffff';
  const surfaceElevated = isDark ? mixHex(accent, '#181b22', 0.05) : mixHex(accent, '#f1f5f9', 0.05);
  const surfaceBorder = isDark ? mixHex(accent, '#272b36', 0.1) : mixHex(accent, '#cbd5e1', 0.12);
  const surfaceBorderSubtle = isDark ? mixHex(accent, '#1c1f28', 0.06) : mixHex(accent, '#e2e8f0', 0.08);

  const textPrimary = isDark ? '#f8fafc' : '#0f172a';
  const textSecondary = isDark ? '#b4bcc8' : '#334155';
  const textMuted = isDark ? '#7d8696' : '#5b6472';

  const accentHover = onAccent === '#09090b'
    ? mixHex('#000000', accent, 0.1)
    : mixHex('#ffffff', accent, 0.14);

  const accentText = ensureReadableAccentText(accent, surfaceCard, mode, 4.5);
  const accentSoft = `rgba(${r}, ${g}, ${b}, ${isDark ? 0.14 : 0.11})`;
  const accentBorder = `rgba(${r}, ${g}, ${b}, ${isDark ? 0.42 : 0.48})`;

  return {
    mode,
    accent,
    accentHover,
    accentSoft,
    accentBorder,
    accentText,
    onAccent,
    bgMain,
    surfaceCard,
    surfaceElevated,
    surfaceBorder,
    surfaceBorderSubtle,
    textPrimary,
    textSecondary,
    textMuted,
    contrastOnAccent: Number(getContrastRatio(accent, onAccent).toFixed(2)),
    contrastAccentTextOnSurface: Number(getContrastRatio(accentText, surfaceCard).toFixed(2)),
  };
}

export function applyThemePaletteToDocument(palette: ComputedThemePalette): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.setAttribute('data-theme', palette.mode);
  root.classList.remove('dark', 'light', 'kids', 'teen');
  root.classList.add(palette.mode);

  const vars: Record<string, string> = {
    '--bg-main': palette.bgMain,
    '--surface-card': palette.surfaceCard,
    '--surface-elevated': palette.surfaceElevated,
    '--surface-border': palette.surfaceBorder,
    '--surface-border-subtle': palette.surfaceBorderSubtle,
    '--accent': palette.accent,
    '--accent-hover': palette.accentHover,
    '--accent-soft': palette.accentSoft,
    '--accent-border': palette.accentBorder,
    '--accent-text': palette.accentText,
    '--on-accent': palette.onAccent,
    '--accent-lime': palette.accent,
    '--accent-lime-hover': palette.accentHover,
    '--text-primary': palette.textPrimary,
    '--text-secondary': palette.textSecondary,
    '--text-muted': palette.textMuted,
    'color-scheme': palette.mode,
  };

  for (const [key, val] of Object.entries(vars)) {
    root.style.setProperty(key, val);
  }
}
