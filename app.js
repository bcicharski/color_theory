/* UI wiring: input -> palette -> horizontal cards. MVP, styling stays plain. */
(function () {
  'use strict';

  const C = window.ColorTheory;

  const hexInput = document.getElementById('hexInput');
  const roleSelect = document.getElementById('roleSelect');
  const colorPicker = document.getElementById('colorPicker');
  const baseValueField = document.getElementById('baseValueField');
  const baseValueInput = document.getElementById('baseValue');
  const paletteEl = document.getElementById('palette');
  const errorEl = document.getElementById('hexError');
  const hintEl = document.getElementById('hint');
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

  function renderSwatch(color, palette) {
    const node = template.content.firstElementChild.cloneNode(true);
    const textColor = palette[color.textRole].hex;

    node.dataset.role = color.role;
    node.style.background = color.hex;
    node.style.color = textColor;
    node.style.borderColor = textColor;
    node.setAttribute(
      'aria-label',
      color.label + ' ' + color.hex + ', kliknij aby skopiować'
    );

    node.querySelector('.swatch__label').textContent =
      color.label + (color.isInput ? ' — wejście' : '');
    node.querySelector('.swatch__note').textContent = color.note;
    node.querySelector('.swatch__hex').textContent = color.hex.toUpperCase();
    node.querySelector('.swatch__hsl').textContent = C.formatHsv(color.hsv);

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
    paletteEl.replaceChildren(
      ...C.ROLES.map((role) => renderSwatch(palette[role], palette))
    );
  }

  function showHint(meta) {
    if (meta.assumedBaseValue) {
      hintEl.textContent =
        'Jasności podstawowego nie da się odczytać z tego koloru — ma stałą jasność. ' +
        'Liczę z wartości podanej obok, puste pole znaczy ' +
        C.DEFAULT_BASE_VALUE +
        '%.';
      hintEl.hidden = false;
    } else if (meta.reversed) {
      hintEl.textContent =
        'Liczenie wstecz — zaokrąglenia mogą przesunąć kolor podstawowy o pojedynczy poziom.';
      hintEl.hidden = false;
    } else {
      hintEl.hidden = true;
    }
  }

  function update(source) {
    const role = roleSelect.value;
    baseValueField.hidden = !C.NEEDS_BASE_VALUE[role];

    const palette = C.buildPalette(hexInput.value, {
      role,
      baseValue: parseFloat(baseValueInput.value),
    });

    const valid = Boolean(palette);
    errorEl.hidden = valid;
    hexInput.setAttribute('aria-invalid', String(!valid));
    if (!valid) return;

    render(palette);
    showHint(palette.meta);

    document.body.style.setProperty('--base', palette.base.hex);
    document.body.style.setProperty('--accent', palette.accent.hex);

    if (source !== 'picker') colorPicker.value = palette.meta.inputHex;
    if (source === 'picker') hexInput.value = palette.meta.inputHex.slice(1).toUpperCase();
  }

  hexInput.addEventListener('input', () => update('text'));
  roleSelect.addEventListener('change', () => update('role'));
  baseValueInput.addEventListener('input', () => update('value'));
  colorPicker.addEventListener('input', () => {
    hexInput.value = colorPicker.value.slice(1).toUpperCase();
    update('picker');
  });
  document.getElementById('form').addEventListener('submit', (e) => e.preventDefault());

  update('init');
})();
