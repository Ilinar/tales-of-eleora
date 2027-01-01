# Jak edytować treść systemu

Ta instrukcja jest dla autora zasad (programista znajdzie opis kodu efektów w
[docs/ATUTY-PROGRAMISTA.md](docs/ATUTY-PROGRAMISTA.md)). Nie trzeba znać JavaScriptu ani Foundry: cała treść (broń, pancerze, przedmioty,
atuty, bestie, strony zasad) leży w folderze `content/` jako zwykłe pliki tekstowe. Przy wydaniu nowej wersji GitHub
sam robi z nich kompendia w Foundry. Akcje i strony zasad trafiają do systemu, a reszta do modułu
**Tales of Eleora: Podręcznik**. Edytujesz wszystko tak samo, w `content/`.

## Edycja w przeglądarce

1. Wejdź na https://github.com/Ilinar/tales-of-eleora i otwórz folder `content/`, a w nim plik, np. `atuty/gruba-skora.md`.
2. Kliknij ikonę ołówka („Edit this file”).
3. Popraw tekst i kliknij **Commit changes…**. W okienku wpisz krótko, co zmieniasz, i zatwierdź.
4. Nowy plik: w folderze kliknij **Add file → Create new file**. Nazwa pliku małymi literami, bez polskich znaków
   i spacji, z końcówką `.md`, np. `tatuaz-wilka.md`.

Po każdej zmianie GitHub sam sprawdza treść (zakładka **Actions**, przebieg „Sprawdź treść”). Zielony znaczek oznacza,
że wszystko w porządku. Czerwony krzyżyk oznacza błąd: kliknij przebieg, potem krok „Kompendia z content/”.
Komunikat jest po polsku i podaje plik, np.:

```
- content/atuty/gruba-skora.md: efekty, pozycja 1: „statystyka: pancez” – nieznany cel. Dozwolone: pancerz, odpornosc, …
```

Przy błędzie żadne kompendium się nie buduje, więc literówka nie trafi do graczy.

## Dodawanie wpisów w Foundry

Przedmiot, który gracz dodał na karcie postaci, nie trafia do Podręcznika sam. MG zapisuje go do pliku, a osoba, która
ma projekt na komputerze, dołącza go do następnej wersji. Tak samo przenosi się zdolności, okrzyki, zaklęcia,
receptury, bestie, archetypy, typy, plemiona i stany.

1. **Gracz** tworzy wpis na karcie swojej postaci. Może go od razu używać.
2. **MG** tworzy w swoim świecie kompendium przedmiotów, np. „Nowe wpisy”, i przeciąga do niego z kart to, co ma zostać
   na stałe. Bestie zbiera w osobnym kompendium aktorów.
3. **MG** klika to kompendium prawym przyciskiem i wybiera **Zapisz do pliku dla Podręcznika**. Plik `.json` zapisuje
   się w pobranych. MG wysyła go osobie, która ma projekt na komputerze.
4. **Osoba, która ma projekt na komputerze**, uruchamia w folderze projektu poniższe polecenie. Tworzy ono pliki
   w `content/` i wypisuje, co trzeba sprawdzić.

   ```
   npm run import-tresci -- "C:\ścieżka\do\pliku.json"
   ```

5. **Ta sama osoba** przegląda nowe pliki, sprawdza je poleceniem `npm run build-packs` i zapisuje zmianę. Nową wersję
   wydaje Ilinar.
   Po aktualizacji wpisy są w Podręczniku u wszystkich.

Na co uważać:

- **Nie dodawaj niczego bezpośrednio do kompendiów Podręcznika w Foundry.** Aktualizacja je zastępuje i Twoje wpisy znikną.
- **Wpis o nazwie, która już jest w `content/`, zostanie pominięty.** Żeby go zastąpić, dodaj na końcu polecenia
  `--nadpisz`. Zastąpi to wszystkie wpisy o powtarzających się nazwach, więc zostaw w kompendium tylko te, które chcesz
  zmienić.
- **Ilość sztuk i amunicja** zapisują się takie, jakie były na karcie. Sprawdź je w pliku. Rzecz z plecaka albo z pasa zapisuje
  się jako zwykły przedmiot użytkowy.
- **Własne obrazki się nie przenoszą.** Polecenie wstawia zamiast nich domyślną ikonę, dlatego wybieraj ikony, które są w Foundry.
- **Zdolności z archetypu albo typu nie przenosi się osobno.** Przeciągnij z karty do kompendium cały archetyp albo typ,
  bo zmiany w zdolności zapisują się także w nim.
- **Zdolność dopisana na karcie osobno** staje się atutem użytkowym. Sprawdź w pliku jej `rodzaj` i `koszt`.
- **Plemię i stan przeciągaj z Podręcznika, a nie z karty.** Na karcie mają już umiejętności wybrane przez gracza.
- **Z bestii** nie przenosi się rozmiar i osobny obraz żetonu, a **z opisów** kolory i filmy. Polecenie wypisze, co pominęło.

## Budowa pliku

Każdy plik ma dwie części: **nagłówek** między liniami `---` i **opis** pod nim.

```markdown
---
typ: cecha
nazwa: Gruba Skóra
rodzaj: pozytywna
koszt: 30
---
Otrzymujesz 1 punkt Pancerza.
```

- Nagłówek to pola `nazwa: wartość`, każde w osobnej linii. Wcięcia robi się spacjami (nie tabulatorem).
- Tekst z dwukropkiem albo cudzysłowem bierz w cudzysłów: `reakcje: "Potężny Atak: …"`.
- Linia zaczynająca się od `#` w nagłówku to komentarz i nie trafia do gry.
- Opis to zwykły tekst. Pusta linia zaczyna nowy akapit. Działa `**pogrubienie**`, `*kursywa*`, nagłówki `#### Tytuł`,
  listy z `- ` na początku linii, ramki (każda linia zaczyna się od `> `, np. opis reakcji), a także zwykły HTML.
- `img` (obrazek) jest opcjonalne, to ścieżka do ikony Foundry, np. `icons/svg/shield.svg`.
  Receptura bez `img` dostaje ikonę swojego rodzaju (mikstura, maść, oliwa…) z `RODZAJE_RECEPTUR` w `module/config.mjs`.

## Foldery i typy

| Folder | `typ` | Co to jest |
|---|---|---|
| `bron/` | `bron` | broń; podfoldery `niezwykla/` (Niezwykła Broń) i `artefakty/` (Artefakty) |
| `pancerze/` | `pancerz` albo `tarcza` | pancerze i tarcze |
| `przedmioty/` | `przedmiot` | ekwipunek; podfoldery `wierzchowce/`, `pojazdy/` i `artefakty/` |
| `atuty/` | `cecha` | cechy i zdolności (atuty) |
| `archetypy/<archetyp>/` | `archetyp` (plik `_archetyp.md`) albo `typ` | archetypy i ich typy, folder na archetyp |
| `plemiona/` | `plemie` | plemiona |
| `stany/` | `stan` | Kmieć, Mieszczanin, Szlachta |
| `zaklecia/` | `zaklecie` | zaklęcia (folder na razie pusty) |
| `receptury/<rodzaj>/` | `receptura` | receptury alchemiczne, podfolder na rodzaj (`mikstury`, `masci`, `oliwy`, `trucizny`, `pyly`, `petardy`, `zastrzyki`, `race`, `inne`) |
| `okrzyki/` | `okrzyk` | okrzyki |
| `arkana/<grupa>/` | `slowo` albo `formula` | Słowa Mocy i Formuły Arkanów, podfolder na grupę |
| `wiara/<grupa>/` | `modlitwa` albo `litania` | Inwokacje, Wezwania i Litanie, podfolder na grupę |
| `dzika-magia/<emocja>/` | `emanacja` | Emanacje Dzikiej Magii, podfolder na emocję (`gniew`, `smutek`, `strach`, `radosc`, `wstret`, `zwatpienie`, `oddanie`, `entuzjazm`) |
| `dzika-magia/piesni-barda/` | `piesn` | Pieśni Barda |
| `tabele/` | `tabela` | tabele losowania, np. Wybuch Mocy (kompendium „Tabele losowania”) |
| `akcje/` | `akcja` | podstawowe akcje i reakcje z zasad (lista na zakładce Bitwa) |
| `bestiariusz/` | `bestia` | bestie z Księgi Bestii (wzór: `wilk.md`, z komentarzami) |
| `zasady/` | `dziennik` | strony zasad (tylko `nazwa` i opis) |

Podfolder broni albo przedmiotu daje folder w kompendium. Wpis zapisany w Foundry trafia przy imporcie do istniejącego
pliku o tej samej nazwie, także w podfolderze, a nowy wpis do folderu głównego: przenieś go do podfolderu przed
wydaniem. Pliku, który był już w wydaniu, nie przenoś i nie zmieniaj mu nazwy: identyfikator wpisu w kompendium powstaje ze ścieżki pliku,
więc taka zmiana zerwie powiązania w światach.

Najprościej skopiować podobny istniejący plik i zmienić wartości.

### Broń (`bron`)
`kategoria` (lekka, ciezka, dystansowa), `umiejetnosc` (bronLekka, bronCiezka, walkaWrecz albo pusto = sam atrybut),
`atrybut` (sila, zrecznosc…), `obrazenia` (liczba), `typObrazen` (fizyczne, obuchowe, podpalenie, krwawienie, zatrucie),
`drugiTyp` i `drugieObrazenia` (opcjonalnie), `rodzaje` (lista w nawiasach, np. `["kolna", "sieczna"]`), `zasieg`,
`amunicja` (pomiń przy broni, która bierze pociski z Kołczanu), `przeladowanie` (ile akcji trwa Przeładowanie; pomiń przy broni, której się nie ładuje), `progZaciecia`
(broń palna; pomiń, gdy próg to 3), `modStaly`,
`progStanu`, `reakcje` (tekst), `cena`, `ciezar`, `improwizowana` (true/false), `naturalna` (true/false: część ciała
z mutacji, np. Kły albo Szczypce; atak nią to atak bez broni białej), `laknienie` (true/false: Łaknienie Krwi
Krwiopijcy; okno ataku tą bronią ma pozycję z premią zapisaną na broni, która rośnie o 1 po trafieniu, do 10,
a przepada po chybieniu; przy chybieniu z premią co najmniej 5 czat ogłasza atak broni na właściciela).
Atak w kształcie: `ksztaltAtaku` (`stozek` albo `linia`) i `metryKsztaltu` (długość stożka w metrach; 0 albo brak
pola: zasięg broni). Przy stożku okno ataku przyjmuje dowolnie wiele celów, wypisuje postacie w stożku 90° w stronę
pierwszego celu, których gracz nie wskazał, i ostrzega o celach poza stożkiem (wzory: `bron/garlacz.md`,
`bron/niezwykla/kosa.md`). Przy linii pierwszy wskazany cel jest główny, a postacie wskazane na linii strzału między
atakującym a nim dostają na karcie przycisk „Na linii” z podstawowymi obrażeniami broni, bez testu Obrony (wzór:
`bron/artefakty/blyskawica.md`). `obszarowy` (true/false): atak obszarowy, którego nie da się Unikać ani Parować; karta
ataku pisze to przy celach, a Unik i Parowanie tylko ostrzegają (wzór: `bron/garlacz.md`). `skrypt`: skrypt z listy
skryptów atutów, który działa tylko przy ataku tą bronią; dziś mają sens `srebrnyKsiezyc` (strzał do przeciwnika, który użył
Zasłony, to Atak z Zaskoczenia; wzór: `bron/artefakty/srebrny-ksiezyc.md`) `kietlicz` (dodatkowe bijaki za Przebicia;
wzór: `bron/artefakty/kietlicz.md`) i `klucznik` (Potężny Atak daje też darmową Precyzję, gdy broń nie leży w schowku;
wzór: `bron/artefakty/klucznik.md`). `wymaganaSila` (liczba): Siła potrzebna do tej broni; przy mniejszej puli Siły okno
ataku tą bronią ostrzega (wzór: `bron/artefakty/bialy-luk.md`). `atakiNaTure` (liczba, domyślnie 1): ile razy w turze można
zaatakować tą bronią białą za Akcję, zanim okno ataku ostrzeże (wzór: `bron/artefakty/prawa-lapka.md`). `efekty`: stałe efekty jak w atucie (np. `pula: medycyna`,
`statystyka: splendor`), działają, dopóki broń jest w Ekwipunku; z `efektyWRece: true` tylko, gdy broń jest założona
(wzory: `bron/niezwykla/skalpel.md`, `bron/niezwykla/wasata.md`).

Premie broni, które gracz włącza sam w oknie ataku (np. „+1 kość, gdy rzucasz”), zapisz w `modyfikatory`: każda pozycja
ma `nazwa` (tak pozycja nazywa się w oknie ataku tą bronią) i `wartosc` (kości, domyślnie 1). Pozycja nie jest
zaznaczona; gracz zaznacza ją i może zmienić liczbę. Wzór: `content/bron/niezwykla/pioro.md`.

```yaml
modyfikatory:
  - nazwa: "Rzut Piórem (Atak Dystansowy)"
    wartosc: 1
```

Działanie rodzajów broni (opcjonalnie, domyślnie jak w zasadach):
- `progStanu`: od ilu zadanych obrażeń Sieczna/Obuchowa wywołuje stan (domyślnie 4, np. Nahajka 5);
- `poziomStanu`: ile poziomów Krwawienia/Oszołomienia nakłada trafienie (domyślnie 1);
- `penetracjaMod`: przebicie Pancerza ponad to, co daje rodzaj (Kolna 1, Palna 2);
- `nadwyzkaPenetracji`: ile obrażeń dodaje każdy punkt przebicia ponad Pancerz celu (domyślnie 0, czyli nic);
- `obrazeniaAtrybut`: atrybut, którego pula dochodzi do obrażeń (np. `sila` przy Szczypcach: obrażenia równe Sile).

### Pancerz i tarcza
Pancerz: `kategoria` (typ pancerza: `lekki`, `sredni`, `ciezki`), `obrona`, `pancerz`, `odpornosc`, `ciezar`, `cena`. Tarcza: `zaslona`, `parowanie`, `ciezar`, `cena`, `skrypt` (skrypt z listy skryptów atutów, który działa, gdy tarcza jest w użyciu; wzór: `pancerze/kaczatko.md`, `skrypt: nieOsaczony`). `zaslona` i `parowanie` to premia tarczy w tej reakcji; postać z używaną tarczą liczy ją zamiast podstawowej 1. Zwykle obie liczby są równe (premia z tabeli tarcz); Puklerz ma w `parowanie` 3, premię z jego opisu.

### Przedmiot
`miejsce` (podreczny, schowek, ubior, ozdoba), `ilosc`, `splendor`, `ciezar`, `cena` (np. `1 G 50 g`: duże G to Gryfy, małe g to grosze).
Kreator liczy z ceny zakupy. Broń, pancerz i przedmiot bez ceny kreator pokazuje w osobnej grupie „Bez ceny (za zgodą MG)”,
poza bronią naturalną (`naturalna: true`, np. Kły z mutacji). Cenę, której kreator nie rozumie (np. „2 G za poziom zaklęcia”),
pokazuje na liście, a po dodaniu prosi gracza o wpisanie kwoty.

Miejsca na rzeczy w zakładce Ekwipunek opisują cztery pola. Większość przedmiotów ich nie potrzebuje.
- `pojemnik`: `plecak` (3 miejsca w środku), `pasBroni` (na broń miotaną i jednoręczne pistolety), `pasPreparatow`
  (na preparaty i rzeczy medyczne) albo `kolczan` (20 pocisków, zajmuje miejsce na broń).
- `naMiejsce`: ile rzeczy z tego pasa mieści się w jednym miejscu, np. `2`. Bez tego pola: jedna.
  Wzory: `przedmioty/pas-stalomiota.md`, `przedmioty/pas-alchemika.md`.
- `medyczny: true`: rzecz mieści się w Pasie Alchemika (wzór: `przedmioty/bandaz.md`).
- `zawartosc`: nazwy rzeczy, na które rozkłada się zestaw (wzór: `przedmioty/zestaw-podrozny.md`). Każda musi mieć wpis
  w kompendium, a cenę liczy się z zestawu.

Przedmiot może mieć `efekty`, tak samo jak atut (część „Atuty”). Działają, gdy postać go nosi, a w schowku
nie (wzór: `przedmioty/trofeum-z-zubra.md`). Przy `stale: true` działają zawsze, a na karcie nie ma przełącznika „Noszony”. Przedmiot,
który gracz wybrał w plemieniu, dostaje to sam. Przedmiot może mieć też `skrypt` z listy skryptów atutów (część „Atuty”),
który działa, gdy postać go nosi (wzory: `przedmioty/trofeum-z-wilka.md`, `skrypt: polflankaJakPelna`;
`przedmioty/trofeum-z-dzika.md`, `skrypt: krotkaSzarza`).

Wierzchowiec i pojazd mają `podroz`: ile pierwszych godzin podróży nie daje Zmęczenia (wierzchowiec 4, pojazd 8).
Pojazd ma też `podrozWoznica`: te godziny dla woźnicy (4, jak na wierzchowcu). Przedmiot z `podroz` większym od 0
pojawia się pod swoją nazwą na liście sposobów w oknie „Podróż” na karcie postaci, a pojazd z `podrozWoznica`
dwa razy: dla pasażera i dla woźnicy (wzory: `przedmioty/wierzchowce/kon-panorski.md`, `przedmioty/pojazdy/kolaska.md`).
Liczby wspólne dla wszystkich (4 godziny na punkt Zmęczenia, 5 km na godzinę, Trudność i szybkość tempa, godziny jazdy
cudzym koniem albo wozem) są w `PODROZ` w `module/config.mjs`.

### Zaklęcie (`zaklecie`)
`typMagii` (tekst, np. `Arkana` albo `Wiara`; grupuje zaklęcia na karcie), `poziom`, `trudnosc`, `wzmocnienia`
(domyślna liczba Wzmocnień, zwykle 0), `mod` (dodatkowe kości przy tym zaklęciu). Trudność Inkantacji w grze to
`trudnosc` + `poziom` × Wzmocnienia (liczbę za Wzmocnienie zmienia się w części „Liczby magii”). Opis zaklęcia trafia
na kartę rzutu w czacie.

Po `typMagii` system rozpoznaje formę magii: tekst z „arkan” to Arkana, z „wiar”, „święt” albo „litani” to Wiara,
z „dzik”, „emocj” albo „emanac” to Dzika Magia. Od formy zależy skutek nieudanej Inkantacji i Zerwania zaklęcia
(Arkana: obrażenia, Wiara: Zmęczenie, Dzika Magia: Wybuch Mocy). Zaklęcie o innym typie nie ma takiego skutku.

```markdown
---
typ: zaklecie
nazwa: Kula Ognia
typMagii: Arkana
poziom: 2
trudnosc: 2
---
Opis działania zaklęcia.
```

### Arkana: Słowo Mocy (`slowo`) i Formuła (`formula`)
Każde Słowo Mocy i każda formuła to osobny plik w `content/arkana/`. Gracz dodaje je na kartę z kompendium „Arkana”
i rzuca w sekcji Arkana w panelu Magia: najpierw „Zacznij” przy formule, potem słowa po kolei. Każde słowo to osobny
test. Gdy formuła dojdzie do Alokacji (albo do miejsca, które ją wyzwala), czat pokazuje kartę efektów wszystkich
słów, a przy każdym słowie z efektem jest przycisk „Nałóż”.

**Folder decyduje o grupie słowa**, więc w pliku nie ma pola `grupa`. Formuły leżą w `arkana/formuly/`, słowa
w folderze swojej grupy: `intencje-destrukcji`, `intencje-kinetyczne`, `intencje-umyslu`, `intencje-bractw`,
`projekcje-formy`, `projekcje-iluzji`, `projekcje-petajace`, `projekcje-transformacji`, `slowa-wzrostu`,
`slowa-formuly`, `slowa-zywiolow`, `slowa-kontroli`, `slowa-rozkazu`, `slowa-zaklinania`, `slowa-wizji`,
`slowa-rozrostu`, `slowa-alokacji`. Grupa mówi, które miejsce formuły słowo zajmuje (Intencja, Projekcja, Alokacja)
albo że to Wolne Słowo, które nie zajmuje miejsca. Słowo o tej samej nazwie może leżeć w dwóch grupach.

Pola słowa:
- `poziom`: Poziom ze strony;
- `trudnosc`: Trudność; pomiń, gdy jest równa Poziomowi;
- `rodzajZaklecia`: `destrukcji`, `iluzji`, `kinetyczne`, `umyslu`, `wplywu`, `formy`, `kontroli`, `wzrostu` albo
  `swiatla`; pomiń, gdy strona go nie podaje;
- `spor: obrona`: test sporny przeciw Obronie celu (Na Kogoś);
- `odchylenie: tak`: przy porażce zaklęcie zbacza o 1 m za każdy brakujący sukces (Na Kogoś, Na Miejsce);
- `pozaFormula: tak`: słowo działa samo, bez formuły (Słowa Rozkazu);
- `poSlowach`: lista nazw słów, po których to słowo może paść, np. `[Spojrzenie, Wizja]` (Wodne Oko). W walce okno
  Inkantacji ostrzega, gdy w tej turze tuż przed nim padło inne słowo;
- `formuly`: lista nazw formuł, w których wolno inkantować to słowo, np. `[Formuła Zaklinająca]` (Słowa Zaklinania).
  Okno Inkantacji ostrzega przy innej formule i przy słowie poza formułą;
- `wymagaSlow`: lista nazw słów, z których co najmniej jedno musi już paść w tej formule, np. `[Spojrzenie]`
  (Przez Wodę). Okno Inkantacji ostrzega, gdy żadne nie padło;
- `wymagania`: tekst, np. `Typ – Granatowy Mag`;
- `czasowy`: efekt słowa nakładany przyciskiem „Nałóż” (opis w części „Efekt nakładany na cel”). Część z `rosnie: true`
  rośnie za każde Wzmocnienie. Gdy słowo nie ma efektu, który system umie nałożyć, pomiń to pole i opisz działanie
  w tekście;
- `obszar`: kształt i rozmiar obszaru na mapie (Projekcje Formy; opis w części „Obszar zaklęcia na mapie”).

```markdown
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
Opis słowa ze strony.

**Wzmocnienie:** Każde wzmocnienie zwiększa zadawane obrażenia o 1.
```

Pola formuły:
- `budowa`: miejsca na słowa po kolei, rozdzielone znakiem `>`, np. `Intencja > Projekcja > Alokacja`. Miejsce,
  które przyjmuje wiele słów, ma dopisek `(+)`: `Projekcja > Alokacja > Intencja (+) > Zamknięcie`. Miejsce ze stałym
  słowem zapisz nazwą słowa (`Przemiana`, `Nasycenie`) albo rodzajem i słowem (`Alokacja Na Dłoń`). `Słowo
  Transformacji` i `Wzrost` przyjmują tylko słowa z tych grup. Budowa zakończona `Zamknięcie` wymaga słowa Zamknięcie;
  bez niego formuła kończy się na ostatnim miejscu bez `(+)`. Błąd w budowie zatrzymuje budowanie kompendium
  i podaje, co poprawić;
- `wyzwala`: zwykle pomiń. System sam wie z budowy, po którym słowie pokazać efekty. Wpisz `alokacja`, `projekcja`
  albo `intencja` tylko wtedy, gdy formuła ma działać inaczej;
- `przerwanie: tak`: formułę wolno zakończyć w dowolnym miejscu;
- `bezPowtorzen`: rodzaje słów (`intencja`, `projekcja`, `alokacja`, `wolne`) albo grupy (nazwa folderu, np.
  `projekcje-transformacji`), których to samo słowo nie może paść w formule drugi raz, np. `[intencja]`. Okno
  Inkantacji ostrzega przy powtórzeniu;
- `projekcje`: lista nazw Projekcji, które formuła przyjmuje, np. `[Łańcuch, Pole Łańcuchów]`. Okno ostrzega przy
  innej Projekcji;
- `celRazNaTure`: `projekcja` albo `intencja`: każde słowo tego rodzaju trafia cele formuły, a okno ostrzega, gdy
  wskazany cel ta formuła trafiła już w tej turze (Formuła Mokoszy). Alokację na ten sam cel w turze okno sprawdza
  w każdej formule bez tego pola;
- `wymagania`: kto zna formułę, np. `Typ – Błękitne Czarodziejki, poziom 3`.

```markdown
---
typ: formula
nazwa: Podstawowa Formuła
wymagania: Archetyp – Mag
budowa: Intencja > Projekcja > Alokacja
---
Opis formuły ze strony.
```

Szkielety słów i formuł ze strony zasad tworzy `npm run magia-ze-strony -- --forma arkana --lista` (lista),
`--grupa <folder>` albo `--nazwy "Uderzenie,Pocisk"`. Narzędzie nie nadpisuje istniejących plików. W szkielecie
sprawdź opis i dopisz `czasowy`.

### Wiara: modlitwa (`modlitwa`) i Litania (`litania`)
Każda Inwokacja, każde Wezwanie i każda Litania to osobny plik w `content/wiara/`. Gracz dodaje je na kartę
z kompendium „Wiara” i rzuca w sekcji Wiara w panelu Magia: najpierw Inwokacja, potem Wezwania, na końcu Doksologia
przy Litanii. Po każdej udanej Inkantacji czat pokazuje kartę z liczbą Wzmocnień i przyciskiem „Nałóż”.

**Folder decyduje o rodzaju**, więc w pliku nie ma pól `rodzajModlitwy` ani `rodzajLitanii`. Modlitwy leżą
w `wiara/inwokacje/`, `wiara/blogoslawienstwa/` albo `wiara/przeklenstwa/`, Litanie w `wiara/litanie-uswiecenia/`
albo `wiara/litanie-klatwy/`.

Pola modlitwy:
- `poziom`: Poziom ze strony; od niego zależą Wzmocnienia (system liczy je sam z sukcesów);
- `trudnosc`: Trudność; pomiń, gdy jest równa Poziomowi;
- `rodzajZaklecia`: jak w Słowie Mocy, zwykle `swiatla`; pomiń, gdy strona go nie podaje;
- `wymagania`: tekst, np. `Typ – Kapelan, poziom 1`;
- `czasowy`: efekt Wezwania nakładany przyciskiem „Nałóż”. Wezwanie działa jedną rundę, więc wpisz `tury: 1`
  i `koniec: nastepnaTuraUzywajacego`. Część z `rosnie: true` rośnie za każde Wzmocnienie. Inwokacja zwykle nie ma
  efektu: pomiń wtedy to pole.
