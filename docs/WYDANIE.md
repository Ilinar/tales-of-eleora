**Przed aktualizacją zrób kopię świata.**

W tej wersji system sam pilnuje dużo więcej: kto co zrobił w turze, gdzie stoją żetony i kto stoi w obszarze. Podpowiada
w oknie testu, na karcie i w czacie, ale niczego nie blokuje.

**Zmiany, które od razu zauważycie:**
- **Śmierć oznacza MG.** Przy −6 Zdrowia i niżej karta rany pokazuje Śmierć, ale postać staje się martwa dopiero wtedy, gdy MG
  kliknie na tej karcie „Oznacz jako martwą”. Zdrowie liczy się dalej także poniżej −6, a leczenie podnosi je od tej liczby.
  Gdy tabela ran jest wyłączona w ustawieniach, postać ginie od razu, tak jak dotąd.
- **Obszar Emanacji rośnie za Przesycenia.** „Połóż obszar” sam liczy większy rozmiar, np. przy Fali Mocy i Ryku Narwii.
- **Osaczenie** pojawia się na żetonie i na karcie samo, gdy trwa walka, i samo znika. System rozpoznaje przeciwników po
  nastawieniu żetonu, dlatego przy pierwszym uruchomieniu świata zmieni wrogie żetony postaci graczy i ich towarzyszy
  na przyjazne i pokaże MG ich listę. Nastawienie BN-ów sprawdźcie sami w konfiguracji żetonu.
- **Kość Heroizmu** odwraca też nieudaną Inkantację Wiary, Dziką Magię i Arkana: przywraca Litanię i Koncentrację albo Moc.
- **Karta bestii** ma Atak Okazyjny (przycisk R przy Ataku), Przygotowanie i Zasłonę.
- **Kreator:** w kroku „Atuty” można ukryć te, których wymagań postać nie spełnia.

**W walce i przy magii:**
- **Obszary na mapie:** gdy żeton wchodzi do obszaru, wychodzi z niego albo zaczyna w nim turę, czat pokazuje kartę
  z przyciskami. Dotyczy to m.in. Pyłów, Oliw, Min, Żaru, Wulkanu i Iluzji.
- **Atak Okazyjny:** czat podpowiada go, gdy mag inkantuje obok uzbrojonego wroga albo gdy przeciwnik rusza się w zasięgu
  broni postaci, która ma na to zdolność.
- **Zdolności, atuty i broń** same zaznaczają się w oknie testu, gdy ich warunek jest spełniony, np. po Szarży, przy flance
  albo na Unieruchomionego. Zaznaczenie zawsze można zdjąć.
- **Efekty** podnoszą atrybuty na karcie, leczą, zdejmują stany i chronią przed nimi. Unieruchomienie zapamiętuje swoją Siłę.
- **Formuły Arkanów:** okno ostrzega przed słowem, które łamie zasadę formuły, np. przed powtórzoną Intencją.
- **Rozwój:** karta ostrzega, gdy umiejętność przekracza limit, a Trening pokazuje, ile PD brakuje.

**Co sprawdzić najpierw:** przycisk „Oznacz jako martwą” i większe obszary Emanacji, bo tych dwóch rzeczy nikt jeszcze nie
sprawdził w Foundry. Potem Osaczenie i zaznaczenia w oknie testu: czy nie pojawiają się wtedy, gdy nie powinny.

**Pytanie do Was:** na początku każdej tury Kapłana jego Przekleństwo może dołożyć celowi kolejny poziom Zmrożenia albo Osłabienia,
najwyżej do 3. Czy tak gracie, czy to za mocne?

Pełny opis, lista do odhaczania i sposób zgłaszania błędów:
[docs/POSTEPY.md](https://github.com/Ilinar/tales-of-eleora/blob/main/docs/POSTEPY.md).

## Aktualizacja
1. Ekran startowy Foundry → **Systemy gry** → przy Tales of Eleora kliknij **Aktualizuj**.
2. Na zakładce z modułami zaktualizuj też **Tales of Eleora: Podręcznik**. Jeśli go jeszcze nie masz (wersja 0.3.1
   i starsze), zainstaluj go i włącz w świecie (kroki 4 i 5 niżej).
3. **Odśwież postacie.** To, co już leży na kartach i scenach, zostaje w starej wersji i nie ma nowych podpowiedzi:
   - archetyp, typ i plemię przeciągnij z kompendium na kartę jeszcze raz i potwierdź zastąpienie. Po zamianie plemienia
     sprawdź ekwipunek i umiejętności;
   - atuty, broń, preparaty, zaklęcia, słowa, Emanacje i modlitwy usuń i przeciągnij jeszcze raz z kompendium. Tak samo
     Trofeum z Dzika, z Rysia i z Jelenia, Kaczątko, okrzyk Tam!, wierzchowce i pojazdy;
   - bestie na scenach usuń i przeciągnij jeszcze raz. Bestii, która jest czyimś towarzyszem, nie usuwaj, bo zerwiesz więź.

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
