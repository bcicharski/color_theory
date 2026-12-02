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
  const pairTemplate = document.getElementById('pairTemplate');
  const pairsEl = document.getElementById('pairs');
  const verdictEl = document.getElementById('verdict');
  const suggestionEl = document.getElementById('suggestion');
  const suggestionBodyEl = document.getElementById('suggestionBody');
  const suggestionChipEl = document.getElementById('suggestionChip');
  const useSuggestionBtn = document.getElementById('useSuggestion');

  let suggestedHex = null;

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

  function renderPair(pair) {
    const node = pairTemplate.content.firstElementChild.cloneNode(true);
    const sample = node.querySelector('.pair__sample');

    sample.style.background = pair.hex[0];
    sample.style.color = pair.hex[1];
    sample.style.borderColor = pair.hex[1];

    node.classList.toggle('pair--best', Boolean(pair.isBest));
    node.classList.add('pair--' + pair.level.id.toLowerCase().replace('-', ''));
    node.querySelector('.pair__label').textContent =
      pair.label + (pair.isBest ? ' — najlepszy kontrast' : '');
    node.querySelector('.pair__ratio').textContent = C.formatRatio(pair.ratio);
    node.querySelector('.pair__badge').textContent = pair.level.label;
    node.querySelector('.pair__badge').title = pair.level.note;

    return node;
  }

  function describeDelta(suggestion, basePalette) {
    const from = basePalette.base.hsv;
    const to = suggestion.hsv;
    const parts = [];
    const round = (v) => Math.round(v);
    if (suggestion.delta.h !== 0) {
      parts.push('odcień z ' + round(from.h) + '° na ' + round(to.h) + '°');
    }
    if (suggestion.delta.s !== 0) {
      parts.push('nasycenie z ' + round(from.s) + '% na ' + round(to.s) + '%');
    }
    if (suggestion.delta.v !== 0) {
      parts.push('jasność z ' + round(from.v) + '% na ' + round(to.v) + '%');
    }
    return parts.length ? parts.join(', ') : 'bez zmiany w HSB';
  }

  function renderAnalysis(palette) {
    const analysis = C.analyzeContrast(palette);
    pairsEl.replaceChildren(...analysis.pairs.map(renderPair));

    const best = analysis.best;
    const lead =
      'Najlepszy kontrast: ' +
      best.label +
      ', ' +
      C.formatRatio(best.ratio) +
      ' (' +
      best.level.label +
      ').';

    if (analysis.meetsTarget) {
      verdictEl.textContent =
        lead + ' Każdy kolor ma partnera co najmniej ' + C.formatRatio(C.TARGET_RATIO) +
        ', czyli nadaje się na litery na tle.';
      verdictEl.dataset.state = 'ok';
    } else {
      verdictEl.textContent =
        lead +
        ' Bez czytelnego partnera: ' +
        analysis.weakRoles.map((role) => C.LABELS[role]).join(', ') +
        ' (najwyżej ' +
        C.formatRatio(
          Math.max(
            ...analysis.weakRoles.map((role) => analysis.byRole[role].ratio)
          )
        ) +
        ', progiem jest ' +
        C.formatRatio(C.TARGET_RATIO) +
        ').';
      verdictEl.dataset.state = 'warn';
    }

    renderSuggestion(palette, analysis);
  }

  function renderSuggestion(palette, analysis) {
    if (analysis.meetsTarget) {
      suggestedHex = null;
      suggestionEl.hidden = true;
      return;
    }

    const suggestion = C.suggestBase(palette.base.hex);
    if (!suggestion) {
      suggestedHex = null;
      suggestionEl.hidden = false;
      suggestionChipEl.hidden = true;
      useSuggestionBtn.hidden = true;
      suggestionBodyEl.textContent =
        'W pobliżu tego koloru nie ma wariantu, przy którym każdy kolor palety' +
        ' miałby czytelnego partnera. Trzeba zmienić odcień mocniej, niż szuka' +
        ' podpowiedź.';
      return;
    }

    suggestedHex = suggestion.hex.toUpperCase();
    suggestionEl.hidden = false;
    suggestionChipEl.hidden = false;
    useSuggestionBtn.hidden = false;

    suggestionBodyEl.textContent =
      'Najbliższy kolor podstawowy, przy którym każdy kolor palety ma partnera' +
      ' co najmniej ' +
      C.formatRatio(C.TARGET_RATIO) +
      ': ' +
      suggestedHex +
      ' (' +
      describeDelta(suggestion, palette) +
      '). Najsłabszy kolor dostaje wtedy ' +
      C.formatRatio(suggestion.weakest) +
      '.';

    suggestionChipEl.textContent = suggestedHex;
    suggestionChipEl.style.background = suggestion.hex;
    suggestionChipEl.style.color = C.isLight(suggestion.hex) ? '#16181d' : '#ffffff';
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
    renderAnalysis(palette);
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
  useSuggestionBtn.addEventListener('click', () => {
    if (!suggestedHex) return;
    /* update() re-renders the suggestion and clears suggestedHex, so keep it. */
    const applied = suggestedHex;
    hexInput.value = applied.replace('#', '');
    roleSelect.value = 'base';
    update('suggestion');
    showToast(applied + ' ustawiony jako podstawowy');
  });

  document.getElementById('form').addEventListener('submit', (e) => e.preventDefault());

  update('init');
})();
