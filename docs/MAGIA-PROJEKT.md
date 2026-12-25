# Projekt: magia w obecnym kształcie ze strony

Według tego projektu kolejni wykonawcy budują etap 5 z `docs/PODRECZNIK-PLAN.md`. Opisuje zasady ze strony
https://talesofeleora.com/postac/ (rozdział „Magia” oraz archetypy Mag, Kapłan, Guślarz i Czarownik), przedmioty
każdej formy magii, ich pliki w `content/`, sekcje na karcie postaci, przebieg rzucania, liczby do łatwej zmiany,
podział pracy na partie, pytania do autora zasad i wybory do decyzji użytkownika.

Decyzje użytkownika, na których stoi projekt, są w `docs/PODRECZNIK-PLAN.md` („Decyzje użytkownika”). Najważniejsze:
magia według obecnej strony; zapowiedzianych zmian autora nie wprowadzamy, ale ich liczby są w jednym miejscu
w `module/config.mjs`; każda forma magii to przedmioty, ale ma na karcie własną sekcję i własny przebieg; przedmiot
`zaklecie` zostaje jako proste zaklęcie bez formuły; obszary zaklęć podpinamy w partii 5.5 do gotowego
narzędzia obszarów (`module/walka/obszary.mjs`), a do tego czasu efekty nakłada się przyciskiem „Nałóż” na zaznaczone żetony; system śledzi, nie blokuje.

## 1. Co mówi strona

### Wspólne zasady

- **Inkantacja** to każda akcja czarowania; każda forma ma inne akcje Inkantacji.
- **Koncentracja**: „Zdolność do Koncentracji jest równa atrybutowi Woli danej postaci” (plus zdolności i archetyp).
  - „Każda punkt Koncentracji zwiększa Moc magiczną inkantującego – każdy ujemny punkt Koncentracji ją zmniejsza
    o jeden.”
  - „Moment w którym Gracz rozpoczyna pierwszą akcję Inkantacji, jest momentem od którego zaczyna się odliczanie
    skupienia. Po każdej akcji (bądź reakcji) inkantacji odejmij jeden punkt swojej Koncentracji.”
  - „W turze której nie inkantujesz, twoja Koncentracja spada o 1. Jeśli twoja koncentracja spadła poniżej 0 a w ciągu
    tury nie wykonałeś żadnej akcji Inkantacji – zaklęcie jest automatycznie zrywane. Po rzuceniu, bądź zerwaniu
    zaklęcia Koncentracja wraca do pierwotnego poziomu.”
- **Zerwanie zaklęcia** ma trzy powody:
  1. nieudana Inkantacja (za mało sukcesów) zrywa zaklęcie od razu, „za wyjątkiem zaklęć magii Arkanicznej”;
  2. Koncentracja poniżej 0 i brak Inkantacji w turze: zerwanie „na końcu tury gracza”;
  3. zła kolejność słów w formule (Mag) albo nowa Inwokacja w trakcie Litanii (Kapłan): zerwanie od razu. Dwie
     Intencje jedna po drugiej w Podstawowej Formule: „poprzednie zaklęcie zostanie zerwane, a nowa Intencja zostanie
     wypowiedziana w nowej Formule”.
- **Skutek Zerwania**: Święta Magia: Świętokradztwo, 1 punkt Zmęczenia; Arkana: „3 punkty nieuniknionych Obrażeń
  Fizycznych”; Magia Emocji: Wybuch Mocy.
- **Rodzaje zaklęć**: Destrukcji (zadają obrażenia), Iluzji (najpierw test Percepcji o Trudności równej poziomowi,
  potem test Hartu; każdy sukces obniża Trudność), Kinetyczne (Wymuszone Poruszanie), Umysłu (Trudność Wyzwolenia
  równa poziomowi, każdy sukces obniża ją o 1, „Zaklęcie trwa do momentu wyzwolenia”), Wpływu (natychmiast albo
  jedną rundę), Formy (bez działania, nie do Specjalizacji). Strona używa też rodzajów Kontroli, Wzrostu i Światła.
- **Magiczne Leczenie**: zdrowie leczone magią dolicza się do sumy Magicznego Leczenia; gdy suma osiągnie Zdrowie,
  magia już nie leczy (pole `system.zdrowie.magia` już jest).

### Arkana (Magia Arkanów)

- Mag wybiera jedną ze znanych Formuł i według niej dobiera po kolei Słowa Mocy. „Każde Słowo Magii jest osobną
  inkantacją”; „Trudnością inkantacji danego Słowa Mocy to jego Poziom”.
- Nieudany test słowa: „otrzymuje tyle obrażeń ile sukcesów brakowało mu by go zdać, a następnie Słowo Mocy i tak
  zostaje aktywowane”. Gdy postać ma za mało Zdrowia, resztę obrażeń dostaje najbliższa żywa istota.
- **Wzmocnienie**: „Przed każdą inkantacją zaklęcia, możesz zadeklarować ile razy chcesz je wzmocnić. Każde
  wzmocnienie zwiększa trudność inkantacji o Poziom zaklęcia.” Każde słowo opisuje, co daje jego Wzmocnienie.
- **Nauka**: 5 PD za słowo, Intelekt co najmniej równy poziomowi słowa.
- **Formuła** musi mieć co najmniej Intencję (jaki efekt), Projekcję (jaki kształt) i Alokację (gdzie). Mag
  zaczyna z Podstawową Formułą „Intencja > Projekcja > Alokacja”; inne formuły dają typy (bractwa). Zapis „(+)” na
  stronie znaczy, że to miejsce można wypełnić wiele razy.
- **Wolne Słowa** (Słowa Formuły, Żywiołów, Kontroli, Rozkazu, Zaklinania, Wizji, Rozrostu) nie zajmują miejsca
  w budowie formuły; każde ma w opisie, kiedy wolno go użyć (np. Otwarcie tylko jako pierwsze, Poszerzenie zaraz po
  Projekcji, Żywioły przed Projekcją, Podtrzymanie i Multiplikacja po Alokacji w tej samej turze). **Zamknięcie**
  „pozwala na zamknięcie formuły w dowolnym miejscu”. Słowa Rozkazu „nie są częścią formuły”.
- **Alokacje**: Na Kogoś ma „Trudność: Test Sporny przeciw Obronie Celu” i jest Atakiem Dystansowym; przy Na Kogoś
  i Na Miejsce każdy brakujący sukces znosi zaklęcie o 1 metr w kierunku z rzutu 1k8 (1 to północ, dalej zgodnie
  z zegarem). Wzmocnienie Alokacji wzmacnia inne słowa (Na Siebie i Na Miejsce: pierwszą Projekcję, Na Kogoś:
  wszystkie Intencje, Na Imię: wszystkie pozostałe słowa).

Formuły na stronie (10):

| Formuła | Kto ją ma | Budowa ze strony | Kiedy się kończy | Kiedy działają efekty |
|---|---|---|---|---|
| Podstawowa | Mag (archetyp) | Intencja > Projekcja > Alokacja | po Alokacji | na końcu |
| Wolna | Wolni Magowie, poziom 5 | Intencja (+) > Projekcja > Alokacja (+) | Słowem Zamknięcia | po każdej Alokacji |
| Mokoszy | Błękitne Czarodziejki, 3 | Intencja > Alokacja > Projekcja (+) > Zamknięcie | Zamknięciem | po każdej Projekcji |
| Rarogona | Biali Magowie, 3 | Intencja (+) > Projekcja > Alokacja | „Alokacja zamyka formułę” | na końcu |
| Welesa | Brązowi Magowie, 1 | Alokacja > Przemiana > Słowo Transformacji (+) > Słowo Zamknięcia | Zamknięciem albo Zerwaniem | po każdym Słowie Transformacji |
| Zaklinająca | Fioletowi Magowie, 1 | Intencja > Alokacja Na Dłoń | po Na Dłoń | na końcu (zaklęcie zostaje na dłoni do końca tury) |
| Bryzara | Granatowi Magowie, 3 | Projekcja > Intencja > Alokacja (+) > Zamknięcie | Zamknięciem albo Zerwaniem | po każdej Alokacji |
| Pętająca | Karmazynowi Magowie, 3 | Projekcja > Alokacja > Intencja (+) > Zamknięcie | Zamknięciem, Zerwaniem, utratą przytomności albo Wyzwoleniem ostatniego spętanego | po każdej Intencji |
| Pusta | Szarzy Magowie, 1 | Projekcja > Alokacja | „można przerwać w dowolnym miejscu” | na końcu |
| Dziewanny | Zieloni Magowie, 1 | Alokacja > Nasycenie > Wzrost (+) > Zamknięcie | Zamknięciem | „Efekt każdego słowa Wzrostu następuje natychmiast po jego wypowiedzeniu” |

Ograniczenia formuł (bez powtórzenia tej samej Intencji, tylko Łańcuch i Pole Łańcuchów w Pętającej, wspólny punkt
zaczepienia w Mokoszy) zostają w opisie formuły.