- Tylko Inwokacja, która zmienia Wezwania w swojej Litanii (wzór: `wiara/inwokacje/inwokacja-bojowa.md`):
  `wezwaniaNaSiebie: tak` (karta Wezwania ma „Nałóż” tylko na rzucającego), `wezwaniaBezOkazji: tak` (Wezwanie
  obok przeciwnika nie prowokuje Ataku Okazyjnego), `wzmacniaWezwania: tak` (każde Wzmocnienie Inwokacji daje
  Wezwaniom darmowe Wzmocnienie w polu „Liczba Wzmocnień”).

Pola Litanii:
- `poziom`: Poziom ze strony;
- `wezwania`: nazwy Wezwań w kolejności ze strony (tej kolejności musi trzymać się Kapłan). Nazwy muszą być takie
  same jak w plikach Wezwań. To pole jest wymagane;
- `czasowy`: efekt Doksologii; pomiń, gdy system go nie umie nałożyć, i opisz działanie w tekście.
- Opis pliku to tekst Doksologii ze strony.

```markdown
---
typ: modlitwa
nazwa: Bieżący Wśród Błękitu
rodzajZaklecia: swiatla
poziom: 1
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - pula: bieganie
      wartosc: 1
    - pula: bieganie
      wartosc: 1
      rosnie: true
---
To Wezwanie przyznaje premię jednej kostki do testów Biegania.
```

```markdown
---
typ: litania
nazwa: Litania Niepowstrzymanego Wędrowca
poziom: 1
wezwania:
  - Ukazujący Prawdę
  - Pokonujący Przeszkody
  - Bieżący Wśród Błękitu
---
Dotknięci Doksologią są niewrażliwi na Trudny Teren
```

Szkielety ze strony zasad tworzy `npm run magia-ze-strony -- --forma wiara --lista` (lista z uwagami, np. o Litanii
bez nazwy), `--grupa <folder>` albo `--nazwy "Płynący Powoli"`. Narzędzie nie nadpisuje istniejących plików.
W szkielecie sprawdź opis i Wezwania, potem dopisz `czasowy`.

### Dzika Magia: Emanacja (`emanacja`)
Każda Emanacja to osobny plik w `content/dzika-magia/<emocja>/`. **Folder decyduje o emocji**, więc w pliku nie ma
pola `emocja`. Gracz dodaje Emanacje na kartę z kompendium „Dzika Magia” i przypisuje każdą do poziomu Mocy
w sekcji Dzika Magia w panelu Magia. Przy Wyładowaniu karta podpowiada Emanacje, które pasują do skupionej Mocy,
a po udanym czat pokazuje kartę z liczbą Wzmocnień i przyciskiem „Nałóż”.

Pola:
- `poziom`: Poziom ze strony. Przypisanie do wyższego poziomu Mocy wybiera gracz na karcie; różnica to Wzmocnienia;
- `rodzajZaklecia`: jak w Słowie Mocy (`wplywu`, `umyslu`, `destrukcji`…); pomiń, gdy strona go nie podaje;
- `wymaganaMoc`: tylko przy emocji złożonej (Wstręt, Zwątpienie, Oddanie, Entuzjazm) i wtedy wymagane: ile Mocy
  musi mieć każda z jej dwóch emocji, np. `{ gniew: 1, smutek: 1 }` przy Wstręcie. Emocja podstawowa tego pola nie ma;
- `wymagania`: inne wymagania tekstem;
- `czasowy`: efekt nakładany przyciskiem „Nałóż”, jak przy Słowie Mocy. Bez `koniec` efekt trwa do następnej tury
  rzucającego. Część z `rosnie: true` rośnie za każde Wzmocnienie;
- `razyZ: przesycenia` (Emanacja): część z `rosnie: true` rośnie za każde Przesycenie zamiast Wzmocnienia (Żywa Woda).
  W Słowie Mocy `razyZ: metry`: rośnie za każdy metr, który gracz wpisuje w czacie (Walnięcie).

```markdown
---
typ: emanacja
nazwa: Izolacja
rodzajZaklecia: umyslu
poziom: 2
wymaganaMoc:
  gniew: 1
  smutek: 1
---
Rzucając to zaklęcie wybierz jedną postać…
```

Wzory: `dzika-magia/gniew/ogien.md` (stan rosnący z Wzmocnieniami), `dzika-magia/gniew/lanca-gniewu.md`
(obrażenia) i `dzika-magia/wstret/izolacja.md` (emocja złożona). Szkielety ze strony zasad tworzy
`npm run magia-ze-strony -- --forma emanacje --lista` (lista z uwagami, np. o poziomie innym niż część strony albo
o sumie wymagań innej niż Poziom), `--grupa gniew` albo `--nazwy "Ogień"`.

### Dzika Magia: Pieśń Barda (`piesn`)
Każda Pieśń to osobny plik w `content/dzika-magia/piesni-barda/` (w kompendium „Dzika Magia” folder „Pieśni Barda”).
Bard śpiewa ją przyciskiem A albo R w sekcji Dzika Magia: test Magii z Występami przeciw Trudności Pieśni. Udana
Pieśń sama dodaje Moc emocji, a każde przebicie Trudności to Wzmocnienie.

Pola:
- `trudnosc`: Trudność ze strony;
- `skupia`: ile Mocy których emocji skupia udana Pieśń, np. `{ radosc: 2 }` (wymagane);
- `zaWzmocnienie`: ile Mocy dochodzi za każde Wzmocnienie, gdy strona tak mówi („pozwala skupić dodatkowo…”);
- `wymagania`: wymagania tekstem;
- `czasowy`: efekt nakładany przyciskiem „Nałóż”. Bez `koniec` trwa do końca tury, w której Bard zaśpiewał.
  Część z `rosnie: true` rośnie za każde Wzmocnienie, np. Obrona sojuszników +1 za Wzmocnienie.

```markdown
---
typ: piesn
nazwa: Pieśń o Złamanej Tarczy
trudnosc: 3
skupia:
  smutek: 3
czasowy:
  efekty:
    - statystyka: obrona
      wartosc: -1
      rosnie: true
---
Opowieść o…
```

Szkielety ze strony zasad tworzy `npm run magia-ze-strony -- --forma piesni --lista` albo `--grupa piesni-barda`.

### Obszar zaklęcia na mapie (`obszar`)
Słowo Mocy, modlitwa, Litania, Emanacja, Pieśń i zwykłe zaklęcie mogą mieć pole `obszar`. Wtedy karta czatu
zaklęcia (przy Arkanach karta efektów formuły albo karta testu słowa spoza formuły) ma przycisk „Połóż obszar”.
Gracz kładzie obszar myszą, żetony w nim stają się celami, a przyciski „Nałóż” tej karty dotyczą postaci, które w nim stoją.
Przy ustawieniu świata „System nakłada sam” efekt trafia na nie zaraz po położeniu, a zaklęcie z obrażeniami czeka na „Nałóż”.
Obszar znika po jednej turze; gracz przedłuża go w panelu „Obszary na mapie”.

Pola (w nawiasach `{ }` albo wcięte pod `obszar:`):
- `ksztalt` (wymagany): `kolo` (koło o promieniu `metry`), `aura` (koło wokół żetonu rzucającego, idzie razem z nim),
  `stozek` (stożek o długości `metry`), `linia` (linia o długości `metry`), `ciecie` (pole punktu zaczepienia i `metry`
  z każdej jego strony), `kwadrat` (bok `metry`, punkt zaczepienia w rogu), `trojzab` (trzy promienie o długości `metry`)
  albo `gwiazda` (osiem promieni o długości `metry`). Pole punktu zaczepienia nie należy do Stożka, Trójzęba i Gwiazdy;
- `metry`: promień, długość albo bok bez Wzmocnień (domyślnie 0). Koło i aura z `metry: 0` i `zaPrzesycenie` kładą się dopiero od
  pierwszego Przesycenia, bo bez niego zaklęcie działa na jedną postać;
- `zaWzmocnienie`: o ile metrów obszar rośnie za każde Wzmocnienie, także darmowe;
- `zaPrzesycenie`: tylko przy Emanacji, o ile metrów obszar rośnie za każde Przesycenie („Podniesienie” na stronie znaczy to samo);
- `szerokosc`: tylko przy `linia`, szerokość w metrach (domyślnie 1);
- `szerokoscZaPrzesycenie`: tylko przy `linia` Emanacji, o ile metrów linia jest szersza za każde Przesycenie (2 to jedno pole
  z każdego boku);
- `pola`: ile osobnych obszarów gracz kładzie z jednej karty, jeden po drugim (pomiń przy jednym obszarze). Przy
  formule Arkanów „Nałóż” nowych słów działa na każdą postać tyle razy, na ilu polach z tej karty stoi jej żeton;
- `polaZaWzmocnienie`: ile pól więcej za każde Wzmocnienie;
- `czesci`: z ilu kształtów składa się jeden obszar. Gracz kładzie je po kolei, a postać, która stoi w kilku, dostaje efekt
  raz. Tym różni się od `pola`;
- `czesciZaWzmocnienie`: ile części więcej za każde Wzmocnienie;
- `czesciPodwaja: true`: każde Wzmocnienie rozdwaja końcowe części (3, 7, 15);
- `wybor: true`: po położeniu okno pokazuje postacie w środku i pyta, na które działa zaklęcie;
- `czeka: true`: zaklęcie nie działa od razu po położeniu, tylko np. przy ruchu w obszarze albo na początku tury (Żar), więc przy
  „System nakłada sam” efekt czeka na „Nałóż”;
- `dla`: na kogo w obszarze działa zaklęcie: `sojusznicy` (razem z rzucającym), `przeciwnicy` albo `inni` (wszyscy oprócz
  rzucającego). Pomiń, gdy działa na wszystkich. Wpisz je zawsze, gdy zaklęcie pomaga albo szkodzi tylko części postaci,
  bo inaczej „System nakłada sam” da efekt wszystkim. Kto jest sojusznikiem, mówi nastawienie żetonu.

Linia nie dłuższa i nie szersza niż jedno pole kładzie się na siatce kwadratowej jako jedna cała kratka pod kursorem. Dłuższa
albo szersza zaczyna się na polu obok kursora i ma 8 kierunków.

```yaml
obszar: { ksztalt: linia, metry: 3, zaWzmocnienie: 3, szerokosc: 5 }   # Fala: pas 5 m na 3 m, +3 m za Wzmocnienie
obszar: { ksztalt: stozek, metry: 3, zaPrzesycenie: 1 }   # Ryk Narwii: stożek 3 m, +1 m za Przesycenie
obszar: { ksztalt: linia, metry: 2, szerokosc: 3, zaPrzesycenie: 1, szerokoscZaPrzesycenie: 2 }   # Żar: pas 3 m na 2 m, za Przesycenie 1 m dłuższy i po 1 m szerszy z obu boków
obszar: { ksztalt: linia, metry: 1, szerokosc: 1, pola: 10, polaZaWzmocnienie: 10 }   # Deszcz: 10 pól 1 × 1 m, +10 za Wzmocnienie
obszar: { ksztalt: kwadrat, metry: 1, czesci: 5, czesciZaWzmocnienie: 5 }   # Szlak: jeden obszar z 5 pól, +5 za Wzmocnienie
obszar: { ksztalt: kolo, metry: 1, zaWzmocnienie: 2, wybor: true }   # Kontrolowana Sfera: mag wybiera, na kogo działa
```

Wzory: `arkana/projekcje-formy/wiazka.md`, `arkana/projekcje-formy/fala.md`, `arkana/projekcje-formy/deszcz.md`, `wiara/inwokacje/podstawowa-inwokacja.md`.
Rozmiaru, którego nie ma w tekście strony, szukaj na obrazku pod opisem zaklęcia. Gdy nie ma go nigdzie, wpisz rozsądny
i dopisz pytanie do `docs/PYTANIA-DO-AUTORA.md`.

### Skutki obszaru w czacie (`skutkiObszaru`)
Receptura (Pył, Oliwa, Petarda, Maść), każde zaklęcie i cecha bestii mogą mieć pole `skutkiObszaru`. Gdy obszar leży
na mapie, a żeton postaci do niego wchodzi, porusza się w nim, z niego wychodzi albo zaczyna lub kończy w nim turę
w walce, czat pokazuje kartę z przyciskami. System niczego nie nakłada sam: MG albo gracz klika, jeśli skutek działa.

Listy według chwili (każda opcjonalna, co najmniej jedna):
- `wejscie`: żeton wszedł do obszaru albo przez niego przeszedł;
- `ruch`: żeton poruszył się w obszarze albo do niego wszedł;
- `poczatekTury`, `koniecTury`: tura postaci w walce zaczyna się albo kończy, gdy żeton stoi w obszarze;
- `wyjscie`: żeton wyszedł z obszaru;
- `poczatekTuryEfektu`: początek tury postaci, która ma efekt tego źródła, także poza obszarem (Oliwa z Cykuty:
  „do momentu ugaszenia na początku każdej tury”); karta przychodzi, dopóki postać ma któryś stan z tego efektu;
- `poczatekTuryUzywajacego`: początek tury postaci, która nałożyła efekt; karta idzie osobno do każdej postaci z tym
  efektem (Schwytanie hieny: obrażenia dla Schwytanego, dopóki jest Unieruchomiony);
- `koniecTuryEfektuBezRuchu`: koniec tury postaci, która ma efekt tego źródła, gdy w tej turze nie ruszyła się
  (żaden Ruch z listy ani przesunięty żeton; Redest);
- `poczatekTuryWlasnej`: tylko w cesze bestii, początek tury samej bestii, bez efektu i obszaru (Śluz Damokosza).

Gdy źródło ma listę `poczatekTuryEfektu` albo `poczatekTuryUzywajacego`, „Nałóż” zostawia na postaci efekt także
wtedy, gdy pole `czasowy` jest puste albo go nie ma (Mdłości). Taki efekt trwa do zdjęcia, a karta go szuka.

Pozycja listy to jeden skutek (dwa skutki w jednej pozycji zatrzymują budowę z błędem; każdy zapisz od nowego „- ”):
- `efekt: true`: efekt z pola `czasowy` (przycisk „Nałóż”); receptura bez pola `czasowy` i bez `zatrucie` nie może
  go mieć;
- `stan` (+ `poziom`, `tury`): stan jako osobny efekt; przy `unieruchomienie` pole `opis` podaje Siłę (`opis: Siła 5`);
- `obrazenia` + `typ` (`fizyczne`, `obuchowe`, `podpalenie`, `krwawienie`, `zatrucie`, `leczenie`) (+ `nieuniknione: true`);
  `leczenie` liczy się jak Magiczne Leczenie; `sasiedzi: true` (przy stanie albo obrażeniach w `poczatekTuryEfektu`)
  daje przycisk postaciom obok postaci z efektem, a nie jej samej (Nosiciel); przy samym `opis` przypomnienie
  pokazuje się tylko wtedy, gdy ktoś stoi obok;
- `test` (atrybut albo umiejętność, np. `wola`) + `trudnosc` (+ `opis`): przycisk testu dla właściciela postaci;
- `zdejmij` (nazwa stanu): przycisk „Zdejmij”, tylko w liście `wyjscie`;
- sam `opis`: przypomnienie bez przycisku.

`raz: true`: skutki `wejscie` i `ruch` każda postać dostaje tylko raz (Żar). `razWRundzie: true`: te same skutki
każda postać dostaje raz na rundę walki (Grzęzawisko Osłabienia).

Petarda i Mina nie dają kart przy ruchu (`wejscie`, `ruch`, `wyjscie`): Petardę rozlicza karta wybuchu, a Minę
przycisk „Wybuch”, gdy żeton wejdzie na jej pole.

```yaml
skutkiObszaru:
  wejscie:
    - efekt: true
  wyjscie:
    - zdejmij: oslepienie
```

Wzory: `receptury/pyly/pyl-z-szamury.md`, `receptury/oliwy/oliwa-z-cykuty.md`, `receptury/pyly/pyl-z-rusalki.md`,
`dzika-magia/wstret/zar.md`, `dzika-magia/wstret/mdlosci.md`, `dzika-magia/wstret/nosiciel.md`,
`bestiariusz/psowate/hiena.md` (Schwytanie), `bestiariusz/gady/damokosz.md`.

### Tabela losowania (`tabela`)
Plik w `content/tabele/` staje się tabelą losowania w Foundry. Tekst przed pierwszym wynikiem to opis tabeli. Każdy
wynik zaczyna się nagłówkiem `## numer – nazwa` (kilka wyników kości: `## 2–3 – nazwa`), a tekst pod nim to treść
wyniku. Wyniki numeruj po kolei od 1.

Pola:
- `formula`: kość, np. `1d6`; pomiń, a system weźmie kość od 1 do ostatniego numeru;
- `emocja`: przy tabeli Wybuchu Mocy emocja podstawowa (`gniew`, `smutek`, `strach`, `radosc`). Po niej przycisk
  na karcie czatu znajduje tabelę, więc każda emocja ma dokładnie jedną.

```markdown
---
typ: tabela
nazwa: "Wybuch Mocy: Gniew"
emocja: gniew
---
Źródło: Postać, część „Dzika Magia”, „Wybuch Mocy”.

## 1 – Wybuch Ognia

Tekst wyniku…
```

Tabele Wybuchu Mocy ze strony tworzy `npm run magia-ze-strony -- --forma tabele`.

### Receptura (`receptura`)
`rodzaj` (mikstura, masc, oliwa, trucizna, pyl, zastrzyk, petarda, raca, inne), `poziom`, `zatrucie`, `ilosc`
(zwykle pomijane), `odpoczynek` (tyle dodatkowego Zdrowia leczy Odpoczynek, gdy gracz zaznaczy recepturę w jego
oknie; wzór: `receptury/masci/masc-z-zakrzypu.md`), `cena`. Plik kładzie się w podfolderze rodzaju, np. `receptury/mikstury/antidotum.md`.
Przycisk „Nałóż” receptury dolicza celowi jej `zatrucie` (także receptura bez pola `czasowy` ma wtedy ten przycisk).
Wyjątek: Oliwa, bo zatruwa Podpalonego na początku jego tury, a nie przy trafieniu.

Trucizna (`rodzaj: trucizna`) ma w panelu Alchemii przyciski „Nałóż na broń” (Akcja albo Reakcja): gracz wybiera
założoną broń i liczbę dawek (buteleczka to 3), a broń zapamiętuje truciznę i dawki. Okno ataku tą bronią ma pozycję
trucizny, a karta ataku przycisk „Nałóż” z jej efektem (`czasowy`) i Zatruciem za każdą aktywowaną dawkę, tylko na
cel, któremu atak zadał co najmniej 1 Obrażenie Fizyczne. „Nałóż” zużywa dawki z broni. Klik w truciznę przy broni
w ramce Ataki zmywa ją z broni.

Petarda może mieć pole `wybuch` z liczbami stref 1, 2 i 3. Po położeniu obszaru Petardy karta w czacie wypisuje, kto
stoi w której strefie, z przyciskami „Zadaj” (obrażenia strefy) i „Nałóż” (efekt z pola `czasowy`). Każda liczba może
być jedna (ta sama w każdej strefie) albo listą do trzech liczb:

```yaml
wybuch:
  obrazenia: [6, 5, 4]   # obrażenia w strefie 1, 2 i 3
  typ: obuchowe          # bez tego pola: fizyczne
  penetracja: 5          # Pancerz celu mniejszy o tyle
  razy: [4, 3, 2]        # ile razy rośnie część efektu z „rosnie: true” (np. poziomy Podpalenia)
  tury: [3, 2, 1]        # czas efektu z pola „czasowy” w strefie
```

### Okrzyk (`okrzyk`)
`atrybut` (zwykle `charyzma`), `umiejetnosc` (np. `perswazja`, `blef`, `zastraszanie`), `wymagane` (efekt liczy się
za każde tyle sukcesów, zwykle 3; `0`: zasady nie każą rzucać, więc „Nałóż” jest także bez sukcesu, wzór: `okrzyki/tam.md`), `auto` (sukcesy automatyczne), `przeciw: hart`, gdy okrzyk jest testem spornym
przeciw Hartowi celu. `koszt: reakcja`, gdy to reakcja Okrzyku (Pomoc, Prowokacja); bez tego pola okrzyk zużywa Akcję.
`przebicia: true` (razem z `przeciw: hart`), gdy zasada mówi „za każde przebicie” (Omamienie, Przerażenie): w teście spornym efekt liczy się
z przebić każdego celu, czyli z tego, o ile sukcesów okrzyk pokonał jego Hart. Wtedy `wymagane` mówi, co ile przebić
(`wymagane: 3` przy „za każde 3 przebicia”, `wymagane: 1` przy „za każde przebicie”). Karta w czacie pokazuje
przebicia przy każdym celu. Wzór: `okrzyki/przerazajacy-ryk.md`.

### Efekt nakładany na cel (`czasowy`)
Działa w okrzyku, zaklęciu, recepturze, atucie, broni oraz na poziomach archetypu i typu. Po użyciu w czacie pojawia się
przycisk „Nałóż”. Po kliknięciu cel dostaje efekt na podaną liczbę tur. W archetypie i typie zapis jest inny (część
„Archetypy i typy”).

```yaml
czasowy:
  nazwa: Złamany duch      # bez tego pola efekt nazywa się jak wpis
  tury: 2                  # 0 = działa, dopóki ktoś go nie usunie
  koniec: turaUzywajacego  # czyja tura liczy czas (patrz niżej); bez tego pola: okrzyk nastepnaTuraUzywajacego, reszta turaCelu
  efekty:                  # tak samo jak w atutach
    - statystyka: obrona
      wartosc: -2
    - pula: atak
      wartosc: -1
      rosnie: true         # liczy się tyle razy, ile mówi wynik (patrz niżej)
  stany:
    - stan: przerazenie
    - stan: krwawienie
      poziom: 2            # bez tego pola: 1
      tury: 5              # tylko przy krwawieniu, bez tego pola: 3
    - stan: oslabienie
      rosnie: true
  obrazenia:               # obrażenia albo leczenie zaraz po nałożeniu
    - typ: obuchowe        # fizyczne, obuchowe, podpalenie, krwawienie, zatrucie albo leczenie (Magiczne Leczenie)
      wartosc: 2           # bez tego pola: 1
    - typ: fizyczne
      wartosc: 1
      rosnie: true         # +1 za każde Wzmocnienie (Zaliczenie, przebicie)
      nieuniknione: true   # bez Pancerza i Odporności celu (nie przy leczeniu)
  zdejmij:                 # stany, które cel traci zaraz po nałożeniu
    - stan: krwawienie     # stan z listy stanów albo: wybrany, negatywny, mikstury (patrz niżej)
      poziom: 1            # bez tego pola albo 0: cały stan
      rosnie: true         # +1 poziom za każde Wzmocnienie (tylko z poziomem)
  trwaDo: zaklecie         # zaklecie albo walka (patrz niżej); bez tego pola liczą się tury
  trwaZeStanem: podpalenie # efekt znika, gdy ten stan z tego efektu spadnie do 0 (Oliwy)
  coIle: 2                 # tylko w broni i atucie: rośnie raz za każde 2 przebicia (bez tego pola: za każde)
  jednorazowy: uzycie      # efekt znika po jednym użyciu (patrz niżej): uzycie, test albo obrona
  wielokrotny: true        # „Nałóż” działa na ten sam cel wiele razy (kilka wybuchów, igieł, odbić)
  znacznik: true           # efekt bez liczb, sama nazwa na postaci (Łaska, Szepty)
```

`jednorazowy` (Litanie Uświęcenia):
- `uzycie`: efekt znika, gdy postać użyje jego przycisku z listy akcji, więc efekt musi mieć `darmowe` albo `reakcja`
  (Litania Boskiej Mocy: `darmowe: dodatkowaAkcja`);
- `test`: okno następnego testu postaci (także Ataku i Obrony) ma zaznaczoną pozycję „Zużyj”; gdy gracz jej nie
  odznaczy, karta testu wymienia efekt, a po rzucie efekt znika (Litania Wiekuistej Obecności); wyniku system nie zmienia;
- `obrona`: przy następnej obronie przed Atakiem czat przypomina o efekcie, a efekt znika (Litania Uświęcenia,
  poziom 5: ten Atak chybia).

Efekt z `test`, `obrona` albo `znacznik: true` może nie mieć `efekty`, `stany` ani `obrazenia`. Przy
`wielokrotny: true` przycisk „Nałóż” przy postaci zostaje po kliknięciu, a napis obok liczy nałożenia; prawy klik na
napisie cofa ostatnie. Przycisk „Nałóż na zaznaczone” jest wtedy na karcie zawsze, także gdy przy rzucie ktoś był
wskazany (odbicia Błyskawicy, kolejne drzazgi).

Obrażenia z `obrazenia` przechodzą przez Pancerz albo Odporność celu, chyba że mają `nieuniknione: true`. Leczenie
(`typ: leczenie`) dolicza się do Magicznego Leczenia celu: gdy suma wyleczona magią dojdzie do jego Zdrowia, magia
przestaje go leczyć. Efekt może mieć same `obrazenia`, bez `efekty` i `stany`; wtedy `tury` nie mają znaczenia.
Inne rodzaje leczenia w `obrazenia` (`typ`): `leczenieOgluszajacych` (Magiczne Leczenie tylko z obrażeń Obuchowych,
Kojący Zmierzch), `leczenieZwykle` (leczenie bez limitu Magicznego Leczenia, mikstury), `leczenieZwykleOgluszajacych`
(to samo, tylko z obrażeń Obuchowych) i `odtrucie` (o tyle mniej Zatrucia, Antidotum). Czat pisze, ile cel odzyskał.
`utrataKoncentracji` zabiera celowi tyle Koncentracji, ile `wartosc` (nie poniżej 0; Niepojęty Majestacie); prawy klik
na napisie „Nałożono” ją oddaje. Obrażenia z efektu zaklęcia (Arkana, Wiara, Dzika Magia, zwykłe zaklęcia) dostają
premię z efektu `obrazeniaZaklec` tego, kto nakłada (Animusz).

Obrażenia zależne od postaci (pola pozycji w `obrazenia`):
- `naPoziom: sila`: `wartosc` razy atrybut tego, kto nakłada (Rozerwanie: obrażenia równe Sile);
- `zaStanCelu: podpalenie`: `wartosc` razy poziom tego stanu u celu sprzed nałożenia; cel bez stanu nic nie traci
  (Litania Świętego Ognia, Krwawe Gusła). Premia z Animuszu dochodzi raz. Nie łączy się z `naPoziom`;
- `gdyStanCelu: krwawienie` z `gdyPoziomCelu: 3`: pozycja liczy się tylko przy celu, który ma co najmniej tyle poziomów
  tego stanu (Rozszarpanie wilka: 3 obrażenia przy 3 poziomach Krwawienia).

