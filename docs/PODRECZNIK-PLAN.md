# Plan: podręcznik w Foundry (zdolności typów, magia, czas wolny, ekwipunek)

Z podręcznika zostały w systemie jako sam tekst albo w ogóle ich nie ma: zdolności z poziomów archetypów i typów
oraz cechy plemion, magia (kod ma tylko proste zaklęcie bez formuł, Litanii i magii emocji), czas wolny i podróż,
test ciągły, reakcja Oddanie inicjatywy, ekwipunek ze strony (dziś dane ze starej karty z Roll20), wierzchowce,
pojazdy i zioła. Celem jest przenieść to wszystko tak, żeby Foundry liczyło, co się da, a reszta miała dopisek
„W Foundry: …”. Co zrobione, a co czeka: `docs/PODRECZNIK-STAN.md`.

## Decyzje użytkownika

- Zdolności typów razem z trudnymi, etapami od prostych dodatków w kodzie do dużych, jak przy atutach
  (`docs/ATUTY-PLAN.md`).
- System sam sprawdza na mapie sąsiedztwo, flankę i zasięg broni białej. Okno rzutu samo zaznacza premię, a gracz
  może ją odznaczyć (śledzi, nie blokuje). Ruchu żetonów system nie wykonuje.
- Magia w obecnym kształcie ze strony, bo łatwiej ją potem poprawić niż robić od nowa. Zapowiedzianych zmian
  (Wzmocnienie +2, Koncentracja w Mocy tylko ujemna) nie wprowadzamy, ale te liczby są w jednym miejscu w kodzie.
- Magia opiera się na przedmiotach, ale każda forma ma na karcie własny układ i własny sposób działania:
  - **Arkana:** każde Słowo Mocy to przedmiot jak atut (opis, poziom, Trudność, własny efekt). Formuła to osobny
    przedmiot dodawany na kartę z kompendium; formuły mają różną budowę. Gdy postać wypowie formułę do końca, karta
    czatu wymienia efekty wszystkich słów i każdy można zastosować („Nałóż”);
  - **inne formy** działają trochę inaczej, np. inkantacje Wiary mają efekty już w trakcie wypowiadania.
- Dodatki: czas wolny i podróż, ekwipunek i zioła ze strony.
- Obszary na mapie (Pył, Oliwy, Miny, Sztandar, obszary zaklęć) na końcu, na komputerze z Foundry, po podejrzeniu
  WFRP4e. Do tego czasu te zdolności zostają opisem albo działają przez „Nałóż” na zaznaczone żetony.
- Push na `main` po każdej partii, bez tagu `v*` i bez nowej wersji: nic nie trafia do graczy.
- **Wątpliwości nie zatrzymują pracy.** Przy wyborze wyglądu albo działania przy stole: rozsądne rozwiązanie, łatwe
  do zmiany, i dalej. Wątpliwość trafia do `docs/DO-DECYZJI.md` (co wybrano, inne możliwości, gdzie zmienić).
  Pytania o treść zasad idą do `docs/PYTANIA-DO-AUTORA.md`.

## Jak praca idzie

- Partia to jeden dodatek w kodzie razem z treścią, która z niego korzysta, albo jedna porcja samej treści. Po
  partii główna sesja sama: `git diff --stat`, `npm test`, `npm run build-packs`, odhaczenie w
  `docs/PODRECZNIK-STAN.md`, commit, push.
- Partie robi agent `worker` (Opus, wysiłek medium). Dodatki w kodzie idą po kolei, bo zmieniają te same pliki.
  Obok mogą iść partie samej treści, każda w swoim folderze, razem najwyżej trzech agentów.
- `npm run build-packs` uruchamia tylko główna sesja: dwa budowania naraz psują `packs/`. Agenci uruchamiają
  `npm test`.
- Wspólne pliki (`docs/PYTANIA-DO-AUTORA.md`, `docs/PODRECZNIK-STAN.md`, `docs/DO-DECYZJI.md`) uzupełnia główna
  sesja z raportów agentów.
- Strona zasad ogranicza liczbę zapytań. Stronę pobiera się raz i czyta z kopii: `postac/` (archetypy, atuty,
  statystyki, ekwipunek, alchemia, magia), `i-zasady/` (testy, walka, czas wolny), `x-ksiega-bestii-i-ziol/`.
- Na koniec etapu: pełne bramki, jeden przegląd całego etapu (`reviewer`, Opus, wysiłek high, z porównaniem co
  najmniej co dziesiątej pozycji ze stroną), poprawki, commit, push. Zmiana danych istniejących aktorów
  (`migrateData`) ma przegląd od razu.

## Zasady dla treści

Wzór: `content/archetypy/wladca-bestii/psubrat.md` i `content/archetypy/wojownik/_archetyp.md`.

1. Tekst ze strony https://talesofeleora.com słowo w słowo; strona rozstrzyga. Plików nie przenosimy ani nie
   zmieniamy im nazw, bo identyfikator wpisu w kompendium powstaje ze ścieżki.
