/* UI wiring: input -> palette -> swatches. MVP, styling intentionally plain. */
(function () {
  'use strict';

  const C = window.ColorTheory;
  const ORDER = ['base', 'accent', 'complementary', 'contrast'];

  const hexInput = document.getElementById('hexInput');
  const colorPicker = document.getElementById('colorPicker');
  const paletteEl = document.getElementById('palette');
  const errorEl = document.getElementById('hexError');
  const toastEl = document.getElementById('toast');
  const template = document.getElementById('swatchTemplate');

  let toastTimer = null;

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 1400);
  }

  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(text + ' skopiowany');
    } catch (err) {
      showToast('Nie udało się skopiować: ' + text);
    }
  }

  function renderSwatch(color) {
    const node = template.content.firstElementChild.cloneNode(true);
    node.dataset.role = color.role;
    node.setAttribute('aria-label', color.label + ' ' + color.hex + ', kliknij aby skopiować');

    const fill = node.querySelector('.swatch__fill');
    fill.style.background = color.hex;
    if (C.isLight(color.hex)) fill.classList.add('swatch__fill--light');

    node.querySelector('.swatch__label').textContent = color.label;
    node.querySelector('.swatch__hex').textContent = color.hex.toUpperCase();
    node.querySelector('.swatch__hsl').textContent = C.formatHsv(color.hsv);
    node.querySelector('.swatch__note').textContent = color.note;

    const onPick = () => copy(color.hex.toUpperCase());
    node.addEventListener('click', onPick);
    node.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        onPick();
      }
    });

    return node;
  }

  function render(palette) {
    paletteEl.replaceChildren(...ORDER.map((role) => renderSwatch(palette[role])));
  }

  function update(raw, source) {
    const palette = C.buildPalette(raw);
    const valid = Boolean(palette);
    errorEl.hidden = valid;
    hexInput.setAttribute('aria-invalid', String(!valid));
    if (!valid) return;

    render(palette);
    document.body.style.setProperty('--base', palette.base.hex);
    document.body.style.setProperty('--accent', palette.accent.hex);
    document.body.style.setProperty('--contrast', palette.contrast.hex);

    if (source !== 'picker') colorPicker.value = palette.base.hex;
    if (source !== 'text') hexInput.value = palette.base.hex;
  }

  hexInput.addEventListener('input', () => update(hexInput.value, 'text'));
  colorPicker.addEventListener('input', () => update(colorPicker.value, 'picker'));
  document.getElementById('form').addEventListener('submit', (event) => event.preventDefault());

  update(hexInput.value, 'init');
})();