Przy stanie `krwawienie` pole `podnosi: true` podnosi poziom Krwawienia, które cel już ma (to, które trwa najdłużej),
zamiast dodać nowe; przy 3 poziomach nic się nie dzieje. Cel bez Krwawienia dostaje je zwyczajnie.

W efektach nakładanych `darmowe: celowanie` z `rosnie: true` daje darmowe Celowanie, które kładzie naraz 1 znacznik
i 1 więcej za każde Wzmocnienie (Prowadzący do Celu), najwyżej do limitu Celowania postaci.

`zdejmij` zdejmuje stany zaraz po kliknięciu „Nałóż”: stan z listy stanów (np. `zmeczenie`, `krwawienie`,
`podpalenie`), `wybrany` (gracz wybiera w okienku jeden stan celu i cel traci go w całości), `negatywny` (to samo,
ale bez Inspiracji, Szału, Flankowania i Osaczenia) albo `mikstury` (cel traci efekty mikstur, bez poziomu). Prawy klik na napisie „Nałożono” cofa
nałożenie i przywraca zdjęte stany. Efekt może mieć samo `zdejmij`.

`podnies` podnosi poziom stanu, który cel już ma, zaraz po kliknięciu „Nałóż”: `stan` to stan z listy albo `posiadane`
(każdy stan z poziomami, który cel ma, poza Inspiracją, Szałem, Flankowaniem i Osaczeniem; Przeklinający Wrogów), `poziom` (bez tego pola: 1) i `rosnie` (+1 za każde
Wzmocnienie). Stanu, którego cel nie ma, `podnies` nie dodaje. Efekt może mieć samo `podnies`.

Siła Unieruchomienia (w stanie `unieruchomienie`): `sila` to liczba zapisana w stanie (Bazyleum: 4), `silaRosnie`
dodaje tyle za każde Wzmocnienie, a `silaDodaj: true` sprawia, że u celu, który już jest Unieruchomiony, Siła rośnie
o tę liczbę, a nowy efekt zapisuje całą Siłę (Pętanie, Poprawa Chwytu). Bez `sila` stan dostaje Siłę tego, kto nakłada; nie łącz
`sila` z polem `silaUnieruchomienia`. Przy stanach `przerazenie` i `szal` `sila` i `silaRosnie` to Trudność Wyzwolenia Hartem;
bez nich jest zwykła (Przerażenie 2, Szał 3). Okno testu Wyzwolenia ma zapisaną Trudność, a karta testu przycisk: po
sukcesie zdejmuje stan, po porażce obniża Trudność o liczbę sukcesów (przy 0 stan znika).

Efekt `odpornoscNaStan` (w atucie i w `czasowy`) sprawia, że postać nie dostaje tego stanu z „Nałóż”, ataków i końca
tury, a czat to pisze (`negatywne`: wszystkie stany poza Inspiracją). Ręczne kliknięcie ikony na karcie i w HUD działa
dalej, żeby MG mógł poprawić stan.

`trwaDo` zastępuje tury: `zaklecie` (do końca albo zerwania zaklęcia tego, kto nałożył; gdy jego zaklęcie już się
skończyło, liczą się `tury`), `walka` (do usunięcia walki z trackera). `trwaZeStanem` to stan z `stany` tego samego
efektu: gdy jego poziom spadnie do 0 (gaszenie Podpalenia, zdjęcie ikony), znika cały efekt.

`skrypty` (lista kluczy z tabeli skryptów niżej) działają u celu, dopóki trwa efekt: Litania z `skrypty: [okazjaPoChybieniu]`
daje dotkniętemu darmowy Atak Okazyjny po chybieniu (`wiara/litanie-uswiecenia/litania-walki-z-olbrzymami.md`). Efekt
z samymi `skrypty`, bez `efekty` i `stany`, jest poprawny.

Pozycja `obrazenia` może mieć `pozycja: Nazwa`: przycisk „Nałóż” z tymi obrażeniami pokazuje się osobno, pod tą nazwą,
przy karcie pozycji listy akcji o tej nazwie (dwie Komendy jednego poziomu: Duszenie i Ugryzienie w
`archetypy/wladca-bestii/zmijolap.md`).

`wymagaCelu` to warunek celu: stan z listy stanów (z `wymagaPoziomu`: co najmniej tyle poziomów) albo
`bezReakcjiObronnej` (cel nie wykonał w tej turze Uniku, Parowania ani Zasłony). Gdy gracz używa zdolności z listy akcji
albo Słowa Mocy i wskazuje cel klawiszem T, a cel warunku nie spełnia, system ostrzega, ale niczego nie blokuje. Wzory:
`bestiariusz/psowate/hiena.md` (Rozszarpanie: Schwytany, czyli Unieruchomiony), `arkana/slowa-kontroli/kokon.md`
(3 poziomy Unieruchomienia), `archetypy/wojownik/obronca.md` (Obrona).

Efekt `poziomAtrybutu` (atrybut wyższy o tyle poziomów, karta przelicza z niego pule) działa też w `czasowy`. Zamiast
atrybutu może mieć cel do wyboru przy kliknięciu: `wybrany` (dowolny atrybut), `wybranyFizyczny` (Siła, Zręczność albo
Krzepa) albo `fizyczneLiczby` (okienko pyta o liczbę poziomów dla każdego atrybutu fizycznego, Wzmocniona Przemiana).
Efekt `atrybutRowny` (tylko w `czasowy`) ustawia atrybut na liczbę wpisaną w okienku, bez `wartosc` (Kształt Bestii:
`atrybutRowny: fizyczneLiczby`); 0 zostawia atrybut postaci.

`koniec` mówi, kiedy mija tura efektu:
- `turaCelu`: na koniec tury postaci, która ma efekt (np. stany, „cel do końca swojej tury”);
- `nastepnaTuraUzywajacego`: na początku następnej tury tego, kto użył („do końca rundy”, „do początku twojej
  następnej tury”); okrzyki mają to bez wpisywania;
- `turaUzywajacego`: na koniec tury tego, kto użył („do końca twojej tury”);
- `turaBiezaca`: na koniec tury, która trwa w chwili użycia („do końca obecnej tury”, np. reakcja w cudzej turze);
  czas liczy postać, która ma wtedy turę.

W efekcie nakładanym `naPoziom` przy `statystyka` i `pula` może wskazać też wartość z karty tego, kto użył:
`parowanie` (Parowanie), `zaslona` (Zasłona) albo `zaslonaPolowa` (połowa Zasłony, w górę). Przykład Obrony
Obrońcy („dodaj swoje Parowanie do Obrony towarzysza”): `pula: obrona`, `wartosc: 1`, `naPoziom: parowanie`.

`rosnie: true` przy efekcie z liczbą albo przy stanie znaczy „za każde…”. W okrzyku liczy się tyle razy, ile Zaliczeń,
w zaklęciu tyle, ile Wzmocnień, w ataku tyle, ile przebić na danym celu. Atut, zdolność i receptura bez rzutu liczą się
tyle razy, ile gracz wpisze w czacie przy przycisku „Nałóż”. Tak samo okrzyk z `wymagane: 0`, a okrzyk z `przebicia: true` liczy przebicia celu. Część bez `rosnie` działa raz. Przykład Obelgi („postać
otrzymuje Urazę. Za każde 3 sukcesy zwiększ karę Urazy do Ataku o 1”): Uraza bez `rosnie`, `pula: atak` z `wartosc: -1`
i `rosnie: true`.

Stany: `flankowanie` (każdy atak na postać jak z Pełnej Flanki, Omamienie), `inspiracja`, `krwawienie`, `nieprzytomnosc`, `odsloniecie`, `osaczenie`, `oslabienie`, `oszolomienie`,
`oslepienie`, `paraliz`, `podpalenie`, `powalenie`, `przerazenie`, `rozkojarzenie`, `rozproszenie`, `szal`,
`unieruchomienie`, `uraza`, `zaskoczenie`, `zmrozenie`, `zmeczenie`. Broń ma też pole `progEfektu`: od ilu zadanych
obrażeń nakłada efekt (bez niego po każdym trafieniu).

### Akcja (`akcja`)
`koszt` jak w nawiasie zdolności (patrz niżej, np. `akcja Ruchu`, `reakcja Dobycia`), opcjonalnie `wywolanie`:
wbudowane działanie po kliknięciu (`atak`, `przygotowanie`, `zaslona`, `celowanie`, `unik`, `parowanie`,
`odskok`, `bieg`, `przeladowanie`, `dobycie`: okno wyboru broni i tarcz do ręki). Bez `wywolanie` akcja zużywa koszt i pokazuje opis w czacie.

## Zdolności z kosztem: lista akcji i reakcji

Ramka z nazwą w pogrubieniu i kosztem w nawiasie trafia sama na listę akcji i reakcji na karcie (zakładka Bitwa),
gdy postać ma przedmiot z tym opisem (archetyp i typ od danego poziomu, atut, broń, plemię…):

```markdown
> **Niosący Pył** (akcja Ruchu)
> Opis, który pokaże się w czacie.
```

Rozpoznawane koszty: `akcja`, `akcja Ruchu` (albo innej: Ataku, Interakcji, Inkantacji, Komendy…), `reakcja`,
`reakcja Ataku Okazyjnego` (albo innej), `akcja lub reakcja Ataku` (gracz wybiera), `darmowa akcja Ruchu`.
Zdolność z kosztem „Ataku” otwiera okno ataku. Pogrubienie bez takiego nawiasu to zwykły tekst.

## Archetypy i typy

Każdy archetyp ma swój folder, np. `content/archetypy/mag/`. W nim jest `_archetyp.md` (sam archetyp) i po jednym
pliku na typ (`wolni-magowie.md`). Poziomy zapisuje się w opisie nagłówkami `## Poziom N – Nazwa`:

```markdown
---
typ: typ
nazwa: Wolni Magowie
archetyp: Mag
---
Opis typu (może go nie być).

## Poziom 1 – Własna Droga

Tekst zdolności.

> **Nazwa reakcji** (reakcja)
> Opis reakcji w ramce.

## Poziom 2 – Wolne Słowa

Tekst zdolności.
```

- `archetyp` w typie musi być dokładnie nazwą archetypu z `_archetyp.md` (np. „Władca Bestii”).
- `wymagania` (opcjonalnie), np. `wymagania: Zdolność – Czytanie i Pisanie`.
- Numer poziomu jest obowiązkowy (1–10) i nie może się powtórzyć. Poziom bez nazwy i opisu wolno pominąć.
- Drogi (Mazari) to sekcje `## Droga – Baran` na końcu pliku typu, a w nich `### Poziom 3 – Barania Szarża`. Poziom
  drogi zastępuje na karcie poziom typu o tym samym numerze, jeśli ten nazywa się „Droga …”.
- Każdy inny nagłówek `## Tytuł` (np. `## Pieśni Barda`) trafia na koniec opisu.
- Każdy poziom to jedna zdolność. Gdy postać osiągnie ten poziom, zdolność pojawia się na karcie jako osobny przedmiot,
  a jeśli ma ramkę z kosztem, także na liście akcji i reakcji.
- Stałe premie z poziomów zapisuje się w nagłówku jako `efekty`, tak samo jak w atutach (rodzaje w tabeli niżej,
  w części „Atuty”), z dodatkowym polem `odPoziomu`: efekt działa od tego poziomu (1–10). Efekt bez `odPoziomu`
  trafia do zdolności z poziomu 1. Efekt staje się częścią zdolności z podanego poziomu, więc ten poziom musi mieć nazwę.
  Archetyp ma poziom swojego typu. Reakcję z ramką w treści zapisuje sama ramka. Gdy tekst zdolności nie ma ramki,
  a daje atak za Reakcję, zapisz `reakcja` z `atak` (wzór: Moment Słabości i Pikujący Sokół w
  `archetypy/alchemik/mazari.md`). Ramki „Mordercze Tempo” (atak za Reakcję) i „Pogoń” (test Sterowania, potem Atak
  Okazyjny bez drugiej Reakcji) i „Taranowanie” (test Sterowania przeciw Obronie celu) mają działanie wpisane w kod
  po nazwie, więc nie zmieniaj ich nazw.

```yaml
efekty:
  - statystyka: parowanie   # Wojownik, poziom 4: Pewne Parowanie
    wartosc: 1
    odPoziomu: 4
  - statystyka: zaslona
    wartosc: 1
    odPoziomu: 4
```

- Efekt, który zdolność nakłada na siebie, sojusznika albo przeciwnika na kilka tur („premia do początku twojej następnej
  tury”, „przeciwnik otrzymuje punkt Zmęczenia do końca rundy”), zapisuje się w nagłówku jako lista `czasowy`. Każda
  pozycja ma `odPoziomu` (wymagane, 1–10) i pola jak `czasowy` w atucie, bez `coIle`. Jeden poziom ma najwyżej jeden
  taki efekt. Gracz klika przy zdolności w zakładce Archetyp ikonę „Pokaż na czacie” (albo używa jej z listy akcji, gdy
  ma ramkę), a karta w czacie ma przyciski „Nałóż” i „Nałóż na siebie”. Wzór: `content/archetypy/lotr/rzezimieszek.md`.

```yaml
czasowy:
  - odPoziomu: 2            # Rzezimieszek, poziom 2: Miraż
    nazwa: Miraż
    tury: 1
    koniec: nastepnaTuraUzywajacego
    efekty:
      - pula: obrona
        wartosc: 1
```

- Zdolność, której nie da się opisać efektami, może mieć skrypt (tabela skryptów w części „Atuty”). Zapisuje się go
  w nagłówku jako listę `skrypty`: każda pozycja ma `skrypt` i `odPoziomu` (wymagane, 1–10). Jeden poziom ma najwyżej
  jeden skrypt. Skrypty, które w tabeli działają przy ataku z ramki albo darmowego działania atutu, działają tak samo
  przy zdolności. Wzór: `content/archetypy/wojownik/obronca.md` (Zatrzymanie: obrażenia z Przebić i Unieruchomienie).

```yaml
skrypty:
  - skrypt: dwaSztychy      # Obrońca, poziom 2: Zatrzymanie
    odPoziomu: 2
```

- Stała premia zdolności, która działa tylko w jakiejś sytuacji („podczas działania maści”), ma `zawsze: false` tak jak
  w atucie. Nazwę sytuacji zapisuje się w nagłówku jako listę `warunki`: każda pozycja ma `warunek` i `odPoziomu`. Na
  karcie postaci, przy zdolności w zakładce Archetyp, pojawia się pole z tą nazwą do zaznaczenia. Wzór:
  `content/archetypy/strzelec/stalomiot.md` (Taniec Stalomiota).

```yaml
efekty:
  - statystyka: obrona      # Stalomiot, poziom 6: Taniec Stalomiota
    wartosc: 1
    zawsze: false
    odPoziomu: 6
warunki:
  - warunek: po ruchu w tej turze
    odPoziomu: 6
```

- Przedmioty, które postać dostaje razem z poziomem (Podstawowa Formuła Maga, Podstawowa Inwokacja Kapłana, Formuła
  bractwa, Inwokacja typu, Okrzyk Herolda), zapisuje się jako listę `przedmioty`: każda pozycja ma listę nazw `przedmioty` i `odPoziomu`.
  Poziom musi mieć nazwę w treści. Gdy postać osiągnie ten poziom (także w kreatorze), system szuka przedmiotów po nazwie
  w kompendiach Arkana, Wiara, Dzika Magia, Zaklęcia i Okrzyki i dodaje je na kartę raz. Usunięty przez gracza nie wraca, a gdy
  postać już ma przedmiot o tej nazwie, drugiego nie dostaje. Okrzyk z poziomu znika z karty, gdy postać straci ten poziom
  albo typ, i wraca po ponownym osiągnięciu poziomu; formuły i inne przedmioty zostają. Wzory: `archetypy/mag/_archetyp.md`,
  `archetypy/kaplan/_archetyp.md`, Okrzyki: `archetypy/herold/dowodca.md`.

```yaml
przedmioty:
  - przedmioty: [Podstawowa Formuła]   # Mag: formuła od pierwszego poziomu
    odPoziomu: 1
```

- Efekt, efekt nakładany na cel, skrypt i warunek zdolności z drogi (Mazari) mają dodatkowe pole `droga`: nazwę drogi z nagłówka
  `## Droga – Nazwa`. Wtedy `odPoziomu` to numer poziomu tej drogi (`### Poziom 5 – …`), który musi być w treści.
  Wzór: `content/archetypy/alchemik/mazari.md`.

```yaml
efekty:
  - bron: obrazenia         # Mazari, Droga Wąż, poziom 5: Bolesny Punkt
    wartosc: 1
    naPoziom: intelekt
    zawsze: false
    droga: Wąż
    odPoziomu: 5
```

## Plemiona i stany

Plemię (`plemie`): `jezyki` (tekst), `umiejetnosci` (umiejętności startowe z poziomem) i `premie` (premie do testów,
które gracz zaznacza w oknie testu, gdy pasują do sytuacji).

```yaml
umiejetnosci:
  plywanie: 1
  handel: 1
premie:
  - umiejetnosc: sterowanie
    nazwa: "Dzieci Morza: sterowanie statkiem"
    wartosc: 1
```

Cechy plemienne zapisuje się w treści nagłówkami. Postać dostaje je na kartę razem z plemieniem, bez kosztu PD:

```markdown
Opis plemienia.

## Cecha – Dzieci Morza

Tekst cechy, którą ma każdy z tego plemienia.

## Wybór – Pochodzenie

Gracz wybiera jedną z cech poniżej.

### Napad (Khar)

Tekst cechy.
```

Plemię może też dać przedmioty i receptury:
- `ekwipunek`: lista nazw z kompendiów, np. `["Maska Pylarza"]`;
- `wyborEkwipunku`: gracz wybiera jeden przedmiot z `opcje`. Z polem `gdy` pytanie pojawia się dopiero po wybraniu podanej cechy.
  Opcją może być też nazwa atutu z `atuty/`: postać dostaje go za 0 PD, a atutów, które już ma, okno nie proponuje
  (darmowy Brawurowy Popis w `plemiona/leorianie.md`);
- `recepturyPoziom`: postać zna wszystkie receptury tego poziomu.

```yaml
wyborEkwipunku:
  - nazwa: Trofeum Przewodnika
    gdy: "Trofeum Przewodnika (Luborianin)"
    opcje: ["Trofeum z Rysia", "Trofeum z Wilka"]
```

Nazwy przedmiotów muszą być takie same jak w `przedmioty/`, `bron/` albo `pancerze/`. Budowanie zgłosi nazwę, której tam nie ma.

Stan (`stan`): `koszt` (PD), `gryfy` i `grosze` (sakiewka na start), `limitGryfow` (ile można wydać przy tworzeniu
postaci) i `ekwipunek` (lista nazw z kompendiów, np. `["Nóż", "Zestaw Podróżny"]`). Umiejętności startowe wpisuje się
w `umiejetnosci`, jak w plemieniu. Jeśli gracz wybiera jeszcze jedną, `wyborPoziom` podaje jej poziom,
a `wyborUmiejetnosci` listę do wyboru, np. `[perswazja, blef]` (bez tego pola może wybrać dowolną).
`atuty` to lista atutów za 0 PD, np. `["Czytanie i Pisanie", "Specjalizacja w Broni"]`. Przy atucie z wariantami system pyta, który.
Umiejętności startowe plemienia i stanu nie kosztują PD.

Plemię może mieć też `efekty` dla stałych premii z cech plemiennych, jak atut, bez `odPoziomu` (wzór:
`plemiona/smolycze.md`, Przyzwyczajenie: `statystyka: zatrucie`). Efekt cechy do wyboru (np. pochodzenie Rzeczniaków)
ma dodatkowe pole `opcja`: nazwę cechy z nagłówka `### …`. Działa wtedy tylko u postaci, która wybrała tę cechę, a stała
premia może mieć `zawsze: false` jak w atucie (wzór: `plemiona/rzeczniacy.md`).

## Atuty (`cecha`)

Pola: `rodzaj` (plemienna, pozytywna, negatywna, uzytkowa, bojowa, magiczna), `koszt` (PD; w cesze negatywnej tyle PD postać dostaje), `wymagania` (tekst) i opcjonalnie
`efekty`, `warunek`, `skrypt`, `czasowy`, `poczatek`, `warianty`, `doNazwy` oraz `okrzyk`. Atut bez efektów to sam opis: gracz czyta go na karcie, a resztę liczy przy stole.

**Atut z wariantami** (Tatuaż Mazari, Kalectwo, Sprawność Bojowa…): każdy wariant to osobny plik z nazwą „Grupa: Wariant”
(`tatuaz-mazari-zaba.md`), a grupa ma jeszcze jeden pusty atut z polem `warianty`, czyli początkiem nazw wariantów
(`tatuaz-mazari.md`: `warianty: Tatuaż Mazari`). Gracz dodaje do postaci pusty atut, okno pyta o wariant, a na karcie
zostaje wybrany wariant. Przycisk „Wpisz własny” daje atut z opisem pustego atutu i nazwą „Grupa: wpisany tekst”.
Kreator i lista „+” na karcie pokazują tylko pusty atut, a w kompendium pusty atut i warianty leżą w jednym folderze.
Nowy wariant wystarczy nazwać „Grupa: Wariant”. Nazwy bez dwukropka też działają: `warianty: Lęk przed` łapie
„Lęk przed Magią”, `warianty: Stado` łapie „Stado Hyżar”. Pusty atut musi mieć co najmniej dwa warianty, inaczej
`npm run build-packs` zgłosi błąd.

**Wymagania** (`wymagania`): pisz tak jak na stronie zasad, a kreator i karta postaci same sprawdzą, czy postać je
spełnia. Gdy nie spełnia, przy atucie pojawia się czerwona ikona z podpowiedzią, czego brakuje, a podsumowanie kreatora
dopisuje uwagę. Nic nie jest blokowane. System rozumie taki zapis:

- `Rodzaj – Nazwa`, gdzie rodzaj to `Plemię`, `Stan`, `Archetyp`, `Typ`, `Cecha` albo `Zdolność` (oba znaczą atut
  albo zdolność z poziomu archetypu lub typu), `Umiejętność` albo `Atrybut`. Zamiast półpauzy może być dwukropek
  (`Typ: Piroman`) albo sama spacja (`Plemię Mazar`);
- sama nazwa atutu, np. `Szkoła Żmii`, `Kalectwo – Ślepota`, `Specjalizacja w broni Miotanej`;
- poziom: `Umiejętność – Alchemia na 3 poziomie`, `Atrybut – Siła na poziomie 4`, `Typ – Kapelan, poziom 1`;
- „i”: średnik, np. `Stan – Kmieć; Cecha – Bez grosza przy duszy`;
- „albo”: `lub`, `albo` albo `bądź`, np. `Plemię – Mazar lub Typ – Mazari`. Druga nazwa bez rodzaju bierze rodzaj
  z pierwszej: `Stan – Kmieć lub Mieszczanin`;
- kilka atutów naraz po przecinku tylko po słowie w liczbie mnogiej: `Zdolności – Półmiecz, Specjalizacja w Broni Dwuręcznej`.

Odmiana nazw nie przeszkadza: `Plemię – Khar` pasuje do Kharów, `Typ – Brązowy Mag` do Brązowych Magów, a wymaganie
`Specjalizacja w Broni` spełnia każdy wariant tej specjalizacji. Nazwa musi jednak istnieć w kompendium albo w świecie.
Gdy system nie rozumie zapisu, nie pokazuje ikony i nic nie sprawdza. Tak jest z nazwą, której nie zna (`Akcja – Wypad`,
`Cecha – Dotknięty Mgłą – 5 poziomów Mutacji`), z przecinkiem po słowie w liczbie pojedynczej (`Archetyp – Mag, Czarownik`:
nie wiadomo, czy to „i”, czy „albo”) i z drugą nazwą skróconą do jednego słowa (`Specjalizacja w broni Dystansowej lub
Palnej`). Żeby system to sprawdzał, napisz pełne nazwy: `Archetyp – Mag lub Czarownik`, `Specjalizacja w broni Dystansowej
lub Specjalizacja w broni Palnej`. Test `npm test` liczy, ile wymagań z `content/atuty` system rozumie.

**Pytanie do nazwy** (`doNazwy`): gdy atut każe coś wybrać, a wybór nie zmienia działania (rodzaj Pancerza, emocja),
wpisz pytanie, np. `doNazwy: "Jaki rodzaj Pancerza wybierasz?"`. Po dodaniu do postaci okno zada je, a odpowiedź
trafi do nazwy w nawiasie: „Specjalizacja w Pancerzu (lekki)”. Wzór: `specjalizacja-w-pancerzu.md`.

**Atut, który daje okrzyk** (`okrzyk`): wpisz nazwę okrzyku z `content/okrzyki/`, np. `okrzyk: Pomoc`. Gdy postać
dostaje atut, okrzyk sam pojawia się na jej karcie, a znika razem z atutem. Ramka „(akcja Okrzyku)” albo „(reakcja
Okrzyku)” w opisie atutu zostaje do czytania, ale na liście akcji jest tylko okrzyk. Działanie (test, efekt do
„Nałóż”) opisuj w pliku okrzyku, nie w atucie. `npm test` sprawdza, że taki okrzyk istnieje. Wzór: `atuty/pomoc.md`.

**Skrypt** (`skrypt`): gotowe działanie zapisane w kodzie systemu, dla atutu, którego nie da się opisać efektami. Skrypt
nie ma ustawień: w oknie atutu wybiera się go z listy, a w pliku wpisuje jego nazwę. Nowy skrypt dopisuje programista.
Zdolność archetypu i typu ma skrypt z listy `skrypty` (część „Archetypy i typy”); „ten atut” w tabeli to wtedy ta zdolność.

