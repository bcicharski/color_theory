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

## Kontrast par

Pod paletą liczony jest kontrast WCAG 2.1 dla wszystkich sześciu par (każdy
z każdym), posortowany od najmocniejszej. Para z największym kontrastem jest
wyróżniona. Progi:

| Kontrast | Ocena | Znaczenie |
| --- | --- | --- |
| ≥ 7:1 | AAA | tekst każdej wielkości |
| ≥ 4,5:1 | AA | tekst każdej wielkości |
| ≥ 3:1 | AA duże | tylko tekst ≥ 18,5px pogrubiony lub ≥ 24px |
| < 3:1 | za mało | nie nadaje się na tekst |

Ocena bierze surowy stosunek, nie zaokrąglony do wyświetlenia — 4,49 wygląda
jak 4,5, ale AA nie zdaje.

### Kiedy paleta jest „dobra"

Warunek: **każdy z czterech kolorów ma co najmniej jednego partnera z kontrastem
4,5:1** — czyli każdym z nich da się pisać na jakimś tle z palety.

Nie wystarczy patrzeć na jedną najlepszą parę: akcent ma stałą jasność 95%,
a kontrast jest ciemny, więc ta para zdaje AA praktycznie dla każdego wejścia.
Na 4000 losowych kolorów podstawowych **ani razu** nie zdarzyło się, żeby żadna
para nie dobiła do 4,5:1. Przy kryterium „każdy kolor ma partnera" słabych
palet jest ok. 76% — i to jest informacja, która coś wnosi. Paleta referencyjna
też wpada w te 76%: podstawowy `#00B2A9` ma najwyżej 4,12:1 (z kontrastem).

## Sugestia poprawy koloru podstawowego

Gdy warunek nie jest spełniony, strona szuka **najbliższego** koloru
podstawowego, przy którym jest spełniony, i proponuje go jednym przyciskiem
(„Użyj tego koloru" ustawia go jako nowy podstawowy).

- Przeszukiwane jest otoczenie w HSB: najpierw ciasne (odcień ±12°, nasycenie
  ±30, jasność ±50), a jeśli tam nic nie ma — szersze (±36°, ±70, ±100).
- Odległość liczona w HSB z **podwójną wagą odcienia** — odcień niesie
  tożsamość koloru, więc zmieniany jest w ostatniej kolejności.
- Dla `#00B2A9` wystarcza `#00C2B8`: ten sam odcień i nasycenie, jasność 70% → 76%.
- Wynik jest pamiętany w cache — szerokie przeszukanie to ok. 150 ms, a strona
  pyta o sugestię przy każdym naciśnięciu klawisza.

Jeśli w całym otoczeniu nie ma dobrego wariantu, strona mówi to wprost zamiast
proponować byle co.

## Uruchomienie

Otwórz `index.html` w przeglądarce. Jeśli przeglądarka blokuje wczytanie plików
lokalnych, wystartuj dowolny serwer statyczny:

```powershell
python -m http.server 8731
```

## Pliki

- `color.js` — cała matematyka kolorów (HEX ↔ RGB ↔ HSB, `buildPalette`),
  kontrast WCAG (`contrastRatio`, `analyzeContrast`) i szukanie poprawki
  (`suggestBase`) oraz stałe reguł. Działa w przeglądarce
  (`window.ColorTheory`) i w Node (`require`).
- `app.js` — obsługa interfejsu: wybór roli wpisanego koloru, karty, tabela
  kontrastów, przycisk sugestii, schowek.
- `index.html`, `style.css` — strona: poziome karty, każda w swoim kolorze,
  napisy w kolorze pary (podstawowy ↔ akcent, komplementarny ↔ kontrast).
  Wygląd roboczy, do dopracowania później.

## Dalej

- Dopracowanie wyglądu.
- Eksport palety (CSS variables, JSON).
