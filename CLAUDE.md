# Tales of Eleora — system Foundry VTT

Własny **system** Foundry (id `tales-of-eleora`, nie moduł) dla autorskiego RPG kolegi użytkownika.
Zasady są publicznie na https://talesofeleora.com. Grupa gra obecnie na Roll20.

## Status
- Wydana wersja jest w `system.json`; gotowe są etapy 1, 2, 2b (reszta karty Roll20), 3 (lista akcji i reakcji), 6 (kreator postaci) i poprawki broni, sprawdzone
  automatem w Foundry v14. Zakres, decyzje i kolejność dalszych etapów są w `docs/PLAN.md`. Podręcznik w Foundry (zdolności typów,
  magia, czas wolny, ekwipunek; zostały zioła, które czekają na autora): `docs/PODRECZNIK-PLAN.md`, postęp w `docs/PODRECZNIK-STAN.md`. Magię robimy według obecnej
  strony, a liczby, które autor zapowiedział zmienić, trzymamy w jednym miejscu. Wątpliwości nie zatrzymują pracy: rozsądny
  wybór, a wątpliwość do `docs/DO-DECYZJI.md` (co wybrano, inne możliwości, gdzie zmienić). Wyciąg zasad:
  `docs/ZASADY-NOTATKI.md`; atuty: plan w `docs/ATUTY-PLAN.md`, postęp
  w `docs/ATUTY-STAN.md`. Bestiariusz i Zwierzęcy Towarzysze: `docs/BESTIE-STAN.md` (co jest i co zostało opisem); dopiski „W Foundry”, których system nie przejmie: `docs/LICZENIE-STAN.md`; pytania do autora zasad (dopisuj tam każde nowe): `docs/PYTANIA-DO-AUTORA.md` (numerów nie zmieniaj; rozstrzygnięte zostają pod numerem), a lista do wysłania autorowi: `docs/LISTA-DLA-AUTORA.md`. Odpowiedzi doświadczonych graczy, skąd się wzięły zasady: `docs/ODPOWIEDZI-GRACZY.md`. Instrukcja dla autora treści: `CONTRIBUTING.md`.
- Treść archetypów, typów i plemion pochodzi ze strony zasad (karta Roll20 ma w tym przestarzałe dane).
- Dwa pakiety z jednego repo: system `tales-of-eleora` (kod, karta, kompendia `akcje` i `zasady`) i moduł z treścią
  zasad `tales-of-eleora-core` w `core/` (pozostałe kompendia, manifest `core/module.json`). Kompendium należy do tego
  pakietu, którego manifest je deklaruje; kod szuka kompendiów przez `kompendium()` z `module/kompendia.mjs`, nigdy
  po samym `SYSTEM_ID`. Nie przenoś kompendium między pakietami: zmienia się jego adres i zrywają się powiązania w światach.
- Komendy: `npm test` (testy zasad), `npm run build-packs` (content/ → packs/ i core/packs/), `npm run deploy` (kopia
  systemu i modułu do Foundry), `npm run import-tresci -- <plik.json> [--nadpisz]` (wpisy zapisane w Foundry → content/;
  potem przejrzyj zmiany), `npm run atuty-ze-strony -- --lista | --kategoria <k> | --nazwy "A,B"` (szkielety atutów
  ze strony zasad do content/atuty/, istniejących nie nadpisuje), `npm run bestie-ze-strony -- --lista | --grupa <g> | --nazwy "A,B"` (to samo dla bestii z Księgi Bestii, do content/bestiariusz/<grupa>/), `npm run magia-ze-strony -- --forma arkana --lista | --grupa <g> | --nazwy "A,B"` (to samo dla Słów Mocy i Formuł, do content/arkana/<grupa>/; `--plik` czyta zapisaną stronę). Nowe pole w `module/data/items.mjs` dopisz też w `tools/pola.mjs`.