| Skrypt | Co robi | Wzór |
|---|---|---|
| `karaBroniKrotkiej` | gdy postać trzyma założoną broń Krótką, kto ją atakuje bronią inną niż Krótka (albo bez broni), ma 1 kość mniej | `specjalizacja-w-broni-krotka.md` |
| `poUdanymParowaniu` | gdy postać sparuje atak z karty w czacie, a atak chybi, czat pokazuje przycisk „Nałóż” z efektem atutu (`czasowy`) na atakującego | `szkoly-fechtunku/wybicie.md` |
| `poChybieniu` | to samo po każdej obronie (także bez rzutu), po której atak z karty chybi postać | `archetypy/lotr/zabojca.md` |
| `nalozPoZranieniu` | karta każdego ataku postaci ma przycisk „Nałóż” z efektem cechy albo zdolności (`czasowy`) przy celu, któremu trafienie zadało co najmniej 1 Obrażenie Fizyczne (po Pancerzu, ze wszystkich części ataku) | `bestiariusz/robactwo/kikimora.md` |
| `nalozPoTrafieniuPreparatem` | to samo przy rzucie preparatem, który trafił cel (każde trafienie) | `atuty/bezposrednie-trafienie.md` |
| `nalozNaOznaczonym` | to samo przy trafionym celu, którego postać Oznaczyła (Oznaczenie na liście Celowania); „Ile razy” ma domyślnie 1 | `archetypy/strzelec/strzelec-wyborowy.md` |
| `rozpruwanie` | gdy postać w jednej turze drugi raz zada temu samemu przeciwnikowi obrażenia z karty ataku, przeciwnik dostaje Krwawienie (poziom 1 na 3 tury); tylko w walce prowadzonej w Foundry | `szkoly-fechtunku/rozpruwanie.md` |
| `przytlaczajacaSila` | każdy atak postaci, który chybi, zadaje obrażenia Obuchowe równe połowie Siły (w górę); karta ataku ma przycisk „Zadaj obrażenia” | `szkoly-fechtunku/przytlaczajaca-sila.md` |
| `dwaSztychy` | atak z ramki albo darmowego działania tego atutu: obrażenia broni 0, karta liczy obrażenia z samych Przebić; pozycja w oknie ataku ma nazwę atutu albo Akcji Dodatkowej bestii | `szkoly-fechtunku/dwa-sztychy.md`, `bestiariusz/psowate/pies.md` |
| `mlyn` | atak z ramki tego atutu obejmuje 2 cele (zaznaczone żetony); okno ataku ostrzega przy większej liczbie | `szkoly-fechtunku/mlyn.md` |
| `zamaszystyAtak` | atak z ramki tego atutu obejmuje 3 cele i zadaje 2 obrażenia mniej; okno ataku ostrzega, gdy cel nie stoi obok atakującego albo obok innego celu (z mapy) | `dotkniety-mgla-niedzwiedzia-lapa.md` |
| `zamaszystyAtakBestii` | atak z Akcji Dodatkowej bestii obejmuje 3 cele, bez kary do obrażeń; ostrzeżenia z mapy jak przy `zamaszystyAtak` | `bestiariusz/odmience/bazyliszek.md` |
| `atakZAkcji` | przycisk Akcji Dodatkowej bestii otwiera okno ataku, które zużywa koszt tej akcji (przy koszcie „reakcja” to atak za Reakcję, nie Atak Okazyjny); efekt akcji ma przycisk „Nałóż” na karcie ataku | `bestiariusz/hybrydy/czart.md` |
| `atakObszarowyZAkcji` | to samo dla ataku obszarowego: okno ataku obejmuje wszystkich wskazanych bez ostrzeżenia o liczbie celów | `bestiariusz/hybrydy/gryf.md` |
| `okrzykBestii` | przycisk Akcji Dodatkowej bestii otwiera okno Okrzyku: test sporny Ataku przeciw Hartowi wszystkich wskazanych, bez ostrzeżenia o liczbie celów, z Zaliczeniem za każde 3 sukcesy; efekt akcji ma przycisk „Nałóż” na karcie testu | `bestiariusz/hybrydy/gryf.md` |
| `macki` | atak z ramki tego atutu obejmuje dowolnie wiele celów, z karą 2 kości | `dotkniety-mgla-macki.md` |
| `rozpoznanieGruntu` | atak z ramki tego atutu bez Celowania (go nie dodaje i nie zużywa); trafienie nie zadaje obrażeń broni, ale Przebicia i stałe premie zadają obrażenia, a atakujący dostaje też przycisk „Celowanie +1” | `szkoly-fechtunku/rozpoznanie-gruntu.md` |
| `podpalonaBron` | reakcja na liście: wybór oliwy z receptur postaci; do końca tury okno ataku ma pozycję oliwy, a karta ataku pokazuje jej opis (i „Nałóż”, gdy receptura ma efekt nakładany) na trafionym | `podpalona-bron.md` |
| `salamandra` | akcja na liście: wybór oliwy na 3 tury; działa przy atakach wręcz na każdym celu i na każdego, kto atakuje postać (wiadomość po obronie); Podpalenie nie zadaje wtedy obrażeń | `tatuaz-mazari-salamandra.md` |
| `ropucha` | akcja na liście: wybór trucizny bez limitu tur; działa na każdego, kto trafi postać (wiadomość po obronie, z dopiskiem o ugryzieniu) | `tatuaz-mazari-ropucha.md` |
| `tysiacCiec` | atak z ramki tego atutu: Intuicja do puli, obrażenia broni 0, +1 obrażeń za każde wcześniejsze trafienie tego przeciwnika Tysiącem Cięć w tej walce | `szkoly-fechtunku/tysiac-ciec.md` |
| `walniecieTarcza` | gdy postać sparuje atak z karty w czacie, a atak chybi, karta ataku pokazuje obrażenia Obuchowe równe Parowaniu postaci i przycisk „Zadaj obrażenia atakującemu” | `archetypy/wojownik/obronca.md` |
| `potezneWalniecie` | razem z `walniecieTarcza`: +1 obrażenie za każde 2 Przebicia w teście Parowania (sukcesy Parowania ponad sukcesy ataku) | `archetypy/wojownik/obronca.md` |
| `zolwiaPrzewaga` | gdy atak z karty w czacie chybi postać (po Obronie, Uniku albo Parowaniu), karta ataku pokazuje obrażenia Fizyczne równe Przebiciom w teście Obrony i przycisk „Zadaj obrażenia atakującemu” | `archetypy/alchemik/mazari.md` |
| `przekierowanie` | gdy po Uniku postaci atak chybi, karta ataku ma przycisk z nazwą zdolności: dodaje wskazanego przeciwnika jako nowy cel tego samego ataku | `archetypy/lotr/awanturnik.md` |
| `odrzucenie` | okno ataku ma pozycję do zaznaczenia: Przebicia nie zwiększają obrażeń, a karta ataku podaje, o ile metrów przesuwa się przeciwnik (1 za każde Przebicie) | `archetypy/strzelec/strzelec-wyborowy.md` |
| `jednoKlucie` | atak z ramki tej zdolności: obrażenia broni 0; gdy przebicie Pancerza ataku jest co najmniej równe Pancerzowi celu, Przebicia liczą się podwójnie | `archetypy/alchemik/mazari.md` |
| `przedluzeniePiesci` | atak bronią improwizowaną: okno ataku nie odejmuje kar za broń improwizowaną i ma pozycję „Przedłużenie Pięści: test Walki Wręcz”, zaznaczoną od razu, gdy Walka Wręcz daje nie mniej kości | `archetypy/lotr/awanturnik.md` |
| `zabiSkok` | atak z ramki tej zdolności: pozycja Odrzucenia jest zaznaczona od razu, Przebicia nie zwiększają obrażeń, a karta ataku pisze, o ile metrów może się przesunąć atakujący | `archetypy/alchemik/mazari.md` |
| `skrzydla` | przy rzucie bronią miotaną okno ataku ma pozycję na każdą inną broń miotaną w ręku: 2 kości kary za każdą zaznaczoną, a przy broni z liczbą w polu „Amunicja” także pole z liczbą sztuk. Po trafieniu karta dolicza każdą rzuconą broń osobno, z jej obrażeniami i Przebiciem Pancerza | `archetypy/alchemik/mazari.md` |
| `wyrwanieMiotanej` | po wyrwaniu rzuconej broni miotanej z przeciwnika karta Dobycia ma przycisk „Zadaj obrażenia”: podstawowe obrażenia broni bez Pancerza. Reakcja z tego atutu podnosi rzuconą broń | `specjalizacja-w-broni-miotana.md` |
| `krwaweWyrwanie` | po wyrwaniu rzuconej broni miotanej z przeciwnika karta Dobycia ma przycisk „Nałóż” z efektem nakładanym atutu (`czasowy`) na tego przeciwnika | `krwawe-wyrwanie.md` |
| `odebranie` | lista „Rzucone” ma drugi przycisk „Odebranie”: podniesienie broni bez Reakcji. To samo robi darmowe działanie z tego atutu | `odebranie.md` |
| `odruchObronny` | po podniesieniu albo wyrwaniu rzuconej broni miotanej karta Dobycia ma przycisk darmowej Zasłony, raz na karcie | `odruch-obronny.md` |
| `poZaslonie` | po użyciu Zasłony czat pokazuje przycisk „Nałóż” z efektem nakładanym tej zdolności (`czasowy`) | `archetypy/wojownik/obronca.md` |
| `pomazaniecBozy` | Łaska (zdolność Kapłana) nałożona na samą postać w walce trwa do usunięcia walki z trackera | `archetypy/kaplan/paladyn.md` |
| `nieustajacaLaska` | Łaska nałożona w czasie Litanii postaci trwa do końca tej Litanii | `archetypy/kaplan/zerca.md` |
| `mistrzowskaObrona` | efekt nakładany zdolności „Obrona” trwa do początku następnej tury tego, kto jej użył | `archetypy/wojownik/obronca.md` |
| `bezpieczneRozbicie` | użycie zdolności „Rozbicie” zużywa też Zasłonę i dodaje ją do Obrony postaci do początku jej następnej tury | `archetypy/wojownik/zbrojny.md` |
| `wspolneOznaczenie` | kto atakuje cel Oznaczony przez tę postać, ma w oknie ataku pozycję z 1 Celowaniem (gdy nie ma własnego Celowania na tym celu) | `archetypy/strzelec/zwiadowca.md` |
| `celowanieTowarzysza` | towarzysz postaci ma w oknie ataku pozycję z Celowaniem właściciela na tym celu (atak go nie zużywa) | `archetypy/wladca-bestii/sokolnik.md` |
| `taktykaObronna` | Komenda „Broń się” obejmuje też towarzyszy postaci, których żetony stoją obok wybranego | `archetypy/wladca-bestii/mistrz-stada.md` |
| `bezpiecznySplot` | Komenda „Broń się” dodaje przycisk „Nałóż”: wskazane postacie dostają do Obrony Intuicję towarzysza do początku następnej tury właściciela | `bezpieczny-splot.md` |
| `pomocnePrzeczucie` | po Przeczuciu towarzysza czat pokazuje przycisk „Nałóż” z efektem nakładanym atutu (`czasowy`) | `pomocne-przeczucie.md` |
| `pojedynek` | w oknie Parowania przeciw atakowi z karty pozycja: 2 kości za każdy poziom Celowania postaci na atakującym | `archetypy/wojownik/fechmistrz.md` |
| `niewyczuwalnaObecnosc` | w oknie Obrony przeciw atakowi tej postaci pozycja: obrońca traci Intuicję; zaznaczona, gdy obrońca jest Zaskoczony | `archetypy/lotr/zabojca.md` |
| `wystawienie` | gdy Atak Okazyjny postaci trafi, karta ataku ma przycisk „Atak Okazyjny” na ten cel dla innych postaci | `archetypy/lotr/rzezimieszek.md` |
| `kontratak` | gdy ktoś zaatakuje postać albo jej towarzysza, karta ataku ma przycisk „Atak Okazyjny” na atakującego | `archetypy/wladca-bestii/mistrz-stada.md` |
| `treningTowarzysza` | gdy Atak Okazyjny na towarzysza postaci chybi, karta ataku ma przycisk „Atak Okazyjny” na atakującego | `archetypy/wladca-bestii/treser.md` |
| `wscieklyAtak` | po akcji Ataku postaci karta ataku ma przy celu przycisk „Atak Okazyjny” z nazwą zdolności: atakuje ta postać, ten sam cel | `archetypy/wojownik/berserker.md` |
| `finta` | gdy atak postaci chybi celu, na którym miała przed atakiem co najmniej 2 poziomy Celowania, karta ma przy nim przycisk jej Ataku Okazyjnego | `archetypy/wojownik/fechmistrz.md` |
| `mistrzWojny` | gdy akcja Ataku postaci trafi, karta ma przycisk jej Ataku Okazyjnego na przeciwnika wskazanego klawiszem T | `archetypy/wojownik/_archetyp.md` |
| `riposta` | gdy Unik postaci się powiedzie, karta ataku przeciwnika ma przycisk jej Ataku Okazyjnego na atakującego | `archetypy/lotr/zawadiaka.md` |
| `odpowiedz` | gdy ktoś atakuje postać, która użyła Zasłony, karta ataku po obronie ma przycisk jej Ataku Okazyjnego na atakującego | `archetypy/wojownik/zbrojny.md` |
| `karcenie` | gdy ktoś atakuje towarzysza, na którym działa Komenda „Broń się” postaci, karta ataku po obronie ma przycisk jej Ataku Okazyjnego na atakującego | `archetypy/wladca-bestii/psubrat.md` |
| `przygotowanyAtak` | gdy towarzysz trafi z karty ataku po Przygotowaniu postaci w tej turze, karta ma przy celu przycisk Ataku Okazyjnego postaci | `archetypy/wladca-bestii/psubrat.md` |
| `zawiazanieWalka` | gdy postać z użytą Zasłoną stoi (na mapie) obok przeciwnika, który akcją Ataku atakuje kogoś innego, karta ataku ma po obronie przycisk jej Ataku Okazyjnego na atakującego | `archetypy/wojownik/obronca.md` |
| `odpowiedzStrzalem` | gdy atakuje przeciwnik Oznaczony przez postać, a jej założona broń dystansowa jest naładowana, karta ataku ma po obronie przycisk jej Ataku Okazyjnego na atakującego | `archetypy/strzelec/strzelec-wyborowy.md` |
| `dobijajacyStrzal` | gdy ktoś inny trafi przeciwnika do 10 m od postaci (z mapy), a jej założona broń dystansowa jest naładowana, karta ataku ma przy trafionym przycisk jej Ataku Okazyjnego | `archetypy/strzelec/zwiadowca.md` |
| `szansa` | gdy sojusznik postaci (żeton o tym samym nastawieniu) trafi przeciwnika, karta ataku ma przy trafionym przycisk jej Ataku Okazyjnego (żeton postaci na mapie tej sceny) | `archetypy/herold/wichrzyciel.md` |
| `karniak` | gdy chybi przeciwnik, na którym działa efekt Okrzyku postaci (z „Nałóż”), karta ataku ma przycisk jej Ataku Okazyjnego na niego (żeton postaci na mapie tej sceny) | `archetypy/herold/prowokator.md` |
| `zabieWycofanie` | atak Żabim Skokiem (skrypt zdolności `zabiSkok`) ma na karcie przycisk pozycji „Oplucie” z listy akcji na cel ataku | `archetypy/alchemik/mazari.md` |
| `wyzwanie`, `natarcie` | gdy atak postaci trafi, karta ma przycisk pozycji „Wyzwanie” albo „Natarcie” z jej listy akcji na trafionego | `archetypy/herold/oprawca.md`, `archetypy/wladca-bestii/pan-kotow.md` |
| `przygotowaneNatarcie` | jak `natarcie`, ale po Przygotowaniu w tej turze przycisk „Natarcie” jest też po chybieniu | `archetypy/wladca-bestii/pan-kotow.md` |
| `drwina` | gdy atak na postać chybi, karta ma przycisk pozycji „Drwina” z jej listy akcji na atakującego | `archetypy/herold/prowokator.md` |
| `okazjaTresera` | gdy atak na towarzysza pod Komendą „Broń się” postaci chybi, karta ma przycisk pozycji „Okazja!” | `archetypy/wladca-bestii/treser.md` |
| `okazjaFlanki` | gdy sojusznik (żeton o tym samym nastawieniu) trafi przeciwnika, którego flankuje razem z postacią (z mapy), karta ma przycisk jej Ataku Okazyjnego | `archetypy/lotr/rzezimieszek.md` |
| `okazjaPoChybieniu` | (zwykle w `czasowy.skrypty`) gdy atak na postać chybi, karta ma przycisk jej darmowego Ataku Okazyjnego na atakującego | `wiara/litanie-uswiecenia/litania-walki-z-olbrzymami.md` |
| `chybienieProwokuje` | (zwykle w `czasowy.skrypty`) gdy atak postaci chybi, karta ma przycisk Ataku Okazyjnego na nią dla tego, kto kliknie | `wiara/litanie-klatwy/litania-nieudolnych.md` |
| `podpaleniePrzyPudle` | (zwykle w `czasowy.skrypty`) gdy atak postaci chybi, karta ma przy celu „Nałóż: Podpalenie” (1 poziom) | `wiara/litanie-uswiecenia/litania-nieuniknionego-ognia.md` |
| `dwaTreningi` | nauka umiejętności, której postać nie ma, wymaga dwóch udanych akcji Treningu; okno i karta Treningu o tym piszą | `atuty/stary.md` |
| `zatruciePoFizycznych` | (zwykle w `czasowy.skrypty`) trafienie postaci dodaje do „Zadaj” tyle Zatrucia, ile Obrażeń Fizycznych po Pancerzu | `wiara/litanie-klatwy/litania-wypalonej-ziemi.md` |
| `trzecieOko` | (cecha bestii) atakujący bez Celowania na postaci ma na karcie ataku przycisk testu Hartu o Trudności 2; porażka odejmuje mu Akcję | `bestiariusz/ptaki/strzyga.md` |
| `kopia` | (pole `skrypt` broni) trafienie tą bronią daje przycisk rzutu k6: 1–3 łamie broń (gracz ją usuwa) | `bron/kopia.md` |
| `kopiejnik` | kopia łamie się tylko przy 1–2 | `archetypy/kawalerzysta/elear.md` |
| `powrotDoZdrowia` | Zamknięcie Formuły Welesa daje kartę „Nałóż” z efektem czasowym tej zdolności na rzucającego, „Ile razy” = Przebicia | `archetypy/mag/brazowi-magowie.md` |
| `nalozenieDloni` | pozycja listy robi test Magii jako Inkantację Wiary (Koncentracja, podtrzymanie Litanii) i daje „Nałóż” z efektem czasowym zdolności, „Ile razy” = sukcesy / 3 | `archetypy/kaplan/kapelan.md` |
| `zaczepienieWSobie` | bez tej zdolności Inkantacja w reakcji przy słowie Na Siebie ostrzega | `archetypy/mag/biali-magowie.md` |
| `nieustajacaPrzemiana` | bez tej zdolności Inkantacja w reakcji przy słowie Transformacji ostrzega | `archetypy/mag/brazowi-magowie.md` |
| `szybkiPrefiks` | bez tej zdolności Inkantacja w reakcji przy Wolnym Słowie ostrzega | `archetypy/mag/_archetyp.md` |
| `szkolaMlyna` | broń o nazwie „Puklerz” w drugiej ręce nie odbiera premii Szermierczej, a atak nią też ją dostaje | `szkoly-fechtunku/szkola-mlyna.md` |
| `wiezStada`, `sfora` | ramka „Zwierzęcy Towarzysze” ostrzega, gdy towarzyszy jest więcej niż pula Intuicji; `sfora` też przy Trudności ponad 3 | `archetypy/wladca-bestii/mistrz-stada.md`, `sfora.md` |
| `mistrzowskaSzermierka` | gdy MG rozpocznie walkę, każdy wrogi uczestnik (żeton o nastawieniu przeciwnym do żetonu postaci) dostaje na liście postaci 1 poziom Celowania | `archetypy/wojownik/fechmistrz.md` |
| `postrachBitwy` | gdy przeciwnik straci przytomność od obrażeń z karty ataku postaci, system oddaje jej 1 Reakcję, a czat pokazuje przycisk „Atak Okazyjny” | `archetypy/wojownik/berserker.md` |
| `zmyslZabojcy` | gdy przeciwnik straci przytomność od obrażeń z karty ataku postaci, czat pokazuje przycisk „Celowanie na wszystkich”: 1 znacznik na każdym wrogim żetonie sceny | `archetypy/lotr/zabojca.md` |
| `znikajace` | gdy przeciwnik straci przytomność od obrażeń z karty ataku postaci albo jej towarzysza, czat przypomina o Skoku | `archetypy/wladca-bestii/pan-kotow.md` |
| `potrzask` | po pierwszej Zasłonie w turze pamięć walki dostaje Przygotowanie (zdolności „po Przygotowaniu” działają same), a czat pisze, że postać jest traktowana tak, jakby wykonała Przygotowanie | `archetypy/wojownik/obronca.md` |
| `rozbrajacz` | po Rozbiciu z listy akcji pamięć walki dostaje Przygotowanie (zdolności „po Przygotowaniu” działają same), a czat pisze, że postać jest traktowana tak, jakby wykonała Przygotowanie | `archetypy/wojownik/zbrojny.md` |
| `chwilaWytchnienia` | gdy postać pierwszy raz w turze pokaże Miraż na czacie (ikona przy zdolności), pamięć walki dostaje Przygotowanie (zdolności „po Przygotowaniu” działają same), a czat pisze, że postać jest traktowana tak, jakby wykonała Przygotowanie | `archetypy/lotr/rzezimieszek.md` |
| `gniewMorza` | (efekt kładziony przez reakcję Gniew Morza) przycisk reakcji kładzie na postać efekt „Gniew Morza” ze stanem Szał; na początku jej tury system zdejmuje go i pisze w czacie, gdy od poprzedniej jej tury nie było Ataku z karty; użycie poza pierwszą rundą walki tylko ostrzega | `plemiona/beregowie.md` |
| `miraz` | gdy sojusznik przejdzie żetonem przez pole postaci (Przemknięcie), czat pokazuje kartę Mirażu z „Nałóż” na tego sojusznika, raz na rundę na każdego | `archetypy/lotr/rzezimieszek.md` |
| `marszOgnia` | gdy postać pod efektem preparatu Salamandry minie w ruchu przeciwnika (pole obok drogi), czat pokazuje kartę preparatu z „Nałóż” na mijanych | `archetypy/alchemik/mazari.md` |
| `polaczenie` | karta Okrzyku z kilkoma celami ma przycisk „Połącz Okrzyki”: wybrany efekt Okrzyku z jednego celu trafia na pozostałych i zastępuje u nich ten sam Okrzyk | `archetypy/herold/wichrzyciel.md` |
| `odrzuceniePchnieciem` | po Pchnięciu, gdy w tej turze było Przygotowanie, czat wskazuje postacie na wszystkich polach wokół postaci (Pchnięcie działa na nie wszystkie) | `archetypy/mag/granatowi-magowie.md` |
| `cienistePrzygotowanie` | gdy przeciwnik straci przytomność od obrażeń z karty ataku postaci, pamięć walki dostaje Przygotowanie (zdolności „po Przygotowaniu” działają same), a czat pisze, że postać jest traktowana tak, jakby wykonała Przygotowanie | `archetypy/lotr/zabojca.md` |
| `rytm` | po Ataku Okazyjnym, gdy w tej samej turze był Unik, pamięć walki dostaje Przygotowanie (zdolności „po Przygotowaniu” działają same), a czat pisze, że postać jest traktowana tak, jakby wykonała Przygotowanie | `archetypy/lotr/zawadiaka.md` |
| `blyskawiczneCiosy` | po drugim Ataku w rundzie pamięć walki dostaje Przygotowanie (zdolności „po Przygotowaniu” działają same), a czat pisze, że postać jest traktowana tak, jakby wykonała Przygotowanie | `archetypy/lotr/zbir.md` |
| `przygotowanieDoStrzalu` | po drugim Przeładowaniu w turze pamięć walki dostaje Przygotowanie (zdolności „po Przygotowaniu” działają same), a czat pisze, że postać jest traktowana tak, jakby wykonała Przygotowanie | `archetypy/strzelec/strzelec-wyborowy.md` |
| `bezpieczneLadowanie` | po Przeładowaniu w walce obok uzbrojonego przeciwnika karta w czacie pisze, że ta zdolność wyklucza Atak Okazyjny (bez niej karta ma przycisk „Atak Okazyjny” dla każdego takiego przeciwnika) | `archetypy/strzelec/_archetyp.md` |
| `przeladowanieWBiegu` | po darmowym Przeładowaniu z tej zdolności karta ma przycisk „Atak Okazyjny” dla przeciwników obok pola, na którym żeton zaczął ruch w tej turze | `archetypy/strzelec/zwiadowca.md` |
| `chwilaNamyslu` | po Sterowaniu z listy reakcji (także po Szybkim sterowaniu) pamięć walki dostaje Przygotowanie (zdolności „po Przygotowaniu” działają same), a czat pisze, że postać jest traktowana tak, jakby wykonała Przygotowanie | `archetypy/kawalerzysta/_archetyp.md` |
| `nieustajaceOmamy` | każda Inkantacja słowa Podtrzymanie liczy się jak Przygotowanie (zdolności „po Przygotowaniu” działają same), a czat o tym pisze | `archetypy/mag/szarzy-magowie.md` |
| `turackaZaslona` | po użyciu Turackiej Zasłony z listy akcji okno ataku do końca tury ostrzega, że atakować nie wolno (nie blokuje) | `archetypy/kawalerzysta/turak.md` |
| `gotowosc` | gdy po akcji Kleszcze postać i jej towarzysz trafią w tej turze tego samego przeciwnika, pamięć walki dostaje Przygotowanie (zdolności „po Przygotowaniu” działają same), a czat pisze, że postać jest traktowana tak, jakby wykonała Przygotowanie | `archetypy/wladca-bestii/psubrat.md` |
| `krwaweRany` | gdy postać trafi przeciwnika, którego trafiła już w tej rundzie, karta ataku ma przycisk „Nałóż: Krwawienie” (1 poziom); liczą się trafienia z obrażeniami zadanymi z karty ataku | `archetypy/strzelec/stalomiot.md` |
| `ciosWPlecy` | atak wręcz z flanki (z mapy) to atak z Zaskoczenia: pozycja „Atak z Zaskoczenia” w oknie ataku, cel broni się jak Zaskoczony | `archetypy/lotr/_archetyp.md` |
| `przyczajonaCzapla` | atak wręcz na cel, który nie stoi obok (z mapy), to atak z Zaskoczenia | `archetypy/alchemik/mazari.md` |
| `ciosZnikad` | pierwszy atak w turze to atak z Zaskoczenia: pozycja „Atak z Zaskoczenia” zaznacza się sama (bez walki do zaznaczenia) | `archetypy/lotr/_archetyp.md` |
| `przewaga` | atak Bronią Improwizowaną po Zgarnięciu w tej turze to atak z Zaskoczenia | `archetypy/lotr/awanturnik.md` |
| `zaskakujacyCios` | atak z ramki Grad Ciosów to atak z Zaskoczenia | `archetypy/lotr/zbir.md` |
| `niespodziewanyStrzal` | atak na przeciwnika, którego postać jeszcze nie atakowała w tej walce, to atak z Zaskoczenia | `archetypy/strzelec/snajper.md` |
| `blyskawiczneNatarcie` | pierwszy atak po akcji Błyskawiczne Natarcie to atak z Zaskoczenia | `archetypy/kawalerzysta/turak.md` |
| `lotSmierci` | pierwszy atak Zwierzęcego Towarzysza po Komendzie Pikuj to atak z Zaskoczenia (towarzysz musi być na liście walki) | `archetypy/wladca-bestii/sokolnik.md` |
| `skrycie` | pierwszy atak Zwierzęcego Towarzysza po Komendzie Broń się w tej samej turze to atak z Zaskoczenia (towarzysz musi być na liście walki) | `archetypy/wladca-bestii/zmijolap.md` |
| `naglyAtak` | Atak Okazyjny postaci to atak z Zaskoczenia (pozycja zaznacza się sama) | `atuty/szkoly-fechtunku/nagly-atak.md` |
| `rozwiazanie` | atak na cel ze stanem Unieruchomienie to atak z Zaskoczenia | `atuty/szkoly-fechtunku/rozwiazanie.md` |
| `taniecSmierci` | pierwszy atak po akcji Taniec Śmierci w tej walce to atak z Zaskoczenia | `atuty/szkoly-fechtunku/taniec-smierci.md` |
| `sowiaPulapka` | po Zasłonie, do początku następnej tury postaci, atak na przeciwnika, który według mapy stoi obok, to atak z Zaskoczenia | `atuty/szkoly-fechtunku/sowia-pulapka.md` |
| `srebrnyKsiezyc` | (pole `skrypt` broni) strzał tą bronią do przeciwnika, który użył Zasłony, to atak z Zaskoczenia | `bron/artefakty/srebrny-ksiezyc.md` |
| `kietlicz` | (pole `skrypt` broni) każde Przebicie celu to dodatkowy bijak za 2 obrażenia, najwyżej 3; osobna pozycja na karcie ataku bez Pancerza | `bron/artefakty/kietlicz.md` |
| `klucznik` | (pole `skrypt` broni) Potężny Atak, gdy broń nie leży w schowku, od razu daje też darmową Precyzję | `bron/artefakty/klucznik.md` |
| `morderczeStrzaly` | Krwawiący przeciwnik jest dla postaci Oznaczony: kości z atutów przy Oznaczonym celu, Po nogach, a po ataku zostaje mu 1 znacznik Celowania | `archetypy/strzelec/stalomiot.md` |
| `dziuraWCalym` | przeciwnik obok postaci jest dla niej w Pełni Flankowany, także bez sojusznika (pozycja „Flanka” w oknie ataku) | `archetypy/lotr/rzezimieszek.md` |
| `zwierzecaFlanka` | gdy żeton Zwierzęcego Towarzysza stoi obok celu, atak wręcz postaci jest jak z Pełnej Flanki | `archetypy/wladca-bestii/_archetyp.md` |
| `kociaFlanka` | gdy żeton Zwierzęcego Towarzysza stoi obok właściciela, atak towarzysza jest jak z Pełnej Flanki | `archetypy/wladca-bestii/pan-kotow.md` |
| `tuCieMam` | okno Ataku Okazyjnego pisze, ile Okrzyków o różnych nazwach działa na każdy cel (od 3 Atak Okazyjny jest darmowy) | `archetypy/herold/prowokator.md` |
| `zagubienie` | po „Nałóż” twojego Okrzyku na postać spoza twoich sojuszników ta postać ma tyle Osłabienia, ile twoich Okrzyków na nią działa (najwyżej 3) | `archetypy/herold/wichrzyciel.md` |
| `rozbrojenie` | po „Nałóż” twojego Okrzyku na postać spoza twoich sojuszników: 4 Okrzyki o różnych nazwach na niej dają Oszołomienie | `archetypy/herold/wichrzyciel.md` |
| `dorzniecie` | w walce drugi różny twój Okrzyk w tej turze na tę samą postać spoza twoich sojuszników daje wiadomość z przyciskiem darmowego ataku, raz na turę | `archetypy/herold/oprawca.md` |
| `podtrzymanie` | w walce po obrażeniach z karty ataku efekty twoich Okrzyków na wszystkich postaciach trwają o turę dłużej, raz na turę | `archetypy/herold/wichrzyciel.md` |
| `wezowaFlanka` | gdy żeton Zwierzęcego Towarzysza stoi na polu właściciela (Oplecenie), atak towarzysza jest jak z Pełnej Flanki | `archetypy/wladca-bestii/zmijolap.md` |
| `polflankaJakPelna` | atak z Półflanki liczy się jak z Pełnej Flanki | `przedmioty/trofeum-z-wilka.md` |
| `flankaBezBroni` | postać liczy się do flanki sojusznika także bez broni | `atuty/piesciarz.md` |
| `osaczenieZFlanki` | przeciwnik, przy którym postać stoi na Pełnej Flance, ma w oknie obrony karę Osaczenia | `archetypy/lotr/rzezimieszek.md` |
| `osaczenieZTowarzyszem` | przeciwnik, przy którym postać i jej towarzysz stoją naprzeciw siebie (Pełna Flanka), ma w oknie obrony karę Osaczenia | `archetypy/wladca-bestii/psubrat.md` |
| `nieuchwytny` | do Osaczenia postaci potrzeba 5 przeciwników obok zamiast 4 | `atuty/nieuchwytny.md` |
| `odslonienieTowarzysza` | atak Zwierzęcego Towarzysza z flanki daje na karcie ataku przycisk „Nałóż” z efektem nakładanym (`czasowy`) tej zdolności właściciela | `archetypy/wladca-bestii/treser.md` |
| `wypad` | zasięg broni białej (ostrzeżenie o celu poza zasięgiem) +1 m za każde 2 znaczniki Celowania na celu | `archetypy/wojownik/fechmistrz.md` |
| `polmiecz` | okno ataku bronią dwuręczną ostrzega, gdy cel z Precyzją nie stoi obok (z mapy) | `atuty/polmiecz.md` |
| `celObok` | zdolność z listy akcji działa na postać obok: kliknięcie ostrzega, gdy wskazana postać nie stoi obok (z mapy) | `archetypy/wojownik/obronca.md` |
| `wPunkt` | przy trzecim trafieniu tego samego przeciwnika w rundzie karta ataku dolicza osobne obrażenia równe poziomowi jego Krwawienia, bez Pancerza | `archetypy/strzelec/stalomiot.md` |
| `rozerwanie` | przy drugim trafieniu tego samego przeciwnika z broni palnej w turze karta ataku dolicza osobne obrażenia (2), bez Pancerza | `archetypy/kawalerzysta/harcownik.md` |
| `zDwochNog` | gdy towarzysz postaci drugi raz w turze trafi tego samego przeciwnika, czat o tym pisze (stan nakłada gracz) | `archetypy/wladca-bestii/asan.md` |
| `krotkaSzarza` | noszony przedmiot: Szarża (warunek `poSzarzy`) wymaga 3 m drogi żetonu w tej turze zamiast 5 | `przedmioty/trofeum-z-dzika.md` |
| `nieOsaczony` | tarcza w użyciu: użytkownik nie może zostać Osaczony (okno obrony nie daje kary Osaczenia), a jego Zasłona daje 1 kość Obrony więcej za każdego przeciwnika obok (z mapy) | `pancerze/kaczatko.md` |
| `okrazenie` | pole ataku, które razem z polem, na którym postać zaczęła turę, otacza cel, daje w oknie ataku pozycję Flanki (z mapy) | `atuty/szkoly-fechtunku/okrazenie.md` |
| `otoczenie` | atak z flanki po ruchu żetonu w tej turze to atak z Zaskoczenia (pozycja okna ataku, zaznaczona sama) | `bestiariusz/wilk.md` |
| `zaskakujacySkok` | pierwszy atak po Skoku w tej turze na przeciwnika obok to atak z Zaskoczenia | `bestiariusz/kotowate/pantera.md` |
| `przyczajonyWDymie` | przeciwnik, który rusza się po obszarze Pyłu postaci, daje w czacie kartę z jej Atakiem Okazyjnym | `archetypy/alchemik/cien.md` |
| `postawaStrzelecka` | po Przygotowaniu Oznaczony przeciwnik, który rusza się w zasięgu naładowanej broni dystansowej, daje kartę z Atakiem Okazyjnym | `archetypy/strzelec/lowca.md` |
| `kontrola` | po Przygotowaniu ruch przeciwnika w zasięgu ataku Zwierzęcego Towarzysza daje kartę z przypomnieniem o „Okazji!” | `archetypy/wladca-bestii/treser.md` |
| `znienacka` | ruch zakończony na Pełnej Flance przeciwnika daje kartę z Atakiem Okazyjnym na niego | `archetypy/lotr/rzezimieszek.md` |
| `pogon` | przeciwnik, który wychodzi z zasięgu broni białej postaci, daje kartę z przypomnieniem o Pogoni | `archetypy/kawalerzysta/turak.md` |
| `pognebienie` | Okrzyk postaci nałożony na przeciwnika daje kartę z przyciskiem Ataku Okazyjnego na niego | `archetypy/herold/oprawca.md` |
| `rzeznia` | pierwsze Pognębienie w turze nie zużywa Reakcji i nie liczy się do limitu Ataków Okazyjnych | `archetypy/herold/oprawca.md` |
| `rozjuszenie` | Okrzyk na przeciwnika dostaje darmowe Wzmocnienie za każde trafienie go w tej turze | `archetypy/herold/oprawca.md` |
| `wiecznySztandar` | po Przygotowaniu Okrzyk na Sztandar wraca kartą na początku następnej tury postaci | `archetypy/herold/chorazy.md` |
| `zamet` | pierwszy ruch po reakcji Zamęt wypisuje w czacie postacie mijane po drodze | `archetypy/herold/wichrzyciel.md` |
| `smycz` | początek tury obok postaci pod Zaklęciem Umysłu postaci zapisuje Przygotowanie w pamięci walki | `archetypy/mag/roza-cieni.md` |
| `niewinnosc` | okno ataku na postać ostrzega, gdy stoi ona obok postaci pod jej Zaklęciem Umysłu | `archetypy/mag/roza-cieni.md` |
| `stroz` | sojusznik stojący obok bestii ma w oknie obrony 1 punkt Obrony więcej | `bestiariusz/psowate/brzezyk-strozujacy.md` |
| `wyczuloneZmysly` | Oślepiona postać: okno ataku ostrzega tylko o celach dalej niż tyle metrów, ile ma Intuicji, a atak na nią z tej odległości nie liczy się jak z Zaskoczenia | `atuty/wyczulone-zmysly.md` |
| `szerokiZamach` | okno ataku z Zamachem ostrzega, gdy między dwoma celami stoi inna postać | `atuty/sprawnosc-bojowa-szeroki-zamach.md` |
| `poteznyZamach` | atak po reakcji Potężny Zamach w tej turze wypisuje postacie wokół celu, które dostają te same obrażenia | `atuty/sprawnosc-bojowa-potezny-zamach.md` |
| `lekPrzedBronia` | na początku tury obok przeciwnika z bronią rodzaju z nawiasu w nazwie atutu czat przypomina o Odskoku | `atuty/lek-przed-rodzajem-broni.md` |
| `lekPrzedBestia` | na początku tury obok Bestii typu z nawiasu w nazwie atutu czat przypomina o Odskoku | `atuty/lek-przed-typem-bestii.md` |
| `lekPrzedMagia` | gdy postać obok zaczyna formułę Magii wybranej w nazwie atutu (Arkana, Wiara, Emocje), czat przypomina o Ucieczce | `atuty/lek-przed-magia.md` |
| `lekPrzedAlchemia` | gdy postać obok używa preparatu rodzaju wybranego w nazwie atutu albo rzuca go w cel obok, czat przypomina o Ucieczce | `atuty/lek-przed-alchemia.md` |
| `niespodziewanyWypad` | atak wręcz na cel oddalony na początku o co najmniej 2 m zaznacza Zaskoczenie z drogi żetonu | `atuty/niespodziewany-wypad.md` |
| `petla` | ruch żetonu po co najmniej 3 polach obok przeciwnika przypomina w czacie o reakcji Pętla | `atuty/szkoly-fechtunku/petla.md` |
| `stozekJadu` | atak z akcji bestii obejmuje postacie w stożku 3 m, a „Zadaj obrażenia” liczy 2 obrażenia | `bestiariusz/odmience/bazyliszek.md` |
| `wNiebo` | po Komendzie W Niebo atak inny niż dystansowy na ptaka ostrzega, że go nie sięga | `archetypy/wladca-bestii/sokolnik.md` |
| `przerazajaceWizje` | karta reakcji wypisuje przeciwników w obszarach Iluzji postaci | `archetypy/mag/szarzy-magowie.md` |
| `koszmar` | z Przerażającymi Wizjami Ucieczkę wykonują wszyscy przeciwnicy w Iluzjach, wskazani jako cele | `archetypy/mag/szarzy-magowie.md` |
| `znikniecie` | pierwszy ruch po Skoku, zakończony co najmniej 3 m od przeciwników, przypomina o teście Ukrywania | `bestiariusz/kotowate/wargin.md` |
| `duchoweWsparcie` | Rozładowanie Radości sięga 10 m zamiast 3 m | `archetypy/czarownik/mnich.md` |
| `radosnaPomoc` | użycie pozycji z listy akcji zdejmuje 1 Moc Radości (ostrzega, gdy jej brak) | `archetypy/czarownik/mnich.md` |
| `radosneOczyszczenie` | użycie pozycji zdejmuje 2 Moc Radości; „Nałóż” zdejmuje celowi wybraną Przypadłość | `archetypy/czarownik/mnich.md` |
| `radosneUzdrowienie` | okno pyta, ile Mocy Radości zdjąć (najwyżej limit Rozładowania i skupiona Moc); ta liczba trafia do „Ile razy” przy „Nałóż” | `archetypy/czarownik/mnich.md` |
| `okrzykObronny` | każdy Okrzyk daje przycisk „Nałóż” efektu tego poziomu na siebie, z „Ile razy” równym liczbie Okrzyków w tej turze, także nieudanych | `archetypy/herold/_archetyp.md` |
| `paralizBojowy` | gdy MG rozpocznie walkę, postać dostaje efekt Unieruchomienia z Siłą 3 (do zdjęcia albo Wyzwolenia) | `atuty/paraliz-bojowy.md` |
| `slusznaOdpowiedz` | skrypt efektu: okno ataku ma zaznaczony wiersz, który podnosi Atak do poziomu Obrony z użytą Zasłoną | `wiara/litanie-uswiecenia/litania-slusznej-odpowiedzi.md` |
| `podwojnyStrzal` | skrypt broni: okno ataku ma wiersz „podwójny strzał” (+ Obrażenia broni, o 1 Akcję więcej) | `bron/artefakty/dwuglos.md` |
| `strozyciel` | skrypt broni: Parowanie z tą bronią w ręku daje efekt, który do następnej tury dodaje to Parowanie w oknie obrony; Obrona ostrzega, gdy cel stoi dalej niż zasięg broni | `bron/artefakty/strozyciel.md` |
| `obnizenieInicjatywy` | skrypt efektu: „Nałóż” obniża celowi Inicjatywę w trackerze o 1 i o 1 za każde Wzmocnienie | `wiara/przeklenstwa/pierwszy-i-ostatni.md` |
| `podpalenie` | pozycja listy akcji to atak Oliwą z ręki (test Alchemii przeciw Obronie); każde Przebicie to 1 Obrażenie Fizyczne, przycisk „Nałóż” z efektem Oliwy, zużycie sztuki | `archetypy/alchemik/piroman.md` |
| `chlust` | atak `podpalenie` obejmuje do 3 celów; okno ostrzega, gdy cel nie stoi obok atakującego albo obok innego celu (z mapy) | `archetypy/alchemik/piroman.md` |
| `falaGoraca` | trafienie Oliwą daje przycisk „Nałóż” z 1 poziomem Podpalenia za każde 2 Przebicia | `archetypy/alchemik/piroman.md` |
| `wybuchOgnia` | trafienie Oliwą daje drugi przycisk „Nałóż” z efektem tej Oliwy | `archetypy/alchemik/piroman.md` |
| `wiecejProchu` | okno rzutu Petardą ma pozycję +2 obrażeń, zaznaczoną, gdy w tej turze użyto Więcej Prochu | `archetypy/alchemik/saper.md` |
| `pelnaMoc` | rzut Petardą we wskazanego przeciwnika przebija 1 punkt Pancerza | `archetypy/alchemik/saper.md` |
| `zmylka` | pozycja listy akcji to rzut Petardą; trafieni dostają przycisk „Nałóż” z Zaskoczeniem do końca tury używającego | `archetypy/alchemik/saper.md` |
| `bombardowanie` | drugie trafienie Petardą od tej samej postaci w rundzie daje na karcie ataku przycisk Powalenia | `archetypy/alchemik/saper.md` |
| `mina` | „Rzuć” przy Petardzie pyta też o „Zostaw Minę na swoim polu”: obszar Miny na polu żetonu, bez czasu; „Wybuch” przy Minie w panelu „Obszary na mapie” pokazuje kartę wybuchu | `archetypy/alchemik/saper.md` |
| `opoznionyZaplon` | „Rzuć” przy Petardzie pyta też o „Rzuć jako Minę”; Miny tej postaci zadają 2 obrażenia więcej w strefie 1 | `archetypy/alchemik/saper.md` |
| `akademiaZagwi` | trafienie preparatem rzuconym we wskazanego przeciwnika zadaje osobne 1 Obrażenie Fizyczne bez Pancerza; po położeniu obszaru Oliwy, Pyłu albo Petardy z karty rzutu (i przy wybuchu Miny) karta wybuchu ma „Zadaj 1 bez Pancerza” dla każdego w obszarze | `atuty/wychowanek-akademii-akademia-wojenna-w-zagwi.md` |
| `mlyniec` | atak z ramki tej zdolności obejmuje dowolnie wiele celów; okno ataku wymienia z mapy postacie w zasięgu broni białej, których nie wskazano (także sojuszników) | `archetypy/wojownik/berserker.md` |
| `szpica` | atak z ramki na dowolnie wiele celów; okno ostrzega o celu poza linią od atakującego przez pierwszy cel i wymienia z mapy postacie na tej linii w zasięgu broni, których nie wskazano | `archetypy/wojownik/gwardzista.md` |
| `przeszywajacePchniecie` | jak `szpica`, a do tego okno ostrzega, gdy broń nie jest kawaleryjska | `archetypy/kawalerzysta/elear.md` |
| `naciecie` | atak z ramki na dowolnie wiele celów: jedno okno i jedna Akcja, potem osobny rzut i osobna karta ataku na każdy cel, każdy z Celowaniem na tym celu (Celowanie schodzi z każdego celu); okno ostrzega o celu bez Celowania atakującego i o celu bez sąsiada wśród celów, a z mapy wymienia przeciwników z Celowaniem w zasięgu, których nie wskazano | `archetypy/alchemik/truciciel.md` |
| `naPrzestrzal` | atak dystansowy na kilka celów: pierwszy wskazany to cel główny, pozostali na linii strzału przed nim (z mapy; bez mapy wszyscy) dostają 1 obrażenie przez Pancerz bez testu Obrony | `archetypy/strzelec/_archetyp.md` |
| `poNogach` | przy `naPrzestrzal` Oznaczony cel na linii strzału dostaje podstawowe obrażenia broni | `archetypy/strzelec/lowca.md` |
| `krwaweDziury` | drugie trafienie `naPrzestrzal` tego samego przeciwnika w turze daje na karcie ataku przycisk Krwawienia | `archetypy/strzelec/stalomiot.md` |
| `strzalyZBliska` | przy `naPrzestrzal` okno ataku ma pozycję: postacie na linii dostają 2 obrażenia (zaznaczona z mapy, gdy główny cel stoi do 10 m) | `archetypy/strzelec/zwiadowca.md` |
| `naWylot` | przy ataku dystansowym pierwsza postać za głównym celem na linii, do 2 m od niego (tylko z mapy), dostaje połowę obrażeń głównego celu przed Pancerzem | `archetypy/strzelec/snajper.md` |
| `sztandar` | okno Okrzyku ma pozycję „Na Sztandar” (cele: wszyscy w obszarze Sztandaru, promień według poziomu typu: 1, 2, 3 m), a lista akcji pozycję „Wbij albo podnieś Sztandar” | `archetypy/herold/chorazy.md` |
| `silaSymbolu` | Okrzyk na Sztandar ma też ramki „Nałóż” z 1 kością do Ataku albo do Obrony | `archetypy/herold/chorazy.md` |
| `celowaPiesn` | Okrzyki z Pieśni rozchodzą się od żetonu wskazanego przy Pieśni | `archetypy/herold/minstrel.md` |
| `bombaDymna` | w reakcji Zawsze pod ręką można wybrać też Pył; wtedy reakcja to rzut Pyłem (test, „Nałóż”, „Połóż obszar”) | `archetypy/alchemik/cien.md` |
| `ostrzePylu` | gdy żeton atakującego stoi w obszarze Pyłu, okno ataku ma zaznaczone Zaskoczenie celu (gracz może je odznaczyć) | `archetypy/alchemik/cien.md` |
| `proszenie` | atak z ramki: przed atakiem wybór Pyłu, trafieni dostają „Nałóż” z jego efektem, a karta ataku przycisk „Połóż obszar” na jedno pole | `archetypy/alchemik/mazari.md` (Motyl) |
| `taniecMotyla` | atak z ramki na dowolnie wiele celów; przed oknem ataku system wskazuje jako cele żetony w obszarach Pyłu w zasięgu broni, bez sojuszników | `archetypy/alchemik/mazari.md` (Motyl) |
| `zioniecie` | pozycja listy akcji to test Alchemii z wybraną Oliwą (zużywa sztukę); karta ma „Połóż obszar” ze stożkiem o długości 1 m za każdy sukces i „Nałóż na zaznaczone” z efektem Oliwy | `archetypy/alchemik/piroman.md` |
| `trujacyRzyg` | jak `zioniecie`, ale z wybraną trucizną i bez zużycia sztuki | `archetypy/alchemik/mazari.md` (Żaba) |
| `rogi` | w ataku bez broni okno ataku ma pozycję do zaznaczenia (tylko z Szarży), która zastępuje obrażenia broni podwojoną Siłą | `archetypy/alchemik/mazari.md` (Baran) |
| `truciznaNaDlonie` | „Nałóż na broń” przy truciźnie pozwala wybrać też prawą albo lewą dłoń; atak bez broni ma wtedy pozycję trucizny dłoni, a pozycja zmiany obrażeń na Fizyczne z tej samej zdolności jest zaznaczona | `archetypy/alchemik/mazari.md` (Skorpion), `atuty/tatuaz-skorpiona.md` |
| `szczypce` | trafienie bez broni aktywuje 2 dawki trucizny zamiast 1 | `archetypy/alchemik/mazari.md` (Skorpion) |
| `zadlo` | atak bez broni z ramki tej zdolności aktywuje wszystkie dawki trucizny dłoni | `archetypy/alchemik/mazari.md` (Skorpion) |
| `jednomierne` | trucizna nałożona na jedną dłoń trafia też na drugą, w tej samej liczbie dawek | `archetypy/alchemik/mazari.md` (Skorpion) |
| `jad` | atak, który dobija do 2 dawek tej samej trucizny na jednym celu w turze, liczy też trzecią (nie ubywa jej z broni); w walce, z pamięci tury | `archetypy/alchemik/mazari.md` (Żmija) |
| `gruczolyJadowe` | okno Ugryzienia („Ugryzienie”, „Żmija: ukąszenie”) ma zaznaczoną pozycję ostatnio nałożonej trucizny także bez nakładania trucizny w tej turze | `archetypy/alchemik/mazari.md` (Żmija) |
| `usciskRaka` | pozycja listy akcji z tym skryptem ostrzega, gdy użyć jej w turze więcej razy, niż postać nałożyła poziomów Unieruchomienia na wrogów na scenie (przyciskiem stanu na karcie swojego ataku) | `archetypy/alchemik/mazari.md` (Rak) |
| `wyostrzoneZmysly` | pierwsza w turze aktywacja Tatuażu Mazari (zdarzenie `tatuaz`: „Nałóż” preparatu, który go aktywuje, trucizna nałożona w takie miejsce, Tatuaż Salamandry albo Ropuchy) liczy się jak Przygotowanie | `archetypy/alchemik/mazari.md` (poziom 6) |
| `uklucie` | trafienie aktywuje 1 dawkę trucizny więcej za każde 2 znaczniki Celowania na celu | `archetypy/alchemik/truciciel.md` |
| `doKrwiobiegu` | pierwszy atak z trucizną po użyciu Do Krwiobiegu w tej turze ma zaznaczoną pozycję: „Nałóż” trucizny zadaje 2 Zatrucia więcej; w walce, z pamięci tury | `archetypy/alchemik/truciciel.md` |
| `wstrzas` | atak trucizną inną niż ta, którą cel dostał od postaci w tej turze, daje drugi przycisk „Nałóż” z 3 obrażeniami Obuchowymi (raz na turę i cel); w walce, z pamięci tury | `archetypy/alchemik/truciciel.md` |
| `mistrzTrucia` | „Nałóż” trucizny zużywa o 1 dawkę mniej, niż aktywował atak | `archetypy/alchemik/truciciel.md` |
| `jezykPlomieni` | pozycja listy akcji to test Walki Wręcz; karta ma „Połóż obszar” z linią 1 m za każde 2 sukcesy i „Nałóż na zaznaczone” z efektem Oliwy z Tatuażu Salamandry (bez natarcia tylko ostrzeżenie) | `archetypy/alchemik/mazari.md` (Salamandra) |
| `wybuchSalamandry` | karta natarcia Oliwą przy Tatuażu Salamandry ma też „Połóż obszar” z podstawową Oliwą na polu postaci | `archetypy/alchemik/mazari.md` (Salamandra) |
| `duszacaMieszanka` | przeciwnik, który w walce zaczyna turę w dwóch różnych obszarach Pyłu postaci, dostaje kartę w czacie z „Nałóż” 3 obrażeń Obuchowych | `archetypy/alchemik/cien.md` |
| `wysokieStezenie` | żeton, który wyszedł z obszaru Pyłu postaci, dostaje na początku swojej tury kartę z „Nałóż” efektu tego Pyłu | `archetypy/alchemik/cien.md` |
| `topienie` | przeciwnik, który w walce kończy turę w obszarze zaklęcia postaci, dostaje kartę z „Nałóż” 2 obrażeń Obuchowych i uwagą o Żywiole Wody | `archetypy/mag/blekitne-czarodziejki.md` |
| `uchwytWody` | przeciwnik, który w walce zaczyna turę w obszarze zaklęcia postaci, dostaje kartę z „Nałóż” Unieruchomienia i uwagą o Słowie Woda | `archetypy/mag/blekitne-czarodziejki.md` |
| `swiadomaInkantacja` | po Inkantacji w walce obok uzbrojonego przeciwnika karta w czacie pisze, że ta zdolność wyklucza Atak Okazyjny (bez niej karta ma przycisk „Atak Okazyjny” dla każdego takiego przeciwnika) | `archetypy/mag/_archetyp.md` |
| `szkolenieBojowe` | to samo co `swiadomaInkantacja`, a od 7 poziomu Maga druga Inkantacja w turze obok przeciwnika to Przygotowanie (wpis w czacie) | `atuty/szkolenie-bojowe.md` |
| `szybkieCzarowanie` | karta Ataku Okazyjnego po Inkantacji pisze, że Inkantację rozpatruje się przed atakiem | `atuty/szybkie-czarowanie.md` |
| `ukrytaInkantacja` | po akcji „Ukrycie” w tej turze pierwsza Inkantacja nie prowokuje Ataku Okazyjnego | `archetypy/mag/roza-cieni.md` |
| `pierwszaEmocja` | pole „Pierwsza Emocja” w sekcji Dzika Magia; Skupienie i Wyładowanie tej emocji nie prowokują Ataku Okazyjnego (premię w oknie daje efekt z `gdy: pierwszaEmocja`) | `archetypy/czarownik/dziki-mag.md` |
| `nowaForma` | druga Projekcja w turze to Przygotowanie (wpis w czacie) | `archetypy/mag/blekitne-czarodziejki.md` |
| `taktykaMagiczna` | drugie wyzwolenie zaklęcia w turze (karta efektów formuły albo słowo poza formułą) to Przygotowanie | `archetypy/mag/fioletowi-magowie.md` |
| `spokojLasu` | druga Inkantacja zaklęcia Wzrostu (`rodzajZaklecia: wzrostu`) w turze to Przygotowanie | `archetypy/mag/zieloni-magowie.md` |
| `domkniecie` | koniec albo Zerwanie formuły Arkanów to Przygotowanie | `archetypy/mag/wolni-magowie.md` |
| `echo` | na początku tury karta z ostatnim udanym Wezwaniem i „Nałóż”, gdy od początku poprzedniej tury postać użyła z listy reakcji dwóch różnych Guseł | `archetypy/guslarz/lirnik.md` |
| `wibrujaceEcho` | karta Echa ma 1 w polu „Liczba Wzmocnień” | `archetypy/guslarz/lirnik.md` |
| `krwaweGusla` | karta każdych Guseł postaci ma przycisk „Nałóż” z efektem tej zdolności (`czasowy`) | `archetypy/guslarz/szeptun.md` |
| `zaczepienieWZnaku` | „Nałóż” Inkantacji z Alokacją „Na Siebie” ostrzega, gdy cel nie ma efektu „Świetlisty Znak” od tego maga | `archetypy/mag/biali-magowie.md` |
| `swietyFerwor` | po drugim Wezwaniu w turze karta w czacie z przyciskiem „Atak Okazyjny” | `archetypy/kaplan/paladyn.md` |
| `silaPlywu` | postać wskazana przy karcie efektów z drugą Projekcją w tej turze dostaje kartę z „Nałóż” Powalenia | `archetypy/mag/blekitne-czarodziejki.md` |
| `powalenieIntencji` | reakcja z tym skryptem wskazuje cele ostatniej Intencji w tej turze (gdy nikt nie jest wskazany) i ostrzega przy Intencji innej niż Odrzucenie, Przyciągnięcie, Przeniesienie | `archetypy/mag/granatowi-magowie.md` |
| `zaciskajaceWiezy` | Wyzwolenie z listy reakcji spod efektu Łańcucha postaci daje kartę z „Nałóż” nieuniknionych obrażeń Obuchowych (tyle, ile poziomów Unieruchomienia) | `archetypy/mag/karmazynowi-magowie.md` |
| `ostatniRozkaz` | udane Wyzwolenie spod efektu Zaklęcia Umysłu postaci daje jej kartę w czacie, a okno Słowa Rozkazu za Reakcję pisze, czy tak było w tej turze | `archetypy/mag/roza-cieni.md` |
| `swobodaDzialania` | pierwsze Słowo Kontroli w turze inkantowane za Akcję oddaje ją (wpis w czacie) | `archetypy/mag/karmazynowi-magowie.md` |
| `podtrzymanieZludzen` | słowa z kart efektów Pustej Formuły to Iluzje postaci; na początku tury czat je wypisuje, a bez Słowa Podtrzymanie w tej turze system o nich zapomina | `archetypy/mag/szarzy-magowie.md` |
| `namacalneIluzje` | okno Słowa Żywiołu za Reakcję pisze, czy trwa Pusta Formuła | `archetypy/mag/szarzy-magowie.md` |
| `blyskawiczneInkantacje` | okno Inkantacji za Reakcję pisze, ile Inkantacji było w tej turze (wystarczą dwie) | `archetypy/mag/wolni-magowie.md` |
| `pewnyChwyt` | cel Słowa Na Kogoś broni się jak Zaskoczony (bez Uniku i Parowania), bez nakładania stanu | `archetypy/mag/karmazynowi-magowie.md` |
| `pozaGranice` | okno Słowa Mocy liczy Trudność od Poziomu niższego o 1 za każde `MAGIA.arkana.pozaGranice` Wzmocnień (najniżej 1) | `archetypy/mag/wolni-magowie.md` |
| `intencjaZywiolu` | Słowo Żywiołu zajmuje następne zwykłe miejsce Intencji w formule | `atuty/intencja-zywiolu.md` |
| `mieszanieZywiolow` | okno Inkantacji ostrzega dopiero ponad `MAGIA.arkana.slowaZywiolowMieszanie` Słów Żywiołów w formule | `atuty/mieszanie-zywiolow.md` |
| `wlasnyJezyk` | kara z Kontrczarowania przeciw tej postaci: 1 kość za każde `MAGIA.arkana.wlasnyJezyk` sukcesy | `atuty/wlasny-jezyk.md` |
| `wykluczenie` | okno Skupienia Mocy ostrzega, gdy przeciwna emocja ma już Moc (Gniew i Strach, Smutek i Radość) | `atuty/wykluczenie.md` |
| `rozmycie` | reakcja Gra Cieni (pozycja listy reakcji) liczy się jak Przygotowanie | `archetypy/alchemik/cien.md` |
| `wojskowePrzygotowanie` | po Przygotowaniu w turze postaci ruch przeciwnika po polach w zasięgu jej broni białej albo wyjście z zasięgu daje kartę z przyciskiem Ataku Okazyjnego (mapa z kwadratami albo bez siatki) | `archetypy/wojownik/_archetyp.md` |
| `mamCie` | przy `wojskowePrzygotowanie` także wejście w zasięg daje kartę; okno Ataku Okazyjnego nie ostrzega przed drugim atakiem tą samą bronią w rundzie | `archetypy/wojownik/gwardzista.md` |
| `brudnaSztuczkaAtakiem` | okno ataku bez broni ma bez reakcji cztery pozycje „Brudna Sztuczka” (Odepchnięcie, Schwytanie, Powalenie, Oślepienie): bez obrażeń z Przebić, zapis Brudnych Sztuczek dla `brudneSztuczkiWRundzie` | `archetypy/lotr/zbir.md` |
| `pelneSchwytanie` | Schwytanie z Brudnych Sztuczek zadaje też obrażenia z Przebić | `archetypy/alchemik/mazari.md` |
| `zBara` | okno ataku z tej pozycji ma zaznaczone Odepchnięcie zamiast obrażeń z Przebić (Przebicia to metry) | `archetypy/lotr/zbir.md` |
| `stadoHyzar` | okno Odskoku w turze postaci przypomina, że atut pozwala na Odskok w dowolnym momencie tury | `atuty/stado-hyzar.md` |
| `postawaSowy` | użycie ramki atutu pyta o typ akcji, który prowokuje Atak Okazyjny; wybór zostaje w pamięci walki i w podpowiedzi reakcji z `gdy: postawaSowy` | `atuty/szkoly-fechtunku/postawa-sowy.md` |
| `nadpobudliwosc` | okno ataku, obrony, Okrzyku i Inkantacji zaznacza pozycje kary z tego atutu, gdy to działanie jest takie samo jak ostatnie | `atuty/nadpobudliwosc.md` |
| `podwojneDobycie` | Dobycie z listy reakcji pozwala wziąć do ręki dwie rzeczy (więcej tylko ostrzega) | `atuty/podwojne-dobycie.md` |
| `kleszcze` | gdy postać i jej towarzysz trafią w tej turze tego samego przeciwnika, czat pisze o darmowej reakcji Skoku | `archetypy/wladca-bestii/pan-kotow.md` |
| `przyneta` | gdy postać trafi w tej turze przeciwnika, okno ataku jej towarzysza ma zaznaczoną pozycję „Flanka” | `archetypy/wladca-bestii/sokolnik.md` |

