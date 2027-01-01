# Testy w prawdziwym Foundry

Skrypty sterują przeglądarką (Playwright): logują się do świata testowego jako MG i gracze, klikają kartę, okna i czat,
a potem sprawdzają wynik. `npm test` w głównym folderze sprawdza same zasady, bez Foundry. Te testy sprawdzają, czy
wszystko działa razem w aplikacji.

Nie uruchamiają się na GitHubie, bo potrzebują Foundry z licencją. Do graczy ten folder nie trafia.

## Czego potrzeba

- Node 24 albo nowszy.
- Foundry VTT v14 z **własną licencją**. Włączony serwer zajmuje licencję, więc przed startem zapytaj osobę, do której
  należy, a po testach wyłącz serwer. Claude nie włącza serwera bez zgody.
- Microsoft Edge albo Chrome. Skrypty biorą Edge; inną przeglądarkę podaje zmienna `PRZEGLADARKA`, np. `chrome`.

## Przygotowanie świata (raz na komputerze)

1. W głównym folderze projektu: `npm ci`, a potem `npm run build`. System i moduł trafiają do folderu Foundry.
2. Uruchom Foundry i utwórz świat z systemem **Tales of Eleora**. Tytuł dowolny, identyfikator (folder świata)
   `eleora-testy`. Potem zamknij Foundry.
3. W folderze `e2e/`: `npm ci`.
4. Włącz serwer (niżej) i uruchom `node 00-swiat.mjs`. Skrypt włącza moduł z treścią zasad, tworzy konta `Gracz`
   i `Gracz2` bez haseł i scenę „Arena”. Konto `Gamemaster` Foundry tworzy samo; nie nadawaj mu hasła.

Używaj tylko tego świata: zestawy tworzą i usuwają w nim postacie, sceny i wiadomości.

## Uruchamianie

Serwer (PowerShell, w osobnym oknie):

```
node "C:\Program Files\Foundry Virtual Tabletop\resources\app\main.mjs" --dataPath="$env:LOCALAPPDATA\FoundryVTT" --port=30001 --world=eleora-testy --noupnp
```

Testy, w folderze `e2e/`:

```
node 110-warianty.mjs                                            # cały zestaw
node 160-magia-arkana.mjs "przygotuj|1.7"                        # tylko kroki o pasującej nazwie
node straznik.mjs "243::243-poprawki.mjs" "244::244-wyniki.mjs"  # kilka zestawów po kolei
node zwiad.mjs "return game.actors.size"                         # szybki odczyt świata kontem MG
```

Zestaw dłuższy niż minuta uruchamiaj przez `straznik.mjs`: przerywa zestaw, który przez 120 sekund nic nie wypisał albo
w którym padła przeglądarka, i idzie do następnego. Wyniki i zrzuty ekranu są w `e2e/out/` (poza gitem).

Zmienne:

| Zmienna | Co robi |
|---|---|
| `FOUNDRY_URL` | adres serwera, domyślnie `http://localhost:30001` |
| `PRZEGLADARKA` | `msedge` (domyślnie), `chrome` albo `chromium` |
| `NOWE=1` | tworzy postacie i scenę od nowa (zestawy 140–200 i te, które korzystają z `160-przygotuj.mjs`) |
| `BEZMAPY=1` | przeglądarka bez mapy, szybciej; nie dla zestawów, które używają żetonów. Zestawy bez mapy (60, 90, 190) uruchamiaj z nią; w `190` kroki `^[al] ` (Opieka z drugim pacjentem) puść osobno bez niej |
| `KLATKI` | ile razy na sekundę rysowana jest mapa, od 10 (domyślnie) do 60. Podnieś np. do filmu albo gdy test zależy od płynnej animacji |
| `GL` | opcje przeglądarki; bez mapy najszybciej działa `--disable-gpu --mute-audio`. Na Windowsie mapę rysuje karta graficzna. Komputer bez niej: `--use-angle=swiftshader --enable-unsafe-swiftshader --mute-audio`, ale wtedy testy zajmują cały procesor |

Zasady:

- Po zmianie w kodzie albo treści: wyłącz serwer, `npm run build`, włącz serwer. Po wyłączeniu odczekaj kilkanaście
  sekund, bo Foundry trzyma jeszcze blokadę; nie usuwaj jej ręcznie.
- Uruchamiaj tylko zestawy, których dotyczy zmiana.
- Zestawów nie uruchamiaj równolegle: mają jeden świat i jedno konto MG.

## Co sprawdza który zestaw