- Claude **nie uruchamia Foundry** bez zgody; testy w aplikacji robią użytkownik i testerzy, a automatem tylko
  na komputerze z licencją i światem testowym `eleora-testy`. Dla testerów: `docs/POSTEPY.md`
  (aktualizować przy każdej większej zmianie).

## Wymagania użytkownika (ustalone)
- Działa na czystym Foundry: **zero zależności od modułów** (bez lib-wrapper, socketlib itp.).
- UX wzorowany na WFRP4e: okno testu, karty czatu z przyciskami, testy sporne, „zadaj obrażenia”, stany w HUD.
  Wzorujemy się na działaniu, nie kopiujemy kodu wfrp4e.
- **Teksty edytowalne przez autora zasad.** Autor robi strony WWW, nie zna JS ani Foundry. Treść trzymamy w `content/`
  jako Markdown z nagłówkiem YAML i budujemy z niej kompendia. Interfejs jest w `lang/pl.json`, a karta w HBS/CSS.
- Karta postaci ma się wzorować na istniejącej karcie z Roll20: wzór dla etapu 1 to `_ref/roll20/sheet.html`
  (HTML z sheetworkerami, bez CSS). Układ zakładek bierzemy z tej karty (Postać / Bitwa / Archetyp / Ekwipunek /
  Doświadczenie + „Wszystko”). Skrypty API z Roll20 (pasek hp, portret na żeton) celowo pominięte.
- Ekonomia akcji (2 Akcje + 1 Reakcja + darmowe działania) **śledzi, nie blokuje** gracza.
- Treść wprowadzamy mieszanie: podstawy robi Claude, atuty i magię uzupełnia autor.

## Konwencje
- Język interfejsu i dokumentacji: polski.
- Autor kodu: Ilinar. Nigdy nie wpisuj FoxLink ani maila konta. Licencja: kod MIT, treść zasad należy do autora.
- Release jak w modułach WFRP4e użytkownika: tag `v*` → GitHub Action → manifest
  `releases/latest/download/system.json` i `module.json`. Wersję podnosi się tylko w `system.json`; Action przepisuje ją
  do manifestu modułu. Repo ma `core.autocrlf false`. `packs/` i `core/packs/` nie są w repo: buduje je Action
  z `content/` przy wydaniu (lokalnie `npm run build-packs`).
- Kopia robocza do testów: `systems\tales-of-eleora` i `modules\tales-of-eleora-core` w folderze danych Foundry
  (`%LOCALAPPDATA%\FoundryVTT\Data`, inny podaje zmienna `FOUNDRY_DATA`); zwykłe kopie, robi je `npm run deploy`.
  W świecie testowym moduł musi być włączony. **Przed uruchomieniem serwera Foundry zapytaj o licencję.**
- `gh` wywołuj pełną ścieżką (`C:\Program Files\GitHub CLI\gh.exe`), jeśli nie ma go w PATH.
- Commit na `main` po każdej skończonej zmianie po `npm test`, bez pytania; push i tag `v*` tylko na prośbę.
  Cudzej niezacommitowanej pracy nie wciągaj do commita bez pytania. Pracujemy na dwóch komputerach: zaczynaj od `git pull`.
  Drugi komputer widzi tylko to, co jest w gicie: gotowy wynik pracy (listy, raporty, plany) zapisuj w `docs/`,
  nigdy tylko w `tmp/`, który zostaje na jednym komputerze. Pliki postępu w `.superpowers/sdd/` są w gicie
  i commitujesz je razem z pracą.
- Cały system ma wygląd karty postaci. Kolory, czcionki i wspólne elementy są w `styles/pergamin.css` (kolory tylko
  ze zmiennych `--el-*` z bloku `:root`), układ części w `styles/eleora.css`. Nowe okno otwieraj przez
  `oknoDialogu()` z `module/wyglad.mjs` (klasy `eleora themed theme-light`), inaczej dostanie ciemny motyw Foundry
  i ciemne napisy wypadną na ciemnym tle. Po zmianie CSS sprawdź okna, czat i tracker przy ciemnym motywie interfejsu.