Przycisk „Atak Okazyjny” z `wystawienie`, `kontratak` i `treningTowarzysza` widzi każdy gracz. Atakuje postać z jego
zaznaczonego żetonu, a bez zaznaczenia jego postać z ustawień gracza. Przycisk z pozostałych skryptów widzi tylko MG
i właściciel postaci, która ma zdolność, i atakuje zawsze ta postać.

**Efekty** sprawiają, że Foundry liczy atut samo. To lista: każda pozycja zaczyna się od `- `, potem rodzaj efektu
i jego cel, a pod spodem (wcięte dwiema spacjami więcej) dodatkowe pola.

| Rodzaj | Cel | Co robi | Pola dodatkowe |
|---|---|---|---|
| `pula` | `atak`, `obrona` (każda obrona), `unik`, `parowanie` (tylko ta reakcja), `test` (każdy test), `okrzyk` (rzut okrzyku), `magia` (test Magii: okno zaklęcia), `okno` (test akcji Okna z ramki „Czas wolny”: Poszukiwania, Opieka Medyczna; bez Odpoczynku), `oknoBezPowtorzen` (jak `okno`, ale tylko gdy żadna akcja w tym Oknie się nie powtarza), `odpoczynek` (test Krzepy przy Odpoczynku), `plotkowanie` (test Plotkowania w Poszukiwaniach) albo atrybut lub umiejętność, np. `atletyka`, `sila` | ±kości do rzutu; z `nazwa` wiersz w oknie testu ma podpis „atut: nazwa”, np. „Leorianie: Współpraca” (przydaje się w plemieniu, które ma kilka cech) | `wartosc`, `zawsze`, `naPoziom`, `atak`, `prog`, `rodzajBroni`, `zaKazde`, `coIle`, `nazwa`; przy `magia` także `forma`, `grupa`, `rodzajZaklecia`, `zaklecie`; w `czasowy` cel może być `wybrany` albo `wybranyFizyczny` (atrybut wybierany przy „Nałóż”, Gładzicielu Nierównych) |
| `statystyka` | `pancerz`, `odpornosc`, `obrona`, `zdrowie`, `zaslona`, `parowanie`, `unik`, `ruch`, `zatrucie`, `heroizm`, `ciezar`, `udzwig`, `hart`, `zwinnosc`, `odskok`, `splendor`, `inicjatywa`, `heroizmSesji`, `brawura`, `ciezarPancerza`, `zasiegDystansowy`, `zasiegWrecz`, `zasiegOkrzyku`, `koncentracja`, `zatrucieMikstur`, `zatrucieTatuazu`, `obszarPylu`, `obszarOliwy`, `strefyPetardy`, `czasPylu`, `czasOliwy` | stała premia na karcie (`zaKazde` tylko z nazwą licznika, patrz niżej; `ciezar` z wartością ujemną zmniejsza ciężar wyposażenia, `udzwig` podnosi limit ciężaru, `inicjatywa` dochodzi do wyniku rzutu Inicjatywy, `heroizmSesji`: tyle Kości Heroizmu na sesję poza limitem z Woli, osobne pole na karcie z przyciskiem „Nowa sesja”; `brawura`: ile Kości Brawury postać dostaje na tydzień i po Odpoczynku, licznik na zakładce Bitwa; `ciezarPancerza` z wartością ujemną zmniejsza ciężar każdego założonego pancerza, nie poniżej 0; `zasiegDystansowy`: metry zasięgu broni dystansowej i miotanej, o które później zaczyna się kara za odległość; `zasiegWrecz`: metry zasięgu broni białej, od których okno ataku ostrzega o celu poza zasięgiem, z `rodzajBroni` tylko dla broni tego rodzaju; `zasiegOkrzyku`: metry ponad zwykłe 3 m zasięgu Okrzyków, od których okno Okrzyku ostrzega o wskazanym celu dalej; `koncentracja`: Koncentracja maga, liczy się też do Mocy; `zatrucieMikstur`: o tyle mniej Zatrucia doliczają przyciski „Nałóż” mikstur i maści, które postać używa albo podaje (nie w polu `czasowy`); `zatrucieTatuazu`: o tyle mniej Zatrucia dolicza „Nałóż” na samą postać przy preparacie, który aktywuje jej Tatuaż Mazari (Nowy Tatuaż); `obszarPylu`, `obszarOliwy`: metry, o które rośnie obszar Pyłu i Oliwy kładziony na mapie; `strefyPetardy`: metry, o które rośnie każda strefa Petardy i Miny; `czasPylu`, `czasOliwy`: tury, o które dłużej trwa obszar Pyłu i Oliwy; te pięć działa tylko w atucie i zdolności, nie w polu `czasowy`) | `wartosc`, `naPoziom`, `zawsze`, `zaKazde`, `coIle` |
| `limit` | `akcje`, `reakcje`, `celowanie`, `rozladowanie`, `celeOkrzyku` | więcej Akcji lub Reakcji na turę; `celowanie`: najwięcej poziomów Celowania na jednym przeciwniku (zwykle 3, wartość ujemna zmniejsza); `rozladowanie`: o tyle więcej punktów Mocy w jednym Rozładowaniu Czarownika (zwykle 2; Upust Emocji +2, Potężne Rozładowanie jeszcze +2); `celeOkrzyku`: tyle celów jednego Okrzyku ponad 1, przy kilku takich efektach liczy się najwyższy (Dwa Słowa 1, Trzecia Komenda 2); okno Okrzyku ostrzega, gdy wskazanych celów jest więcej | `wartosc`, `zawsze` |
| `inkantacja` | `bezKoncentracji`, `wzmocnienie`, `poziom` | okno zaklęcia każdej formy magii: `bezKoncentracji` (bez liczby) to pozycja, przy której inkantacja nie zmniejsza Koncentracji (Wolne Słowa); `wzmocnienie`: tyle darmowych Wzmocnień, które dochodzą do pola „Liczba Wzmocnień” i nie podnoszą Trudności (Telekineza, Potężna Inwokacja); `poziom`: zaklęcie ma dla postaci o tyle niższy Poziom, najniżej 1, a od niego liczy się Trudność z Poziomu i koszt Wzmocnień (Szkoła Iluzji; Arkana, Wiara i zwykłe zaklęcia, nie Emanacje i Pieśni). Nie działa w efekcie nakładanym (`czasowy`) | `wartosc`, `zawsze`, `naPoziom` (nie przy `bezKoncentracji`), `forma`, `grupa`, `rodzajZaklecia`, `zaklecie` |
| `obrazenia` | `bezBroni`, `wrecz`, `wszystkie` | zmienia typ zadawanych obrażeń | `typ` (wymagany), `zawsze` |
| `ochrona` | `fizyczne`, `obuchowe`, `zatrucie`, `krwawienie`, `podpalenie` | mniej otrzymanych obrażeń tego typu (wartość ujemna: więcej obrażeń); `krwawienie` i `podpalenie`: obrażenia ze stanu na koniec tury | `wartosc`, `zawsze` |
| `bron` | `penetracja`, `krwawienie`, `oszolomienie`, `nadwyzka`, `obrazenia`, `zaciecie`, `penetracjaPrzebic`, `nieuniknione` | działanie broni przy ataku: więcej przebicia Pancerza, tyle poziomów Krwawienia/Oszołomienia z Siecznej/Obuchowej, obrażenia za przebicie ponad Pancerz, dodatkowe obrażenia; `zaciecie`: broń palna zacina się przy wyniku o tyle sukcesów niższym; `penetracjaPrzebic`: przebicie Pancerza `wartosc` za każde `coIlePrzebic` Przebić w teście Ataku (bez pola: za każde), karta ataku liczy je po obronie celu (Czyste Cięcia: `wartosc: 1`, `coIlePrzebic: 2`); `nieuniknione` (bez liczby, zwykle w `czasowy`): ataki postaci pomijają Pancerz i Odporność celu (Litania Niepowstrzymanego Gniewu) | `wartosc`, `zawsze`, `atak`, `rodzajBroni`, `naPoziom` (przy `penetracja`, `nadwyzka`, `obrazenia`), `zaKazde`, `coIle`, `coIlePrzebic` (przy `penetracjaPrzebic`), `nazwaBroni` (fragment nazwy broni: pozycja tylko przy ataku tą bronią; Dotknięty Mgłą: Rogi) |
| `zamiana` | umiejętność, np. `walkaWrecz`, albo `unik`, `parowanie`, `szermiercza`, `zaslona` | test tej umiejętności innym atrybutem; przy `unik` i `parowanie` inny atrybut zamiast atrybutu Uniku albo premii Parowania, albo sukcesy osobnego testu; przy `szermiercza` atrybut zamiast premii broni Szermierczej; przy `zaslona` atrybut zamiast premii Tarczy w Zasłonie (pozycja w oknie obrony po użyciu Zasłony, Charyzmatyczna Obrona) | `atrybut` albo (tylko `unik`, `parowanie`) `umiejetnosc`, `zawsze` |
| `zamianaUmiejetnosci` | zwykła umiejętność, np. `walkaWrecz`, albo `atak` (atak bronią) | test albo atak inną umiejętnością (pole `umiejetnosc`) | `umiejetnosc` (wymagana), `rodzajBroni`, `nazwaBroni`, `wOkrzyku`, `zawsze` |
| `reakcja` | nazwa reakcji | przycisk na karcie (zakładka Bitwa), zużywa Reakcję i pisze w czacie; z `atak: okazyjny` przycisk otwiera okno Ataku Okazyjnego (tak zapisuj atuty, które dają Atak Okazyjny za Reakcję); z `atak: wrecz` albo `atak: dystans` okno ataku za Reakcję, które nie jest Atakiem Okazyjnym (atuty działające przy Ataku Okazyjnym go nie wzmacniają), z wyborem tylko broni tego rodzaju. Warunek pamięci walki albo samej postaci w `gdy` podświetla przycisk jak przy `darmowe`. Działa w atucie, przedmiocie, archetypie i typie; w plemieniu tylko z `gdy`, jako warunek ramki o tej nazwie z cechy plemienia (Gniew Morza u Beregów) albo z cechy do wyboru (`opcja`) | `opis`, `atak`, `gdy` |
| `darmowe` | `atak`, `atakOkazyjny`, `celowanie`, `oznaczenie`, `oznaczenieReakcja`, `oznaczenieWszystkich`, `precyzja`, `poteznyAtak`, `zaslona`, `zaslonaPrzeciw`, `przeladowanie`, `pelneCelowanie`, `szal`, `leczenie`, `brawura`, `zamach`, `okrzyk`, `okrzykReakcja`, `preparatReakcja`, `preparat`, `akcjaZaReakcje`, `jakUnik`, `unikPrzypadlosci`, `dodatkowaAkcja`, `przygotowanie`, `wyzwolenie`, `inne` | przycisk na karcie (zakładka Bitwa, grupa darmowych): to działanie bez zużycia Akcji ani Reakcji (`atakOkazyjny` tylko wtedy, gdy zasady mówią, że ten atak jest darmowy); `zaslonaPrzeciw`: Zasłona tylko przeciw postaci wskazanej klawiszem T, którą okno obrony dodaje przy atakach tej postaci (Przyjęcie); `zamach` przygotowuje Zamach (następny atak na kilka celów); `pelneCelowanie` kładzie 3 znaczniki Celowania naraz, `oznaczenieReakcja` to Oznaczenie za Reakcję (grupa reakcji, Polowanie), `oznaczenieWszystkich` Oznacza wszystkich zaznaczonych przeciwników bez znacznika Celowania (Widzę was), `szal` nakłada Szał na postać, `leczenie` leczy 2 punkty Zdrowia, `brawura` dodaje 1 Kość Brawury; `okrzyk` to darmowy Okrzyk, a `okrzykReakcja` Okrzyk za Reakcję (grupa reakcji): gracz wybiera Okrzyk z karty postaci i rzuca; `preparatReakcja` to Preparat za Reakcję (Zawsze pod ręką): gracz wybiera recepturę postaci bez Pyłu, Petard i Rac (te wymagają Ataku), ubywa 1 sztuka, a czat pokazuje opis i przycisk „Nałóż”; `preparat` to samo bez Reakcji (Szkolenie Mazari, zwykle z `gdy: poDobyciu`); `akcjaZaReakcje` to akcja w ramach reakcji (grupa reakcji, Dziki Ruch): ubywa Reakcja, wraca Akcja, a postać dostaje 1 poziom Zmęczenia w efekcie „Wyczerpanie”, który trwa do końca jej następnej tury, a gdy minie, znikają wszystkie jego poziomy naraz; `jakUnik` zapisuje Unik bez rzutu i bez Reakcji (Mignięcie: liczy się dla Gibkości i Rytmu); `unikPrzypadlosci` otwiera test Hartu o Trudności 2 i pisze, czy postać unika Przypadłości (Najwierniejsi; liczniki `unikPrzypadlosciWalka` i `udanyUnikPrzypadlosciWalka`); `dodatkowaAkcja` dodaje 1 Akcję (Litania Boskiej Mocy); `przygotowanie` to Przygotowanie bez Akcji: +1 Reakcja i zapis w pamięci walki (Litania Wiecznego Stróża); `wyzwolenie` to Wyzwolenie (Hart albo Zwinność) bez Reakcji (Litania Zrzucenia Kajdanów); `inne` tylko pisze w czacie. Warunek pamięci walki albo warunek samej postaci (położenie żetonu, metry w turze, np. `gdy: poSzarzy` przy Z główki) w `gdy` (bez `zawsze: false`) podświetla przycisk, gdy jest spełniony, a użycie bez niego tylko ostrzega; po użyciu pozycja czeka na nowe zdarzenie. Działa też w plemieniu, także w cesze do wyboru (`opcja`) | `nazwa`, `opis`, `zasob`, `umiejetnosc` (tylko Okrzyk), `gdy` |
| `ulga` | `okrzyk`, `zdolnosc`, `akcja`, `reakcjaBojowa`, `unik`, `parowanie`, `obrona`, `komenda`, `szybkaKomenda` | inny koszt działania, które już jest: pierwszy Okrzyk w turze bez Akcji (Przemowa), co trzeci Okrzyk darmowy (Swobodna Melodia), pierwsza Pomocna Dłoń w turze darmowa (Błyskawiczna Pomoc). `zdolnosc` to pozycja listy akcji o nazwie z pola `nazwa`, `akcja` to podstawowa akcja o nazwie z pola `nazwa` (Ruch, Zasłona, Brudne Sztuczki, Odskok, Interakcja; Napad: pierwszy Ruch w walce bez Akcji), `reakcjaBojowa` to Reakcja Bojowa broni o nazwie z pola `nazwa` (Szybkie Unieruchomienie: pierwsze Unieruchomienie w turze bez Reakcji), `obrona` to Unik albo Parowanie, `szybkaKomenda` to Komenda za Reakcję (liczona osobno dla każdego towarzysza). Okno rzutu (Okrzyk, atak, Unik, Parowanie, Odskok) pokazuje pozycję kosztu, a działanie bez rzutu pyta o koszt tylko przy ulgach z warunkiem | `koszt` (obowiązkowe), `nazwa`, `okres`, `coIle`, `zawsze`, `gdy`, `opis` |
| `komenda` | `atak`, `atakBezLimitu`, `atakOkazyjny`, `obrona`, `przeczucie`, `opis` | Komenda Zwierzęcego Towarzysza: przycisk na liście akcji właściciela (zakładka Bitwa), widoczny tylko u postaci z towarzyszem. `atak`: okno ataku towarzysza, jeden taki atak towarzysza na turę (drugi tylko ostrzega); `atakBezLimitu`: to samo bez liczenia; `atakOkazyjny`: Atak Okazyjny towarzysza; `obrona`: towarzysz ma Obronę wyższą o swoją Intuicję do początku następnej tury właściciela; `przeczucie`: w oknie obrony towarzysza pojawia się do zaznaczenia Intuicja właściciela; `opis`: tylko karta w czacie (ruch i inne). Właściciel płaci `koszt` | `nazwa`, `koszt`, `opis` |
| `celowanie` | `oznaczenie`, `obrazenia`, `penetracja`, `odpornosc`, `wyrwanie`, `obrona`, `precyzja`, `wieleOznaczen`, `drugiCel`, `jedenZnacznik` | `oznaczenie`: tyle kości przy ataku na Oznaczony cel; `obrazenia` i `penetracja`: tyle obrażeń albo przebicia Pancerza za każdy poziom Celowania zużyty w ataku; `odpornosc`: Odporność celu mniejsza o tyle za każdy taki poziom (z `penetracja` tej samej zdolności to jedna pozycja okna ataku, Mordercza Celność); `wyrwanie`: osobne obrażenia Fizyczne (tyle za każdy zużyty poziom Celowania), które Pancerz zmniejsza osobno od trafienia (Wyrwanie); `obrona`: tyle kości Obrony za każdy poziom Celowania na atakującym; `precyzja` (bez liczby): Celowanie działa jak Precyzja, gdy postać ma założoną broń z Precyzją; bez liczby i zawsze: `wieleOznaczen` (nowe Oznaczenie nie zdejmuje poprzednich, Polowanie), `drugiCel` (akcja Celowania kładzie znacznik na dwóch przeciwnikach, Podzielność Uwagi); `jedenZnacznik` (bez liczby): pozycja okna ataku, przy której atak zużywa tylko ostatni znacznik Celowania (Wybrana Ofiara, zwykle z `zawsze: false` i `gdy: celZaskoczony`) | `wartosc`, `zawsze`, `atak` |
| `ciemnosc` | `bezKary`, `mniejszaKara` | kara za Ciemność w oknie ataku i w teście Percepcji: `bezKary` (bez liczby) zdejmuje ją całkiem (Nocny Łowca), `mniejszaKara` zmniejsza ją o `wartosc`, najwyżej do zera (Srebrnooki) | `wartosc` (tylko `mniejszaKara`) |
| `okno` | `kradziezBojowa`, `polowanie`, `pracaWOdpoczynku`, `plotkowanieWPracy`, `sukcesAlchemii`, `arcyalchemia` | okno „Praca” w ramce „Czas wolny (Okno)”: `kradziezBojowa` pozwala rzucić Kradzież Bronią Ciężką, Bronią Lekką, Walką Wręcz albo Alchemią (Tołhaj); `polowanie` dodaje rodzaj Pracy „Polowanie” (Percepcja albo Zwierzęta, nie zużywa akcji Okna; Luborianie); `pracaWOdpoczynku` dodaje pole „W czasie Odpoczynku” (kara 2 kości, nie zużywa akcji Okna; Panorianie); `plotkowanieWPracy` dodaje pole „Także Plotkowanie” (po Pracy test Plotkowania, oba z karą 2 kości; Krąg Walki); `sukcesAlchemii`: tyle darmowych sukcesów w Alchemii w Oknie (Bagienna Alchemia); `arcyalchemia`: karta Alchemii przypomina, że każdy preparat to dwie sztuki. Nie działa w efekcie nakładanym (`czasowy`) | `wartosc` (tylko `sukcesAlchemii`) |
| `hartPrzeciwnika` | umiejętność testującego, np. `perswazja`, albo `test` (każdy test) | w teście spornym, w którym przeciwnik odpowiada Hartem, przeciwnik rzuca o tyle kości mniej (pozycja w oknie testu, gdy zaznaczysz przeciwnika) | `wartosc`, `zawsze` |
| `trudnosc` | umiejętność, np. `medycyna`, albo `test` (każdy test z karty), `okrzyk` albo `magia` (okno zaklęcia) | Trudność testu niższa o tyle, najmniej 1 (pozycja w oknie testu); wartość ujemna podnosi Trudność (Nieokiełznana Emocja); przy `okrzyk` wzmocnienie okrzyku wymaga o tyle mniej sukcesów, najmniej 1 | `wartosc`, `zawsze`; przy `magia` także `naPoziom`, `forma`, `grupa`, `rodzajZaklecia`, `zaklecie` |
| `pierwszyStan` | `krwawienie`, `podpalenie` | pierwsze `wartosc` poziomów tego stanu, które postać dostanie w walce, przepada (tylko w walce prowadzonej w Foundry) | `wartosc` |
| `pierwszeTrafienie` | `pancerz`, `obrazenia` | przy pierwszym trafieniu w walce: `pancerz` więcej Pancerza przy otrzymanym, `obrazenia` więcej obrażeń przy zadanym; zużywa się po kliknięciu „Zadaj obrażenia” | `wartosc`, `zawsze` |
| `odpornoscNaStan` | stan z karty postaci albo `negatywne` (wszystkie poza Inspiracją) | postać nie dostaje tego stanu (patrz `czasowy`); ręczne kliknięcie ikony działa | |
| `statystykaCoNajmniej` | `pancerz`, `odpornosc` | Pancerz albo Odporność co najmniej równe tej wartości (wyższa zostaje; Lojalność) | `wartosc`, `naPoziom` |
| `bezPremii` | `pancerz`, `odpornosc`, `obronaPancerza` | Pancerz albo Odporność równe 0, `obronaPancerza`: Obrona bez premii z pancerza (Zemsta, Litania Pękniętej Ziemi) | |
| `obrazeniaZaklec` | `wszystkie` | tyle więcej obrażeń z „Nałóż” zaklęć tej postaci (nie przy leczeniu; Animusz) | `wartosc` |
| `atakWKsztalcie` | `stozek`, `linia` | ataki postaci w kształcie: `stozek` o długości `wartosc` metrów (0: zasięg broni; dwa wpisy, stały i z `rosnie: true`, dają razem jeden dłuższy stożek; Uderzenie Fali), `linia`: także postacie między atakującym a celem, jako zwykłe cele (Litania Świętej Włóczni). Okno ataku wypisuje, kogo jeszcze nie wskazano, i nie ogranicza liczby celów; zwykle w `czasowy` | `wartosc` (tylko `stozek`) |
| `zamiastZbroi` | `pancerz` | Pancerz równy tej wartości zamiast Pancerza z założonych pancerzy, gdy jest wyższy (nie sumuje się); zwykle w efekcie nakładanym (`czasowy`) z `naPoziom` | `wartosc`, `naPoziom` |
| `kosztRozwoju` | atrybut, np. `krzepa`, `nowaUmiejetnosc` albo `darmowyPoziom` | zmienia koszt rozwoju w PD (karta i kreator postaci): przy atrybucie `wartosc` to PD więcej za każdy poziom, a `mnoznik` zastępuje zwykły koszt „10 × nowy poziom” (Wola 20); `nowaUmiejetnosc`: PD więcej za naukę umiejętności od zera; `darmowyPoziom` (tylko w poziomie archetypu i typu, bez liczby): jeden poziom umiejętności bez PD, `umiejetnosc` to grupa `bojowa` (Alchemia, Broń Ciężka, Broń Lekka, Walka Wręcz), `charyzma` (umiejętności Charyzmy bez Magii) albo jedna umiejętność; przy zdolności na karcie pojawia się przycisk „Podnieś” | `wartosc`, `mnoznik`, `umiejetnosc` |
| `mutacja` | `poziom`, `bezKarZdrowia` | `poziom`: poziom mutacji Dotkniętego Mgłą w `wartosc`; karta odejmuje 2 Zdrowia za poziom i 1 Splendor za każde 2 poziomy wszystkich mutacji; `bezKarZdrowia` (Odmieniony): mutacje nie zabierają Zdrowia | `wartosc` (tylko `poziom`) |
| `poziomAtrybutu` | atrybut, np. `sila`; w `czasowy` także `wybrany`, `wybranyFizyczny`, `fizyczneLiczby` (wybór przy „Nałóż”) | atrybut wyższy o `wartosc` poziomów: liczy się do puli i wszystkiego, co z niej wynika (Olbrzym) | `wartosc` |
| `atrybutRowny` | atrybut albo `fizyczneLiczby`; tylko w `czasowy` | atrybut równy liczbie wpisanej przy „Nałóż” (0: bez zmiany); poziomy z innych efektów dochodzą, Zdrowie zostaje z własnej Krzepy (Kształt Bestii) | |
| `zamach` | `dodatkowyCel`, `drugiCel` | Zamach (reakcja broni Zamach albo darmowe działanie `zamach`) obejmuje 2 cele: `dodatkowyCel` dodaje tyle celów, ile `wartosc`; `drugiCel` dodaje `wartosc` obrażeń drugiemu celowi | `wartosc` |
| `poteznyAtak` | `pelnaSila`, `naTure` | `pelnaSila`: premia z Potężnego Ataku równa całej Sile zamiast połowy; `naTure`: premia działa na wszystkie ataki do końca tury | `rodzajBroni` (tylko `pelnaSila`) |
| `stan` | stan z karty postaci, np. `krwawienie`, `oszolomienie`, `powalenie`, `unieruchomienie`, `odsloniecie` | po trafieniu karta ataku pokazuje przycisk „Nałóż: stan” (gracz albo MG klika, system nie nakłada sam). Działa też w efekcie nakładanym (`czasowy`): postać, na której efekt działa, ma pozycję w oknie ataku (Święty Młot); z `rosnie: true` poziom rośnie z Wzmocnieniami, a ten sam stan z jednego źródła to jedna pozycja z sumą poziomów (Płomienny Zamach: `wartosc: 1` i drugi wpis z `rosnie: true`) | `wartosc` (poziom), `prog`, `typ`, `atak`, `rodzajBroni`, `nazwaBroni`, `coIlePrzebic`, `zawsze` |

