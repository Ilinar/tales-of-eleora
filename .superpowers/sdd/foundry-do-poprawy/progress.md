# Postęp: uwagi „Foundry do poprawy”

Zrobione wszystkie etapy: 1–7. Nowe zestawy `e2e/320`–`326` przechodzą w Foundry, tak samo `72-bron`. Zostały pełna próba przed wydaniem i przejrzenie różnic między stroną a systemem (`docs/ROZNICE-WALKA.md`).

**Do sprawdzenia przed wydaniem:**
- Po etapie 7 uruchomiono `320`, `325`, `326` i `72-bron`, a `321` i `322` tuż przed poprawkami po przeglądzie. Zostają `323`, oba `324`,
  `60-kreator`, `73-rozwoj`, `77-atuty`, `91-poczatek`, `120-okrzyki`, `140-odpowiedzi`, `170-zdolnosci-410`, `280-okrzyki-bestii`, `310-okno-wykup`.
- Skrzydła sprawdzono atutem z tym samym skryptem, nie na Mazari z Drogą Sokoła na 10. poziomie.
- Do Foundry kopiować tylko przy wyłączonym serwerze: inaczej system skopiuje się w części.
- Skrzydła doliczają premię do obrażeń broni (np. Oburącz przy Toporku) także do każdej dodatkowej broni (`wynikCelu` w
  `module/czat/karty.mjs`). Tak było już wcześniej.
- W opisie wydania napisać: na starych postaciach cechy przy podnoszeniu broni działają dopiero po „Odśwież z kompendium”.
- `108-kompendia` nie dochodzi do końca (nie pobiera pliku) i zgłasza 2 błędy w folderach atutów. Przyczyny nikt nie szukał.
- `73-rozwoj`: krok „poprawka −20” raz przechodzi, raz nie. `91-poczatek`: komunikat „does not exist” w konsoli, gdy rzecz zniknie
  z karty tuż po dodaniu (`module/postac/odswiezanie.mjs`).
- Przy ustawieniu „System nakłada sam” jednoczesny zapis gracza i MG na karcie ataku może zgubić znacznik oddania pocisku albo
  „Nałożono” (`module/walka/kolczan.mjs`, `module/walka/atak.mjs`).
- Przeciąganie rzeczy prawdziwą myszą sprawdza człowiek.
- W opisie wydania napisać: na starych kartach z wieloma rzeczami albo dużą ilością (np. Strzały ×20) wzrośnie Ciężar.

Decyzje Ilinara i zakres każdego etapu są niżej.

**Gdzie zacząć w następnych etapach** (numery wierszy mogły się przesunąć)
- Zapisana kopia strony zasad leży poza gitem w `tmp/foundry-do-poprawy/strona/` (postać, walka, tworzenie; `.txt` do czytania).
- „Odśwież z kompendium”: porównanie w `module/rules/odswiezanie.mjs`, zapis w `module/postac/odswiezanie.mjs`. Nowe pole, które należy do gracza
  (np. miejsce broni z etapu 6), trzeba dopisać do `STAN_GRACZA`. Znane ograniczenie: gdy kompendium przeniesie okrzyk na wyższy poziom typu,
  odświeżenie usunie go z karty bez uprzedzenia na liście (na razie takiej zmiany w treści nie ma).

## Context

Z testów wersji 0.16 przyszła lista zgłoszeń i zmian zasad od autora. Każde zgłoszenie porównałem z kodem i z aktualną
stroną zasad. Wszystkie są prawdziwe. Na stronie zmieniło się też więcej, niż jest na liście. Celem jest zrobić całość
w siedmiu etapach, z których każdy kończy się działającym systemem i osobnym commitem.

