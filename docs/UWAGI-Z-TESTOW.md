# Uwagi z testów do zrobienia

Uwagi zgłoszone po testach wersji 0.4.0. Są tu tylko rzeczy jeszcze niezrobione: po zrobieniu usuwamy wpis z listy.

Jak czytać wpisy:
- **pogrubiony początek**: co zgłoszono;
- **Gdzie** i **Zrzut**: miejsce na karcie albo opis zrzutu ekranu dołączonego do uwagi;
- **Stan w kodzie**: co wynika z przeczytanego kodu, bez sprawdzania w Foundry;
- **Decyzja użytkownika**: tak robimy;
- **Do ustalenia**: o to trzeba zapytać albo to sprawdzić przed zmianą.

## Kolejność prac

Numery to wpisy z listy poniżej. Jedna partia to jedna praca: zmiany, testy, sprawdzenie i commit.

1. **Walka i pancerze:** Krwawienie (1), Zaskoczenie jako zasada domowa (2), bonusy do Obrony i Odskoku (3), nadmiar
   Zatrucia (4), typ pancerza i noszenie dwóch pancerzy (9). Na początku, bo jest tu błąd, a reszta zmienia te same
   wyliczenia.
2. **Wygoda kart:** Wola, Hart, Zwinność, Odskok i Bieg u bestii (5, 6, 7), napis na karcie okrzyku (14), przypięty
   pasek zakładek (15), opis otwierany do edycji (16). Drobne zmiany wyglądu, bez nowych zasad.
3. **Archetypy:** zdolności jako osobne przedmioty i archetyp dodawany ręcznie (10), wybór plemienia i stanu z listy (17).
   Największa partia.
4. **Efekty zaklęć:** pole efektów w zaklęciu i nakładanie stanów na cel (11, 12).
5. **Doświadczenie:** automatyczne naliczanie kosztu PD (18). Po archetypach, bo liczy też ich koszt.

Poza partiami: limity bestii z Intuicją (8) przy spisywaniu bestii, formuły zaklęć (13) jako osobna praca po poprawkach.

## A. Możliwe błędy, do sprawdzenia

1. **Krwawienie nie znika po 3 turach**, choć zadaje obrażenia.
   - Uwaga mówi też o spadku do 0 Zdrowia: po obrażeniach Fizycznych Krwawienie jest, po Obuchowych go nie ma
     i tak jest dobrze.
   - Stan w kodzie: zwykłe Krwawienie ma zniknąć po 3 turach od ostatniego nałożenia. U umierającego (0 Zdrowia od
     Fizycznych) celowo trwa do zatamowania albo uleczenia (`module/walka/walka.mjs`, `stanyNaKoniecTury`).
   - **To błąd:** postać z testu żyła, nie była umierająca. Zacząć od odtworzenia. Do sprawdzenia najpierw: czy nie
     został jej znacznik umierania (`umierajacy`) po wcześniejszym spadku do 0 Zdrowia, bo wtedy tury się nie odliczają.
2. **Zaskoczenie na początku walki**: kto ma najwyższą Inicjatywę, zaskakuje pozostałych.
   - To dwie różne rzeczy: **Tura Zaskoczenia** (runda przed walką, gdy ktoś jest nieprzygotowany) i **stan
     Zaskoczenie** (bez reakcji obronnej, +1 obrażenie). Nie mieszać ich w kodzie ani w opisach.
   - Stan w kodzie: po rozpoczęciu każdej walki wszyscy dostają stan Zaskoczenie aż do swojej pierwszej tury
     (`zaskoczPrzedTura` w `module/documents/actor.mjs`, `module/walka/walka.mjs`). Turę Zaskoczenia MG włącza osobno
     w trackerze walki.
   - **Decyzja użytkownika:** nadawanie stanu Zaskoczenie wszystkim na starcie walki zostaje jako zasada domowa
     do włączenia, czyli ustawienie świata, domyślnie wyłączone. Tura Zaskoczenia działa dalej niezależnie od niego.
   - Do pytań do autora: w notatkach ze strony jest zdanie „Jeśli postać nie wykonała jeszcze w tej walce żadnej Tury,
     jest traktowana, jakby była Zaskoczona”. Czy dotyczy każdej walki, czy tylko Tury Zaskoczenia?

