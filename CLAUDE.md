# Tales of Eleora — system Foundry VTT

Własny **system** Foundry (id `tales-of-eleora`, nie moduł) dla autorskiego RPG kolegi użytkownika.
Zasady są publicznie na https://talesofeleora.com. Grupa gra obecnie na Roll20.

## Status
- Etap 1 (etap 1a na bazie karty Roll20 + atuty, tabela ran, test sporny, Wspieranie) **zbudowany i przetestowany
  automatycznie w Foundry v14** (16.12.2026, Playwright + Edge jako MG i dwóch graczy; wersja 0.2.1 z poprawkami). Zakres, decyzje i założenia do potwierdzenia z autorem są w `docs/PLAN.md` (sekcje „Etap 1a”
  i „Dokończenie etapu 1”). Wyciąg zasad i niejasności: `docs/ZASADY-NOTATKI.md`. Instrukcja dla autora treści:
  `CONTRIBUTING.md`. Następny jest etap 2 (archetypy, plemiona, tworzenie postaci).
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