**Decyzje Ilinara**
- Szkoła Proporca kosztuje 30 PD, a technika „Tylko Włócznia” 20 PD (strona podaje inaczej, pytanie idzie do autora).
- Wprowadzamy wszystkie zmiany ze strony, także te spoza listy. Wyjątkiem jest to, co gracze albo Ilinar ustalili inaczej.
- Stare postacie dostają poprawki przyciskiem „Odśwież”. Na liście zmian wybiera się, co odświeżyć.
- Ekwipunek działa jak na stronie. Zestaw Podróżny to 3 osobne przedmioty: plecak, koc i zestaw obozowy. Plecak zajmuje
  1 miejsce użytkowe i daje 3 miejsca w środku, a koc i zestaw obozowy leżą na początku w plecaku.
- Każda sztuka preparatu zajmuje 1 miejsce. Pasy nie zajmują miejsca.
- To, ile rzeczy mieści się dzięki pasowi w jednym miejscu, ma być jedną liczbą, łatwą do zmiany. Teraz 1, a bajarz może
  kiedyś uznać, że 2 albo 3. Pola do zmiany w oknie na razie nie robimy.

**Dwa wyjaśnienia do zgłoszeń**
- Trofeum, Specjalizacja i Sprawność dodają obrażenia, nie kości. Mylące jest tylko pole liczby obok: wpisanie tam 2
  dodałoby 2 kości.
- Przykład z łukiem powinien dać **13**: 3 z łuku + 5 z przebić (6 sukcesów minus 1 sukces obrony) + 1 za Specjalizację
  + 2 za Trofeum + 2 za Sprawność. System pokazał 11, bo Trofeum i Sprawność policzył po jednym razie.

## Etap 1. Wygoda i drobne błędy

1. **Okno testu:** klik w dowolne miejsce wiersza zaznacza pozycję (oprócz pól do wpisywania).
2. **Zbędne pole liczby** znika przy pozycjach, które nie dają kości. Zamiast niego widać np. „+1 obrażenie”.
   Pole „ile razy” zostaje.
3. **Skąd są obrażenia:** na karcie ataku rozwijana lista, tak jak przy kościach: broń, przebicia, każda premia z nazwą.
   Na starych kartach premie są jedną sumą.
4. **Zdobyte doświadczenie:** wpis się rozwija i ma duże pole na opis. Tak samo ręczne poprawki w wydanym.
5. **Bestie mają Celowanie:** przycisk i lista celów, limit 3 jak u postaci.
6. **Plemiona bez broni:** Kharowie bez Czekoty, Luborianie bez łuku (trofeum zostaje). Zrobione postacie broń zachowują.
7. **Koszty** Szkoły Proporca i „Tylko Włócznia”.
8. **Schowek:** przedmiot można przeciągnąć między ramkami na karcie.

Pliki: `templates/okna/test.hbs`, `module/apps/okno-testu.mjs`, `wierszeBroniZAtutow` w `module/rules/atuty.mjs`,
`module/walka/atak.mjs` (ok. 1127), `wynikCelu` w `module/czat/karty.mjs`, `templates/czat/karta.hbs` (wzór:
`<details class="zrodla">`), `templates/actor/pd.hbs`, `templates/actor/bestia.hbs` (wzór listy celów: `bitwa.hbs`),
`_onDropItem` w `module/apps/arkusz-postaci.mjs`, `content/plemiona/`, `content/atuty/szkoly-fechtunku/`,
`test/plemie.test.mjs`, przykład w `CONTRIBUTING.md`.

## Etap 2. Reakcje, które przygotowują następny atak

1. **Brudne Sztuczki** (postać i bestia): klik otwiera wybór: Odepchnięcie, Schwytanie, Powalenie, Oślepienie. Następny
   atak bez broni nie zadaje obrażeń z przebić, a karta ma przycisk „Nałóż” albo podaje metry odepchnięcia.
   Obrażenia podstawowe zostają, bo strona wyłącza tylko te z przebić.
2. **Unieruchomienie z broni rzemieniowej** (Bat, Bola, Kiścień, Czekota, Kietlicz): po użyciu reakcji następny atak
   daje przycisk „Nałóż Unieruchomienie”, z siłą równą przebiciom.
3. **Liczenie wielokrotne:** system liczy reakcje bojowe od ostatniego ataku i sam wpisuje liczbę przy Trofeum
   z Niedźwiedzia (w rundzie) i przy Sprawnościach Bojowych (w turze). Gracz może ją poprawić. Poza walką wpisuje ją sam.
