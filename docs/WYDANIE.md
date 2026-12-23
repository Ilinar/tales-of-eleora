**Przed aktualizacją zrób kopię świata.**

Poprawione w tej wersji:
- **Cofnięcie trafienia, po którym postać umierała,** nie zdejmuje już Krwawienia nałożonego bronią i nie rzuca
  na tabelę ran.
- **Gdy MG nie ma w grze,** gracz nie zada obrażeń z karty ataku MG. Widzi wtedy komunikat „Ta akcja wymaga
  zalogowanego MG”, a przycisk zostaje. Wcześniej obrażenia wchodziły, a przycisk dało się kliknąć drugi raz.

Nowe w wersji 0.11.0:
- **Zdolności z poziomów typów działają w Foundry:** Wojownik, Łotr, Strzelec, Kawalerzysta, Herold, Alchemik
  z Drogami Mazari, Władca Bestii i cechy plemion. Premie pojawiają się w oknach rzutu, a akcje i reakcje są przyciskami
  na zakładce Bitwa. Czego system nie liczy, mówi dopisek „W Foundry: …” przy zdolności.
- **Mapa:** okna ataku i obrony same zaznaczają flankę, sąsiedztwo i Osaczenie z położenia żetonów i ostrzegają o celu
  poza zasięgiem. Pył, Oliwy, Petardy, Miny, Sztandar oraz zionięcia kładzie się na mapie jako obszary.
- **Bestiariusz:** 43 bestie z Księgi Bestii.
- **Zwierzęcy Towarzysze:** Władca Bestii przeciąga bestię na ramkę w zakładce Archetyp i wydaje jej Komendy z zakładki
  Bitwa.
- **Magia:** karta śledzi Koncentrację i Zerwanie zaklęcia. Doszły Arkana (Słowa Mocy i Formuły) i pierwsze wzory Wiary
  (Inwokacje i Litanie).
- **Okrzyki:** 20 okrzyków, a atut z okrzykiem sam dodaje go do karty.
- **Atuty z wariantami** (np. Sprawność Bojowa, Kalectwo): po przeciągnięciu na postać okno pyta, który wariant dodać.
- **Pomyłkę w czacie można cofnąć:** kliknięty przycisk obrażeń albo stanu zmienia się w napis „Zadano…”, a prawy klik
  na tym napisie cofa obrażenia i stany. Cofa MG i ten, kto kliknął.
- **Poprawki zasad według podręcznika:** premie tarcz, Atak Okazyjny z atutów zużywa Reakcję, Łaknienie Krwi, Maść
  z Zakrzypu w oknie Odpoczynku, odległości liczone w metrach także na scenie w stopach i inne.

Obie listy sprawdził automat w Foundry, ale automat nie zastąpi prawdziwej sesji. Zgłaszajcie wszystko, co działa inaczej niż przy stole. Co jest, co sprawdzić i jak zgłaszać błędy:
[docs/POSTEPY.md](https://github.com/Ilinar/tales-of-eleora/blob/main/docs/POSTEPY.md).

## Aktualizacja
1. Ekran startowy Foundry → **Systemy gry** → przy Tales of Eleora kliknij **Aktualizuj**.
2. Na zakładce z modułami zaktualizuj też **Tales of Eleora: Podręcznik**. Jeśli go jeszcze nie masz (wersja 0.3.1
   i starsze), zainstaluj go i włącz w świecie (kroki 4 i 5 niżej).

Jeśli aktualizujesz z wersji 0.10.1 albo starszej:
- **Postacie:** przeciągnij archetyp, typ i plemię z kompendium na kartę jeszcze raz i potwierdź zastąpienie, bo
  dopiero wtedy dostaną nowe zdolności. Po zamianie plemienia sprawdź ekwipunek i umiejętności.
- **Atuty, broń i bestie,** które już leżą na kartach i scenach, zostają w starej wersji. Usuń je i przeciągnij jeszcze
  raz z kompendium. Tarcze poprawiają się same.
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