Zestawy od 110 w dół powstały na starszych wersjach systemu. Gdy taki zestaw zgłosi błąd, najpierw sprawdź, czy nie
zmieniło się działanie, którego oczekuje. Zestawu `328` nikt jeszcze nie uruchomił.

Na świeżym świecie uruchomiono: `00`, `40`, `60`, `90`, `91`, `110-warianty`, `250` i `253`. Na świecie z postaciami innych
zestawów przechodzą też: `70`, `72`, `73`, `77`, `108`, `120`, `140`, `170`, `280`, `310`, `320`–`323`, oba `324`, `325`,
`326` i `327`, a `131` poza znanym błędem Foundry w konsoli (opis na końcu tego pliku). W `190` krok „a” (Opieka Medyczna) trzeba
przerobić: pacjent musi mieć żeton na oglądanej scenie, a zestaw go nie stawia. Pozostałe mogą wymagać drobnych poprawek przy
pierwszym użyciu. Gdy uruchomisz kolejny, dopisz go tutaj.

| Zestaw | Co sprawdza | Konta |
|---|---|---|
| `00-swiat` | przygotowanie świeżego świata | MG |
| `40-ustawienia` | ustawienia postaci: kary za ciemność i stany | MG |
| `60-kreator` | kreator postaci, wszystkie kroki | MG, Gracz |
| `61-opis` | okno opisu zaklęcia: przewijanie i zapisywanie | MG |
| `70-setup` | postacie „T7 …” dla zestawów 71–78 i 92; uruchom je przed nimi | MG |
| `71-spor`, `78-cel` | test sporny, Precyzja, Celowanie | MG, Gracz |
| `72-bron`, `77-atuty` | bronie, Pięści, atuty w walce | Gracz2 |
| `73-rozwoj` | plemię, stan i PD na karcie | Gracz2 |
| `74-efekty`, `92-czas` | efekty na turach, samoczynne nakładanie | MG, Gracz |
| `75-wyglad`, `200-wyglad`, `201-pasek` | zrzuty i kontrast napisów w obu motywach; 75 przyjmuje `dark` albo `light` | Gracz2, MG |
| `81-nowa`, `82-nowa-bez-mg` | przycisk „Stwórz postać” z MG i bez MG | MG, Gracz, Gracz2 |
| `90-lista` | lista z kompendium po kliknięciu „+” | MG, Gracz |
| `91-poczatek` | atuty, które zmieniają początek gry | MG |
| `101-atuty`, `102-poprawki` | atuty i poprawki zasad według podręcznika | MG, Gracz |
| `103-bestie`, `104-towarzysze` | Bestiariusz, Zwierzęcy Towarzysze | MG, Gracz |
| `105-mapa`, `110-obszary` | flanka, zasięg, różne siatki mapy, obszary | MG, Gracz |
| `106-zdolnosci` | zdolności archetypów i typów | MG, Gracz |
| `107-magia` | wspólne zasady magii; nowsze sprawdzenia są w 160–163, a kroki, które klikają słowa Arkanów, szukają przycisków ze starego układu karty i nie przechodzą | MG, Gracz |
| `108-kompendia` | wczytanie kompendiów, „Zapisz do pliku dla Podręcznika” | MG, Gracz |
| `110-warianty` | atut, który pyta o wariant; najszybszy zestaw, około 20 sekund | MG |
| `120-okrzyki` | okrzyki i stan Flankowanie | MG |
| `130-poprawki`, `131-cofanie` | poprawki po testach, cofanie prawym klikiem | MG, Gracz |
| `140-odpowiedzi` | zmiany według `docs/ODPOWIEDZI-GRACZY.md` | MG, Gracz |
| `150-sowa` | uwagi testerów o walce i kreatorze | MG |
| `160-magia-arkana`, `161-magia-wiara`, `162-magia-dzika`, `163-magia-reszta` | Arkana, Wiara, Dzika Magia z Bardem, zdolności magiczne i stare postacie | MG, Gracz |
| `170-zdolnosci-410` | zdolności typów, które potrzebowały własnego kodu | MG |
| `180-zdolnosci-410-reszta` | dalsze zdolności typów, Władca Bestii, podróż | MG, Gracz |
| `190-czas-wolny` | czas wolny, test ciągły, Praca, Trening | MG, Gracz |
| `200-oddanie` | Oddanie inicjatywy; oba konta z mapą | MG, Gracz |
| `231-magia` do `236-poprawki` | zdarzenia w walce, znaczniki, obszary, zapamiętane wybory | MG, Gracz |
| `240-efekty` do `242-formuly` | rodzaje efektów, warunki sprawdzane przez system, ostrzeżenia przy formułach | MG, Gracz |
| `243-poprawki`, `244-wyniki`, `245-listy` | karty po ruchu żetonu, wyniki ataku, podświetlenia na liście akcji | MG |
| `246-wydanie` | rzeczy sprawdzone przed wydaniem 0.14.0, śmierć postaci, obszary Emanacji | MG, Gracz |
| `250-lista`, `252-poprawki`, `253-heroizm` | Osaczenie, nastawienie żetonów, Kość Heroizmu po nieudanym czarze | MG, Gracz |
| `260-odskok` | przycisk „Odskok” na kartach ataków obszarowych: Rozładowanie Gniewu na wilku, czar, Petarda, Zionięcie, Garłacz | MG, Gracz |
| `270-okazje` | Atak Okazyjny za Przeładowanie i za krytyczną porażkę | MG, Gracz |
| `280-okrzyki-bestii` | okrzyki bestii kośćmi Ataku, Rozpraszający Krzyk Gryfa i „Brudne Sztuczki” na karcie bestii | MG, Gracz |
| `285-kaplan` | karta „Wezwania trwają” Kapłana i Zmrożenie, które rośnie najwyżej do 3 | MG, Gracz |
| `290-obszary-arkana` | obszary Arkanów: kształty jak na stronie, „Nałóż” z położonego obszaru, „System nakłada sam”, Formuły Bryzara i Mokoszy, starsze kopie słów, gracz bez prawa tworzenia obszarów | MG, Gracz |
| `295-obszary-emanacje` | obszary Dzikiej Magii: rozmiar bez Przesyceń i z jednym (Popiół, Żar, Kurz, Dzikie Cięcie), Pieśń tylko dla sojuszników, „System nakłada sam” przy obrażeniach | MG, Gracz |
| `300-uwagi-014` | lewy i prawy klik na A i R, Bieg za Akcję, numery żetonów, znak Reakcji i jego ustawienie, wynik wpisany ręcznie, podmiana celu, „Zaskoczony”, Taniec Ostrzy, kości z Pocisku, odnośniki w wymaganiach | MG, Gracz |
| `310-okno-wykup` | lista akcji Okna z wynikami, „Powtórz”, poprzednie Okna, zebrane zniżki, wykup z czatu i z karty, cofanie; bez mapy (`BEZMAPY=1`) | MG, Gracz |
| `320-wygoda` | klik w wiersz okna testu, pozycje bez pola liczby, „Skąd te obrażenia”, rozwijane wpisy PD, Celowanie bestii, przeciąganie do schowka | MG, Gracz |
| `321-reakcje` | Brudne Sztuczki postaci i bestii, Unieruchomienie z broni, liczenie Reakcji Bojowych od ostatniego ataku, Falująca Zasłona | MG, Gracz |
| `322-zasady` | zasady zmienione na stronie: Uraza z Obelgi, dwa takie same Okrzyki, znaczniki Inspiracji i Osłabienia, Przerażenie, Oprawca, Wieczny Sztandar, Specjalizacja w Broni Uniwersalnej, Kołczan | MG, Gracz |
| `323-tworzenie` | darmowe atuty Szlachty i Mieszczanina, Trening Magiczny z zaklęciami, atrybuty z atutów, Krąg Żywiołów, drugie Pochodzenie Mieszańca, tryby limitów i przepadające PD, bez mapy | MG, Gracz |
| `324-odswiezanie` | „Odśwież z kompendium”: świeże wpisy bez różnic, stara postać z rzeczami z 0.16 (`dane/tresc-016.json`), zmiany gracza i MG, początek gry, bestia, żeton, wszystkie karty naraz, bez mapy | MG, Gracz |
| `324-wyzwolenie` | Zaskoczony z Reakcją i bez niej, Ruch przy Zmrożeniu i Powaleniu, Wyzwolenie Hartem, Zwinnością i Percepcją z zapisaną Trudnością, okno wyboru przy kilku trzymających, cofanie | MG, Gracz |
| `325-ekwipunek` | zakładka Ekwipunek: limit miejsc i „Ponad limit”, plecak, Pas Stalomiota i Pas Alchemika, Dobycie za Reakcję i z Shiftem, strzał z Kołczanu i oddanie pocisku, „Rozpakuj”, wygląd zakładki | MG, Gracz |
| `326-rzucona-bron` | rzut i „utkwiła w”, „Podnieś” z obrażeniami i Krwawieniem, cofanie, pudło, cios, Kość Heroizmu, Odruch Obronny, Odebranie, wybór broni z listy akcji, Skrzydła, „Zwróć” przy pełnych miejscach, broń z kilkoma sztukami, podwójny klik, wygląd; z `BEZMAPY=1` tylko rzut bez mapy | MG, Gracz |
| `327-uwagi-017` | „Liczba Wzmocnień” ze strzałkami w oknie rzutu, koszt i powód wykupionego poziomu, akcje bestii według Intelektu, notatki MG, własny pakiet, wygląd | MG, Gracz |
| `328-zasady-walki` | ostrzeżenie o drugim ataku tą samą bronią, Paraliż, Szał i Przerażenie, suma obrażeń w jednej pozycji, ikony bestii | MG, Gracz |
| `297-obszary-ksztalty` | Trójząb, Gwiazda, Błyskawica, Dłoń Bryzara, obszary iluzji, Emanacje z kilku części (Szpony Śmierci, Pęknięcie, Odpady, Moczary), kształty na heksach i bez siatki, pola obszaru w oknie przedmiotu; cały trwa ponad 15 minut, więc uruchamiaj po kilka kroków i na końcu „sprzątanie” | MG, Gracz |