4. **Falująca Zasłona:** klik otwiera test Występów, a „Nałóż na siebie” daje tyle Obrony, ile było sukcesów, do początku
   następnej tury.

Wzory w kodzie: Zamach i Potężny Atak (`WYWOLANIA_ZDOLNOSCI` w `module/rules/zdolnosci.mjs`, `walka.poteznyAtak`),
`stanAtutu` i `odrzucenie` w `atak.mjs`, `zaKazde` i `policzWiersz` w `rules/atuty.mjs`, `kontrczarowanie`
w `module/walka/zdolnosci.mjs`, `ileRazy` w `module/rules/efekty-czasowe.mjs`.
Potrzebna jest nowa flaga „przebicia bez obrażeń”, bo `odrzucenie` dodatkowo przesuwa cel.
Zmienia się wpis o Brudnych Sztuczkach bestii w `docs/DECYZJE.md`.

Przyjęte do odpowiedzi autora: naturalny atak bestii liczy się jako atak bez broni; Sprawność sumuje się za każde
użycie reakcji; przy 0 przebić Unieruchomienie ma siłę 0; Falująca Zasłona liczy się jako Zasłona.

## Etap 3. Zmiany zasad ze strony

**Z listy autora**
- Specjalizacja: broń Uniwersalna (Lekka + Siła, Ciężka + Zręczność).
- Otucha: +1 do Hartu i Zwinności za 3 sukcesy. Działa tak już teraz, poprawiam tylko tekst.
- Prowokator 1: kara z Obelgi działa też przy atakach na niego.
- Oprawca 3, 6 i 10: Atak Okazyjny po udanym Okrzyku; darmowe Wzmocnienie za każde trafienie; pierwsze Pognębienie
  w turze darmowe i poza limitem.
- Chorąży: 7 Wieczny Sztandar i 8 Za mną (nowe), 9 Obdarowanie (przeniesione z 7).
- Nowy przedmiot Kołczan i dopisek przy broni dystansowej. Odliczanie pocisków jest w etapie 6.

**Znalezione na stronie, spoza listy**
- Obelga daje Urazę zamiast Szału, a sukcesy zwiększają jej karę. Uraza pamięta źródło.
- Groźba zmniejsza ruch zamiast zwiększać.
- Inspiracja i Osłabienie: 1 kość za znacznik zamiast 2; niewykorzystane znikają na końcu tury.
- Przerażenie: nie wolno zbliżyć się do źródła, wyjście testem o trudności 2.
- Reszta rozdziału Walka: porównuję zdanie po zdaniu stany, akcje i reakcje. Lista różnic trafia do
  `docs/` do przejrzenia, a zmiany wprowadzam od razu.

Pliki: `content/archetypy/herold/`, `content/okrzyki/`, `content/zasady/stany.md`, `STANY` w `module/config.mjs`,
`lang/pl.json`, `module/walka/okrzyki.mjs`, `obszary-okrzyki.mjs`, `obszary-skutki.mjs`, skrypt `pognebienie`.
Plików z wydania nie przenoszę ani nie zmieniam im nazw („Trafna Obelga” zostaje, z nowym działaniem).
Przed zmianą sprawdzam `docs/ODPOWIEDZI-GRACZY.md` i `docs/DECYZJE.md`, żeby nie cofnąć ustaleń.

## Etap 4. Tworzenie postaci

1. **Szlachta** dostaje Czytanie i Pisanie oraz Specjalizację w wybranym rodzaju broni, **Mieszczanin** wybrane Rzemiosło
   z jego umiejętnością. Wszystko bez kosztu PD. (Czytania i Pisania strona Mieszczaninowi nie daje.)
2. **Trening Magiczny** zabiera też Specjalizację w broni, daje Specjalizację Magiczną i pyta o 3 zaklęcia. Przegląd
   podobnych atutów, które dziś każą dodać coś ręcznie (Rzemiosło: Skryba, Mieszaniec, Dziecko Dziczy i Ulicy).
