**Przed aktualizacją zrób kopię świata.**

Ta wersja odpowiada na Wasze uwagi z testów wersji 0.14. Karta zapisuje teraz akcje Okna razem z wynikami, a poziomy
kupujecie za PD jednym przyciskiem.

**Czas wolny (Okno):**
- **Lista akcji z wynikami:** ramka „Czas wolny (Okno)” na zakładce Postać pokazuje, co postać robiła i co wyrzuciła, np.
  „Trening: Atletyka 3 → 4: 5 sukcesów, zniżka −5 PD”. Po „Nowym Oknie” akcje zostają w części „Poprzednie Okna”. Karta
  trzyma zapis z trzech tygodni.
- **„Powtórz”** przy akcji od razu otwiera okno testu z tym samym wyborem.
- **Zebrane zniżki** z Treningu są na liście razem z ceną poziomu po zniżce.

**Wydawanie PD:**
- **Wykup po rzucie:** karta udanego Treningu w czacie ma przycisk, np. „Wykup poziom 4 za 13 PD”. Zapisuje zniżkę i podnosi poziom.
- **„Wykup za PD”** na zakładce Doświadczenie podnosi umiejętność, atrybut albo typ. Przed zakupem widać cenę i wolne PD.
- **Wykupione poziomy** są zapisane w „Wydane doświadczenie”. Strzałka przy wpisie cofa zakup.

**W walce:**
- **Akcje i Reakcje:** lewy klik na liczbie odejmuje, prawy dodaje. Bieg zabiera Akcję po rzucie.
- **Kto ma jeszcze Reakcję:** podczas walki pokazuje to tarcza na żetonie i na liście walki. MG może ją ukryć przed graczami
  w ustawieniach świata („Gracze widzą reakcje wszystkich”).
- **Poprawianie rzutu:** prawy klik na karcie w czacie pozwala wpisać wynik ręcznie albo zmienić cel na wskazany, bez nowego rzutu.
- **„Zaskoczony”** jest przy celu od razu po ataku.
- **Kilka takich samych bestii** na scenie dostaje kolejne numery, np. Wilk (1), Wilk (2).

**Atuty i zaklęcia:**
- **Taniec Ostrzy, Szkoła Dębu i podobne atuty:** okno testu od razu pokazuje umiejętność, którą naprawdę rzucacie.
- **Pocisk:** okno Alokacji samo dodaje kość za każde Wzmocnienie Pocisku.
- **Wymagania atutów** można kliknąć, żeby przeczytać opis.

**Co sprawdzić najpierw:** zróbcie Trening, kupcie poziom przyciskiem na karcie w czacie i zobaczcie, czy wydane PD wzrosły
dokładnie o podaną cenę. Potem cofnijcie zakup.

Pełny opis, lista do odhaczania i sposób zgłaszania błędów:
[docs/POSTEPY.md](https://github.com/Ilinar/tales-of-eleora/blob/main/docs/POSTEPY.md).

## Aktualizacja
1. Ekran startowy Foundry → **Systemy gry** → przy Tales of Eleora kliknij **Aktualizuj**.
2. Na zakładce z modułami zaktualizuj też **Tales of Eleora: Podręcznik**. Jeśli go jeszcze nie masz (wersja 0.3.1
   i starsze), zainstaluj go i włącz w świecie (kroki 4 i 5 niżej).
3. Jeśli masz wersję 0.15.0, to wszystko: postaci i bestii nie trzeba odświeżać.

Jeśli aktualizujesz z wersji 0.14.0 albo starszej, odśwież postacie i bestie. To, co już leży na kartach i scenach, zostaje
w starej wersji. Z kompendium przeciągnij jeszcze raz:
- Emanacje (starą najpierw usuń z karty);
- atuty Stary i Mocna Głowa (stary najpierw usuń);
- Strzelcowi archetyp i typ, i potwierdź zastąpienie;
- Gryfa na scenach. Gryfa, który jest czyimś towarzyszem, nie usuwaj, bo zerwiesz więź.

Jeśli aktualizujesz z wersji 0.13.0 albo starszej, odśwież też resztę:
- archetyp, typ i plemię przeciągnij z kompendium na kartę jeszcze raz i potwierdź zastąpienie. Po zamianie plemienia
  sprawdź ekwipunek i umiejętności;
- atuty, broń, preparaty, zaklęcia, słowa i modlitwy usuń i przeciągnij jeszcze raz z kompendium. Tak samo Trofeum z Dzika,
  z Rysia i z Jelenia, Kaczątko, okrzyk Tam!, wierzchowce i pojazdy;
- bestie na scenach usuń i przeciągnij jeszcze raz, oprócz towarzyszy postaci.

Jeśli aktualizujesz z wersji 0.10.1 albo starszej:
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