Pomocniki: `lib.mjs` (logowanie, kości, czat), `pom.mjs` (menu prawego przycisku, czekanie na stan), `pomoc-*.mjs`
i `160-przygotuj.mjs` (postacie i sceny kolejnych grup zestawów), `straznik.mjs`, `zwiad.mjs`.

## Jak pisać nowy zestaw

Zacznij od kopii `250-lista.mjs` (MG i Gracz) albo `110-warianty.mjs` (samo konto MG). Daj postaciom i scenie własny
przedrostek, np. „T30 ”, żeby zestawy sobie nie przeszkadzały.

**Czekanie**
- Czekaj na stan (`az(() => …)`), nie na czas. Stałe pauzy albo spowalniają zestaw, albo zawodzą na wolniejszym komputerze.
- Nie zwracaj z `evaluate` obietnicy `rzutObrony` ani `testUmiejetnosci`: czeka na zamknięcie okna i wiesza zestaw.
- Po zmianie sceny czekaj na `canvas.ready`. Po odtworzeniu żetonów powtarzaj wskazywanie celów, aż `game.user.targets`
  ma nowe żetony.

**Kości**
- `kosci(strona, [6, 5, 1])` ustawia kolejne wyniki. Atak najpierw rzuca na miejsce trafienia, więc pierwsza liczba idzie tam.
- `ile(n)` z `pomoc-160.mjs` daje dokładnie `n` sukcesów.