3. **Limit PD za cechy negatywne** można zmienić, dla świata i dla jednej postaci. Dziś jest na stałe 50, a nadwyżka
   przepada bez ostrzeżenia; dodaję ostrzeżenie.
4. **Każdy limit ma trzy tryby:** PD, liczba sztuk albo bez limitu. Dotyczy cech pozytywnych, zdolności, cech
   negatywnych i limitu wspólnego. Domyślnie PD, więc nic się samo nie zmieni. Darmowe atuty nie liczą się do sztuk.

Pliki: `StanData` w `module/data/items.mjs` (dopisać też w `tools/pola.mjs`), `sprawdzEkwipunek` w `tools/build-packs.mjs`,
`zastosujStan`, `dodajWybrane`, `naliczAtut` w `module/postac/rozwoj.mjs`, `module/rules/tworzenie.mjs`,
`LIMIT_PD_NEGATYWNYCH` w `module/rules/rozwoj.mjs`, `module/data/actor.mjs`, `module/apps/kreator-postaci.mjs`,
`templates/kreator/`.

Pułapki: `eleoraBezPytan` pomija naliczanie atutu, więc Rzemiosło nie dałoby umiejętności; `naliczAtut` wywołany wewnątrz
`poKolei` blokuje kolejkę; krok „Atuty” w kreatorze nie może oferować atutu, który postać ma już za darmo.

## Etap 5. Przycisk „Odśwież z kompendium”

- Na karcie postaci i bestii. Pokazuje listę rzeczy, które różnią się od kompendium, z krótkim opisem różnicy (np. „koszt
  20 → 30”). Każdą można zaznaczyć albo odznaczyć; są też „wszystkie” i „żadne”.
- Wybory gracza mają własne pola i „Odśwież” ich nie rusza: przełączniki, liczba sztuk, naładowanie broni, dopisek w nazwie,
  koszt 0 przy darmowych atutach.
- Własne zmiany opisu albo kosztu: przy dodaniu i odświeżeniu rzeczy system zapisuje w jej fladze skrót treści z kompendium.
  Gdy karta różni się od tego skrótu, zmienił ją gracz, więc pozycja jest na liście odznaczona, z dopiskiem „zmienione
  ręcznie”. Stare rzeczy nie mają skrótu: lista pokazuje obie wersje i pisze, że nie wiadomo, kto je zmienił.
- Atut, który daje coś na początku gry, pokazuje, co doda albo zabierze. Dotyczy to też Szlachty i Mieszczanina z etapu 4.
- MG ma to samo dla wszystkich postaci naraz.

Wpis w kompendium szukam po `_stats.compendiumSource`, potem po nazwie i typie, przez `kompendium()`
z `module/kompendia.mjs`. Porównanie to czysta funkcja w `module/rules/` z testami. Etap zmienia dane graczy, więc ma
osobny przegląd od razu po zrobieniu.

## Etap 6. Ekwipunek jak w grze komputerowej

Zrobiony. Zasady działania: `docs/DECYZJE.md`, wybory do potwierdzenia: `docs/DO-DECYZJI.md`.

## Etap 7. Rzucona broń

Dziś sztylet po rzucie zostaje w ręku i można nim rzucać bez końca. Po etapie 7 rzucona broń znika z ręki i trafia na listę
„Rzucone” na zakładce Ekwipunek (jest już na zaakceptowanym obrazku), z napisem, gdzie jest, i przyciskiem „Podnieś”.

Przy czytaniu kodu wyszła przeszkoda, której plan nie opisywał: **system nie odróżnia rzutu od ciosu**. Każdy atak sztyletem
traktuje jak cios wręcz (`atakWrecz` w `module/walka/atak.mjs:147`), a z pola „1 (rzut 10 m)” czyta tylko zasięg 1 m
(`zasiegBroni` w `module/rules/polozenie.mjs:107`). Dlatego rzut na 5 m ostrzega, że cel jest poza zasięgiem, i nie liczy się jako
atak dystansowy. To trzeba zrobić najpierw, bo inaczej broń „wylatywałaby” z ręki także po zwykłym ciosie.

