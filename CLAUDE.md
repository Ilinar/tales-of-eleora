# Tales of Eleora — system Foundry VTT

Własny **system** Foundry (id `tales-of-eleora`, nie moduł) dla autorskiego RPG kolegi użytkownika.
Zasady są publicznie na https://talesofeleora.com. Grupa gra obecnie na Roll20.

## Status
- Etap 1 przetestowany (wersja 0.2.1). **Etapy 2, 2b (reszta karty Roll20), 3 (lista akcji i reakcji) i poprawki broni
  przeszły testy automatem w Foundry v14 (17.12.2026), czekają na wydanie.** Zakres, decyzje i kolejność dalszych etapów (4 Arkana, 5 Wiara i Dzika Magia,
  obie wstrzymane: autor przebudowuje magię, więc magii nie ruszamy poza poprawkami; 6 kreator postaci, 7 mechanika typów z atutami) są w `docs/PLAN.md`. Wyciąg zasad i niejasności:
  `docs/ZASADY-NOTATKI.md`. Instrukcja dla autora treści: `CONTRIBUTING.md`.
- Treść archetypów, typów i plemion pochodzi ze strony zasad (karta Roll20 ma w tym przestarzałe dane).
- Komendy: `npm test` (testy zasad), `npm run build-packs` (content/ → packs/), `npm run deploy` (kopia do Foundry).
- Claude **nie uruchamia Foundry**; testy w aplikacji robią użytkownik i testerzy. Dla testerów: `docs/POSTEPY.md`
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
  `releases/latest/download/system.json`. Repo ma `core.autocrlf false`. `packs/` nie są w repo: buduje je Action z `content/` przy wydaniu (lokalnie `npm run build-packs`).
- Kopia robocza do testów: `C:\Users\luczy\AppData\Local\FoundryVTT\Data\systems\tales-of-eleora` (zwykła kopia).
  **Przed uruchomieniem serwera Foundry zapytaj o licencję.**
- `gh` wywołuj pełną ścieżką: `C:\Program Files\GitHub CLI\gh.exe`.
