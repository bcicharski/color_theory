/**
 * Color math for the palette generator.
 *
 * Rules (all derived from one base colour):
 *   accent        = base hue rotated 137.5 deg counter-clockwise on the colour wheel
 *   complementary = base with saturation reduced by 61.8% and lightness raised by 81%
 *   contrast      = complementary with lightness multiplied by 0.382
 *
 * "Reduced by 61.8%" / "raised by 81%" are treated as relative changes:
 *   S * (1 - 0.618) = S * 0.382
 *   L * (1 + 0.81)  = L * 1.81
 * Values are clamped to the valid HSL range.
 */

/* eslint-disable */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ColorTheory = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
const HUE_STEP = 137.5;
const SATURATION_FACTOR = 1 - 0.618; // 0.382
const LIGHTNESS_FACTOR = 1 + 0.81; // 1.81
const CONTRAST_FACTOR = 0.382;

/** Counter-clockwise on the wheel means subtracting from the hue angle. */
const HUE_DIRECTION = -1;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function normalizeHex(input) {
  if (typeof input !== 'string') return null;
  let hex = input.trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(hex)) {
    hex = hex
      .split('')
      .map((c) => c + c)
      .join('');
  }
  if (!/^[0-9a-f]{6}$/i.test(hex)) return null;
  return '#' + hex.toLowerCase();
}

function hexToRgb(hex) {
  const normalized = normalizeHex(hex);
  if (!normalized) return null;
  const int = parseInt(normalized.slice(1), 16);
  return {
    r: (int >> 16) & 255,
    g: (int >> 8) & 255,
    b: int & 255,
  };
}

function rgbToHex({ r, g, b }) {
  const toPart = (v) =>
    Math.round(clamp(v, 0, 255))
      .toString(16)
      .padStart(2, '0');
  return '#' + toPart(r) + toPart(g) + toPart(b);
}

/** @returns {{h: number, s: number, l: number}} h in [0,360), s and l in [0,100] */
function rgbToHsl({ r, g, b }) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;
  const l = (max + min) / 2;

  let h = 0;
  let s = 0;

  if (delta !== 0) {
    s = delta / (1 - Math.abs(2 * l - 1));
    switch (max) {
      case rn:
        h = ((gn - bn) / delta) % 6;
        break;
      case gn:
        h = (bn - rn) / delta + 2;
        break;
      default:
        h = (rn - gn) / delta + 4;
    }
    h *= 60;
    if (h < 0) h += 360;
  }

  return { h, s: s * 100, l: l * 100 };
}

function hslToRgb({ h, s, l }) {
  const hue = ((h % 360) + 360) % 360;
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;

  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = ln - c / 2;

  let rgb;
  if (hue < 60) rgb = [c, x, 0];
  else if (hue < 120) rgb = [x, c, 0];
  else if (hue < 180) rgb = [0, c, x];
  else if (hue < 240) rgb = [0, x, c];
  else if (hue < 300) rgb = [x, 0, c];
  else rgb = [c, 0, x];

  return {
    r: (rgb[0] + m) * 255,
    g: (rgb[1] + m) * 255,
    b: (rgb[2] + m) * 255,
  };
}

function hexToHsl(hex) {
  const rgb = hexToRgb(hex);
  return rgb ? rgbToHsl(rgb) : null;
}

function hslToHex(hsl) {
  return rgbToHex(hslToRgb(hsl));
}

function rotateHue(hsl, degrees) {
  return { ...hsl, h: (((hsl.h + degrees) % 360) + 360) % 360 };
}

/**
 * Build the four-colour palette from a base hex value.
 * @returns {null | {base, accent, complementary, contrast}} each entry {hex, hsl, role, label}
 */
function buildPalette(hexInput) {
  const baseHex = normalizeHex(hexInput);
  if (!baseHex) return null;

  const base = hexToHsl(baseHex);
  const accent = rotateHue(base, HUE_DIRECTION * HUE_STEP);

  const complementary = {
    h: base.h,
    s: clamp(base.s * SATURATION_FACTOR, 0, 100),
    l: clamp(base.l * LIGHTNESS_FACTOR, 0, 100),
  };

  const contrast = {
    ...complementary,
    l: clamp(complementary.l * CONTRAST_FACTOR, 0, 100),
  };

  const entry = (role, label, hsl, note) => ({
    role,
    label,
    note,
    hsl,
    hex: hslToHex(hsl),
  });

  return {
    base: entry('base', 'Podstawowy', base, 'kolor wejściowy'),
    accent: entry(
      'accent',
      'Akcent',
      accent,
      "odcień −137,5° (przeciwnie do ruchu wskazówek zegara)"
    ),
    complementary: entry(
      'complementary',
      'Komplementarny',
      complementary,
      'nasycenie ×0,382, jasność ×1,81'
    ),
    contrast: entry('contrast', 'Kontrast', contrast, 'jasność komplementarnego ×0,382'),
  };
}

function formatHsl({ h, s, l }) {
  return `hsl(${Math.round(h)}, ${Math.round(s)}%, ${Math.round(l)}%)`;
}

/** Perceived luminance, used only to pick readable label text over a swatch. */
function isLight(hex) {
  const { r, g, b } = hexToRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6;
}

  return {
    HUE_STEP,
    SATURATION_FACTOR,
    LIGHTNESS_FACTOR,
    CONTRAST_FACTOR,
    HUE_DIRECTION,
    normalizeHex,
    hexToRgb,
    rgbToHex,
    rgbToHsl,
    hslToRgb,
    hexToHsl,
    hslToHex,
    rotateHue,
    buildPalette,
    formatHsl,
    isLight,
  };
});