**Decyzje Ilinara**
- „Podnieś” od razu obsługuje cztery cechy: Specjalizację w Broni Miotanej, Krwawe Wyrwanie, Odebranie i Odruch Obronny.
- Skrzydła (Mazari 10): zamiast liczby okno pokazuje listę dobytych broni miotanych. Gracz zaznacza, którymi rzuca; każda liczy
  własne obrażenia i trafia na listę „Rzucone”.
- Wcześniejsze, bez zmian: „Podnieś” zużywa reakcję Dobycia, drugi przycisk oddaje broń bez kosztu, znacznika na mapie nie ma.

### Co zrobić

#### 1. Rzut albo cios
- Okno ataku bronią miotaną, która nadaje się też do walki wręcz, ma pozycję **„Rzut”**. Zaznacza się sama, gdy według mapy cel stoi
  poza zasięgiem ciosu. W zasięgu ciosu i bez mapy jest odznaczona. Gracz może to zmienić.
- Przy rzucie: zasięg z „rzut 10 m” (z premią Strzelca +10 m), ostrzeżenie o celu obok, bez flanki, a w pamięci walki
  `atak:dystans` (Pikujący Sokół). Przy ciosie wszystko działa jak dziś.
- Nowe czyste funkcje w `module/rules/bron.mjs`: zasięg rzutu z tekstu pola i to, czy atak jest rzutem. `atakWrecz`,
  `polozenieAtaku` i `zasiegDystansowy` dostają informację o rzucie.
- Położenie jest liczone przed otwarciem okna. Gdy gracz przełączy „Rzut”, ostrzeżenia i flanka muszą się przeliczyć, a karta
  ma zapisać ostateczny wybór (`atak.rzutBronia`). Nazwa inna niż `bron.rzut`, bo ta oznacza rzut preparatem.
- Pamięć trafień (`module/walka/pamiec.mjs:35`) uznaje dziś każde trafienie bronią miotaną za dystansowe, także cios. Ma brać
  wybór z karty; stare karty bez tego pola liczą się po staremu.

#### 2. Broń po rzucie
- Zaraz po rzucie, w `atakuj` obok zapisu amunicji: `miejsce: "rzucona"`, `zalozona: false` i nowe pole `rzut`
  (`karta`, `cel`, `token`, `nazwa`, `stan`: `czeka`, `utkwila` albo `lezy`).
- Napis: przed obroną „rzucona w: Wilk”, po trafieniu „utkwiła w: Wilk”, po pudle „leży przy: Wilk”, a bez celu „leży na ziemi”.
  Przy kilku celach liczy się pierwszy trafiony, a gdy żaden, pierwszy wskazany.
- Obronę klika inna osoba, więc napis zmienia MG przez gniazdo. Wzór: `laknieniePoObronie` w `module/walka/znaczniki.mjs:90`. Wynik
  liczony z karty przez `wynikCelu`, nie z danych nadawcy. Zapis tylko wtedy, gdy broń nadal jest rzucona z tej samej karty.
- Napis poprawia się też, gdy Kość Heroizmu odwróci wynik (`poZmianieWyniku`), po wyniku wpisanym ręcznie i po zmianie celu
  (`module/czat/poprawki-karty.mjs`).
- Rzucona broń nie zajmuje miejsca, nie dodaje Ciężaru i nie daje swoich efektów (`module/data/actor.mjs:221`). Atak nią tylko
  ostrzega. Usunięcie przeciwnika niczego nie psuje, bo nazwa jest zapisana przy broni.
- `rzut` dopisać do `STAN_GRACZA` w `module/rules/odswiezanie.mjs`. W `tools/pola.mjs` go nie ma, jak pola `trucizna`: to stan
  postaci, nie treść.

