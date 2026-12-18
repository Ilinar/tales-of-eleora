**Przed aktualizacją zrób kopię świata.**

Nowe w tej wersji:
- **Kreator postaci.** Przycisk na zakładkach Postać i Doświadczenie otwiera okno z siedmioma krokami: punkty, plemię, stan,
  archetyp i typ, atuty, atrybuty i umiejętności, podsumowanie. Z boku cały czas widać, ile PD zostało. MG ustala w ustawieniach
  świata, ile PD dostaje nowa postać i ile może wydać na Cechy i Zdolności.
- **Nowy wygląd karty i czatu**, wzorowany na karcie z Roll20: pergamin, burgundowe tytuły i ozdobne ramki. Pola i przyciski
  są tam, gdzie były.
- **Efekt czasowy może dawać stany.** Stan, np. Oślepienie, trwa tyle tur co efekt i znika razem z nim. Broń też może
  nałożyć efekt i stan po trafieniu.
- **Samoczynne nakładanie efektów.** Domyślnie efekt nakłada się przyciskiem w czacie. W ustawieniach świata MG może włączyć,
  żeby system nakładał efekty sam.
- **Test sporny z dwóch gotowych rzutów.** Kliknij prawym przyciskiem pierwszy rzut w czacie, potem rzut przeciwnika. Tak samo
  połączysz atak z rzutem obrony.
- **Obrona przed testem umiejętności.** Gdy ktoś rzuca na cel np. Alchemią, cel może bronić się Obroną, Unikiem albo
  Parowaniem.
- **Precyzja.** Na zakładce Ustawienia można wpisać, ile kości daje.
- **Opisy.** Pod otwartym opisem jest przycisk „Zapisz opis”, a długie okno przedmiotu można przewijać.

Nowości z tej wersji i z wersji 0.5.0 sprawdził w Foundry automat. Nadal zgłaszajcie wszystko, co działa inaczej niż przy
stole.
Co jest, co sprawdzić i jak zgłaszać błędy:
[docs/POSTEPY.md](https://github.com/Ilinar/tales-of-eleora/blob/main/docs/POSTEPY.md).

## Aktualizacja
1. Ekran startowy Foundry → **Systemy gry** → przy Tales of Eleora kliknij **Aktualizuj**.
2. Na zakładce z modułami zaktualizuj też **Tales of Eleora: Podręcznik**. Jeśli go jeszcze nie masz (wersja 0.3.1
   i starsze), zainstaluj go i włącz w świecie (kroki 4 i 5 niżej).

Jeśli w zaklęciu, okrzyku, recepturze, atucie albo zdolności masz wpisany stan, sprawdź tam liczbę tur: stan znika teraz
razem z efektem. Wpisz 0, jeśli ma trwać, dopóki ktoś go nie zdejmie. Krwawienie ma własną liczbę tur.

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