- `wartosc`: liczba (domyślnie 1). Może być ujemna, np. kara za cechę negatywną.
- `zawsze: false`: efekt nie działa sam, tylko pojawia się w oknie rzutu do zaznaczenia (dla warunków typu „gdy
  walczysz dwiema broniami”). Bez tego pola efekt działa zawsze. Przy `statystyka`, `ochrona`, `limit` i `pierwszeTrafienie`
  (stałe premie) `zawsze: false` działa tylko w atucie i zdolności archetypu albo typu i znaczy: premia działa tylko wtedy, gdy gracz zaznaczy na karcie postaci, przy nazwie atutu albo zdolności,
  pole z sytuacją. Nazwę sytuacji podaj w polu atutu `warunek`, np. `warunek: pod działaniem maści` albo `warunek: w Szale`
  (bez niego pole nazywa się „warunek spełniony”). Gdy pole jest zaznaczone, także pozostałe efekty tego atutu z
  `zawsze: false` działają same, bez zaznaczania w oknie rzutu. Wzór: `tatuaz-mazari-rak.md`.
- `gdy` (tylko razem z `zawsze: false`): warunek, który system sprawdza sam. Gdy jest spełniony, pozycja w oknie rzutu
  jest już zaznaczona, a stała premia działa bez zaznaczania na karcie; gdy nie, wszystko zostaje do zaznaczenia ręcznie.
  `szal`: postać ma stan Szał (Bezpieczny Szał, Niewrażliwy Szał); `celPowalony`, `celUnieruchomiony`: pierwszy cel ataku
  ma stan Powalenie albo Unieruchomienie (Nieruchomy Cel); `celUnieruchomionyPrzezTowarzysza`: pierwszy cel ma Unieruchomienie nałożone przyciskiem stanu na karcie ataku Zwierzęcego Towarzysza postaci, a w oknie towarzysza członka jego Sfory (Wystawienie, Alfa); `celPozaUraza`: postać ma Urazę, a pierwszy cel nie jest jej źródłem (Obelga); `celKrwawi`, `celZaskoczony`: pierwszy cel ma stan Krwawienie albo
  Zaskoczenie (Łaknienie Krwi, Zaskoczenie rysia); `celZraniony`: pierwszy cel ma jakiekolwiek obrażenia Fizyczne albo
  Obuchowe (Łaknienie Krwi lwa i kruka); `celBestia`: pierwszy cel jest bestią (Polowanie); `celCelowanie`:
  atakujący ma na pierwszym celu swój znacznik Celowania (Kruczy Spryt, Sokoli Wzrok). Warunki celu działają tylko przy efektach okna ataku:
  `pula` (poza obroną), `bron`, `stan`, `obrazenia`, `celowanie`. Inne warunki zostają do zaznaczenia.
  `zaslona`: postać użyła Zasłony i ta jeszcze działa (Zasłona ciałem). Warunki z przebiegu walki (liczy je system w walce
  prowadzonej w Foundry, poza walką nie działają): `poPrzygotowaniu` i `przygotowanieWRundzie` (było Przygotowanie w tej turze
  albo rundzie), `pierwszyAtakPoPrzygotowaniu`, `pierwszyOkrzykPoPrzygotowaniu`, `pierwszyOkrzykPoAtaku`, `pierwszyAtakPoAnalizie`
  (pierwszy taki rzut po tym zdarzeniu w tej turze; Analizę gracz pokazuje na czacie), `zaslonaWRundzie` (była Zasłona w tej
  rundzie), `zaslonaPoAtaku` (w ostatniej turze postaci była Zasłona po Ataku; działa do jej następnej tury),
  `brudneSztuczkiWRundzie` (Brudne Sztuczki z listy reakcji, z okna ataku albo Z Bara! w tej rundzie), `czwartyOkrzyk` (to czwarty Okrzyk w turze),
  `poNokaucie` (tylko przy `ulga`: przeciwnik stracił przytomność od ataku postaci, a od tej chwili nie było jeszcze tego
  działania; bez nokautu ulgi nie ma, a po nim działanie pyta o koszt z ulgą zaznaczoną, bo zasada daje ją raz na walkę),
  `drugaInkantacjaWRundzie` (w tej rundzie była już jedna Inkantacja; Ciągłość Inkantacji), `poDobyciu` (Dobycie, Zgarnięcie,
  Szybka Wymiana albo Zawsze przygotowany w tej turze), `poLabedzimTancu` (Łabędzi Taniec w tej rundzie, jeszcze bez Ataku
  Okazyjnego), `postawaSowy` (Postawa Sowy w ostatniej turze postaci), `dwieTakieSameReakcje` (dwie takie same reakcje w tej
  turze), `drugaPostawaRozy` (Postawa Róży drugi raz w ostatniej turze postaci), `poWDrzazgach` (Atak z zaznaczonym
  „W drzazgi!” w tej turze), `poWybranejAkcji` (tylko przy `ulga`: akcja z nawiasu w nazwie atutu, np. „Komendy Bojowe
  (Celowanie)”, w tej turze).
  Warunek z inkantowanego zaklęcia (tylko przy `inkantacja`, `pula: magia` i `trudnosc: magia`): `pierwszaEmocja`
  (zaklęcie emocji wybranej w polu „Pierwsza Emocja” w sekcji Dzika Magia; Dziki Mag).
  Warunki z położenia żetonów na mapie (działają, gdy żetony stoją na bieżącej scenie, i tylko przy efektach okna rzutu: `pula`,
  `bron`, `stan`, `obrazenia`, `celowanie`): wobec pierwszego celu ataku `flanka` (atak wręcz z Pełnej Flanki albo
  Półflanki), `pelnaFlanka`, `celObok`, `celNieObok`, `celNieObokNaPoczatku` (cel nie stał obok na początku tury
  postaci; Wojna Podjazdowa); własne otoczenie `samotny` (żaden sojusznik obok; Samotny Wilk), `przeciwnikObok` (Nogi za
  pas), `flankujesz` (postać flankuje któregoś przeciwnika; Wszystko pod kontrolą). Sojusznicy to żetony o tym samym
  nastawieniu (przyjazny, wrogi) co żeton postaci, przeciwnicy to żetony o przeciwnym. Żeton w obszarze o tej nazwie
  (obszar z karty Emanacji, Inkantacji albo rzutu preparatem): `wMgle` (Siła Mgły), `wFlakonieOddechu`,
  `wPyleCzarnejStali`. Sojusznicy obok: `dwochSojusznikowObok`, `czterechSojusznikowObok`, `szesciuSojusznikowObok`,
  `osmiuSojusznikowObok` (co najmniej tylu; Bezpieczna Opoka).
  Warunki z drogi żetonu i końca tury (liczy je karta postaci w walce, także dla stałej premii i listy akcji): `poSzarzy`
  (żeton przebył w tej turze co najmniej 5 m, z Trofeum z Dzika 3 m; linii prostej system nie sprawdza), `przebyteCzteryMetry`
  (co najmniej 4 m; Rogi), `koniecTuryBezPrzeciwnika` (postać skończyła ostatnią turę bez przeciwnika obok; Szkoła Łasicy).
  Z pamięci walki: `dwaAtakiDystansowe` (dwa ataki dystansowe w tej turze; Pikujący Sokół), `poPrzygotowaniuBezRuchu`
  (Przygotowanie w ostatniej turze postaci i od niego bez Ruchu ani przesunięcia żetonu; Postawa Czapli),
  `poTrafieniuZCelowaniem` (w tej turze postać zadała z karty ataku obrażenia przeciwnikowi, na którym przed atakiem miała
  co najmniej 3 Celowania; pozycja „darmowa” raz po każdym takim trafieniu; Płynne ładowanie, Atak i Obrona),
  `razNaTure` (zdolność nie była jeszcze użyta w tej turze; Atak Żmii), `dwaOkrzykiWTurze` (Tu jestem),
  `dwaAtakiWTurze` (Mordercze Tempo, Szybowanie), `trzyAtakiWTurze` (Ślizg), `poPchnieciu` (Pchnięcie użyte w tej turze
  przed atakiem; Czekota: Wymach, Halabardnicze Pchnięcie), `pchniecieWTurze` (Długie Pchnięcie, Droga Łańcucha),
  `poZaslonieDoAtaku` (Zasłona w tej turze przed atakiem; Kolczasta Ściana), `poSwietlistymZnaku` (Świetlisty Znak użyty
  w tej turze przed Inkantacją), `dwaZnacznikiCelowania` (postać dodała w tej turze co najmniej 2 znaczniki Celowania;
  liczą się tylko znaczniki z akcji Celowania i zdolności, które ją dają; Magiczne Celowanie),
  `przygotowanieDoNastepnejTury` (Przygotowanie w tej albo poprzedniej własnej turze; Szermiercze),
  `dwaKrwaweSkoki` (Krwawe Skoki na dwa różne cele w tej turze; przy uldze „za Reakcję” pozycja kosztu zaznacza się sama; Krwawy Zew),
  `bezRuchuWPoprzedniejTurze` (w poprzedniej własnej turze nie było Ruchu z listy, a pozycja nieużyta w tej; Zasiek),
  `poPreparacie` (preparat użyty w tej turze: rzut, natarcie, podanie, trucizna, Mina; Wycofanie), `innyOkrzyk` (był już
  Okrzyk w tej walce; okno wyboru ostrzega, gdy wybrany Okrzyk jest taki sam jak poprzedni; Wolność Artystyczna).
  `poZatruciuCelu` (w tej turze trucizna z karty ataku na przeciwnika, a od niej jeszcze bez Ataku Okazyjnego; Moment
  Słabości), `poSterowaniu` (Sterowanie albo Szybkie sterowanie w tej rundzie; Wyczucie Sterowania), `razNaRunde`
  (pozycja nieużyta w tej rundzie; Najwierniejsi).
  Reakcja z `gdy: razNaTure` o nazwie ramki pilnuje „raz na turę” (Szybkie sterowanie), a `darmowe` w polu `czasowy` też może
  mieć warunek (Pajęcze Odnóża).
  Z karty postaci w walce: `ruchWTurze` (w tej turze Ruch z listy albo przesunięty żeton; Bieg Medyka) i
  `bezRuchuWTurze` (żadnego z nich; Żółwie Tępo).
  Reakcja z `gdy`, która ma tę samą nazwę co ramka reakcji z treści tej samej zdolności, nie dodaje drugiej pozycji:
  podświetla tę z ramki (wzór `archetypy/lotr/zbir.md`, Grad Ciosów z `gdy: brudneSztuczkiWRundzie`).
  Warunek tylko podświetla przycisk i ostrzega przed użyciem, niczego nie blokuje.
  Ze stanu postaci w oknie testu: `pelneZatrucie` (punkty Zatrucia sięgają maksimum; Gawędziarz).
  Tylko na liście akcji, w walce: `przeciwnikZTrzemaCelowaniami` (postać ma na którymś przeciwniku 3 znaczniki Celowania;
  Ruchome Cienie, Wyrok) i `wskazanyZaskoczonyLubBezReakcji` (cel wskazany klawiszem T jest Zaskoczony, Rozproszony albo
  nie ma już Reakcji; bez wskazanego celu przycisk wygląda jak zwykle; Znak Śmierci).
  Też w walce: `trofeumRysia` (Trofeum z Rysia użyte mniej niż 3 razy w tej walce) i `premiaNieOddana` (postać nie ma
  u żadnego sojusznika efektu, który sama nałożyła z tego wpisu; pole `zrodlo` efektu to nazwa wpisu; Analiza Bitewna).
  Z założonej broni, tylko na liście akcji, w walce: `zSzabla` (Szabla, Wąsata albo Karabela; Potężne Cięcie), `walkaWrecz`
  (założona broń biała albo żadna; Pazury Mazari), `dwurecznaBezPoteznego` (broń dwuręczna, która sama nie ma reakcji
  Potężny Atak). Z walki, tylko na liście akcji: `pierwszaRunda` (Zawsze przygotowany), `turaSojusznika` (tura walczącego
  z tym samym nastawieniem żetonu; Dowodzenie Polowe), `kolowrot` (atak Szablą i atak bronią „Puklerz” w tej rundzie).
  Ze stanu postaci, też poza walką: `mascBezTarczy` (trwa efekt maści z „Nałóż”, postać nie używa tarczy; Tatuaż Raka),
  `bezSkupionejEmocji` (żadna emocja nie ma Mocy; Czysty Umysł).
  Wzory: `archetypy/herold/_archetyp.md`, `archetypy/wojownik/zbrojny.md`.