2. Działanie w nagłówku YAML (`efekty`, w archetypie i typie z `odPoziomu`), rodzajami z `EFEKTY_ATUTOW`
   (`module/config.mjs`), opisanymi w `CONTRIBUTING.md` i `docs/ATUTY-PROGRAMISTA.md`. Komentarz YAML nad efektem:
   poziom, nazwa, co robi.
3. Akcja albo reakcja w ramce `> **Nazwa** (koszt)` daje przycisk na liście akcji (`module/rules/zdolnosci.mjs`).
4. Pod każdą zdolnością kursywą `*W Foundry: …*`: co liczy system, co robi gracz albo MG.
5. Niejasność: rozsądne założenie, dopisek i pytanie w `docs/PYTANIA-DO-AUTORA.md` z tym, jak system działa do
   odpowiedzi.
6. Nowy kod drogą „Przepis 2” z `docs/ATUTY-PROGRAMISTA.md`: `module/config.mjs`, `module/data/items.mjs`,
   `tools/pola.mjs`, czysta funkcja w `module/rules/` z testem w `test/`, użycie w `module/walka/`, okno przedmiotu
   (`module/apps/arkusz-przedmiotu.mjs`, `templates/item/przedmiot.hbs`), `lang/pl.json`, `CONTRIBUTING.md`,
   `import-tresci` z testem. Przed nowym rodzajem efektu sprawdzić, czy nie wystarczy nowy cel istniejącego.
7. Kolory pergaminu tylko w arkuszach (`CLAUDE.md`).

## Etap 0: ocena i lektura

- **Zdolności typów bez magii** (Wojownik, Łotr, Strzelec, Kawalerzysta, Herold, Alchemik z Drogami Mazari, cechy
  plemion, zdolności Władcy Bestii, które zostały opisem w `docs/BESTIE-STAN.md`): każda w `docs/PODRECZNIK-STAN.md`
  z poziomem pracy (skala z `docs/ATUTY-OCENA.md`) i mechanizmem. Zdolności z tym samym mechanizmem tworzą partie
  etapów 1–3, od najtańszych.
- **Magia:** pełna lektura rozdziału magii (wspólne zasady, Arkana i Słowa Mocy, Wiara, Dzika Magia, Emanacje, Bard)
  i projekt `docs/MAGIA-PROJEKT.md` według decyzji użytkownika: przedmioty każdej formy, układ sekcji na karcie,
  przebieg rzucania, pytania do autora.

## Etap 1: zdolności typów, małe nowe rodzaje efektów

Jedna partia na dodatek, razem ze zdolnościami, które z niego korzystają. Lista partii: `docs/PODRECZNIK-STAN.md`.

## Etap 2: zdolności typów, dodatki średnie

Pamięć zdarzeń w turze i rundzie (`module/rules/pamiec.mjs`), premia dla sojuszników (najpierw sprawdzić, czy
wystarczy „Nałóż” z `module/walka/efekty-czasowe.mjs`), kara i zmiana u przeciwnika, darmowe Komendy i Reakcje,
Ataki Okazyjne innych postaci, pozostałe średnie z etapu 0.

## Etap 3: zdolności typów, duże części systemu

1. **Położenie żetonów:** czyste funkcje sąsiedztwa, flanki i zasięgu broni białej (rozmiar żetonu, siatka
   kwadratowa i bez siatki) z testami, potem samo zaznaczanie w oknach ataku i obrony (`module/walka/atak.mjs`)
   z możliwością odznaczenia. Definicja flanki i półflanki ze strony. Korzystają też flanki Władcy Bestii, atuty
   z warunkiem sąsiedztwa i stan Osaczenie.
2. **„Rzuć” przy preparatach** (wariant 1 z `docs/ATUTY-PROJEKT-POZIOM-3.md`): przy Oliwie, Pyle i Petardzie
   w panelu Alchemii; okno ataku Alchemią (w przeciwnika albo w miejsce z Trudnością 4), zużycie Akcji i sztuki,
   karta czatu z wynikiem, odchyleniem (1 m za brakujący sukces, kierunek z 1k8), opisem i „Nałóż”, z punktem
   obrażeń Akademii Wojennej w Żagwi (`module/walka/preparaty.mjs`).
3. **Ataki specjalne:** Na Przestrzał (linia), Młyniec (wszyscy w zasięgu), Przeszywające Pchnięcie, na
   istniejących atakach na kilka celów.

## Etap 4: zdolności typów bez nowego kodu

Partia na archetyp (Wojownik, Łotr, Strzelec, Kawalerzysta, Herold, Alchemik, Mazari, cechy plemion): każda zdolność
dostaje efekty z tego, co już działa, albo dopisek „W Foundry”.

## Etap 5: magia w obecnym kształcie