Słowa Mocy: na stronie jest 158 słów do wprowadzenia i 3 w części „Inne do usunięcia!”. Każde ma Poziom, opis efektu
i prawie każde opis Wzmocnienia. Trudność to poziom, poza Na Kogoś (test sporny) i Chwytem (Poziom 2, „Trudność: 6”).

| Grupa | Rodzaj słowa | Liczba |
|---|---|---|
| Intencje Destrukcji, Kinetyczne, Umysłu | Intencja | 12 + 14 + 14 |
| Intencje z opisów typów: Przemiana (Brązowi), Chwyt (Granatowi), Nasycenie (Zieloni) | Intencja | 3 |
| Projekcje Formy (z Dłonią Bryzara), Iluzji, Pętające | Projekcja | 13 + 17 + 6 |
| Projekcje Transformacji, Słowa Wzrostu (Konarów, Rozkwitu, Nastii) | Projekcja | 19 + 19 |
| Słowa Formuły (z Zamknięciem), Żywiołów, Kontroli, Rozkazu, Zaklinania, Wizji, Rozrostu | Wolne Słowo | 9 + 4 + 8 + 7 + 4 + 1 + 2 |
| Słowa Alokacji | Alokacja | 6 |
| „Inne do usunięcia!”: Zasklepienie, Własna Dłoń, Leczenie | Intencja | 3 (pytanie do autora) |

Bez opisu Wzmocnienia są Zamknięcie i Wodne Oko; Chitynowy Pancerz ma pusty opis Wzmocnienia. Cztery nazwy
powtarzają się w różnych grupach: Cięcie, Trzaśnięcie, Wygaszenie, Ściana.

### Wiara (Święta Magia: Kapłan i Guślarz)

- **Litania** = Inwokacja (obszar działania) > trzy Wezwania > Doksologia (uroczyste zamknięcie).
- **Kapłan** trzyma kolejność Wezwań; „efekty ich wezwań są ponawiane na początku każdej tury, aż do momentu
  wypowiedzenia Doksologii”, w podstawowej formie, bez Wzmocnień; „Kapłan nie może skończyć Inkantacji inaczej niż za
  pomocą Doksologii”. **Guślarz** nie musi trzymać kolejności („wciąż trzy ostatnie muszą składać się na odpowiednią
  litanie”) i ma akcję Wywołanie (poziom 1): zamyka Inkantację, „jej trudność jest równa liczbie Wezwań”, ponawia
  każde Wezwanie w podstawowej formie.
- **Inwokacja** sama nie daje efektu, ale pozwala inkantować Wezwania. Podstawowa Inwokacja: Poziom 2, Trudność 2,
  aura na polach sąsiadujących, Wzmocnienie +1 metr obszaru. Każdy Kapłan i Guślarz zaczyna z Podstawową Inwokacją.
- **Wezwania**: Błogosławieństwa i Przekleństwa, „nie możesz dwa razy inkantować tego samego wezwania”, „Efekty
  inkantacji Wezwania utrzymują się zawsze jedną rundę”. Nauka: 5 PD, Charyzma co najmniej równa poziomowi.
- **Doksologia**: „Trudność Doksologii to zawsze 3”; nauka: znajomość wszystkich Wezwań Litanii i 5 PD.
- **Wzmocnienia**: „Wszystkie inkantacje Magii Wiary zostają automatycznie wzmocnione gdy czarujący wyrzuci ilość
  sukcesów będącą wielokrotnością poziomu zaklęcia.” Wzmocnienie nie podnosi Trudności.
- **Świętokradztwo**: „zawsze gdy twoja inkantacja nie powiedzie się, twoje zaklęcie zostaje Zerwane, a ty
  otrzymujesz jeden punkt zmęczenia”.

Pozycje na stronie: 5 Inwokacji (Podstawowa w rozdziale magii; Obronna u Kapelana, Bojowa u Paladyna, Szepty
u Szeptuna, Muzyka Liry u Lirnika), 60 Wezwań (30 Błogosławieństw i 30 Przekleństw, po 5 na każdy poziom od 1 do 6;
każde ma Poziom, efekt i Wzmocnienie, Trudności strona nie podaje) i 60 Litanii (30 Uświęceń i 30 Klątw; poziom
Litanii to poziom jej najwyższego Wezwania; każda ma trzy Wezwania w kolejności i efekt Doksologii). Trzy Litanie
nie mają nazwy, trzy nazwy się powtarzają, a jedna Litania ma błąd w nazwie Wezwania (szczegóły w pytaniach).

### Dzika Magia i Emanacje (Czarownik)

- **Skupienie** (akcja Inkantacji): wybór emocji i test Magii; „za każde sukces w tym teście skupiasz 1 punkt Mocy”.
  Sukcesy kolejnych Skupień się sumują.
- **Wyładowanie** (akcja Inkantacji): „trudność testu Wyładowania jest równa Poziomowi skupionej Mocy. Poziom Mocy
  określa Poziom Emanacji który możesz wyzwolić.” Brak Emanacji na tym poziomie albo nieudany test: Wybuch Mocy.
  „Każde przebicie w tym teście powoduje Przesycenie zaklęcia.”
- **Emanacje** gracz przypisuje do poziomów Mocy (Lista Emanacji). Wzmocnienie: przypisanie do wyższego poziomu
  Mocy, najwyżej do poziomu Intuicji; zmiana przypisania raz dziennie, w czasie odpoczynku. Nauka: 5 PD, Intuicja co
  najmniej równa poziomowi.
- Emocje podstawowe: Gniew, Smutek, Strach, Radość. Złożone powstają z sąsiednich: Wstręt (Gniew i Smutek),
  Zwątpienie (Smutek i Strach), Oddanie (Strach i Radość), Entuzjazm (Radość i Gniew). Każda złożona Emanacja ma
  wymagania w punktach obu emocji, np. „1 Smutku, 1 Gniewu”.
- **Wybuch Mocy**: rzut 1k6 w tabeli emocji (Gniew, Radość, Smutek, Strach, po 6 wyników); siła zależy od
  Skumulowanej Mocy. Wynik VI to „Wybrany Wybuch”.
- Reakcje Czarownika: Rozładowanie (poziom 1: 2 punkty Mocy, efekt zależny od emocji; poziom 4: do 4, poziom 8: do
  6), Oczyszczenie (poziom 5: cała Moc jednej emocji znika). „Mieszanka Emocji” (poziom 2) pozwala skupiać kilka
  emocji naraz; inkantacja trwa, dopóki zostaje jakakolwiek Moc.

Pozycje na stronie: 131 Emanacji (Gniew 16, Smutek 18, Strach 18, Radość 18 na poziomach 1–6; Wstręt 16, Zwątpienie
15, Oddanie 15, Entuzjazm 15 na poziomach 2–6). Każda ma Rodzaj, Poziom i efekt; 24 nie mają opisu Wzmocnienia, 26
nie mają Przesycenia (20 ma zamiast niego „Podniesienie”), a 17 ma Poziom inny niż poziom części, w której stoi.
Tabele Wybuchu Mocy: 4 emocje po 6 wyników.

### Bard (typ Czarownika)

- „Możesz inkantować za pomocą Występów. Możesz dodać bonus wynikający z Instrumentu do swojej Koncentracji.”
- „Pieśni Barda to specjalne akcje inkantacji działające jak akcja Skupienia Mocy. Aby inkantować Pieśń Barda,
  wykonaj test Występów o trudności danej Pieśni – za każde Przebicie trudności otrzymujesz Wzmocnienie.”
- 12 Pieśni: każda ma Trudność (2–5), mówi, ile poziomów których emocji skupia, i co daje każde Wzmocnienie (ruch,
  Obrona, Atak sojuszników w 3 metrach, kolejny poziom emocji, Odsłonięcie przeciwników). Bard poznaje pieśni na
  poziomach 2, 4 i 8.

## 2. Formy magii w systemie

### Wspólne dla wszystkich form

- **Test Magii** to pula Mocy z `module/walka/magia.mjs` (`wierszeZaklecia`) w zwykłym oknie testu.
- **Stan inkantacji** na postaci (nowe pola w `system.magia`, model w `module/data/actor.mjs`):
  - `inkantacja`: `forma` (`""` = nic nie trwa, `arkana`, `wiara`, `emocje`, `proste`), `zrodlo` (id formuły albo
    Inwokacji), `nazwa`, `kroki` (lista: `przedmiot`, `nazwa`, `rodzaj`, `miejsce`, `wzmocnienia`, `sukcesy`,
    `trudnosc`, `udany`, `wiadomosc`), `wTurze` (czy w tej turze postaci była Inkantacja), `karta` (ile kroków objęła
    ostatnia karta efektów);
  - `emocje`: `gniew`, `smutek`, `strach`, `radosc` (Skupiona Moc, liczby od 0).

  Nowe pola mają wartości początkowe, więc istniejące postacie nie potrzebują `migrateData`.