- Zawężenie do zaklęć (tylko przy `inkantacja`, `pula: magia` i `trudnosc: magia`): bez tych pól efekt działa w oknie
  każdego zaklęcia. Kilka pól musi pasować razem.
  - `forma`: `arkana`, `wiara`, `emocje` (Dzika Magia: Skupienie, Wyładowanie, Emanacje, Pieśni) albo `proste` (zwykłe
    zaklęcie z karty);
  - `grupa`: folder Słowa Mocy (np. `intencje-kinetyczne`, `projekcje-iluzji`) albo jego rodzaj (`intencja`, `projekcja`,
    `alokacja`, `wolne`); w Wierze rodzaj modlitwy (`inwokacja`, `blogoslawienstwo`, `przeklenstwo`), `wezwanie`,
    `doksologia`, rodzaj Litanii (`uswiecenie`, `klatwa`) albo `wywolanie`; w Dzikiej Magii `skupienie`, `piesn`,
    `wyladowanie` (Wyładowanie Mocy z Emanacją) albo emocja Skupienia lub Emanacji (`gniew`, `smutek`…; Emanacja
    złożona pasuje też do swoich składników, np. Emanacja Zwątpienia do `zwatpienie`, `smutek` i `strach`);
  - `rodzajZaklecia`: jak w Słowie Mocy, np. `iluzji`, `kinetyczne`;
  - `zaklecie`: nazwa słowa, modlitwy, Litanii, Emanacji, Pieśni albo zaklęcia (wielkość liter nie ma znaczenia).
  Gdy zdolność dotyczy słowa, które gracz wybiera sam (Ulubione Słowo), zostaw `zawsze: false` bez `zaklecie`: gracz
  zaznacza pozycję w oknie albo sam wpisuje nazwę słowa w efekcie zdolności na karcie.

```yaml
efekty:
  - inkantacja: bezKoncentracji   # Wolni Magowie, poziom 2: Wolne Słowa
    forma: arkana
    grupa: wolne
    odPoziomu: 2
  - inkantacja: wzmocnienie       # Granatowi Magowie, poziom 2: Telekineza
    wartosc: 2
    grupa: intencje-kinetyczne
    odPoziomu: 2
  - inkantacja: poziom            # Szarzy Magowie, poziom 4: Szkoła Iluzji
    wartosc: 1
    rodzajZaklecia: iluzji
    odPoziomu: 4
```

- `naPoziom: krzepa`: wartość razy poziom atrybutu (np. 2 Zdrowia za każdy poziom Krzepy). Działa przy `statystyka`, `zamiastZbroi` (Postawa Róży),
  `pula` (Argument Siły: „dodaj Siłę do testów Zastraszania”) i `bron` z celem `penetracja`, `nadwyzka` albo `obrazenia`
  (Tatuaż Mazari: Czapla: przebicie równe Intelektowi). Przy `pula` może to być też umiejętność, np. `naPoziom: bronCiezka`
  (poziom umiejętności bez premii).
- `atak` (przy `bron`, `stan`, `pula` i przy celach `celowanie` z okna ataku, ale nie przy kościach do obrony: `pula: obrona|unik|parowanie`): efekt działa tylko przy takim ataku: `bezBroni`, `bezBroniBialej` (pięści
  albo broń z `naturalna: true`, nigdy broń biała; Szpony), `wrecz` (także bez broni),
  `dystans`, `okazyjny` (Atak Okazyjny) albo `celowanie` (atak, który zużywa Celowanie). Bez tego pola działa przy
  każdym ataku. Przykład: Okazja do Strzału to `celowanie: penetracja` z `atak: okazyjny`. Przy `pula` z `atak: celowanie` pole `prog` mówi, od ilu poziomów Celowania (Orle Oko: `prog: 3`).
- `rodzajBroni` przy `pula`: kości tylko przy ataku bronią tego rodzaju, a w obronie, gdy postać ma założoną taką broń
  (Zaplanowana Reakcja: `rodzajBroni: szermiercza`). W zwykłym teście takiego efektu nie ma.
- `rodzajBroni` przy `bron`: działanie tylko przy ataku bronią tego rodzaju (Akademia Techniczna w Krygu: `palna`)
- Pola stanu po trafieniu (tylko przy `stan`): `prog` to najmniej obrażeń, które trafienie musi zadać (bez pola:
  wystarczy trafienie); `typ` każe liczyć tylko obrażenia tego typu (np. `fizyczne`); `rodzajBroni` (np. `sieczna`)
  pokazuje efekt tylko przy takiej broni; `coIlePrzebic: 2` daje 1 poziom więcej za każde 2 przebicia. Pozycja
  pojawia się w oknie ataku tylko przy pasującym ataku i broni. Przy `zawsze: false` gracz zaznacza ją, gdy warunek
  z opisu jest spełniony. Gdy broń i atut dają ten sam stan, karta pokazuje jeden przycisk z wyższym poziomem.
- `atrybut` (tylko przy `zamiana`): atrybut, którym od teraz testujesz umiejętność, np. `zrecznosc`. W oknie rzutu
  pojawia się pozycja z różnicą między nowym a starym atrybutem.
- `zamiana: unik` i `zamiana: parowanie` (reakcje obronne): `atrybut` zastępuje atrybut Uniku albo całą premię
  Parowania (Zastawa: Siła). Unik z atrybutem bez `zawsze: false` zmienia Unik na karcie (Wykalkulowany Unik), a reszta
  to pozycja w oknie obrony do zaznaczenia. `umiejetnosc` zamiast `atrybut`: gracz wykonuje osobny test tej
  umiejętności i wpisuje jego sukcesy w oknie obrony (Wyślizg: `umiejetnosc: akrobatyka`). W jednym oknie rzutu można
  zaznaczyć tylko jedną zamianę naraz.
- Pola innej umiejętności (tylko przy `zamianaUmiejetnosci`): `umiejetnosc` to ta, którą wolno testować zamiast
  zwykłej, np. `akrobatyka`. Test idzie wtedy jej atrybutem (Akrobatyka: Zręczność), także przy umiejętności
  bojowej zamiast bojowej (Szkoła Dębu: szabla Bronią Ciężką to Siła + Broń Ciężka). Gdy opis atutu podaje wprost inny
  atrybut („Atrybut+Umiejętność”), wpisz go w polu `atrybut`. `rodzajBroni` (np. `palna`) i `nazwaBroni`
  (fragment nazwy, np. `Szabla`) zawężają efekt do ataku taką bronią; przy celu `atak` jedno z nich jest wymagane.
  W oknie rzutu pojawia się pozycja z opisem „rzut: Zręczność + Akrobatyka”. Zaznaczona zastępuje zwykły atrybut
  i umiejętność nowymi. System zaznacza ją sam,
  gdy daje więcej kości; przy `zawsze: false` gracz zaznacza ją sam, gdy warunek z opisu jest spełniony.
  `wOkrzyku: true`: pozycja jest tylko w oknie Okrzyku, a zwykłe testy tej umiejętności jej nie mają (Prawdziwy Muzyk:
  Występy zamiast Perswazji przy Okrzykach). Nie łączy się z bronią.
