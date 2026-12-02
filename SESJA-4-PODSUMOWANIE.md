# Sesja 4 — publikacja repo i analiza kontrastu (2026-12-02)

## Czeka na Ciebie

1. **Zmieniłem kryterium „żaden kontrast nie jest optymalny" — zobacz, czy się
   zgadzasz.** Dosłowna wersja („żadna z sześciu par nie dobija do 4,5:1") jest
   martwa: na 4000 losowych kolorów podstawowych **ani razu** nie wystąpiła.
   Powód jest w samych regułach — akcent ma stałą jasność 95%, a kontrast jest
   ciemny, więc ta para prawie zawsze zdaje AA. Sugestia nigdy by się nie
   pokazała, również dla Twojej palety referencyjnej.

   Zamiast tego warunek brzmi: **każdy z czterech kolorów musi mieć co najmniej
   jednego partnera z kontrastem 4,5:1**. Wtedy każdym da się pisać na jakimś
   tle z palety. Przy tym kryterium słabych palet jest ok. 76%, a `#00B2A9`
   wpada w nie z wynikiem 4,12:1 dla koloru podstawowego — i dostaje sugestię
   `#00C2B8` (ten sam odcień i nasycenie, jasność 70% na 76%).

   Jeśli wolisz inny próg (np. AAA 7:1) albo inne kryterium (np. „obie pary
   z kart muszą zdać"), to jedna stała w `color.js` — powiedz, zmienię.

2. **Repozytorium jest prywatne**: https://github.com/bcicharski/color_theory.
   Leży wewnątrz katalogu `GitHub`, który sam jest repo — nadrzędne repo widzi
   je jako nieśledzony katalog. Jeśli zrobisz tam `git add -A`, wciągnie je
   jako gitlink.

## Co zrobione

| Prośba | Stan |
| --- | --- |
| `push` | repo utworzone przez `gh repo create`, prywatne, gałąź `main` |
| Analiza kontrastu dla sześciu par | tabela pod paletą, posortowana malejąco, każda para z próbką „Aa" |
| Wskazanie najlepszego kontrastu | najmocniejsza para wyróżniona ramką i podpisem „najlepszy kontrast" |
| Sugestia poprawy koloru bazowego | szukanie najbliższego koloru w HSB, gdy warunek czytelności nie jest spełniony |
| Użycie sugestii od razu | przycisk „Użyj tego koloru" wstawia go jako podstawowy i przelicza paletę |

## Jak działa analiza

Kontrast liczony wg WCAG 2.1 (luminancja względna sRGB). Progi: 7:1 AAA,
4,5:1 AA, 3:1 AA dla dużego tekstu, niżej „za mało". Ocena bierze surowy
stosunek, nie zaokrąglony do wyświetlenia — 4,49 pokazuje się jako 4,5, ale AA
nie zdaje.

Paleta referencyjna `#00B2A9`:

| Para | Kontrast | Ocena |
| --- | --- | --- |
| Komplementarny + Kontrast | 6,07:1 | AA (najlepszy) |
| Akcent + Kontrast | 5,05:1 | AA |
| Podstawowy + Kontrast | 4,12:1 | AA duże |
| Podstawowy + Komplementarny | 1,47:1 | za mało |
| Podstawowy + Akcent | 1,23:1 | za mało |
| Akcent + Komplementarny | 1,20:1 | za mało |

Warto zauważyć: karty na stronie piszą akcentem po podstawowym (1,23:1). Jako
tekst użytkowy to się nie nadaje — na kartach jest to świadomy podgląd pary,
nie wzorzec do kopiowania do projektu.

## Jak szuka sugestii

- Otoczenie w HSB, dwa przejścia: ciasne (odcień ±12°, nasycenie ±30, jasność
  ±50), a gdy tam nic nie ma — szerokie (±36°, ±70, ±100).
- Odległość z podwójną wagą odcienia: odcień niesie tożsamość koloru, więc
  rusza się jako ostatni. Dlatego `#00B2A9` dostaje poprawkę samej jasności.
- Gdy nawet w szerokim otoczeniu nie ma dobrego wariantu, strona mówi to
  wprost, zamiast proponować byle co.
- Wynik trafia do cache — szerokie przeszukanie to ok. 150 ms, a strona pyta
  o sugestię przy każdym naciśnięciu klawisza.

## Weryfikacja

| Co | Jak | Wynik |
| --- | --- | --- |
| Paleta referencyjna nietknięta | Node, `00B2A9` | `#00B2A9 #F29F00 #80CFCB #004541` |
| Kontrasty par | Node, sześć par | zgodne z tabelą wyżej |
| Częstość słabych palet | 4000 losowych kolorów | 0% bez żadnej pary AA, 76% bez partnera dla każdego koloru |
| Sugestia dla referencji | Node + strona | `#00C2B8`, najsłabszy kolor 4,55:1 |
| Sugestia dla `#FF0000` | szerokie przejście | `#FF8C9C`, odcień 0° na 352°, nasycenie 100% na 45% |
| Brak sugestii, gdy niepotrzebna | `#0000FF`, `#123456` | paleta już zdaje, sekcja ukryta |
| Przycisk „Użyj tego koloru" | strona na żywo | wstawia `#00C2B8`, rola wraca na „podstawowy", sekcja sugestii znika |
| Liczenie wstecz z akcentu | `f29f00`, rola „akcent" | sugestia nadal dotyczy podstawowego (`#00BDB2`) |
| Konsola przeglądarki | po przeładowaniu | zero błędów |

## Znalezione i naprawione przy okazji

- Toast po kliknięciu sugestii pokazywał „null ustawiony jako podstawowy” —
  `update()` czyści `suggestedHex` zanim leciał komunikat. Kod zapamiętuje
  teraz wartość przed przeliczeniem.

## Zmienione pliki

- `color.js` — luminancja i kontrast WCAG, `analyzeContrast`, `suggestBase`
  z cache, `formatRatio`, stałe progów.
- `app.js` — tabela par, werdykt, sekcja sugestii, obsługa przycisku.
- `index.html` — sekcja „Kontrast par" i szablon wiersza pary.
- `style.css` — tabela par, plakietki ocen, pasek sugestii, przycisk.
- `README.md` — sekcje „Kontrast par" i „Sugestia poprawy koloru podstawowego".