- **Każda Inkantacja** ma dwa przyciski, A (akcja) i R (reakcja), jak przy ataku. System nie sprawdza, czy zdolność
  pozwala inkantować w reakcji. Inkantacja odejmuje Akcję albo Reakcję i punkt Koncentracji (poza Magicznymi Gestami
  i zaznaczonym „Zachowaj Koncentrację”), ustawia `wTurze` i dopisuje krok.
- **Nowa Inkantacja innego zaklęcia**, gdy coś trwa: okno ostrzega, a po rzucie poprzednie zaklęcie jest zerwane
  (zasada z Arkanów i Wiary, przyjęta dla wszystkich form).
- **Efekty nakładane**: każdy przedmiot magii ma pole `czasowy` jak atut (rodzaje efektów z `EFEKTY_ATUTOW`, stany,
  `rosnie`). Dochodzą dwie rzeczy, wspólne dla wszystkich przedmiotów z `czasowy`:
  - `czasowy.obrazenia`: lista `{ typ, wartosc, rosnie, nieuniknione }`; `typ` z `TYPY_OBRAZEN` albo `leczenie`.
    „Nałóż” zadaje je przez `aktor.zadajObrazenia` (Pancerz i Odporność działają, chyba że `nieuniknione`), a leczenie
    dolicza do Magicznego Leczenia;
  - `razy` w danych ramki „Nałóż”: ile razy rośnie część z `rosnie`, zapisane przy rzucie (Wzmocnienia danego słowa,
    Wzmocnienia z sukcesów Wiary, przebicia Pieśni). Pole „Ile razy” przy ramce jest wtedy wypełnione tą liczbą
    i można ją poprawić (darmowe Wzmocnienia). Dziś liczbę bierze `ileRazy` z całej karty
    (`module/rules/efekty-czasowe.mjs`), a jedna karta efektów formuły ma wiele słów z różnymi Wzmocnieniami.
- **Cele**: jak dziś, żetony zaznaczone w chwili rzutu, a gdy ich nie było, przyciski „Nałóż na siebie” i „na
  zaznaczone”. Obszary zaklęć: partia 5.5, przyciskiem „Połóż obszar” (`daneObszaruKarty` w `module/walka/obszary.mjs`).
- **Karta efektów** (formuła Arkanów, Litania, Wywołanie, Wyładowanie) to osobna wiadomość bez rzutu, z kilkoma
  ramkami „Nałóż” (lista `nakladanie`), po jednej na słowo, Wezwanie albo Emanację.

### Arkana

**Przedmiot `slowo`** (Słowo Mocy), `module/data/items.mjs`:

| Pole | Co znaczy |
|---|---|
| `opis` | tekst ze strony, z opisem Wzmocnienia |
| `grupa` | klucz grupy z `GRUPY_SLOW` w `module/config.mjs` (np. `intencje-destrukcji`, `slowa-wzrostu`, `slowa-alokacji`); z grupy wynika rodzaj słowa (`intencja`, `projekcja`, `alokacja`, `wolne`) i folder w kompendium |
| `rodzajZaklecia` | `destrukcji`, `iluzji`, `kinetyczne`, `umyslu`, `wplywu`, `formy`, `kontroli`, `wzrostu`, `swiatla` (`RODZAJE_ZAKLEC`); dla Specjalizacji Magicznej i zdolności liczących rodzaje |
| `poziom` | Poziom ze strony |
| `trudnosc` | Trudność; w pliku można pominąć, wtedy równa poziomowi |
| `spor` | `obrona` dla Na Kogoś: test sporny przeciw Obronie celu |
| `odchylenie` | tak/nie: brakujące sukcesy znoszą zaklęcie (Na Kogoś, Na Miejsce) |
| `pozaFormula` | tak/nie: słowo inkantowane bez formuły (Słowa Rozkazu) |
| `wymagania` | tekst, np. „Typ – Granatowy Mag” |
| `czasowy` | efekt słowa: efekty, stany, `obrazenia`, z `rosnie` za każde Wzmocnienie |

**Przedmiot `formula`**:

| Pole | Co znaczy |
|---|---|
| `opis`, `wymagania` | tekst ze strony, ograniczenia formuły |
| `budowa` | zapis ze strony, np. „Projekcja > Alokacja > Intencja (+) > Zamknięcie”; plik i import trzymają tylko ten zapis |
| `miejsca` | wyliczane z `budowa` przy wczytaniu przedmiotu (`parsujBudowe` w `module/rules/arkana.mjs`), niezapisywane; lista `{ rodzaj, grupa, slowo, wiele }`: rodzaj słowa, opcjonalnie tylko jedna grupa (Słowo Transformacji, Wzrost), opcjonalnie jedno stałe słowo (Przemiana, Nasycenie, Na Dłoń), „(+)” jako `wiele` |
| `wyzwala` | po słowie jakiego rodzaju powstaje karta efektów: `alokacja`, `projekcja`, `intencja`; puste: rodzaj ostatniego miejsca z „(+)” po pierwszej Alokacji, a bez takiego miejsca `alokacja` (`wyzwalaZBudowy`); karta powstaje dopiero, gdy formuła ma już Alokację |
| `przerwanie` | tak/nie: formułę wolno skończyć w dowolnym miejscu bez Zerwania (Pusta) |

Formuła kończy się, gdy postać wypełni ostatnie miejsce, które nie ma „(+)”, albo wypowie Zamknięcie. Budowa kończąca
się Zamknięciem wymaga Zamknięcia. Wartości `wyzwala` dla formuł ze strony: Mokoszy i Dziewanny `projekcja`,
Pętająca `intencja`, Welesa `projekcja` (Słowa Transformacji to Projekcje), pozostałe `alokacja`; wszystkie wynikają
z budowy, więc pliki formuł ze strony nie mają pola `wyzwala`. Zamknięcie system rozpoznaje po nazwie słowa.
W kroku Inkantacji (`inkantacja.kroki[].miejsce`) miejsce jest liczone od 1, a 0 oznacza Wolne Słowo poza budową.

**Pliki w `content/`**: `content/arkana/<grupa>/<nazwa>.md`, z folderami: `formuly`, `intencje-destrukcji`,
`intencje-kinetyczne`, `intencje-umyslu`, `intencje-bractw` (Przemiana, Chwyt, Nasycenie), `projekcje-formy`,
`projekcje-iluzji`, `projekcje-petajace`, `projekcje-transformacji`, `slowa-wzrostu`, `slowa-formuly`,
`slowa-zywiolow`, `slowa-kontroli`, `slowa-rozkazu`, `slowa-zaklinania`, `slowa-wizji`, `slowa-rozrostu`,
`slowa-alokacji`. Grupę bierze budowanie z folderu (jak rodzaj receptury), więc w pliku jej nie ma.

```yaml
---
typ: slowo
nazwa: Uderzenie
rodzajZaklecia: destrukcji
poziom: 1
czasowy:
  obrazenia:
    - typ: obuchowe
      wartosc: 2
    - typ: obuchowe
      wartosc: 1
      rosnie: true
---
To słowo mocy zadaje 2 punkt obrażeń Ogłuszających wszystkim istotom znajdującym się w obszarze zaklęcia. …

**Wzmocnienie:** Każde wzmocnienie zwiększa zadawane obrażenia o 1.

*W Foundry: „Nałóż” zadaje obrażenia zaznaczonym celom; Oszołomienie od 5 obrażeń nakłada gracz.*
```

```yaml
---
typ: formula
nazwa: Formuła Mokoszy
wymagania: Typ – Błękitne Czarodziejki, poziom 3
budowa: "Intencja > Alokacja > Projekcja (+) > Zamknięcie"
---
```

**Kompendium**: nowe `arkana` („Arkana: Słowa Mocy i Formuły”) w module `core/` (`core/module.json`), foldery
według grup. Istniejących kompendiów nie przenosimy; `zaklecia` zostaje.

**Sekcja „Arkana” na karcie** (panel Magia na zakładce Bitwa):
- „Formuły”: wiersz na formułę z budową jako rzędem okienek („Intencja › Projekcja › Alokacja”) i przyciskiem
  „Zacznij”. Gdy formuła trwa, okienka pokazują wypowiedziane słowa (nazwa, Wzmocnienia, udane albo nie), następne
  miejsce jest wyróżnione, a obok są przyciski „Zakończ” (gdy formułę wolno już skończyć albo ma `przerwanie`)
  i „Zerwij”.
- „Słowa Mocy”: lista według rodzaju (Intencje, Projekcje, Alokacje, Wolne Słowa), w wierszu nazwa, grupa, Poziom,
  Trudność i przyciski A i R. Słowa, które nie pasują do następnego miejsca trwającej formuły, są wyszarzone, ale
  działają. „+” otwiera wybór z kompendium.

**Przebieg rzucania**:
1. Gracz klika „Zacznij” przy formule albo A/R przy słowie. Gdy nic nie trwa, kliknięcie słowa pyta o formułę
   (domyślnie ostatnio użyta). Słowo z `pozaFormula` inkantuje się bez formuły.
