# color_theory

Prosta strona, która z jednego koloru podstawowego liczy trzy kolory towarzyszące
według ustalonych reguł. MVP — bez buildu, bez zależności, czysty HTML/CSS/JS.

## Reguły

Wszystko liczone w **HSB (= HSV)**, nie w HSL. To jest kluczowe — patrz niżej.

| Kolor | Odcień (H) | Nasycenie (S) | Jasność (B) |
| --- | --- | --- | --- |
| **Podstawowy** | wejście | wejście | wejście |
| **Akcent** | −137,5° (przeciwnie do wskazówek zegara) | jak podstawowy | **95%** |
| **Komplementarny** | jak podstawowy | **×0,382** (−61,8%) | **81%** |
| **Kontrast** | jak podstawowy | jak podstawowy | jasność podstawowego **×0,382** |

Nasycenie i jasność są zaokrąglane do pełnych procent przed konwersją na RGB —
tak samo, jak pokazują je narzędzia graficzne.

### Kolor referencyjny

Reguły odtwarzają paletę referencyjną co do bitu:

| Rola | Oczekiwane | Policzone | HSB |
| --- | --- | --- | --- |
| Podstawowy | `#00B2A9` | `#00B2A9` | 177°, 100%, 70% |
| Akcent | `#F29F00` | `#F29F00` | 39°, 100%, 95% |
| Komplementarny | `#80CFCB` | `#80CFCB` | 177°, 38%, 81% |
| Kontrast | `#004541` | `#004541` | 177°, 100%, 27% |

### Co wynikło z weryfikacji

- **HSB, nie HSL.** W HSL nasycenie koloru komplementarnego wychodzi 45,1%,
  w HSB dokładnie 38,2% = 100% × 0,382. Reguła pasuje tylko do HSB.
- **Obrót odcienia potwierdzony.** 177,0° − 137,5° = 39,5°, dokładnie tyle ma
  akcent. Przeciwnie do wskazówek zegara = odejmowanie. Kierunek siedzi
  w stałej `HUE_DIRECTION`.
- **Jasność komplementarnego to wartość docelowa 81%, nie wzrost o 81%.**
  Wzrost względny (70% × 1,81 = 127%) wyszedłby poza zakres.
- **Kontrast bierze jasność podstawowego, nie komplementarnego.**
  70% × 0,382 = 26,7% ≈ 27% → `#004541`. Z jasności komplementarnego
  (81% × 0,382 = 31%) wyszłoby `#004F4B`. Kontrast dziedziczy też nasycenie
  podstawowego (100%), a nie komplementarnego (38%).
- **Jasność akcentu = 95% jest stałą — i tak zostaje (decyzja).** Nie wynika
  z żadnej z reguł: kolor podstawowy ma 70%, akcent 95%, a sam obrót odcienia
  jasności nie zmienia. Akcent ma po prostu stały poziom jasności, niezależny
  od koloru wejściowego. Wartość w stałej `ACCENT_VALUE` w `color.js`.

## Liczenie w drugą stronę

Wpisany kolor może być dowolną z czterech ról — reszta palety liczy się wtedy
wstecz. Kod HEX można wpisać z `#` albo bez, w trzech lub sześciu znakach.

Akcent i komplementarny mają **stałą jasność** (95% i 81%), więc nie niosą
jasności koloru podstawowego — trzeba ją podać w polu obok. Pole startuje puste
z podpowiedzią `70`; puste znaczy 70% (`DEFAULT_BASE_VALUE`).
Kontrast niesie ją w całości: jasność podstawowego = jasność kontrastu ÷ 0,382.

Zaokrąglanie do pełnych procent sprawia, że droga powrotna bywa przybliżona
o pojedynczy poziom. Z kontrastu wybierana jest najniższa jasność podstawowego
zgodna z wejściem — dzięki temu `#004541` wraca na `#004541`, a nie obok.

## Uruchomienie

Otwórz `index.html` w przeglądarce. Jeśli przeglądarka blokuje wczytanie plików
lokalnych, wystartuj dowolny serwer statyczny:

```powershell
python -m http.server 8731
```

## Pliki

- `color.js` — cała matematyka kolorów (HEX ↔ RGB ↔ HSB, `buildPalette`) oraz
  stałe reguł. Działa w przeglądarce (`window.ColorTheory`) i w Node (`require`).
- `app.js` — obsługa interfejsu: wybór roli wpisanego koloru, karty, schowek.
- `index.html`, `style.css` — strona: poziome karty, każda w swoim kolorze,
  napisy w kolorze pary (podstawowy ↔ akcent, komplementarny ↔ kontrast).
  Wygląd roboczy, do dopracowania później.

## Dalej

- Dopracowanie wyglądu.
- Kontrast WCAG dla par kolorów, eksport palety (CSS variables, JSON).
