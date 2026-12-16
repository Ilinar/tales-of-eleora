# Jak edytować treść systemu

Ta instrukcja jest dla autora zasad. Nie trzeba znać JavaScriptu ani Foundry: cała treść (broń, pancerze, przedmioty,
atuty, bestie, strony zasad) leży w folderze `content/` jako zwykłe pliki tekstowe. Przy wydaniu nowej wersji system
sam robi z nich kompendia w Foundry.

## Edycja w przeglądarce

1. Wejdź na https://github.com/Ilinar/tales-of-eleora i otwórz folder `content/`, a w nim plik, np. `atuty/gruba-skora.md`.
2. Kliknij ikonę ołówka („Edit this file”).
3. Popraw tekst i kliknij **Commit changes…**. W okienku wpisz krótko, co zmieniasz, i zatwierdź.
4. Nowy plik: w folderze kliknij **Add file → Create new file**. Nazwa pliku małymi literami, bez polskich znaków
   i spacji, z końcówką `.md`, np. `tatuaz-wilka.md`.

Po każdej zmianie GitHub sam sprawdza treść (zakładka **Actions**, przebieg „Sprawdź treść”). Zielony znaczek oznacza,
że wszystko w porządku. Czerwony krzyżyk oznacza błąd: kliknij przebieg, potem krok „Kompendia z content/”.
Komunikat jest po polsku i podaje plik, np.:

```
- content/atuty/gruba-skora.md: efekty, pozycja 1: „statystyka: pancez” – nieznany cel. Dozwolone: pancerz, odpornosc, …
```

Przy błędzie żadne kompendium się nie buduje, więc literówka nie trafi do graczy.

## Budowa pliku

Każdy plik ma dwie części: **nagłówek** między liniami `---` i **opis** pod nim.

```markdown
---
typ: cecha
nazwa: Gruba Skóra
rodzaj: pozytywna
koszt: 30
---
Otrzymujesz 1 punkt Pancerza.
```

- Nagłówek to pola `nazwa: wartość`, każde w osobnej linii. Wcięcia robi się spacjami (nie tabulatorem).
- Tekst z dwukropkiem albo cudzysłowem bierz w cudzysłów: `reakcje: "Potężny Atak: …"`.
- Linia zaczynająca się od `#` w nagłówku to komentarz i nie trafia do gry.
- Opis to zwykły tekst. Pusta linia zaczyna nowy akapit. Działa `**pogrubienie**`, `*kursywa*`, nagłówki `#### Tytuł`,
  listy z `- ` na początku linii, a także zwykły HTML.
- `img` (obrazek) jest opcjonalne, to ścieżka do ikony Foundry, np. `icons/svg/shield.svg`.

## Foldery i typy

| Folder | `typ` | Co to jest |
|---|---|---|
| `bron/` | `bron` | broń |
| `pancerze/` | `pancerz` albo `tarcza` | pancerze i tarcze |
| `przedmioty/` | `przedmiot` | ekwipunek |
| `atuty/` | `cecha` | cechy i zdolności (atuty) |
| `bestiariusz/` | `bestia` | bestie z Księgi Bestii (wzór: `wilk.md`, z komentarzami) |
| `zasady/` | `dziennik` | strony zasad (tylko `nazwa` i opis) |

Najprościej skopiować podobny istniejący plik i zmienić wartości.

### Broń (`bron`)
`kategoria` (lekka, ciezka, dystansowa), `umiejetnosc` (bronLekka, bronCiezka, walkaWrecz albo pusto = sam atrybut),
`atrybut` (sila, zrecznosc…), `obrazenia` (liczba), `typObrazen` (fizyczne, obuchowe, podpalenie, krwawienie, zatrucie),
`drugiTyp` i `drugieObrazenia` (opcjonalnie), `rodzaje` (lista w nawiasach, np. `["kolna", "sieczna"]`), `zasieg`,
`amunicja`, `modStaly`, `progStanu`, `reakcje` (tekst), `cena`, `ciezar`, `improwizowana` (true/false).

