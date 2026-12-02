/* eslint-disable */
/**
 * Color math for the palette generator.
 *
 * Everything happens in HSB (= HSV), not HSL. That is what reproduces the
 * reference palette bit for bit: #00B2A9 -> #F29F00 / #80CFCB / #004541.
 *
 *   accent        = base hue rotated 137.5 deg counter-clockwise, brightness ACCENT_VALUE
 *   complementary = base hue, saturation x0.382 (-61.8%), brightness COMPLEMENTARY_VALUE
 *   contrast      = base hue and saturation, brightness x0.382
 *
 * Saturation and brightness are rounded to whole percents before the colour is
 * converted back to RGB, the way design tools display HSB.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ColorTheory = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const HUE_STEP = 137.5;
  /** Counter-clockwise on the wheel means subtracting from the hue angle. */
  const HUE_DIRECTION = -1;
  /** "Reduce saturation by 61.8%" -> S x (1 - 0.618). */
  const SATURATION_FACTOR = 1 - 0.618;
  /** Brightness of the complementary colour, in percent. */
  const COMPLEMENTARY_VALUE = 81;
  /**
   * Brightness of the accent colour, in percent. A fixed level by design:
   * the accent sits at the same brightness whatever the base colour is.
   */
  const ACCENT_VALUE = 95;
  /** Contrast takes the base brightness times this. */
  const CONTRAST_FACTOR = 0.382;

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const roundPercent = (value) => Math.round(clamp(value, 0, 100));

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
    return { r: (int >> 16) & 255, g: (int >> 8) & 255, b: int & 255 };
  }

  function rgbToHex({ r, g, b }) {
    const toPart = (v) =>
      Math.round(clamp(v, 0, 255))
        .toString(16)
        .padStart(2, '0');
    return '#' + toPart(r) + toPart(g) + toPart(b);
  }

  /** @returns {{h: number, s: number, v: number}} h in [0,360), s and v in [0,100] */
  function rgbToHsv({ r, g, b }) {
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const delta = max - min;

    let h = 0;
    if (delta !== 0) {
      if (max === r) h = ((g - b) / delta) % 6;
      else if (max === g) h = (b - r) / delta + 2;
      else h = (r - g) / delta + 4;
      h *= 60;
      if (h < 0) h += 360;
    }

    return {
      h,
      s: max === 0 ? 0 : (delta / max) * 100,
      v: (max / 255) * 100,
    };
  }

  function hsvToRgb({ h, s, v }) {
    const hue = ((h % 360) + 360) % 360;
    const sn = clamp(s, 0, 100) / 100;
    const vn = clamp(v, 0, 100) / 100;

    const c = vn * sn;
    const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
    const m = vn - c;

    let rgb;
    if (hue < 60) rgb = [c, x, 0];
    else if (hue < 120) rgb = [x, c, 0];
    else if (hue < 180) rgb = [0, c, x];
    else if (hue < 240) rgb = [0, x, c];
    else if (hue < 300) rgb = [x, 0, c];
    else rgb = [c, 0, x];

    return { r: (rgb[0] + m) * 255, g: (rgb[1] + m) * 255, b: (rgb[2] + m) * 255 };
  }

  function hexToHsv(hex) {
    const rgb = hexToRgb(hex);
    return rgb ? rgbToHsv(rgb) : null;
  }

  function hsvToHex(hsv) {
    return rgbToHex(hsvToRgb(hsv));
  }

  function rotateHue(hsv, degrees) {
    return { ...hsv, h: (((hsv.h + degrees) % 360) + 360) % 360 };
  }

  /** Snap saturation and brightness to whole percents, leave hue alone. */
  function snap(hsv) {
    return { h: hsv.h, s: roundPercent(hsv.s), v: roundPercent(hsv.v) };
  }

  /**
   * Build the four-colour palette from a base hex value.
   * @returns {null | {base, accent, complementary, contrast}} each entry {hex, hsv, role, label, note}
   */
  function buildPalette(hexInput) {
    const baseHex = normalizeHex(hexInput);
    if (!baseHex) return null;

    const base = hexToHsv(baseHex);

    const accent = snap({
      h: base.h + HUE_DIRECTION * HUE_STEP,
      s: base.s,
      v: ACCENT_VALUE,
    });

    const complementary = snap({
      h: base.h,
      s: base.s * SATURATION_FACTOR,
      v: COMPLEMENTARY_VALUE,
    });

    const contrast = snap({
      h: base.h,
      s: base.s,
      v: base.v * CONTRAST_FACTOR,
    });

    const entry = (role, label, hsv, note, hex) => ({
      role,
      label,
      note,
      hsv,
      hex: hex || hsvToHex(hsv),
    });

    return {
      base: entry('base', 'Podstawowy', snap(base), 'kolor wejściowy', baseHex),
      accent: entry(
        'accent',
        'Akcent',
        accent,
        'odcień −137,5° (przeciwnie do ruchu wskazówek zegara), jasność ' +
          ACCENT_VALUE +
          '%'
      ),
      complementary: entry(
        'complementary',
        'Komplementarny',
        complementary,
        'nasycenie ×0,382 (−61,8%), jasność ' + COMPLEMENTARY_VALUE + '%'
      ),
      contrast: entry(
        'contrast',
        'Kontrast',
        contrast,
        'odcień i nasycenie podstawowego, jasność ×0,382'
      ),
    };
  }

  function formatHsv({ h, s, v }) {
    return 'HSB(' + Math.round(h) + '°, ' + Math.round(s) + '%, ' + Math.round(v) + '%)';
  }

  /** Perceived luminance, used only to pick readable label text over a swatch. */
  function isLight(hex) {
    const { r, g, b } = hexToRgb(hex);
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6;
  }

  return {
    HUE_STEP,
    HUE_DIRECTION,
    SATURATION_FACTOR,
    COMPLEMENTARY_VALUE,
    ACCENT_VALUE,
    CONTRAST_FACTOR,
    normalizeHex,
    hexToRgb,
    rgbToHex,
    rgbToHsv,
    hsvToRgb,
    hexToHsv,
    hsvToHex,
    rotateHue,
    buildPalette,
    formatHsv,
    isLight,
  };
});
