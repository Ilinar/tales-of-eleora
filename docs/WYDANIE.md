**Przed aktualizacją zrób kopię świata.**

Poprawki wyglądu z wersji 0.13.0:
- **Mniej czerwieni.** Części Foundry (pasek boczny, ustawienia, okno kompendium, podręcznik, tabele losowania) mają
  jasne, kremowe przyciski z burgundowym napisem, a ikony zakładek paska są kremowe. Burgundowa jest tylko otwarta
  zakładka. Czerwone przyciski zostały na kartach, w oknach systemu, w czacie i w trackerze walki.
- **Czytelna lista kompendiów.** Nie ma już obrazków Foundry: każde kompendium to wiersz z ikoną i nazwą, a pod nią
  nazwa pakietu. Okno kompendium ma u góry samą nazwę na pergaminie.
- **Czytelne foldery** w pasku bocznym i w oknie kompendium: ciemniejszy pergamin i burgundowy napis. Folder z kolorem
  nadanym przez MG zostaje w tym kolorze z jasnym napisem.

Wersja 0.13.0 dała jeden wygląd całemu systemowi: pergamin, burgundowe tytuły i ramki z karty postaci mają wszystkie
okna systemu, wiadomości w czacie, podręcznik i pasek boczny, tak samo w jasnym i w ciemnym motywie Foundry.

Sprawdźcie, czy wszystkie napisy da się wygodnie przeczytać, przy jasnym i przy ciemnym motywie. Co jest, co sprawdzić
i jak zgłaszać błędy: [docs/POSTEPY.md](https://github.com/Ilinar/tales-of-eleora/blob/main/docs/POSTEPY.md).

Zmiany z wersji 0.12.0 (cała magia, czas wolny, podróż, test ciągły, Oddanie inicjatywy) są opisane w jej
wydaniu na GitHubie.

## Aktualizacja
1. Ekran startowy Foundry → **Systemy gry** → przy Tales of Eleora kliknij **Aktualizuj**.
2. Na zakładce z modułami zaktualizuj też **Tales of Eleora: Podręcznik**. Jeśli go jeszcze nie masz (wersja 0.3.1
   i starsze), zainstaluj go i włącz w świecie (kroki 4 i 5 niżej).

Jeśli aktualizujesz z wersji 0.11.1 albo starszej:
- **Postacie:** przeciągnij archetyp, typ i plemię z kompendium na kartę jeszcze raz i potwierdź zastąpienie, bo
  dopiero wtedy dostaną nowe zdolności. Po zamianie plemienia sprawdź ekwipunek i umiejętności.
- **Wpisy z kompendium na kartach i scenach** zostają w starej wersji. Te wpisy usuń i przeciągnij jeszcze raz
  z kompendium:
  - atuty: wszystkie magiczne oraz Łzy Svara, Rzemiosła, Pięściarz, Przyszpilenie, Owinięcie, Pieśniarz, Stado Nastrok
    i Tatuaż Skorpiona;
  - preparaty: Głupik, Bazyleum, Kryształowy Sen, Petarda Uklejcowa i Trucizna z Jadu Bazyliszka;
  - zaklęcia i modlitwy: Podstawowa Inwokacja, Chwyt, Na Dłoń, Bieżący Wśród Błękitu i Płynący Powoli;
  - przedmioty: Trofeum z Jelenia, wszystkie wierzchowce i pojazdy;
  - bestia Gryf. Gdy jest już czyimś towarzyszem, zostaw ją, bo usunięcie zrywa więź.

Jeśli aktualizujesz z wersji 0.10.1 albo starszej:
- **Atuty, broń i bestie** na kartach i scenach usuń i przeciągnij jeszcze raz z kompendium, wszystkie, nie tylko
  te z listy wyżej. Tarcze poprawiają się same.
- **Atut z okrzykiem** (np. Pomoc): usuń atut i dodaj go jeszcze raz, żeby postać dostała okrzyk.

Jeśli aktualizujesz z wersji 0.7.0 albo starszej: postać, która ma już plemię, nie dostanie sama cech i przedmiotów. Żeby je dodać, usuń plemię z karty i wybierz je jeszcze raz.
Khar i Luborianin dostaną wtedy też swoją broń. Jeśli już ją mają, usuń zbędną sztukę.

Jeśli aktualizujesz z wersji 0.5.0 albo starszej, a w zaklęciu, okrzyku, recepturze, atucie albo zdolności masz wpisany
stan, sprawdź tam liczbę tur: stan znika teraz razem z efektem. Wpisz 0, jeśli ma trwać, dopóki ktoś go nie zdejmie. Krwawienie ma własną liczbę tur.

Jeśli aktualizujesz z wersji 0.4.0 albo starszej, przejrzyj też postacie:
- **PD:** na zakładce Doświadczenie usuń ręczne wpisy wydanych PD za to, co karta liczy już sama, bo policzą się dwa
  razy. Jeśli PD na start wynoszą 0, wpisz 200.
- **Stan:** wybierz go jeszcze raz z listy, żeby jego umiejętności startowe były darmowe. Pole z ekwipunkiem
  i sakiewką zostaw wtedy odznaczone.
- **Wojownik:** przeciągnij archetyp jeszcze raz z kompendium i zgódź się na zastąpienie starego, żeby wróciły premie
  do Parowania i Zasłony. Własne premie wpisane dotąd w archetypie albo typie wpisz na nowo w jego zdolnościach.
- **Pancerz:** w oknie pancerza, który postać już ma, wybierz typ (lekki, średni albo ciężki).
- **Żeton:** jeśli stany z żetonu nie pokazują się na karcie, połącz żeton z kartą w ustawieniach żetonu
  (po angielsku „Link Actor Data”).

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