## B. Karta postaci: walka

3. **Obrona i Odskok: możliwość dodania atrybutu i nazwanych bonusów.** Nie wszystko pochodzi z pancerza. Atuty będą
   dodawać się same, ale są też inne źródła, zasady domowe i osoby bez modułu z treścią zasad (core), które wpiszą
   bonusy ręcznie. Zgłoszone dwa razy.
   - Gdzie: zakładka Bitwa, `templates/actor/bitwa.hbs`.
   - **Decyzja użytkownika:** ręczne wpisywanie w „Szczegółach”, jak na karcie Roll20, zostaje obok automatycznego
     doliczania z atutów. Jedno nie zastępuje drugiego.
   - Wzór z Roll20 (`_ref/roll20/sheet.html`): w „Szczegółach” Uniku, Parowania, Zasłony, Hartu i Zwinności można dodać
     bonus (nazwa i liczba) oraz atrybut z listy. Sama Obrona miała tam tylko modyfikator, więc robimy ją tak samo
     jak pozostałe.
   - Stan w kodzie: Obrona i Odskok mają tylko jeden modyfikator liczbowy; Obrona ma jeszcze bonusy warunkowe,
     zaznaczane w oknie obrony. Gotowy wzór to Hart (`czesci/bonusy.hbs`, `czesci/atrybuty.hbs`). Zmiana obejmie też
     `module/data/actor.mjs` i `module/rules/pochodne.mjs`.
4. **Zatrucie ponad limit**: system powinien zadać obrażenia albo pokazać komunikat, że limit jest przekroczony.
   - Stan w kodzie: limit (2 × Krzepa + bonusy) tylko się wyświetla, a jego przekroczenie nic nie robi.
   - **Zasada (od użytkownika):** gdy licznik Zatrucia jest pełny, każdy kolejny 1 punkt Zatrucia zadaje 1 obrażenie
     Fizyczne.
   - **Decyzja użytkownika:** Pancerz nie zmniejsza tych obrażeń.

## C. Karta bestii (`templates/actor/bestia.hbs`)

5. **Brakuje Woli.**
   - Stan w kodzie: Wola i Charyzma są ukryte, dopóki mają 0 (`module/apps/arkusz-bestii.mjs`), więc na karcie nie da
     się ich wpisać. Trzeba je pokazać zawsze albo dać przycisk, który je odsłania.
6. **Brakuje przycisków rzutu na Hart oraz Zwinność / Odskok.**
   - Stan w kodzie: wartości są liczone także dla bestii, brakuje samych przycisków. Na karcie postaci robi to
     `testStatystyki`.
7. **Przycisk Biegu przy Prędkości.**
   - Zrzut: ramka „PRĘDKOŚĆ 3 m” w bloku statystyk bestii, pod liczbą jest puste miejsce.
   - Stan w kodzie: rzut Biegu jest na karcie postaci (Bitwa), na karcie bestii go nie ma.
8. **Limity na turę rosnące z Intuicją.**
   - Zrzut 1: linia „Dostępne działania: Atak, Ruch i Atak Okazyjny (Intelekt 1).” Zgłaszającemu podoba się, że lista
     zmienia się ze wzrostem Intelektu.
   - Zrzut 2: ramka „LIMITY NA TURĘ” z polami Akcje 2 i Reakcje 1. Pomysł: niech ona rośnie z Intuicją, tak jak
     działania z Intelektem.
   - Stan w kodzie: oba limity MG wpisuje ręcznie.
   - **Decyzja użytkownika:** odłożone do czasu spisywania bestii. To nowa zasada; powinna być w podręczniku, ale bestie
     nie są tam jeszcze przepisane.

## D. Przedmioty i efekty