2. Okno testu: pula Mocy, Trudność słowa, pole Wzmocnień, które przelicza Trudność (`trudnoscZaklecia`). Na Kogoś
   idzie jako test sporny z zaznaczonym celem (cel rzuca Obronę, jak przy ataku).
3. Po rzucie: −1 Akcji albo Reakcji, −1 Koncentracji, krok dopisany do `inkantacja.kroki`. Karta czatu: słowo,
   miejsce w formule („2/3: Projekcja”), wynik. Przy porażce karta mówi „Brakuje N sukcesów: N obrażeń, słowo
   działa” i ma przycisk „Przyjmij obrażenia” z polem liczby (Wygaszenie zmniejsza tę liczbę). Przy `odchylenie`
   karta pokazuje odchylenie w metrach i kierunek z 1k8.
4. Słowo poza kolejnością: okno ostrzega przed rzutem. Po rzucie karta mówi o Zerwaniu i ma przycisk skutku
   (3 nieuniknione Fizyczne). Gdy słowo pasuje do pierwszego miejsca formuły, zaczyna nową formułę.
5. Po słowie rodzaju z `wyzwala` (gdy formuła ma już Alokację) powstaje karta efektów: wszystkie słowa tej formuły
   dotąd, z Wzmocnieniami i ramką „Nałóż” przy każdym, które ma `czasowy`. Słowa nowe od poprzedniej karty są
   wyróżnione. Pole „Ile razy” przy słowie ma jego Wzmocnienia; darmowe Wzmocnienia (z Alokacji, Wzmocnienia,
   Powtórzenia, Rozszarpania) gracz dopisuje w tym polu.
6. Koniec formuły (ostatnie miejsce bez „(+)”, Zamknięcie, „Zakończ” przy `przerwanie`): stan inkantacji czyszczony,
   Koncentracja wraca do wyjściowej, czat pisze, że zaklęcie się skończyło. Zamknięcie przed Alokacją kończy formułę
   bez efektów i bez Zerwania.

**System liczy**: Trudność ze Wzmocnieniami, kolejność miejsc w formule, Koncentrację i Akcje, obrażenia za porażkę
i skutek Zerwania (przyciskiem), odchylenie i kierunek, efekty i obrażenia słów przez „Nałóż”. **Gracz**: kształt
i miejsce zaklęcia na mapie, cele, darmowe Wzmocnienia z innych słów, warunki w opisach (np. „co najmniej 5
obrażeń”), położenie Wolnych Słów zgodnie z ich opisem, Iluzje, przesunięcia, Konary.

### Wiara

**Przedmiot `modlitwa`** (Inwokacja albo Wezwanie):

| Pole | Co znaczy |
|---|---|
| `rodzajModlitwy` | `inwokacja`, `blogoslawienstwo`, `przeklenstwo` (z folderu) |
| `rodzajZaklecia` | jak w słowie (strona podaje głównie „Zaklęcie Światła”) |
| `poziom`, `trudnosc` | Poziom ze strony; Trudność podana przy Inwokacjach (2), w pozostałych równa poziomowi |
| `wymagania` | tekst |
| `czasowy` | efekt Wezwania na jedną rundę (`tury: 1`, `koniec: nastepnaTuraUzywajacego`, domyślny dla tego typu); przy Inwokacji efekt aury, jeśli jest (Inwokacja Obronna: Obrona +1 za Wzmocnienie) |

**Przedmiot `litania`**:

| Pole | Co znaczy |
|---|---|
| `rodzajLitanii` | `uswiecenie` albo `klatwa` (z folderu) |
| `poziom` | poziom ze strony |
| `wezwania` | trzy nazwy Wezwań w kolejności ze strony |
| `opis` | tekst Doksologii |
| `czasowy` | efekt Doksologii |

Trudność Doksologii jest jedna dla wszystkich, w `module/config.mjs`.

**Pliki**: `content/wiara/inwokacje/`, `content/wiara/blogoslawienstwa/`, `content/wiara/przeklenstwa/`,
`content/wiara/litanie-uswiecenia/`, `content/wiara/litanie-klatwy/`. **Kompendium**: nowe `wiara` („Wiara:
Inwokacje, Wezwania i Litanie”) w `core/`, foldery jak wyżej.

```yaml
---
typ: modlitwa
nazwa: Ostrze Światła
rodzajZaklecia: swiatla
poziom: 2
czasowy:
  efekty:
    - pula: atak
      wartosc: 1
    - pula: atak
      wartosc: 1
      rosnie: true
---
```

```yaml
---
typ: litania
nazwa: Litania Niepowstrzymanego Wędrowca
poziom: 1
wezwania: [Ukazujący Prawdę, Pokonujący Przeszkody, Bieżący Wśród Błękitu]
---
Dotknięci Doksologią są niewrażliwi na Trudny Teren
```

**Sekcja „Wiara” na karcie**:
- Pasek stanu: „Trwa Litania: Inwokacja X, Wzmocnienia N; Wezwania: a › b › c” i przycisk „Zerwij”.
- „Inwokacje”, „Błogosławieństwa” i „Przekleństwa”: osobne listy z Poziomem, Trudnością i A/R; „+” dodaje modlitwę
  tego rodzaju z kompendium. Wezwanie już wypowiedziane w tej Litanii albo inkantowane bez Inwokacji jest wyszarzone
  i dostaje ostrzeżenie w oknie, ale działa.
- „Litanie”: lista z Wezwaniami (te wypowiedziane zaznaczone) i przyciskiem „Doksologia” (A/R). Litania, do której
  pasują ostatnie Wezwania (u Kapłana w tej kolejności, u Guślarza w dowolnej), jest wyróżniona; przy innej przycisk
  też działa, a okno testu ostrzega.
- U Guślarza ze zdolnością Wywołanie: przycisk „Wywołanie” (A/R).

**Przebieg rzucania**:
1. Inwokacja: test Magii przeciw Trudności Inwokacji. Wzmocnienia liczy system z sukcesów: pełne wielokrotności
   Poziomu minus jedna (`wzmocnieniaWiary`, pytanie 1). Udana: zaczyna Litanię, a pod kartą testu pojawia się
   karta z Wzmocnieniami (i „Nałóż”, gdy Inwokacja ma efekt). Nowa Inwokacja w trakcie Litanii zrywa poprzednią.
2. Wezwanie: test przeciw Trudności Wezwania (bez Trudności w pliku: równa Poziomowi, pytanie 2). Udane: osobna
   karta z „Nałóż” (efekt na rundę, rosnący z Wzmocnieniami). Wezwanie bez Inwokacji też zaczyna Litanię, z
   ostrzeżeniem w oknie.
3. Kapłan: na początku każdej swojej tury czat pokazuje kartę „Wezwania trwają” z „Nałóż” przy każdym wypowiedzianym
   Wezwaniu, w podstawowej formie (bez Wzmocnień). Ten sam efekt nałożony ponownie odnawia się, a nie sumuje.
4. Doksologia: test przeciw Trudności 3. Udana: karta z efektem Doksologii („Nałóż”), koniec Litanii, Koncentracja
   wraca do wyjściowej. Kapłan nie ma przycisku „Zakończ”, tylko „Zerwij”.
5. Wywołanie (Guślarz): Trudność równa liczbie Wezwań; udane daje kartę z „Nałóż” przy każdym Wezwaniu bez Wzmocnień
   i kończy Litanię.
6. Każda nieudana Inkantacja Wiary: Świętokradztwo. Karta mówi o Zerwaniu i ma przycisk „Przyjmij Zmęczenie”
   (1 poziom), stan inkantacji czyszczony, Koncentracja wraca.

Kapłana od Guślarza system rozpoznaje po archetypie na karcie (`FORMY_MAGII.wiara.kolejnosc = "Kapłan"` w
`module/config.mjs`, jak `ARCHETYP_TOWARZYSZY`).

**System liczy**: Wzmocnienia z sukcesów, pasujące Litanie, ponowienie Wezwań Kapłana, Trudność Wywołania,
Świętokradztwo, Koncentrację. **Gracz**: obszar aury i cele (zaznacza żetony), czy Wezwanie działa na niego samego,
warunki z opisów.

### Dzika Magia i Emanacje

**Przedmiot `emanacja`**:

| Pole | Co znaczy |
|---|---|
| `emocja` | `gniew`, `smutek`, `strach`, `radosc`, `wstret`, `zwatpienie`, `oddanie`, `entuzjazm` (z folderu) |
| `wymaganaMoc` | przy złożonych: punkty dwóch emocji, np. `{ smutek: 1, gniew: 1 }` |
| `rodzajZaklecia`, `poziom` | ze strony |
| `przypisanyPoziom` | poziom Mocy, do którego postać ją przypisała (0 = jej poziom); różnica to Wzmocnienia |
| `czasowy` | efekt z `rosnie` za każde Wzmocnienie |