### Pancerz i tarcza
Pancerz: `obrona`, `pancerz`, `odpornosc`, `ciezar`, `cena`. Tarcza: `zaslona`, `parowanie`, `ciezar`, `cena`.

### Przedmiot
`miejsce` (podreczny, schowek, ubior, ozdoba), `ilosc`, `splendor`, `ciezar`, `cena`.

## Atuty (`cecha`)

Pola: `rodzaj` (plemienna, pozytywna, negatywna, uzytkowa, bojowa), `koszt` (PD), `wymagania` (tekst) i opcjonalnie
`efekty`. Atut bez efektów to sam opis: gracz czyta go na karcie, a resztę liczy przy stole.

**Efekty** sprawiają, że Foundry liczy atut samo. To lista: każda pozycja zaczyna się od `- `, potem rodzaj efektu
i jego cel, a pod spodem (wcięte dwiema spacjami więcej) dodatkowe pola.

| Rodzaj | Cel | Co robi | Pola dodatkowe |
|---|---|---|---|
| `pula` | `atak`, `obrona`, `test` (każdy test) albo atrybut lub umiejętność, np. `atletyka`, `sila` | ±kości do rzutu | `wartosc`, `zawsze` |
| `statystyka` | `pancerz`, `odpornosc`, `obrona`, `zdrowie`, `zaslona`, `parowanie`, `unik`, `ruch`, `zatrucie`, `heroizm`, `ciezar`, `udzwig` | stała premia na karcie (`ciezar` z wartością ujemną zmniejsza ciężar wyposażenia, `udzwig` podnosi limit ciężaru) | `wartosc`, `naPoziom` |
| `limit` | `akcje`, `reakcje` | więcej Akcji lub Reakcji na turę | `wartosc` |
| `obrazenia` | `bezBroni`, `wrecz`, `wszystkie` | zmienia typ zadawanych obrażeń | `typ` (wymagany), `zawsze` |
| `ochrona` | `fizyczne`, `obuchowe` | mniej otrzymanych obrażeń tego typu | `wartosc` |
| `reakcja` | nazwa reakcji | przycisk na karcie (zakładka Bitwa), zużywa Reakcję i pisze w czacie | `opis` |

- `wartosc`: liczba (domyślnie 1). Może być ujemna, np. kara za cechę negatywną.
- `zawsze: false`: efekt nie działa sam, tylko pojawia się w oknie rzutu do zaznaczenia (dla warunków typu „gdy
  walczysz dwiema broniami”). Bez tego pola efekt działa zawsze.
- `naPoziom: krzepa`: wartość razy poziom atrybutu (np. 2 Zdrowia za każdy poziom Krzepy).

Przykłady:

```yaml
efekty:
  - statystyka: pancerz          # Gruba Skóra: +1 Pancerza
    wartosc: 1
```

```yaml
efekty:
  - statystyka: zdrowie          # Z Innej Gliny: 2 Zdrowia za poziom Krzepy
    wartosc: 2
    naPoziom: krzepa
```

```yaml
efekty:
  - obrazenia: bezBroni          # Tatuaż Skorpiona: ataki bez broni zadają Fizyczne,
    typ: fizyczne                # gdy gracz zaznaczy to w oknie ataku
    zawsze: false
```

```yaml
efekty:
  - pula: perswazja              # +2 kości do Perswazji, tylko w sytuacjach z opisu
    wartosc: 2
    zawsze: false
  - reakcja: Okrzyk jako reakcja
    opis: Wykonujesz akcję Okrzyku w ramach reakcji.
```

Jeśli atut robi coś, czego te rodzaje nie obejmują, zostaw go bez efektów i opisz działanie słowami. Gdy takich
atutów zbierze się więcej, dopiszemy nowy rodzaj efektu.

## Sprawdzenie u siebie (opcjonalnie)

Kto ma Node.js, może w folderze projektu uruchomić `npm install`, a potem `npm run build-packs`. Komunikaty błędów
są takie same jak na GitHubie.