Według `docs/MAGIA-PROJEKT.md`, na ustawieniach magii aktora (`system.magia`), `module/rules/magia.mjs`,
`module/walka/magia.mjs` i efektach nakładanych. Przedmiot `zaklecie` zostaje (światy już go mają) jako proste
zaklęcie bez formuły.

1. Wspólne zasady: spadek Koncentracji w turze bez Inkantacji, kara do Mocy przy ujemnej Koncentracji, zerwanie na
   końcu tury, skutek nieudanej Inkantacji według formy (Arkana: obrażenia, Wiara: Zerwanie i Zmęczenie, Emanacje:
   Wybuch Mocy).
2. Arkana: przedmioty `slowo` i `formula`. Słowa Mocy w `content/` (kompendium z folderami według grup słów, poziom
   i Trudność w nagłówku pliku). Formuła ma listę miejsc (rodzaj słowa: Intencja, Projekcja, Alokacja, Zamknięcie,
   z kolejnością i Wzmocnieniem „+”); miejsce może być puste (gracz wkłada słowo z karty) albo wypełnione
   w kompendium. Na karcie formuła pokazuje miejsca i postęp: każde słowo to osobna Inkantacja, nieudane słowo daje
   obrażenia, Zerwanie 3 Fizyczne. Po ostatnim słowie karta czatu z efektami wszystkich słów i przyciskami „Nałóż”.
3. Wiara: Litania (Inwokacja > Wezwania > Doksologia) z modlitw jako przedmiotów; efekt części działa od razu po jej
   wypowiedzeniu i powtarza się co turę; kolejność pilnowana u Kapłana, dowolna u Guślarza; Świętokradztwo.
4. Dzika Magia i Emanacje: Emanacje jako przedmioty, Skupiona Moc dla każdej emocji i Przesycenie na karcie, akcje
   i reakcje, Wybuch Mocy. Bard: pieśni z Występów jako przedmioty; premia Pieśniarza do Koncentracji.
5. Zdolności Maga, Kapłana, Guślarza i Czarownika oraz atuty magiczne (dziś „sam opis”) z działaniem; Eksperyment
   jako zdolność typu.

Liczby, które autor zapowiedział zmienić (o ile Wzmocnienie podnosi Trudność, czy do Mocy liczy się cała
Koncentracja), są w jednym miejscu w `module/config.mjs`, opisanym w `CONTRIBUTING.md`.

## Etap 6: czas wolny, podróż, test ciągły

Najpierw dosłowny tekst ze strony, potem kod: akcje Okna na karcie postaci (Trening, Relacje, Praca, Walki,
Alchemia, Kradzież; raz w tygodniu obok Odpoczynku), Zmęczenie w podróży (z wierzchowcem i pojazdem), test ciągły
w oknie testu, reakcja Oddanie inicjatywy w trackerze walki (`content/akcje/oddanie-inicjatywy.md`).

## Etap 7: ekwipunek i zioła ze strony

Samą treść można robić obok etapów 0–3.
- Porównanie z rozdziałem „Ekwipunek” i „Alchemia”: broń, pancerze, przedmioty, receptury, okrzyki. Strona
  rozstrzyga, gdy mówi jasno; reszta do pytań do autora.
- Wierzchowce i pojazdy jako przedmioty.
- Zioła z „Księgi Bestii i Ziół”: najpierw zwykły przedmiot z efektem; nowy rodzaj przedmiotu albo nowe kompendium
  (w module `core/`) tylko wtedy, gdy tak się ich nie da zapisać.

## Etap 8: obszary na mapie (komputer z Foundry i WFRP4e)

Najpierw podejrzeć WFRP4e, potem kształt kładziony przez gracza z karty czatu albo karty postaci, żetony w środku
jako cele, efekt przyciskiem „Nałóż” (decyzje w `docs/ATUTY-PROJEKT-POZIOM-3.md`). Dla Cienia, Piromana, Sapera,
Chorążego, Drogi Motyla, atutów Wybuch, Rozpylanie, Roznoszenie Pyłu i obszarów zaklęć.

## Na koniec

`CLAUDE.md`, `docs/PLAN.md`, `docs/ATUTY-OCENA.md`, `docs/BESTIE-STAN.md`, `docs/ZASADY-NOTATKI.md`,
`docs/POSTEPY.md` (co nowego i lista do sprawdzenia w grze), `CONTRIBUTING.md`. Ten plik i `docs/PODRECZNIK-STAN.md`
znikają po etapie 8, a to, co aktualne, trafia do `docs/PLAN.md`. `docs/DO-DECYZJI.md` zostaje.

## Jak wznowić na innym komputerze

1. `git pull`.
2. Przeczytaj ten plik i `docs/PODRECZNIK-STAN.md`; zacznij od pierwszej nieodhaczonej partii.
3. Pobierz strony zasad raz do katalogu tymczasowego (zob. „Jak praca idzie”).
4. Sesja potrzebuje zgody na zapis plików i uruchamianie `npm`, `node` i `git` bez pytania.