Przesycenie zostaje w opisie; karta podaje liczbę Przesyceń.

**Przedmiot `piesn`** (Pieśń Barda): `trudnosc`, `skupia` (np. `{ radosc: 2 }`), `zaWzmocnienie` (punkty emocji za
każde Wzmocnienie, np. `{ gniew: 1 }`), `czasowy` (efekt z `rosnie` za każde Wzmocnienie, np. Obrona sojuszników +1).
Efekt Pieśni trwa do końca tury, w której ją zaśpiewano (`koniec: turaBiezaca`). Premia Instrumentu do Koncentracji
(Bard z „Muzyką Duszy”): najlepszy noszony przedmiot z kośćmi do Występów albo atut „Pieśniarz”, bez sumowania
(`premiaInstrumentu` w `module/rules/bard.mjs`). „Ciągłość Pieśni” (+2 do testu, gdy poprzednia Inkantacja była tą
samą Pieśnią) i „Mistrzostwo Pieśni” (+2 Wzmocnienia przy udanej) liczy okno Pieśni; liczby w `MAGIA.bard`.

**Tabele Wybuchu Mocy**: cztery tabele losowania Foundry (RollTable, 1k6) zbudowane z
`content/tabele/wybuch-mocy-<emocja>.md`: każdy wynik to nagłówek „## numer – nazwa” z tekstem pod spodem, pole
`emocja` wskazuje tabelę przyciskowi na karcie czatu.

**Pliki**: `content/dzika-magia/<emocja>/` (osiem folderów) i `content/dzika-magia/piesni-barda/`.
**Kompendia**: nowe `dzika-magia` („Dzika Magia: Emanacje i Pieśni”) i `tabele` („Tabele losowania”, typ RollTable)
w `core/`.

```yaml
---
typ: emanacja
nazwa: Izolacja
wymaganaMoc: { smutek: 1, gniew: 1 }
rodzajZaklecia: umyslu
poziom: 2
---
```

**Sekcja „Dzika Magia” na karcie**:
- Cztery liczniki Skupionej Mocy (Gniew, Smutek, Strach, Radość), do poprawienia ręcznie. Przy każdym przycisk
  „Skupienie” (A/R).
- Przycisk „Wyładowanie” i, gdy postać ma te zdolności, „Rozładowanie” i „Oczyszczenie” (reakcje), oraz „Wybuch
  Mocy” (ręczny rzut na tabelę).
- „Lista Emanacji”: poziomy Mocy od 1 do 6, w każdym Emanacje przypisane do niego (nazwa, emocja, poziom, przy
  złożonych wymagania), z wyborem przypisanego poziomu (od poziomu Emanacji do Intuicji). Emanacje, które pasują do
  obecnej Skupionej Mocy, są wyróżnione.
- „Pieśni Barda”, gdy postać je ma: Trudność, co skupia, przyciski A/R.

**Przebieg rzucania**:
1. Skupienie: test Magii bez Trudności, sukcesy dochodzą do Mocy emocji. Karta: „Gniew +3, razem 5”. Gdy postać bez
   Mieszanki Emocji skupia drugą emocję, okno ostrzega.
2. Wyładowanie: okno wyboru Emanacji spośród tych, które pasują do Mocy (podstawowe: Moc tej emocji równa
   przypisanemu poziomowi; złożone: suma obu emocji równa przypisanemu poziomowi i każda co najmniej taka jak
   w `wymaganaMoc`). Test przeciw Trudności równej Mocy. Udany: karta z „Nałóż” (Wzmocnienia = przypisany poziom −
   poziom Emanacji), liczba Przesyceń (przebicia), Moc wyładowanych emocji wraca do 0.
3. Porażka albo brak pasującej Emanacji: Wybuch Mocy. Karta ma przycisk „Rzuć na Wybuch Mocy” (losowanie z tabeli
   emocji, Skumulowana Moc w opisie); Moc tej emocji wraca do 0. Kontrolowany Wybuch (poziom 10): dwa losowania,
   gracz wybiera.
4. Rozładowanie: wybór emocji i liczby punktów (do limitu ze zdolności), karta z efektem emocji (Gniew: „Nałóż”
   obrażenia Ogłuszające, Strach: „Nałóż na siebie” Obronę, Smutek: „Nałóż” Unieruchomienie, Radość: opis ruchu).
   Oczyszczenie zeruje wybraną emocję.
5. Inkantacja trwa, dopóki którakolwiek emocja ma Moc; Koncentracja wraca, gdy wszystkie są na 0.
6. Pieśń Barda: test Magii z Występami zamiast umiejętności magii, przeciw Trudności Pieśni. Udana: Moc emocji rośnie
   o `skupia` i o `zaWzmocnienie` za każde przebicie; karta z „Nałóż” (Wzmocnienia = przebicia). Potem Wyładowanie
   jak wyżej.

**System liczy**: Moc emocji, pasujące Emanacje, Trudność Wyładowania, Wzmocnienia i Przesycenia, losowanie Wybuchu,
Koncentrację, a przy Emanacji z polem `obszar` także większy obszar za Przesycenia (`zaPrzesycenie`). **Gracz**: miejsce
obszaru i cele, inne efekty Przesycenia, skutki Wybuchu na mapie.

### Proste zaklęcie (`zaklecie`)

Zostaje jak dziś (lista według `typMagii`, okno z Wzmocnieniami, „Nałóż”), w sekcji „Inne zaklęcia”. Rzut zaczyna
śledzenie Koncentracji (`inkantacja.forma = "proste"`), a „Reset Koncentracji” kończy zaklęcie. Kompendium `zaklecia`
zostaje.

### Układ panelu Magia

Na górze jak dziś: Moc, Koncentracja (obecna i wyjściowa), ustawienia magii, a do tego „Trwa: <zaklęcie>”
i „Zerwij”. Niżej sekcje Arkana, Wiara, Dzika Magia i Inne zaklęcia, jedna pod drugą. Sekcja jest widoczna, gdy
postać ma archetyp tej formy (`FORMY_MAGII` w `module/config.mjs`) albo choć jeden przedmiot tej formy. Każda sekcja
ma własny szablon: `templates/actor/czesci/magia-arkana.hbs`, `magia-wiara.hbs`, `magia-emocje.hbs`.

## 3. Koncentracja i Moc

**Co kod robi dziś** (`module/rules/magia.mjs`, `module/walka/magia.mjs`):
- Koncentracja = pula atrybutu Koncentracji (Wola) + bonusy Koncentracji + `koncentracjaMod`.
- Moc = atrybut magii + umiejętność magii + atrybuty dodatkowe + bonusy Mocy + `mocMod` + cała Koncentracja. Kara do
  Mocy przy ujemnej Koncentracji już działa, bo Koncentracja wchodzi do Mocy ze znakiem.
- Rzut zaklęcia: −1 Akcji i −1 Koncentracji (`koncentracjaMod`), poza Magicznymi Gestami i „Zachowaj Koncentrację”.
- „Reset Koncentracji” ręcznie zeruje `koncentracjaMod`.

**Co dodać**:
1. `koncentracjaDoMocy(koncentracja, tryb)` w `module/rules/magia.mjs`: cała albo tylko ujemna, według
   `MAGIA.koncentracjaWMocy`.
2. Stan inkantacji (`system.magia.inkantacja`, rozdział 2). Każda Inkantacja ustawia `wTurze`.
3. Hooki tury w `EleoraCombat` (`module/walka/walka.mjs`), tak jak `odliczEfekty`, z błędem złapanym, żeby nie
   zatrzymał tury:
   - `_onStartTurn`: `poczatekTuryMagii(aktor)` zeruje `wTurze`; u Kapłana z trwającą Litanią pokazuje kartę „Wezwania
     trwają”;
   - `_onEndTurn`: `koniecTuryMagii(aktor)`. Czysta funkcja `poTurzeMagii({ aktywna, wTurze, koncentracja })` zwraca
     `{ spadek, zerwanie }`: gdy zaklęcie trwa i w turze nie było Inkantacji, Koncentracja spada o
     `MAGIA.spadekBezInkantacji`; gdy po spadku jest poniżej 0, zaklęcie jest zerwane.
4. Zerwanie (`zerwijZaklecie(aktor, powod)` w `module/walka/magia.mjs`): czyści stan inkantacji (przy Dzikiej Magii
   także Moc emocji), przywraca Koncentrację i wysyła kartę z przyciskiem skutku formy (`MAGIA.<forma>.zerwanie`).
   Woła je przycisk „Zerwij”, koniec tury, zła kolejność, nowa Inkantacja innego zaklęcia i nieudana Inkantacja Wiary
   albo Dzikiej Magii.
5. Koniec zaklęcia (rzucone, Doksologia, Wywołanie, ostatnie Wyładowanie): przywraca Koncentrację (`koncentracjaMod =
   0`) i czyści stan.