- `odPoziomu` (tylko w archetypie i typie): do zdolności z którego poziomu należy efekt.
- `droga` (tylko w typie z drogami, Mazari): efekt należy do zdolności z poziomu `odPoziomu` tej drogi.
- `zaKazde` (przy `pula`, `statystyka` i przy `bron` z celem `obrazenia`, `penetracja`, `nadwyzka` albo `zaciecie`): premia zależna od liczby,
  np. „+1 kość za każdą Maść”. Wpisz, co się liczy (`zaKazde: Maść na tobie`). Okno rzutu pokaże pozycję z polem,
  w którym gracz wpisze, ile tego ma, a system policzy premię. `coIle: 2` daje premię za każde pełne 2 sztuki
  („za każde 2 metry”). Nie łączy się z `naPoziom`.
  Zamiast opisu można wpisać nazwę licznika: wtedy system sam wpisuje liczbę z przebiegu walki albo ze stanu postaci, a gracz
  może ją poprawić w oknie. Liczniki: `atakTura`, `atakRunda` (Ataki wykonane wcześniej w tej turze albo rundzie),
  `atakWlasnaTura` (Ataki z ostatniej tury postaci, liczą się też w cudzych turach), `unikRunda`, `unikPrzypadlosciWalka`
  i `udanyUnikPrzypadlosciWalka` (użycia Najwierniejszych w tej walce: wszystkie albo udane), `zaslonaParowanieRunda`,
  `przeladowanieRunda`, `reakcjeBojoweRunda` (Reakcje Bojowe w tej rundzie od ostatniego ataku; Trofeum z Niedźwiedzia),
  `szybkiePrzeladowanieTura`, `pchniecieTura`, `precyzjaTura` (ta jedna reakcja w tej turze od ostatniego ataku; Sprawności Bojowe),
  `wiecejProchu` (użycia Więcej Prochu od ostatniego ataku, także z poprzednich tur), `ruchTura` i `ruchWlasnaTura` (akcje Ruchu z listy; przesunięty żeton bez akcji to jeden ruch),
  `powaleniPrzeciwnicyRunda` (różni przeciwnicy z tej sceny, którzy dostali stan Powalenie w tej rundzie, od kogokolwiek; Łowy),
  `powaleniaSeria` (przeciwnicy powaleni w Serii: kolejne ataki postaci, z których każdy kończy się Powaleniem z przycisku stanu na karcie ataku; Seria),
  `tatuazeMazari` (Tatuaże Mazari na karcie: droga typu Mazari i atuty „Tatuaż Mazari: …”), `tatuazeAktywne` (te, które teraz działają: efekt preparatu, który je aktywował, albo trucizna w miejscu, które je aktywuje),
  `trafieniPrzeciwnicyTura` (różni przeciwnicy trafieni w tej turze), `trafienieDystansWalka` (trafienia atakiem dystansowym
  w tej walce), `sojusznicyOkrzykuTura` (sojusznicy, na których postać nałożyła swój Okrzyk w tej turze), `inneOkrzykiTura`
  (różne Okrzyki w tej turze), `okrzykiDoPowtorzenia` (różne Okrzyki z wcześniejszych tur od ostatniego powtórzenia, bez tych z tej
  tury; Improwizacja), `przygotowaniaPoAnalizie` (Przygotowania po pokazaniu Analizy w tej rundzie; Ofensywna Analiza), `metryTura` (droga żetonu w tej turze), `metryRunda` (droga żetonu w tej rundzie, także w cudzych turach), `obrazeniaImprowizowanej` (podstawowe obrażenia
  założonej broni improwizowanej, najwyższe przy kilku; zaznaczona pozycja przypomina po rzucie w czacie, że broń się rozpadła), `straconeZdrowie` (stracone punkty Zdrowia), `tarczeZCiezarem` (używane tarcze z Ciężarem; Specjalizacja w Tarczy),
  `koscPancerza` (2 przy założonym Średnim Pancerzu, 3 przy Ciężkim; Żelazne Skrzydła), `skupioneEmocje` (emocje z Mocą;
  Przeładowanie Mocą),
  `przeciwnicyZCelowaniem` (przeciwnicy ze znacznikiem Celowania postaci). Z mapy (tylko przy `pula` i `bron`, nie przy
  `statystyka`): `metryDoCelu` (puste pola między postacią a celem ataku; Druga linia), `sojusznicyObok` (Ławica),
  `flankowaniPrzeciwnicy` (W Ogniu Walki); bez żetonów na mapie gracz wpisuje liczbę sam. Z Okrzyków na postaciach (też tylko
  przy `pula` i `bron`): `twojeOkrzykiNaCelu` (twoje Okrzyki na atakowanym, a w oknie obrony z karty ataku na atakującym;
  Poskromienie, Rozegranie), `sojusznicyZOkrzykiemDoAtaku` i `sojusznicyZOkrzykiemDoObrony` (inne postacie na scenie z twoim
  Okrzykiem o tej nazwie; Blask Odbity). `podpalenieCelu` (tylko okno ataku): poziom Podpalenia celu (Litania Palącego
  Wrogów). Trafienia liczą się po kliknięciu „Zadaj obrażenia”
  na karcie ataku. Przy `statystyka` (stała premia na karcie) `zaKazde` przyjmuje tylko nazwę licznika, np. Zasłona ciałem:
  `statystyka: pancerz` z `zaKazde: atakWlasnaTura`.
- `nazwa` (tylko przy `darmowe`): nazwa przycisku na karcie. Bez niej przycisk nazywa się tak jak atut. Gdy atut ma
  kilka darmowych działań, każde potrzebuje innej nazwy. `opis` mówi, kiedy wolno użyć działania (widać go na karcie
  i w czacie). System nie sprawdza, czy warunek z opisu jest spełniony: pilnuje tego gracz.
- Komenda (`komenda`, w atucie albo na poziomie archetypu i typu z `odPoziomu`): `nazwa` to nazwa przycisku. Gdy w treści
  jest ramka o tej samej nazwie, np. „> **Oślepienie** (Komenda Ataku)”, ramka nie tworzy drugiej pozycji i daje Komendzie
  opis. `koszt` mówi, co zużywa właściciel: `akcja` (bez pola też Akcja), `reakcja` (Szybkie Komendy) albo `darmowa`.
  `opis` zastępuje opis z ramki. Atak towarzysza nie zużywa jego własnych Akcji. W oknie atutu Komendę ustawia się tak samo:
  rodzaj „Komenda Zwierzęcego Towarzysza”, cel, nazwa, „Płacisz” i opis.
- `towarzysz` (w atucie, przedmiocie, archetypie i typie): efekt działa u Zwierzęcego Towarzysza postaci, a nie u niej samej.
  `towarzysz: rzut` (przy `pula`, `bron` i `stan`) dodaje pozycję do okien ataku, obrony i testu towarzysza, np. „+2 kości
  do Obrony towarzysza” (Zasłona Towarzysza). `towarzysz: bronSie` (przy `statystyka`, `pula` i `ochrona`) dokłada premię
  do Komendy Broń się (Napięcie: +2 Pancerza). Pozycja w oknie towarzysza ma w nawiasie imię właściciela, a „× poziom”
  (`naPoziom`) liczy się z atrybutu albo umiejętności właściciela (Wyczucie Sterowania). W oknie atutu to pole „Działa u”.
- `umiejetnosc` przy `darmowe: okrzyk` albo `okrzykReakcja`: na liście wyboru są tylko Okrzyki tej umiejętności
  (Dowodzenie Polowe: `perswazja`). Gdy postać nie ma takiego Okrzyku, lista pokazuje wszystkie.
- Inny koszt działania (`ulga`): `koszt` mówi, co się zmienia: `reakcja` (Reakcja zamiast Akcji), `darmowa` (nic zamiast
  Akcji albo Reakcji), `bezAkcji` (tylko działanie za Akcję staje się darmowe) albo `bezReakcji` (tylko działanie za
  Reakcję). `nazwa` przy `zdolnosc` jest obowiązkowa i musi być dokładnie taka jak pozycja na liście akcji, np.
  „Pomocna Dłoń”; przy `akcja` też jest obowiązkowa (nazwa podstawowej akcji, np. „Ruch”); przy `komenda` jest opcjonalna
  (bez niej: każda Komenda). `okres: tura`, `okres: runda` albo `okres: walka`: ulga działa tylko przy pierwszym takim
  działaniu w turze, rundzie albo walce, a z `coIle: 3` przy co trzecim (Swobodna Melodia). Bez
  `okresu` działa za każdym razem. `zawsze: false`: ulga z warunkiem (np. „po Przygotowaniu”); gracz zaznacza ją sam,
  a warunek wpisz w `opis`. Z polem `gdy` (tylko warunki z przebiegu walki, np. `poPrzygotowaniu` albo `przygotowanieWRundzie`)
  system zaznacza ulgę sam przy pierwszym takim działaniu po spełnieniu warunku; przy kolejnych zostaje do zaznaczenia. Ulga bez warunku zaznacza się sama, a gracz zawsze może ją odznaczyć (system śledzi koszty,
  nie blokuje). Działania liczy pamięć walki od początku tury, rundy albo walki.
- `zasob` (tylko przy `darmowe`): co wydaje jedno użycie przycisku: `brawura` (1 Kość Brawury, Brawurowy Popis) albo
  `lza` (1 Łza Svara, warianty Łez). Gdy postaci nic nie zostało, przycisk tylko o tym mówi.

Przykłady:

```yaml
efekty:
  - statystyka: pancerz          # Gruba Skóra: +1 Pancerza
    wartosc: 1
```

```yaml
efekty:
  - statystyka: zdrowie          # Z Innej Gliny: 2 Zdrowia za poziom Krzepy
    wartosc: 2
    naPoziom: krzepa
```

```yaml
efekty:
  - obrazenia: bezBroni          # Tatuaż Skorpiona: ataki bez broni zadają Fizyczne,
    typ: fizyczne                # gdy gracz zaznaczy to w oknie ataku
    zawsze: false
```

```yaml
efekty:
  - bron: krwawienie             # Sieczne bronie nakładają 3 poziomy Krwawienia zamiast 1
    wartosc: 3
```

```yaml
efekty:
  - bron: obrazenia              # Pięściarz: +1 obrażenie przy ataku bez broni
    wartosc: 1
    atak: bezBroni
```

```yaml
efekty:
  - zamiana: walkaWrecz          # Zręczny Pięściarz: Walka Wręcz Zręcznością zamiast Siłą
    atrybut: zrecznosc
```

```yaml
efekty:
  - pula: zastraszanie           # Argument Siły: tyle kości, ile masz Siły, do zaznaczenia w oknie
    naPoziom: sila
    zawsze: false
```

```yaml
efekty:
  - pula: perswazja              # +2 kości do Perswazji, tylko w sytuacjach z opisu
    wartosc: 2
    zawsze: false
  - reakcja: Okrzyk jako reakcja
    opis: Wykonujesz akcję Okrzyku w ramach reakcji.
```

```yaml
efekty:
  - pula: atak                   # Szkoła Dzika: +1 kość za każde 2 metry Szarży, liczbę wpisuje gracz w oknie
    zaKazde: metry Szarży
    coIle: 2
```

```yaml
efekty:
  - stan: powalenie              # Rębacz: trafienie za co najmniej 5 Obrażeń Fizycznych Powala
    prog: 5
    typ: fizyczne
```

```yaml
efekty:
  - stan: krwawienie             # Specjalizacja w Broni: Sieczna: od 3 obrażeń bronią sieczną
    prog: 3
    rodzajBroni: sieczna
```

```yaml
efekty:
  - limit: celowanie             # Celność: do 4 poziomów Celowania na jednym przeciwniku
    wartosc: 1
  - celowanie: oznaczenie        # Wyraźny Znak: +1 kość przy ataku na Oznaczony cel
    wartosc: 1
```

```yaml
efekty:
  - zamianaUmiejetnosci: bronLekka   # Taniec Ostrzy: ataki Bronią Lekką Występami
    umiejetnosc: wystepy
  - zamianaUmiejetnosci: atak        # Alchemiczny Strzelec: atak bronią palną Alchemią
    umiejetnosc: alchemia
    rodzajBroni: palna
```

```yaml
efekty:
  - hartPrzeciwnika: perswazja   # Przekonujący: przeciwnik odpowiadający Hartem rzuca 1 kość mniej
    wartosc: 1
```

```yaml
efekty:
  - kosztRozwoju: krzepa         # Delikatny: każdy poziom Krzepy kosztuje 5 PD więcej
    wartosc: 5
```

```yaml
efekty:
  - kosztRozwoju: intuicja       # Łabędziej Krwi: Intuicja za 5 PD × nowy poziom
    mnoznik: 5
```

```yaml
efekty:
  - kosztRozwoju: darmowyPoziom  # Trening Bojowy: jedna umiejętność bojowa o 1 poziom bez PD
    umiejetnosc: bojowa
    odPoziomu: 3
```

```yaml
efekty:
  - bron: obrazenia              # Szkoła Orła: +2 obrażenia, gdy atak zużywa Celowanie
    wartosc: 2
    atak: celowanie
```

```yaml
efekty:
  - reakcja: Bum                 # Bum: przycisk otwiera okno Ataku Okazyjnego i zużywa Reakcję
    atak: okazyjny
    opis: Po trafieniu, na innego przeciwnika w zasięgu.
```

```yaml
efekty:
  - reakcja: Pikujący Sokół      # Mazari, Droga Sokół, poziom 5: Atak Wręcz za Reakcję, nie Atak Okazyjny
    atak: wrecz
    opis: Po dwóch atakach dystansowych w tej turze, Atak Wręcz na sąsiadującego przeciwnika.
    droga: Sokół
    odPoziomu: 5
```

```yaml
efekty:
  - darmowe: inne                # Odebranie: darmowe Dobycie (skrypt podnosi broń)
    nazwa: Dobycie
```

```yaml
efekty:
  - komenda: atakBezLimitu       # Sokolnik: Komenda z ramki „> **Oślepienie** (Komenda Ataku)” z poziomu 5
    nazwa: Oślepienie
    odPoziomu: 5
  - komenda: atakOkazyjny        # Władca Bestii: Szybka Komenda „Teraz” za Reakcję właściciela
    nazwa: Teraz
    koszt: reakcja
    odPoziomu: 2
```

```yaml
efekty:
  - ulga: okrzyk                 # Minstrel, Swobodna Melodia: co trzeci Okrzyk w turze jest darmowy
    koszt: darmowa
    okres: tura
    coIle: 3
    odPoziomu: 5
  - ulga: zdolnosc               # Minstrel, Przygotowanie Pieśni: po Przygotowaniu Pieśń jest darmowa
    nazwa: Pieśń
    koszt: darmowa
    zawsze: false
    gdy: przygotowanieWRundzie   # sama przy pierwszej Pieśni po Przygotowaniu w tej rundzie
    opis: Po użyciu Przygotowania.
    odPoziomu: 7
```

```yaml
efekty:
  - pula: obrona                 # Zasłona Towarzysza: +2 kości do Obrony towarzysza, do zaznaczenia w jego oknie obrony
    wartosc: 2
    zawsze: false
    towarzysz: rzut
  - statystyka: pancerz          # Treser, Napięcie: Komenda Broń się daje też +2 Pancerza
    wartosc: 2
    towarzysz: bronSie
    odPoziomu: 6
```

**Na początku gry** (pole `poczatek`): atut może dać albo zabrać pieniądze i rzeczy, a także dać umiejętności startowe. W Foundry
ustawia się to w oknie atutu, w części „Na początku gry”. Przedmiot można tam przeciągnąć z kompendium. W pliku wygląda to tak:

```yaml
poczatek:
  sakiewka: ustaw          # „ustaw” wpisuje tę kwotę, „dodaj” zmienia kwotę od stanu (liczba ujemna ją zmniejsza)
  gryfy: 0
  grosze: 20
  zakupy: dodaj            # ile postać może wydać na ekwipunek w kreatorze, też „ustaw” albo „dodaj”
  limitGryfow: 20
  umiejetnosci:            # te poziomy nie kosztują PD
    bronLekka: 2
  daje: ["Szabla"]         # nazwy z `przedmioty/`, `bron/` albo `pancerze/`
  zabiera: ["Nóż"]         # tylko rzeczy od stanu i plemienia; kupione i wybrane przez gracza zostają
  bezEkwipunku: true       # postać traci cały ekwipunek od stanu
  bezUmiejetnosciStanu: true  # umiejętności od stanu nie są darmowe (Trening Magiczny zamiast Treningu Rycerskiego)
  atuty: ["Czytanie i Pisanie"]            # te atuty postać dostaje za 0 PD; przy atucie z wariantami system pyta, który
  zabieraAtuty: ["Specjalizacja w Broni"]  # tylko darmowe atuty od stanu
  atrybuty:                # ten poziom atrybutu nie kosztuje PD
    zrecznosc: 2
  slowa: ["Ogień", "Woda"] # te Słowa Mocy postać dostaje od razu
  zaklecia: 3              # tyle zaklęć wybiera gracz
  rodzajeZaklec: [slowo, emanacja, wezwanie]  # z czego wybiera; bez tego pola ze wszystkich trzech
  drugiWybor: Pochodzenie  # gracz drugi raz wybiera cechę plemienia z tej grupy (Mieszaniec)
  bezOpcji: ["Ławica (Starorzeczny)"]      # tej cechy nie można wtedy wziąć, a kto ją ma, nie dostaje pytania
```

Wpisz tylko te pola, których atut potrzebuje. Gotowe wzory: `atuty/bogaty.md`, `atuty/bekart.md`, `atuty/szabla-po-dziadku.md`, `atuty/trening-magiczny.md`,
`atuty/mieszaniec.md`. Budowanie zgłosi nazwę atutu albo słowa, której nie ma w kompendium.
Gdy kilka atutów ustawia kwotę, liczy się najniższa, a potem dodają się kwoty z „dodaj”.

Jeśli atut robi coś, czego te rodzaje nie obejmują, zostaw go bez efektów i opisz działanie słowami. Gdy takich
atutów zbierze się więcej, dopiszemy nowy rodzaj efektu.

## Bestie (`bestia`)

Każda bestia to jeden plik w podfolderze swojej grupy z Księgi Bestii, np. `bestiariusz/psowate/hiena.md`. Podfolder
staje się folderem w kompendium Bestiariusz (`gady`, `psowate`, `kotowate`, `ptaki`, `robactwo`, `naznaczeni`,
`hybrydy`, `odmience`). Plik leżący wprost w `bestiariusz/` (jak `wilk.md`) trafia do folderu według `typBestii`.
Wzór z komentarzami: `bestiariusz/wilk.md`.

Pola: `typBestii`, `wystepowanie`, `trudnosc`, `atrybuty` (brakujące liczą się jako 0), `akcje`, `reakcje`, `pancerz`,
`odpornosc`, opcjonalnie `premie` (nazwane premie do testów) i `sprawdz`. W `sprawdz` przepisz liczby z bloku
w podręczniku (`atak`, `obrazenia`, `obrona`, `pancerz`, `odpornosc`, `ruch`, `zycie`, `poziomUmiejetnosci`).
Budowanie liczy je z atrybutów, pancerza i efektów cech i zgłasza błąd, gdy wynik się nie zgadza.

`cechy` to lista cech i Akcji Dodatkowych bestii. Każda pozycja ma `nazwa`, `rodzaj` (`bojowa`, `uzytkowa` albo
`akcja`), `opis` i opcjonalnie `img`. Cecha może mieć też te same pola co atut: `efekty`, `warunek`, `skrypt`
i `czasowy` (opis w części „Atuty”). Przykład: Kamuflaż daje +2 do Ukrywania:

```yaml
cechy:
  - nazwa: Kamuflaż
    rodzaj: bojowa
    opis: "Ta cecha zwiększa umiejętność Ukrywania posiadacza o 2."
    efekty:
      - pula: ukrywanie
        wartosc: 2
```

Gdy cecha daje premię do liczby z `sprawdz`, wpisz w `sprawdz` liczbę razem z premią. Jeśli podręcznik podaje liczbę
bez premii, zapisz pytanie w `docs/PYTANIA-DO-AUTORA.md`.

Akcja Dodatkowa (`rodzaj: "akcja"`) ma pole `kosztAkcji` z kosztem jak w nawiasie na stronie (`reakcja`,
`akcja Ataku`, `akcja Ruchu`…). Na karcie bestii jest wtedy przyciskiem: kliknięcie odejmuje Akcję albo Reakcję
i pokazuje opis w czacie, a koszt „Ataku” otwiera okno ataku. Pole `kosztAkcji` działa tylko przy rodzaju `akcja`.
Efekty Akcji Dodatkowej z kosztem „Ataku” (np. `bron: penetracja` przy Ataku Dziobem gryfa) działają tylko w ataku
z jej przycisku i wtedy same, także te z `zawsze: false`. W zwykłym ataku bestii ich nie ma. Dotyczy to efektów okna
ataku (pule ataku, broń, stany po trafieniu itp.); `statystyka`, `limit` i `pula` obrony oraz testów z takiej cechy
działają zawsze, więc nie wpisuj ich tam.

Cecha, która zwiększa Obronę, a podręcznik nie wlicza tej premii do Obrony w bloku (np. Twarde Łuski), ma Pancerz
w efekcie, który działa zawsze, a Obronę z `zawsze: false` i `warunek: Obrona z Twardych Łusek`. Pole `pancerz`
bestii to wtedy Pancerz z bloku bez premii z cechy. Premię zależną od miejsca albo pory (np. „we mgle”, „w nocy”)
wpisz w `premie` bestii jako „Nazwa cechy (kiedy)”, a stałą premię do umiejętności jako efekt `pula`.

**Szkielety ze strony.** Polecenie `npm run bestie-ze-strony -- --lista` pokazuje wszystkie bestie z Księgi Bestii,
ich grupy i pliki oraz to, czy plik już jest. `--grupa Psowate` albo `--nazwy "Hiena,Warg"` zapisuje szkielety
(blok statystyk, cechy z opisem, Akcje Dodatkowe z kosztem). Istniejących plików polecenie nie zmienia. Na końcu
wypisuje bestie, których blok nie zgadza się z zasadami liczenia. Efekty cech dopisuje się potem ręcznie.

## Liczby magii

Liczby, które autor zasad zapowiedział zmienić, są w jednym miejscu: `MAGIA` w pliku `module/config.mjs`. Przy każdej
liczbie jest komentarz, co znaczy. Zmienia się tylko wartość po dwukropku, a potem wydaje nową wersję.

| Pole | Co znaczy | Teraz (strona zasad) | Zapowiedź autora |
|---|---|---|---|
| `wzmocnienie` | ile dodaje każde Wzmocnienie do Trudności: `"poziom"` = Poziom zaklęcia, `"stala"` = liczba z `wzmocnienieStale` | `"poziom"` | `"stala"` |
| `wzmocnienieStale` | liczba za Wzmocnienie w trybie `"stala"` | 2 | 2 |
| `koncentracjaWMocy` | `"cala"` = cała Koncentracja wchodzi do Mocy, `"ujemna"` = tylko kara, gdy Koncentracja spadnie poniżej 0 | `"cala"` | `"ujemna"` |
| `spadekZaInkantacje` | o ile spada Koncentracja po każdej Inkantacji | 1 | |
| `spadekBezInkantacji` | o ile spada Koncentracja na końcu tury, w której zaklęcie trwało bez Inkantacji | 1 | |
| `ofiarowanie` | o ile rośnie Koncentracja po Ofiarowaniu | 2 | |
| `arkana.obrazeniaZaBrak` | obrażenia za każdy brakujący sukces nieudanego Słowa Mocy | 1 | |
| `arkana.zerwanie` | skutek Zerwania Arkanów: `obrazenia`, `typ`, `nieuniknione` | 3 nieuniknione Fizyczne | |
| `arkana.slowaZywiolow` | ile Słów Żywiołów w jednej formule bez Mieszania Żywiołów (więcej: okno ostrzega) | 1 | |
| `arkana.slowaZywiolowMieszanie` | to samo z atutem Mieszanie Żywiołów | 2 | |
| `arkana.pozaGranice` | co ile Wzmocnień Poza Granice obniża Poziom słowa o 1 | 4 | |
| `arkana.wlasnyJezyk` | ile sukcesów Kontrczarowania daje 1 kość kary przeciw Własnemu Językowi | 2 | |
| `wiara.zerwanie` | skutek Świętokradztwa: `stan` i `poziom` | 1 poziom Zmęczenia | |
| `emocje.przesyceniaNaWzmocnienie` | ile Przesyceń Wyładowania daje jedno Wzmocnienie z Dziką Emanacją | 3 | |
| `emocje.rozladowanie` | najwięcej punktów Mocy jednego Rozładowania bez Upustu Emocji i Potężnego Rozładowania | 2 | |
| `bard.ciagloscPiesni` | premia do testu Pieśni, gdy poprzednia Inkantacja Barda była tą samą Pieśnią (Ciągłość Pieśni) | 2 | |
| `bard.mistrzostwoPiesni` | darmowe Wzmocnienia udanej Pieśni (Mistrzostwo Pieśni) | 2 | |

Zaklęcie trwa od pierwszej Inkantacji do końca albo Zerwania. Zerwanie przychodzi, gdy Koncentracja spadnie poniżej 0,
gdy postać zacznie inne zaklęcie, po nieudanej Inkantacji Wiary albo Dzikiej Magii i po kliknięciu „Zerwij” na karcie.
Zdolność z ramką „Ofiarowanie” podnosi Koncentrację o `ofiarowanie` (Kapłan, Mnich, Biali Magowie).

## Kolory i czcionki

Karta postaci, okna, czat, podręcznik, kompendia i tracker walki biorą kolory z jednego bloku na początku pliku
`styles/pergamin.css` (część zaczynająca się od `:root {`). Przy każdym kolorze jest komentarz, gdzie go widać.
Zmienia się tylko wartość, np. `--el-akcent: #7a1f1f;` (burgund tytułów i przycisków), i od razu zmienia się w całym
systemie. Czcionki to `--el-naglowki` (tytuły) i `--el-pismo` (tekst).

## Sprawdzenie u siebie (opcjonalnie)

Kto ma Node.js, może w folderze projektu uruchomić `npm ci`, a potem `npm run build-packs`. Komunikaty błędów
są takie same jak na GitHubie.
