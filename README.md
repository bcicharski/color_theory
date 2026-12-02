# color_theory

Prosta strona, która z jednego koloru podstawowego liczy trzy kolory towarzyszące
według ustalonych reguł. MVP — bez buildu, bez zależności, czysty HTML/CSS/JS.

## Reguły

| Kolor | Reguła |
| --- | --- |
| **Podstawowy** | kolor podany na wejściu (HEX, 3 lub 6 znaków) |
| **Akcent** | odcień (hue) obrócony o **137,5°** przeciwnie do ruchu wskazówek zegara |
| **Komplementarny** | z podstawowego: nasycenie **−61,8%**, jasność **+81%** |
| **Kontrast** | z komplementarnego: jasność **×0,382** |

Obliczenia w przestrzeni HSL.

### Przyjęte założenia

Reguły zostały doprecyzowane tak (do zmiany, jeśli chodziło o co innego):

- **Zmiany procentowe są względne, nie punktowe.** `S × (1 − 0,618) = S × 0,382`
  oraz `L × (1 + 0,81) = L × 1,81`. Dzięki temu trzymają się tej samej logiki co
  późniejsze `×0,382` dla kontrastu.
- **Wyniki są przycinane do zakresu HSL** (0–100%). Przy jaśniejszym kolorze
  podstawowym (L > ~55%) komplementarny dobija do 100% i wychodzi biały — wtedy
  kontrast liczony jest z przyciętej wartości (100 × 0,382 = 38,2%).
- **Przeciwnie do ruchu wskazówek zegara = odejmowanie od kąta hue.** Kierunek
  siedzi w jednej stałej `HUE_DIRECTION` w [`color.js`](color.js) — zmiana na `+1`
  odwraca obrót.
- Nazwa „komplementarny" jest tu nazwą roli z reguł, a nie klasycznym kolorem
  dopełniającym (obrót o 180°).

## Uruchomienie

Otwórz `index.html` w przeglądarce. Jeśli przeglądarka blokuje wczytanie plików
lokalnych, wystartuj dowolny serwer statyczny:

```powershell
python -m http.server 8731
```

## Pliki

- `color.js` — cała matematyka kolorów (HEX ↔ RGB ↔ HSL, `buildPalette`).
  Działa w przeglądarce (`window.ColorTheory`) i w Node (`require`).
- `app.js` — obsługa interfejsu.
- `index.html`, `style.css` — strona. Wygląd roboczy, do dopracowania później.

## Dalej

- Dopracowanie wyglądu.
- Ewentualny przełącznik: procenty względne / punktowe.
- Kontrast WCAG dla par kolorów, eksport palety (CSS variables, JSON).