6. Poza walką nic nie dzieje się samo: tury nie ma, więc gracz kończy albo zrywa zaklęcie przyciskiem.
7. Ofiarowanie (Kapłan 1, Mnich 1, Biali Magowie 1): nowe wywołanie `ofiarowanie` w `WYWOLANIA` i
   `WYWOLANIA_ZDOLNOSCI`: przed Inkantacją `koncentracjaMod +2` (wartość w `MAGIA`), czat. Przy trwającym zaklęciu
   tylko ostrzeżenie w czacie.
8. Nowy cel `koncentracja` w rodzaju efektu `statystyka` (bonusy Koncentracji z atutów i zdolności, np. Instrument
   Barda przez Pieśniarza z `zawsze: false`).

System nie blokuje niczego: Koncentracja może zejść poniżej 0, Akcje też, a gracz może inkantować dalej.

## 4. Liczby do łatwej zmiany

W `module/config.mjs` jeden obiekt z komentarzem nad każdą liczbą, opisany w `CONTRIBUTING.md`:

```js
export const MAGIA = {
  // Trudność przy Wzmocnieniach: "poziom" = +poziom słowa za każde (strona); "stala" = +wzmocnienieStale za każde
  // (zapowiedź autora: 2). Dotyczy Arkanów i prostych zaklęć; Wiara i Emanacje nie podnoszą Trudności.
  wzmocnienie: "poziom", wzmocnienieStale: 2,
  // Koncentracja w Mocy: "cala" (strona) albo "ujemna" (zapowiedź autora: tylko kara).
  koncentracjaWMocy: "cala",
  spadekZaInkantacje: 1, spadekBezInkantacji: 1, ofiarowanie: 2,
  arkana: { obrazeniaZaBrak: 1, zerwanie: { obrazenia: 3, typ: "fizyczne", nieuniknione: true } },
  wiara: { trudnoscDoksologii: 3, zerwanie: { stan: "zmeczenie", poziom: 1 } },
  emocje: { przesyceniaNaWzmocnienie: 3, zerwanie: { wybuch: true } },
  nauka: { pd: 5, atrybut: { arkana: "intelekt", wiara: "charyzma", emocje: "intuicja" } }
};
```

`trudnoscZaklecia` (używają jej okno testu i karta) bierze tryb z `MAGIA`. Obok: `FORMY_MAGII` (archetypy form,
typy przedmiotów, archetyp, który pilnuje kolejności Litanii), `GRUPY_SLOW`, `RODZAJE_ZAKLEC`, `EMOCJE` (z parami
emocji złożonych).

Poziomy i Trudności zaklęć są w plikach treści (`poziom`, `trudnosc` w nagłówku), więc autor zmienia je sam. Jedna
Trudność dla wszystkich Doksologii jest w `MAGIA`, bo strona podaje ją jako zasadę.

## 5. Zdolności archetypów magicznych i atuty magiczne

Mag (110 zdolności z typami), Kapłan (40), Guślarz (40) i Czarownik (40) oraz 49 atutów z `rodzaj: magiczna` dostają
działanie według mechanizmu. Kod mechanizmów jest gotowy (opis pól w `CONTRIBUTING.md`); wzory w treści: Ulubione
Słowo i Podstawowa Formuła (`mag/_archetyp.md`), Wolne Słowa, Telekineza, Szkoła Iluzji, Potężna Inwokacja i Głos Boga,
Podstawowa Inwokacja Kapłana i Guślarza, Upust Emocji i Potężne Rozładowanie, obszar Wiązki, Fali i Podstawowej
Inwokacji. Resztę zdolności i atutów uzupełniają partie treści.

| Mechanizm | Przykłady | Jak |
|---|---|---|
| Przyciski na liście akcji | Magiczne Gesty, Ofiarowanie, Rozładowanie, Oczyszczenie, Wywołanie | ramka w treści daje przycisk z wbudowanym działaniem (`WYWOLANIA_ZDOLNOSCI`); Gusła, Piętno i Łaska zostają ramką z opisem: gracz dopisuje Wzmocnienia w polu „Ile razy” albo zmienia atrybut ręcznie |
| Premie w kościach | Ulubione Słowo, Specjalizacja Magiczna, Magia Eksperymentalna, Mieszanie Zaklęć, Mistrzostwo Przenoszenia, Siła Wspólnoty | `pula: magia` z `zawsze: false` albo z `zaKazde`, zawężona polami `forma`, `grupa`, `rodzajZaklecia`, `zaklecie` |
| Bez spadku Koncentracji | Wolne Słowa (Wolni 2), Ciągłość Inkantacji, Pełna Kontrola, Egzorta, Trans | `inkantacja: bezKoncentracji` z zawężeniem; pozycja okna zachowuje Koncentrację (bez pozycji, gdy Magiczne Gesty są przygotowane) |
| Darmowe Wzmocnienia | Telekineza, Nierozerwalny Uścisk, Potężna Inwokacja, Głos Boga, Mistrzostwo Pieśni, Potęga Światła | `inkantacja: wzmocnienie` z zawężeniem; dochodzą do „Ile razy” i do rozmiaru obszaru, nie do Trudności; karta czatu pisze, ile było darmowych |
| Niższy poziom zaklęcia | Szkoła Iluzji, Arcypętanie, Biała Magia, Ulubiony Kształt, Intuicyjna Przemiana | `inkantacja: poziom` (najniżej 1), z zawężeniem i `naPoziom`; działa w Arkanach, Wierze i zwykłych zaklęciach (Trudność z Poziomu, koszt Wzmocnienia, Wzmocnienia Wiary z sukcesów), nie w Emanacjach i Pieśniach |
| Limity | Upust Emocji, Potężne Rozładowanie | `limit: rozladowanie`; bez takich efektów system bierze limit z nazw zdolności (starsze postacie) |
| Przedmioty ze zdolności | Podstawowa Formuła i Podstawowa Inwokacja z archetypu, Formuły bractw, Przemiana, Nasycenie, Chwyt, Dłoń Bryzara, Inwokacje typów | pole poziomu `przedmioty`; `module/postac/rozwoj.mjs` dodaje je raz z kompendiów Arkana, Wiara, Dzika Magia i Zaklęcia, gdy postać osiąga poziom (flaga `przedmiotyPoziomow` pamięta dodane) |
| Obszar zaklęcia | Projekcje Formy, Inwokacje (aura), Emanacje i Pieśni z obszarem | pole `obszar` (`ksztalt`, `metry`, `zaWzmocnienie`, `szerokosc`) przy każdej formie; karta czatu ma przycisk „Połóż obszar”, efekty z „Nałóż” idą z obszarem |
| Inkantacja w reakcji, ruch przy Inkantacji, bez Ataku Okazyjnego | Szybki Prefiks, Kształt Wody, Świadoma Inkantacja, Taniec Barda | bez kodu: przycisk R jest zawsze, ruch robi gracz; dopisek „W Foundry” |
| Wzrost Mocy | wszystkie archetypy | gracz podnosi umiejętność na karcie |
| Opis | Iluzje, Konary, Szepty, Rozkazy, zdolności zależne od mapy | dopisek „W Foundry” |

„Eksperyment” z karty Roll20 to Magia Eksperymentalna Wolnych Magów (poziom 3): `pula: magia` z `zaKazde` za
Wzmocnienie.

## 6. Partie etapu 5

Partie z kodem idą po kolei. Partie samej treści mogą iść obok siebie (najwyżej trzy naraz), każda w swoim folderze,
gdy kod ich typu jest już gotowy. Każda partia: `npm test`, dopiski „W Foundry”, pytania do autora w raporcie.

**5.1 Wspólne zasady i „Nałóż”**
- Pliki: `module/config.mjs` (`MAGIA`, `FORMY_MAGII`, cel `koncentracja`), `module/rules/magia.mjs`,
  `module/data/actor.mjs` (`inkantacja`, `emocje`), `module/walka/magia.mjs` (stan, zerwanie, koniec, Ofiarowanie,
  proste zaklęcie w śledzeniu), `module/walka/walka.mjs` (hooki), `module/data/items.mjs` i `tools/pola.mjs`
  (`czasowy.obrazenia`), `module/rules/efekty-czasowe.mjs` i `module/walka/efekty-czasowe.mjs` (obrażenia, leczenie,
  `razy` z danych ramki), `templates/actor/bitwa.hbs` (pasek „Trwa”, „Zerwij”), `lang/pl.json`, `CONTRIBUTING.md`.
  Do tego: `module/rules/zdolnosci.mjs` i `module/walka/zdolnosci.mjs` (ramka „Ofiarowanie”), `module/tales-of-eleora.mjs`
  (przyciski skutku Zerwania w czacie), `module/apps/arkusz-przedmiotu.mjs` i `templates/item/nakladany.hbs` (lista
  obrażeń w efekcie nakładanym), `tools/import-tresci.mjs`. Emocje Dzikiej Magii w polu aktora wylicza
  `EMOCJE_PODSTAWOWE`; `EMOCJE` z parami emocji złożonych dochodzi w 5.4a.