**Okna i czat**
- Okno testu ma klasę `.eleora-okno-testu` i też jest oknem dialogowym, więc pytania wybieraj przez
  `.application.dialog:not(.eleora-okno-testu)`. Okna „Podróż” i czasu wolnego też mają tę klasę.
- Treść zwiniętych `<details>` czytaj przez `textContent`, nie `innerText`.
- „Zadaj obrażenia” i „Nałóż” widzi właściciel celu, czyli przy BN-ach MG.
- Przed kliknięciem w mapę zamknij karty postaci, bo ją zasłaniają.
- Zanim zaczniesz kłaść obszar, ustaw kursor na środku mapy. Przy krawędzi okna Foundry samo przewija mapę i klik wypada poza ekranem.

**Mapa i walka**
- Każde konto działa w osobnej przeglądarce. Przy kilku kontach w jednej karty padają.
- Bez mapy Foundry nie daje graczowi bieżącej walki (`game.combat`).
- Efekty BN-ów są na aktorze żetonu (`token.actor`), nie na aktorze z listy.
- Żetony stawiaj przez `canvas.tokens._onDropActorData`, gdy mają dostać numery.
- Obszar w Foundry v14 mierz z `region.polygons`.

**Wygląd**
- Kontrast mierz na `.message-content`, nie na całej wiadomości, i czytaj też kolory gradientów. Bez tego wychodzą
  fałszywie niskie wyniki. Nagłówek wiadomości ma niski kontrast z winy samego Foundry.

**Błędy w konsoli, które robi samo Foundry** (zestaw liczy je jako niezaliczone sprawdzenie konsoli)**:** `CombatTracker._onRender … 'turn' in undefined`, `createScrollingText`,
`PreciseText.destroy`.
