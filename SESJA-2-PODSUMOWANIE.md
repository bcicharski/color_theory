# Sesja 2 — korekta matematyki (2026-12-02)

## Czeka na Ciebie

1. **Skąd 95% jasności akcentu?** Trzy z czterech kolorów wynikają z Twoich
   reguł. Akcent nie: podstawowy ma jasność 70%, akcent 95%, a sam obrót
   odcienia jasności nie zmienia. Wpisałem 95% jako stałą `ACCENT_VALUE`
   w `color.js`, bo tylko tak wychodzi `#F29F00`. Jeśli to ma być reguła
   (np. „jasność podstawowego + 81% odległości do bieli" daje 94% → `#F09E00`,
   czyli prawie to samo) — powiedz którą, podstawię.
2. **Sprawdź na drugim kolorze.** Cała korekta stoi na jednej palecie
   referencyjnej. Druga para wejście → oczekiwane wyjście potwierdzi albo
   obali interpretację, zwłaszcza dla koloru o nasyceniu innym niż 100%
   (przy 100% „−61,8 punktu" i „×0,382" dają ten sam wynik — nie da się ich
   rozróżnić na `#00B2A9`).
3. Repozytorium wciąż lokalne, bez remote'u.

## Wynik

Paleta referencyjna odtworzona co do bitu:

| Rola | Oczekiwane | Policzone | HSB |
| --- | --- | --- | --- |
| Podstawowy | `#00B2A9` | `#00B2A9` | 177°, 100%, 70% |
| Akcent | `#F29F00` | `#F29F00` | 39°, 100%, 95% |
| Komplementarny | `#80CFCB` | `#80CFCB` | 177°, 38%, 81% |
| Kontrast | `#004541` | `#004541` | 177°, 100%, 27% |

## Co było źle i dlaczego

| Błąd sesji 1 | Jak jest teraz | Dowód |
| --- | --- | --- |
| Liczenie w HSL | Liczenie w **HSB (HSV)** | komplementarny ma w HSL nasycenie 45,1%, a w HSB równo 38,2% = 100 × 0,382 |
| Jasność komplementarnego × 1,81 | Jasność komplementarnego **= 81%** (wartość docelowa) | 70% × 1,81 = 127%, poza zakresem; 81% daje dokładnie `#80CFCB` |
| Kontrast z jasności komplementarnego | Kontrast z jasności **podstawowego** × 0,382 | 70 × 0,382 = 26,7 ≈ 27% → `#004541`; z komplementarnego wyszłoby 31% → `#004F4B` |
| Kontrast dziedziczył nasycenie komplementarnego (38%) | Kontrast bierze nasycenie **podstawowego** (100%) | `#004541` ma w HSB nasycenie 100% |
| Akcent tylko obracał odcień | Akcent obraca odcień **i** ustawia jasność 95% | `#F29F00` ma jasność 95%, podstawowy 70% |

Potwierdzone bez zmian: **obrót odcienia o −137,5°**. Podstawowy 177,0°,
akcent 39,4° — różnica 137,6°, czyli kierunek (przeciwnie do wskazówek zegara
= odejmowanie) był od początku dobry.

Doszło też zaokrąglanie nasycenia i jasności do pełnych procent przed
konwersją na RGB — bez tego kontrast wychodził `#004441` zamiast `#004541`
(różnica jednego poziomu zieleni, niewidoczna, ale skoro masz wartość
oczekiwaną, to się zgadza co do znaku).

## Weryfikacja

| Co | Jak | Wynik |
| --- | --- | --- |
| Cztery kolory referencyjne | Node, porównanie z oczekiwanymi | 4/4 zgodne |
| Strona na żywo | `localhost:8731`, wpisanie `#00B2A9` | te same cztery hexy na kafelkach |
| Konsola przeglądarki | `read_console_messages` | zero błędów |

## Zmienione pliki

- `color.js` — przepisany na HSB, stałe reguł (`ACCENT_VALUE`,
  `COMPLEMENTARY_VALUE`, `CONTRAST_FACTOR`, `HUE_DIRECTION`) na górze pliku.
- `app.js` — wyświetla HSB zamiast HSL.
- `index.html` — opis reguł zgodny z nową matematyką.
- `README.md` — tabela reguł, paleta referencyjna, lista wniosków z weryfikacji.