- Testy czystych funkcji: `trudnoscZaklecia` w obu trybach, `koncentracjaDoMocy`, `poTurzeMagii` (bez zaklęcia, z
  Inkantacją, bez Inkantacji przy Koncentracji 1 i 0), `skutekZerwania` dla każdej formy, `pomnozEfekt` z
  `obrazenia`, `ileRazy` z `razy` w danych ramki. Plik `test/magia.test.mjs`, dopisy w `test/efekty-czasowe.test.mjs`.

**5.2a Arkana: kod**
- Typy `slowo` i `formula`: `system.json` (`documentTypes`), `module/tales-of-eleora.mjs`, `module/data/items.mjs`,
  `tools/pola.mjs` (sprawdza `budowa` i folder grupy), `tools/import-tresci.mjs` (folder z grupy), `tools/build-packs.mjs`
  (folder `arkana`, grupa z podfolderu), `core/module.json` (kompendium `arkana`), `KOMPENDIA_DO_WYBORU`,
  `IKONY_PRZEDMIOTOW`, okno przedmiotu (`module/apps/arkusz-przedmiotu.mjs`, `templates/item/przedmiot.hbs`),
  `templates/actor/czesci/magia-arkana.hbs`, `module/rules/arkana.mjs`, `module/walka/arkana.mjs`, `lang/pl.json`.
- Narzędzie `npm run magia-ze-strony -- --forma arkana|wiara|emanacje|piesni` na wzór `bestie-ze-strony`: szkielety
  plików ze strony, tekst słowo w słowo, poziom, grupa; istniejących nie nadpisuje. Bardzo skraca partie treści.
- Kilka plików próbnych (Podstawowa Formuła, Uderzenie, Pocisk, Na Siebie, Zamknięcie) do testów.
- Testy: `parsujBudowe` (wszystkie 10 zapisów ze strony), `nastepneMiejsca`, `ocenSlowo` (pasuje, poza kolejnością,
  nowa formuła, Wolne Słowo, Zamknięcie), `czyKoniec`, `kartaWyzwolenia` (które słowa i które nowe), obrażenia za
  porażkę, odchylenie z 1k8, import i budowanie nowych typów (`test/import-tresci.test.mjs`,
  `test/kompendia.test.mjs`).

**5.2b–f Arkana: treść** (`content/arkana/`, szkielety z narzędzia, efekty w nagłówku):
b) 10 Formuł, Słowa Alokacji, Słowa Formuły (25); c) Intencje (43); d) Projekcje Formy, Iluzji i Pętające (36);
e) Projekcje Transformacji, Słowa Wzrostu i Rozrostu (40); f) Słowa Żywiołów, Kontroli, Rozkazu, Zaklinania i Wizji
(24).

**5.3a Wiara: kod**
- Typy `modlitwa` i `litania` (te same miejsca co w 5.2a), kompendium `wiara`, `templates/actor/czesci/magia-wiara.hbs`,
  `module/rules/wiara.mjs`, `module/walka/wiara.mjs`, karta „Wezwania trwają” w `_onStartTurn`.
- Testy: `wzmocnieniaWiary(sukcesy, poziom)`, `pasujaceLitanie` (Kapłan z kolejnością, Guślarz bez), powtórzone
  Wezwanie, `trudnoscWywolania`, `poczatekTuryMagii` u Kapłana.

**5.3b–c Wiara: treść**: b) 5 Inwokacji i 60 Wezwań; c) 60 Litanii.

**5.4b–c Emanacje: treść**: b) podstawowe (70); c) złożone (61). Szkielety: `npm run magia-ze-strony -- --forma
emanacje --grupa <emocja>`; wzory `dzika-magia/gniew/ogien.md`, `lanca-gniewu.md` i `wstret/izolacja.md` już są.
Narzędzie zgłasza na stronie: Zawahanie i Fascynację bez wymagań (budowanie ich odrzuci, potrzebna decyzja autora),
powtórzone nazwy w jednej emocji (Poświęcenie w Oddaniu, Inspiracja w Radości), Poziom inny niż część strony albo
inny niż suma wymagań przy kilkunastu Emanacjach (pełna lista: `--lista`) i 24 Emanacje bez „Wzmocnienie:”.

**5.5 Zdolności i atuty**: kod gotowy (część 5; testy w `test/magia-zdolnosci.test.mjs` i `test/import-tresci.test.mjs`).
Treść: a) Mag i typy; b) Kapłan, Guślarz i typy; c) Czarownik i typy; d) 49 atutów magicznych; e) obszary pozostałych
zaklęć (Projekcje, Inwokacje typów, Emanacje i Pieśni z obszarem).

Na koniec etapu: pełne bramki i jeden przegląd całego etapu z porównaniem co najmniej co dziesiątej pozycji ze stroną.

## 7. Pytania do autora zasad

Do odpowiedzi system działa tak, jak opisuje „Przyjęte”.

1. **Wzmocnienia Wiary z sukcesów** („automatycznie wzmocnione gdy czarujący wyrzuci ilość sukcesów będącą
   wielokrotnością poziomu zaklęcia”): ile Wzmocnień daje dwukrotność poziomu, jedno czy dwa? Przyjęte: Wzmocnienia =
   pełne wielokrotności poziomu minus jedna (pierwsza wielokrotność to sam sukces), więc przy poziomie 2 cztery sukcesy
   dają 1 Wzmocnienie.
2. **Trudność Wezwań i dwóch Inwokacji**: strona podaje Trudność tylko przy Podstawowej, Obronnej i Bojowej Inwokacji
   (2) i przy Doksologii (3). Jaką Trudność mają Wezwania, Szepty (Poziom 2) i Muzyka Liry (Poziom 1)? Przyjęte:
   równą poziomowi.
3. **Obrażenia za nieudane Słowo Mocy** („otrzymuje tyle obrażeń ile sukcesów brakowało”): jakiego typu i czy
   Pancerz i Odporność je zmniejszają? Przyjęte: nieuniknione Fizyczne, jak przy Zerwaniu Arkanów.
4. **Na Kogoś**: czy przegrany test sporny daje też obrażenia za brakujące sukcesy, czy tylko zniesienie zaklęcia?
   I czy cel rzuca Obronę (Unik albo Parowanie), czy liczy się jego Obrona jako liczba? Przyjęte: tylko zniesienie;
   cel rzuca obronę jak przy ataku dystansowym.
5. **Koncentracja w turze bez Inkantacji**: czy spadek i zerwanie dotyczą tylko czasu od pierwszej Inkantacji do
   rzucenia albo zerwania zaklęcia? Czy przy Koncentracji 0 na końcu tury bez Inkantacji najpierw jest spadek do −1,
   a potem zerwanie? Przyjęte: tak i tak. Postać, która inkantuje w każdej turze, może ciągnąć zaklęcie z ujemną
   Koncentracją (z karą do Mocy).
6. **Spadek Koncentracji przy Inkantacji zamykającej** (Doksologia, Wywołanie, Wyładowanie, ostatnie słowo
   formuły): czy też −1? Przyjęte: tak, każda akcja i reakcja Inkantacji.
7. **Koniec formuły i Zamknięcie**: czy Podstawowa Formuła kończy się na Alokacji bez Zamknięcia (Formuła Rarogona
   mówi to wprost)? Czy Zamknięcie przed Alokacją kończy formułę bez efektu i bez Zerwania? Przyjęte: tak i tak.
8. **Słowa z części „Inne do usunięcia!”** (Zasklepienie, Własna Dłoń, Leczenie): czy wprowadzić je do systemu?
   Przyjęte: nie, do odpowiedzi.
9. **Nazwy bez opisu na stronie**: „słowo Światła” (Biali Magowie 8 i 10), „Przywalenie” (Zieloni Magowie 8),
   „Alokacja Na Dotyk” (Róża Cieni 3), „Melodie” (Bard 7), „Kojąca Melodia” i „Dance Macabre” (Lirnik 9 i 10).
   Przyjęte: Na Dotyk to Na Dłoń, Przywalenie to Walnięcie, Dance Macabre to Taniec Śmierci; reszta zostaje opisem.
10. **Chwyt** (Poziom 2, Trudność 6): o ile Wzmocnienie podnosi Trudność? Przyjęte: o poziom, więc 6 + 2 za każde.
11. **Wyzwolenie i Wyładowanie Mocy**: Czarownik dostaje „akcje Skupienie i Wyzwolenie Mocy”, a zasady Dzikiej Magii
    i Bard mówią o Wyładowaniu i „akcji Wyzwolenia”. Czy to ta sama akcja? Przyjęte: tak; w systemie nazywa się
    „Wyładowanie”, bo „Wyzwolenie” to już reakcja wyrwania się z efektu.
12. **Skupienie**: czy ma Trudność i czy może się nie udać (Wybuch Mocy)? Przyjęte: bez Trudności; brak sukcesów nic
    nie skupia i nie wywołuje Wybuchu.