#### 3. „Podnieś” i „Zwróć”
- Nowy plik `module/walka/podnoszenie.mjs`: jedna funkcja dla karty, okna Dobycia i cech.
- **„Podnieś”** zużywa Reakcję, broń trafia do ręki, a czat pisze „podnosi z ziemi” albo „wyrywa z: Wilk”. Liczy się jako Dobycie
  (`uzycie:dobycie`), więc działają zdolności „po Dobyciu”. Brak Reakcji albo przeciwnik, który nie stoi obok, tylko ostrzega.
- **„Zwróć”** (ikona z podpowiedzią) oddaje broń do Uzbrojenia bez kosztu. Gdy miejsc brakuje, trafia na listę „Ponad limit”.
- Okno Dobycia pokazuje też rzucone bronie z napisem, gdzie są. Podwójne Dobycie pozwala wziąć dwie.
- Lista „Rzucone” jest w Ekwipunku. W Bitwie krótki wiersz z tym samym przyciskiem, żeby w walce nie zmieniać zakładki.

#### 4. Cechy przy podnoszeniu
| Cecha | Co widzi gracz |
|---|---|
| Specjalizacja: Miotana | po wyrwaniu przycisk „Zadaj obrażenia”: podstawowe obrażenia broni, bez Pancerza (Odporność działa) |
| Krwawe Wyrwanie | po wyrwaniu przycisk „Nałóż” z Krwawieniem na tym przeciwniku (`daneNakladania`) |
| Odruch Obronny | po podniesieniu i wyrwaniu przycisk darmowej Zasłony (`uzyjZaslony`) |
| Odebranie | na liście „Rzucone” drugi przycisk: podniesienie bez Reakcji |

- Obrażenia i Krwawienie zadaje MG przez kolejkę, a prawy klik je cofa (`zarejestrujWKolejce`, `zapiszZastosowanie`; wzór: `zadajKontre`
  w `module/czat/karty.mjs:1061`). Przyciski działają raz.
- Dotychczasowe przyciski „Dobycie broni miotanej” i „Odebranie” w Bitwie otwierają wybór rzuconej broni.

#### 5. Skrzydła
- `wierszeWynikuAtaku` (`module/rules/skrypty.mjs:76`): lista dobytych broni miotanych oprócz tej, którą postać atakuje; −2 kości za każdą
  zaznaczoną. Działa tylko przy rzucie.
- Karta zapisuje dane każdej broni, a `wynikCelu` liczy jej obrażenia, typ i przebicie Pancerza. Przebicia nadal liczą się raz.
  Stare karty z samą liczbą liczą się jak dotąd.

#### 6. Teksty i dokumenty
- Dopiski „W Foundry: …” w czterech cechach, w Skrzydłach (`mazari.md`), Dobyciu i Zgarnięciu (`awanturnik.md`); napisy w `lang/pl.json`.
- `docs/PYTANIA-DO-AUTORA.md`: czy wyrwanie kosztuje tyle co podniesienie (przyjęte: tak); czy wyrwać broń może każdy, czy tylko
  postać ze Specjalizacją, bo opis Dobycia mówi tylko o podnoszeniu (przyjęte: każdy, a Specjalizacja dodaje obrażenia).
- `docs/DECYZJE.md`: dwie decyzje Ilinara z tego planu. `docs/DO-DECYZJI.md`: kiedy „Rzut” zaznacza się sam, „Zwróć” bez kosztu, brak
  pilnowania, czy przy Odebraniu był ruch. `docs/POSTEPY.md`: co sprawdzić przy stole. `CONTRIBUTING.md`: opis Skrzydeł.

**Poza etapem:** znacznik na mapie, rzuty bestii (w bestiariuszu nie ma broni miotanej), reakcja Upuszczenie i cecha Latający Oręż.

### Kolejność i commity

1. Rzut albo cios. 2. Broń po rzucie, „Podnieś” i „Zwróć”. 3. Cechy. 4. Skrzydła. Teksty i dokumenty idą razem ze swoją częścią,
a każda część ma osobny commit po `npm test`. Części zmieniają te same pliki, więc robi je po kolei jeden wykonawca.

### Sprawdzenie

