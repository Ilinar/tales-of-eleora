**Ważne: treść zasad jest teraz w osobnym module „Tales of Eleora: Podręcznik”.** Po aktualizacji samego systemu
w świecie zostają tylko kompendia Akcje i reakcje oraz Zasady. Atuty, archetypy i typy, plemiona i stany, broń,
pancerze, przedmioty, receptury, okrzyki i bestiariusz są w module. Zainstaluj go i włącz w świecie (instrukcja niżej).
Postacie i przedmioty już dodane do świata zostają bez zmian.

Nowe w tej wersji:
- **Przeładowanie i zacięcie broni.** Broń z Przeładowaniem pamięta, ile akcji ładowania wykonano, a strzał ją
  rozładowuje. Broń palna przy zbyt małej liczbie sukcesów się zacina i wymaga dodatkowego Przeładowania. Na karcie
  zamiast „Atak” pojawia się wtedy przycisk „Naładuj”, a stan naładowania można ustawić ręcznie. Działa też akcja
  Przeładowanie z listy i Szybkie Przeładowanie łuków. Karta śledzi ładowanie, ale niczego nie blokuje.
- **Nowe atuty i efekty archetypów.** W kompendium atutów jest 17 nowych pozycji (m.in. Wytrzymały, Żołnierski
  Krok, Słaba Głowa, Przedsiębiorczy, Samotny Wilk, Pięściarz, Nożownik, Zręczny Pięściarz, Argument Siły). Premie
  zależne od sytuacji pojawiają się w oknie rzutu do zaznaczenia. Archetypy i plemiona też mogą dawać premie:
  Wojownik od poziomu 4 ma lepsze Parowanie i Zasłonę, Smołycze +1 Wytrzymałości. Postać, która ma już Wojownika
  albo Smołyczy, dostanie te premie po ponownym przeciągnięciu archetypu albo plemienia z kompendium.

Tych zmian automat jeszcze nie sprawdził w Foundry, więc zgłaszajcie wszystko, co działa inaczej niż przy stole.
Co jest, co sprawdzić i jak zgłaszać błędy:
[docs/POSTEPY.md](https://github.com/Ilinar/tales-of-eleora/blob/main/docs/POSTEPY.md).

## Aktualizacja
1. Ekran startowy Foundry → **Systemy gry** → przy Tales of Eleora kliknij **Aktualizuj**.
2. Zainstaluj moduł z treścią, tak jak w kroku 4 instalacji niżej, i włącz go w każdym świecie z Tales of Eleora
   (krok 5). Później moduł aktualizuje się na zakładce z modułami, osobno od systemu.

## Instalacja (MG, w Foundry v14)
1. Ekran startowy Foundry → **Systemy gry** → **Zainstaluj system**.
2. Na dole okna, w polu **Adres URL manifestu**, wklej:
   `https://github.com/Ilinar/tales-of-eleora/releases/latest/download/system.json`
3. Kliknij **Zainstaluj**.
4. Na ekranie startowym otwórz zakładkę z modułami (po angielsku „Add-on Modules”) i kliknij instalację modułu
   („Install Module”). W polu **Adres URL manifestu** wklej:
   `https://github.com/Ilinar/tales-of-eleora/releases/latest/download/module.json`
5. Utwórz świat z systemem **Tales of Eleora**, wejdź do niego, otwórz zarządzanie modułami („Manage Modules”)
   i włącz **Tales of Eleora: Podręcznik**.

Gracze niczego nie instalują. Nowe wersje Foundry pokaże jako aktualizację systemu i modułu.