9. **Pancerz: wybór typu lekki, średni, ciężki.**
   - Stan w kodzie: pancerz nie ma takiego pola (`PancerzData` w `module/data/items.mjs`,
     `templates/item/przedmiot.hbs`); trzeba by też uzupełnić pliki w `content/pancerze/`.
   - **Decyzja użytkownika:** typ ma być osobnym polem, które kod potrafi odczytać, bo później mogą od niego zależeć
     niektóre atuty.
   - Typy z tabeli w podręczniku:
     - lekki: Przeszywanica, Skórznia, Żupan Bojowy;
     - średni: Kolczuga, Lamelka, Karacena;
     - ciężki: Półpłyta Elearów, Anima, Płyta Elearów.
   - Obrona, Pancerz, Odporność, Ciężar i cena w `content/pancerze/` zgadzają się z tą tabelą.
   - **Zasada (od użytkownika):** liczba z plusem w tabeli to premia, gdy pancerz nosi się pod innym. Przeszywanica:
     Obrona +1, Ciężar +1. Żupan Bojowy: Obrona +2, Pancerz +1, Ciężar +1. Pozostałe pancerze takiej premii nie mają.
   - Stan w kodzie: system sumuje wszystkie założone pancerze. Dla Przeszywanicy i Żupana pod innym pancerzem wynik
     jest zgodny z tabelą, bo premie są równe zwykłym wartościom. System pozwala jednak zsumować też dwa pancerze bez
     takiej premii, np. Kolczugę i Karacenę.
   - Czy Odporność 1 Przeszywanicy i Żupana (w tabeli bez plusa) liczy się pod innym pancerzem: pytanie do autora
     w `docs/PYTANIA-DO-AUTORA.md`. Do odpowiedzi zostaje tak, jak jest, czyli się liczy.
10. **Archetypy i typy: zdolności jako osobne przedmioty oraz archetyp dodany ręcznie.**
    - **Zdolności jako osobne przedmioty (decyzja użytkownika).** Gdy dodajesz archetyp albo typ, na kartę wpadają też
      jego zdolności, tak jak talenty w WFRP4e. Każda jest osobnym przedmiotem z własnym opisem i efektami, które można
      edytować. Przykład: archetyp daje +1 do ataku, więc „+1 do ataku” jest osobną zdolnością. Inne przykłady
      efektów: drugi atak w turze, +2 kostki.
      - **Wpis przy typie zostaje (decyzja użytkownika):** na zakładce Archetyp zdolności nadal widać przy ich typie
        i poziomie, tak jak teraz. Rozdzielamy je w kodzie, żeby każdą dało się później osobno zmieniać. Wpis przy typie
        powinien otwierać tę zdolność, a efekt ma być zapisany tylko w niej, żeby nie było dwóch różnych wersji.
      - Stan w kodzie: zdolności są tylko tekstem poziomów (nazwa i opis) w archetypie i typie, a efekty siedzą w jednej
        wspólnej liście archetypu albo typu z polem „od poziomu” (`ArchetypData`, `TypData` w `module/data/items.mjs`,
        `efektyZPoziomow` w `module/rules/atuty.mjs`). Osobnym przedmiotem z efektami jest dziś cecha / atut
        (`CechaData`), więc to dobry wzór dla zdolności.
      - Przy zmianie trzeba przenieść obecne efekty archetypów i typów (pliki w `content/`) do zdolności, żeby nie
        policzyły się dwa razy. **Decyzja użytkownika:** istniejących postaci nie przenosimy, bo na razie ich nie ma.
      - **Decyzja użytkownika:** zdolność wpada na kartę dopiero po osiągnięciu jej poziomu.
      - **Decyzja użytkownika:** usunięcie albo zamiana archetypu usuwa też jego zdolności, także zmienione ręcznie.
        Trwałe zmiany robi się raczej w kompendium albo u BN.
    - **Archetyp i typ dodany ręcznie na karcie (decyzja użytkownika)**, tak jak dziś zwykły przedmiot: klikasz „+”
      i wypełniasz. Dla osób, które mają podręcznik papierowy zamiast modułu z treścią, i dla archetypów domowych.
      Do własnego archetypu też dodaje się własne zdolności z efektami. Zgłoszone jako rzecz na przyszłość, ale potrzebna.
      - Gdzie: zakładka Archetyp (`templates/actor/archetyp.hbs`).
      - Stan w kodzie: na zakładce nie ma przycisku „+”, archetyp i typ trzeba przeciągnąć. Typ łączy się z archetypem
        po nazwie wpisanej w polu „archetyp”, więc literówka rozłącza tę parę; przy ręcznym dodawaniu lepiej wybierać
        archetyp z listy.