- **Testy zasad**, nowy `test/rzucona-bron.test.mjs`: zasięg „1 (rzut 10 m)” i „2 (rzut 10 m)”; rzut albo cios z mapą i bez; napis po
  trafieniu, pudle, bez celu i przy kilku celach; Ciężar po rzucie; obrażenia przy wyrwaniu bez Pancerza; Skrzydła z dwiema różnymi
  broniami; stare karty bez nowych pól.
- **Skrypt do Foundry** `e2e/326-rzucona-bron.mjs`, świat `eleora-testy`, MG i gracz w osobnych oknach: rzut → obrona → „utkwiła w” →
  „Podnieś” → obrażenia i Krwawienie → cofnięcie prawym klikiem; pudło; cios sztyletem zostawia broń w ręku; Kość Heroizmu odwraca wynik;
  rzut bez mapy; „Zwróć” przy pełnych miejscach. Do tego zrzuty Ekwipunku, Bitwy, okna ataku i karty przy ciemnym motywie.
- Na koniec etapu: `npm test`, `npm run build-packs`, `npm audit`, jeden niezależny przegląd całego etapu, poprawki.
- Potem **pełna próba w Foundry** po wszystkich etapach, według listy w `progress.md`, razem z niesprawdzonymi skryptami etapów 1–3
  (`320`, `321`, `322`). Zgoda na serwer już jest; po testach go wyłączyć i napisać, że licencja jest wolna.
- Wysyłka na GitHub i wydanie tylko na prośbę Ilinara.

## Jak pracuję w każdym etapie

1. Na początku pierwszego etapu: wpis w `docs/STAN.md` („Kto nad czym pracuje”) i ten plan z postępem
   w `.superpowers/sdd/foundry-do-poprawy/progress.md`.
2. Niejasne zasady dopisuję do `docs/PYTANIA-DO-AUTORA.md` z „Przyjęte: …”, wybory wyglądu do `docs/DO-DECYZJI.md`.
   Decyzje Ilinara z tego planu trafiają do `docs/DECYZJE.md`.
3. Uzupełniam `docs/POSTEPY.md`, a przy nowych polach `CONTRIBUTING.md`.
4. Po etapie mówię, co zrobione, i czekam na polecenie. Commit robię sam, wysyłka i wydanie tylko na prośbę.

Kolejność ma znaczenie: etap 5 stoi po etapach 3 i 4, bo to ich poprawki przenosi na stare karty. Etap 7 korzysta
z etapu 6. Wydanie: jedno, po wszystkich etapach i pełnej próbie.
Gdy Ilinar zechce wydać coś wcześniej, pełna próba zrobionych etapów idzie przed tym wydaniem.

## Sprawdzenie

- `npm test` przed każdym commitem i nowe testy zasad: składniki obrażeń (przykład z łukiem ma dać 13), tryby limitów,
  atuty ze stanu, porównanie z kompendium, liczenie miejsc i pasów.
- `npm run build-packs` bez błędów po każdej zmianie treści; `npm audit` raz na etap.
- **Pełna próba w Foundry raz, po wszystkich etapach.** Skrypty do niej piszę przy każdym etapie. Do tego czasu mówię wprost, że
  zmiany przeszły testy zasad, ale nie były sprawdzone w Foundry.
- **Krótkie sprawdzenie po etapie 5:** karta i kreator się otwierają, „Odśwież” działa na postaci z wersji 0.16.
- Zgodę na włączanie serwera w tej pracy Ilinar już dał, więc nie pytam za każdym razem. Tylko świat `eleora-testy`, a po
  testach serwer wyłączam.
- Pełna próba to nowe skrypty `e2e/` i istniejące, których dotyczą zmiany: `60-kreator`, `73-rozwoj`, `72-bron`, `77-atuty`,
  `91-poczatek`, `120-okrzyki`, `140-odpowiedzi`, `170-zdolnosci-410`, `280-okrzyki-bestii`, `310-okno-wykup`. Do tego zrzuty karty, okien i czatu przy ciemnym motywie.
- Jeden niezależny przegląd na koniec etapu; w etapach 5 i 6 od razu po zmianie danych postaci.