13. **Emanacje złożone**: jak skupia się emocję złożoną i ile wynosi jej Moc? Przyjęte: postać skupia obie emocje
    osobno; złożoną Emanację wyładowuje, gdy każda emocja ma co najmniej tyle punktów, ile podają wymagania, a suma
    obu równa się poziomowi, do którego Emanację przypisano; Wyładowanie zużywa obie.
14. **Wybuch Mocy przy emocji złożonej i przy kilku emocjach**: tabele są tylko dla czterech podstawowych. Przyjęte:
    gracz wybiera tabelę jednej z dwóch emocji; przy Zerwaniu z kilkoma skupionymi emocjami osobny Wybuch dla każdej,
    z jej Mocą.
15. **Emanacje z innym Poziomem niż część, w której stoją** (17 pozycji, np. Rzeka Ognia w części „Poziom 6 – Furia”
    ma „Poziom: 5”): który poziom obowiązuje? Przyjęte: „Poziom” z opisu Emanacji.
16. **„Podniesienie” w opisach Emanacji** (20 pozycji, np. Izolacja): czy to Przesycenie? Przyjęte: tak.
17. **Czas działania**, gdy opis go nie podaje (Emanacje „na czas trwania zaklęcia”, Doksologie, np. „niewrażliwi na
    Trudny Teren”): Przyjęte: Zaklęcia Umysłu do Wyzwolenia, reszta do końca rundy (do początku następnej tury
    rzucającego).
18. **Pieśń Barda**: czy test to zwykły test Występów (atrybut i Występy), czy test Magii z Występami (z Koncentracją
    i premiami do Mocy)? Co się dzieje, gdy się nie uda? Przyjęte: test Magii z Występami zamiast umiejętności magii;
    nieudana Pieśń nic nie skupia i nie wywołuje Wybuchu.
19. **Umiejętność magiczna a Wzrost Mocy**: Guślarz ma umiejętność Obrządki, a Wzrost Mocy podnosi Blef; Kapłan ma
    Obrządki, a Wzrost Mocy podnosi Perswazję. Czy tak ma być? Przyjęte: tak, jak na stronie (gracz podnosi sam).
20. **Przekleństwa w Litanii Uświęcenia**: zasady pozwalają mówić dowolne Wezwania, a Żerca (poziom 3, Potępienie)
    sugeruje, że Przekleństwa zakłócają Litanię Uświęcającą. Jak jest? Przyjęte: wolno mieszać, nic się nie zrywa.
21. **Błędy w Litaniach** (do części „Błędy i sprzeczności na stronie”): trzy Litanie bez nazwy (Klątwa poziomu 3
    z Paraliżującą Potęgą, Uświęcenie poziomu 5 ze Świętą Obecnością, Klątwa poziomu 5 z Gładzicielem Nierównych); trzy Litanie
    Spokojnego Kroku, dwie Niespodziewanego Nadejścia i dwie Stojącego w Zenicie; Klątwa poziomu 5 nazwana „Niepojęty
    Majestacie”, jak Wezwanie; Litania Słusznej Odpowiedzi ma „Świetlista Tarczo” zamiast „Świetlista Tarcza”;
    Litania Światła w Mroku stoi na poziomie 2, a ma Wezwanie poziomu 3 (Obrońco Wiernych). Przyjęte: nazwy robocze
    z rodzajem i poziomem, np. „Litania (Klątwa, poziom 3)”, powtórzone nazwy z dopiskiem pierwszego Wezwania,
    Świetlista Tarcza, poziom 3.
22. **Rodzaj Przekleństw**: na stronie prawie wszystkie Wezwania, także Przekleństwa, mają „Rodzaj: Zaklęcie
    Światła”. Czy tak ma być (ważne dla Specjalizacji Magicznej)? Przyjęte: tak.

Pytanie o przebicia w Arkanach jest już w `docs/PYTANIA-DO-AUTORA.md` („Zasady ogólne, walka i magia”, punkt 2).

## 8. Wybory do decyzji użytkownika

Każdy wybór działa do decyzji i jest łatwy do zmiany.

1. **Skutki porażki i Zerwania dla rzucającego** (obrażenia za nieudane słowo, 3 obrażenia Zerwania, Zmęczenie
   Świętokradztwa, Wybuch Mocy): wybrano przycisk na karcie czatu („Przyjmij obrażenia”, „Przyjmij Zmęczenie”, „Rzuć
   na Wybuch Mocy”), więc MG może go pominąć. Inna możliwość: system nakłada je sam. Zmiana: `module/walka/magia.mjs`
   (`zerwijZaklecie`) i karty form.
2. **Zerwanie na końcu tury przy Koncentracji poniżej 0**: wybrano, że system sam kończy zaklęcie i pokazuje kartę
   Zerwania z przyciskiem skutku. Inna możliwość: tylko ostrzeżenie w czacie z przyciskiem „Zerwij”. Zmiana:
   `koniecTuryMagii` w `module/walka/magia.mjs`.
3. **Słowo poza kolejnością formuły** (decyzja użytkownika): okno ostrzega, a po rzucie system zrywa zaklęcie (albo
   zaczyna nową formułę, gdy słowo pasuje do jej początku), tak jak każe strona. Karta z 3 obrażeniami przychodzi też
   wtedy, gdy nic nie trwa, a mag zaczyna formułę od złego słowa. Kod: `ocenSlowo` w `module/rules/arkana.mjs`.
4. **Jak inkantować słowo**: wybrano przyciski A/R przy każdym słowie na liście i „Zacznij” przy formule, która
   pokazuje postęp. Inna możliwość: jeden przycisk „Następne słowo” przy formule z oknem wyboru słowa. Zmiana:
   `templates/actor/czesci/magia-arkana.hbs`.
5. **Karta efektów formuły z wieloma Alokacjami albo Projekcjami**: wybrano, że każda karta pokazuje wszystkie słowa
   formuły dotąd, a nowe są wyróżnione. Inna możliwość: tylko słowa nowe od poprzedniej karty. Zmiana:
   `kartaWyzwolenia` w `module/rules/arkana.mjs`.
6. **Darmowe Wzmocnienia z innych słów** (Alokacje, Wolne Słowo Wzmocnienie, Powtórzenie, Rozszarpanie): wybrano,
   że gracz dopisuje je w polu „Ile razy” przy słowie na karcie efektów. Inna możliwość: system liczy je sam według
   słów w formule. Zmiana: `kartaWyzwolenia`.
7. **Ponowienie Wezwań Kapłana**: wybrano kartę „Wezwania trwają” na początku tury Kapłana z „Nałóż” przy każdym
   Wezwaniu. Inna możliwość: system sam odnawia efekty na postaciach, które dostały je wcześniej. Zmiana:
   `poczatekTuryMagii`.
8. **Kapłan czy Guślarz**: wybrano rozpoznanie po archetypie na karcie (`FORMY_MAGII.wiara.kolejnosc`). Inna
   możliwość: przełącznik w ustawieniach magii postaci. Zmiana: `module/config.mjs`.
9. **Układ panelu Magia**: wybrano sekcje form jedna pod drugą w panelu Magia, widoczne, gdy postać ma archetyp albo
   przedmiot tej formy. Inna możliwość: osobne zakładki panelu dla każdej formy obok Ataków, Alchemii i Okrzyków.
   Zmiana: `templates/actor/bitwa.hbs` i `module/apps/arkusz-postaci.mjs`.
10. **Proste zaklęcie (`zaklecie`) a Koncentracja**: wybrano, że rzut zaczyna śledzenie Koncentracji (spadek w turze
    bez Inkantacji, zerwanie), a „Reset Koncentracji” kończy zaklęcie. Inna możliwość: bez śledzenia, jak dotąd.
    Zmiana: `rzutZaklecia` w `module/walka/magia.mjs`.
11. **Wybuch Mocy**: wybrano tabele losowania Foundry w nowym kompendium `tabele`, budowane z plików treści. Inna
    możliwość: wyniki w kodzie i sam rzut k6 na karcie. Zmiana: `tools/build-packs.mjs`, `module/walka/emocje.mjs`.
12. **Kompendia**: wybrano trzy nowe kompendia treści (Arkana, Wiara, Dzika Magia) i jedno tabel, wszystkie w module
    `core/`. Inna możliwość: jedno kompendium „Magia” z folderami. Zmiana: `core/module.json` i `PAKIET_FOLDERU`
    w `tools/build-packs.mjs`; po pierwszym wydaniu zmiana zerwie powiązania w światach.
13. **Słowa o tej samej nazwie** (Cięcie, Trzaśnięcie, Wygaszenie, Ściana; decyzja użytkownika): nazwa zostaje ze strony,
    a na liście rozróżnia je grupa obok nazwy.
14. **Inkantacja w reakcji**: wybrano przyciski A i R przy każdej Inkantacji, bez sprawdzania, czy zdolność na to
    pozwala. Inna możliwość: przycisk R tylko przy zdolności, która pozwala. Zmiana: szablony sekcji.