11. **Zaklęcie ma mieć pole efektów, które może wywołać**, tak jak czar w WFRP4e.
    - Chodzi o pole w samym przedmiocie „zaklęcie”: wpisuje się w nim efekty, a rzucone zaklęcie może je nałożyć na cel.
    - Stan w kodzie: zaklęcie nie ma takiego pola (`ZaklecieData` w `module/data/items.mjs`).
    - Zgodnie z planem stany przy trafieniu nakłada przycisk „Nałóż: …” na karcie czatu (`docs/PLAN.md`, etap 7).
      Zaklęcia powinny użyć tego samego.
12. **Miejsce na karcie postaci na efekty wywołane przez zaklęcia.**
    - Wyjaśnienie użytkownika: zaklęcia wywołują stany, które karta już pokazuje.
    - Wniosek (mój): stany z zaklęć trafią do obecnej sekcji „Stany”. Osobne miejsce byłoby potrzebne tylko dla efektów,
      które nie są stanem, np. +2 kości do testu na kilka tur.
13. **Formuły zaklęć: osobna praca, po poprawkach z tej listy.** W magii arkanicznej i podobnych efekt zależy od
    poprzednich elementów formuły, więc system musi umieć je odczytać.
    - **Decyzja użytkownika:** składanie formuł można przygotować niezależnie od zmian, które autor wprowadza w magii.
      Liczby (Poziomy, Trudności) muszą dać się łatwo podmienić, gdy przyjdą nowe zasady.

## E. Czytelność i wygoda karty

14. **Karta okrzyku w czacie: „(sukcesy na efekt: 3)” jest niejasne.**
    - Zrzut: okrzyk „Otucha” (Perswazja), kości 4 3 5 3 4 6 1, „4 sukcesów”, „Efekt ×1 (sukcesy na efekt: 3)”, opis
      „Za każde 3 sukcesy dodaj jedną kostkę do testów Hartu wybranemu sojusznikowi”, Pula: 7 k6, przycisk „Kość Heroizmu”.
    - Propozycje zgłaszającego: usunąć; „ilość wymaganych sukcesów na efekt”; „Sukcesy wymagane na efekt”. Na Roll20
      było „Zaliczenia” (liczba uzyskanych efektów).
    - Gdzie: `lang/pl.json`, klucz `co` obok `"efekt": "Efekt ×{ile}"`.
    - Zauważone przy okazji: „4 sukcesów” powinno brzmieć „4 sukcesy”.
15. **Pasek zakładek (Wszystko, Postać, …) zawsze przypięty u góry karty**, żeby szybciej się przełączać.
    - Stan w kodzie: w widoku „Wszystko” przewija się całe okno razem z nagłówkiem i paskiem; w pozostałych zakładkach
      przewija się tylko treść (`styles/eleora.css`).
16. **Opis z paskiem edycji tekstu jest zawsze otwarty.** Ma działać jak notatki w WFRP4e: klikasz edycję, wpisujesz,
    zapisujesz.
    - Gdzie: `<prose-mirror>` w `templates/actor/postac.hbs` i `bestia.hbs`; sprawdzić też okna przedmiotów.
17. **Rysopis: wybór plemienia z listy**, jak w Pathfinderze: klikasz plemię i wybierasz z pozycji w kompendium.
    - Stan w kodzie: plemię trzeba przeciągnąć na kartę. Tak samo działa Stan, więc warto zmienić oba.

## F. Doświadczenie (PD)

18. **Automatyczne naliczanie kosztu**, jak w systemie Imperium Maledictum: przy tworzeniu i rozwijaniu postaci karta
    od razu dolicza koszt każdej umiejętności, jej poziomu i talentu. Obok jest zakładka na ręczne poprawki, np.
    „trening z mistrzem Intuicji −20”, które zmieniają tylko liczbę wydanych PD.
    - Stan w kodzie: wydatki wpisuje się ręcznie; karta pokazuje wyliczony koszt archetypów, typów i stanu, ale nie
      odejmuje go od dostępnych PD (`templates/actor/pd.hbs`, `module/rules/pochodne.mjs`).
    - Wiąże się z kreatorem postaci (etap 6).
    - Wydatków wpisanych wcześniej ręcznie nie trzeba przenosić, bo nie ma jeszcze istniejących postaci.
