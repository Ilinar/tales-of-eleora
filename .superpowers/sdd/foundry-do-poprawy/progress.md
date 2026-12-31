# Postęp: uwagi „Foundry do poprawy”

Zrobione etapy: 1–5. W Foundry sprawdzone etapy 4 i 5 (`e2e/323-tworzenie.mjs`, `e2e/324-odswiezanie.mjs`), a etapy 1–3 jeszcze nie (`e2e/320-wygoda.mjs`, `e2e/321-reakcje.mjs`, `e2e/322-zasady.mjs`). Następny: etap 6, po zgodzie Ilinara, od obrazka zakładki do akceptacji. Różnice między stroną a systemem: `docs/ROZNICE-WALKA.md`, czekają na przejrzenie.

**Etap 6 w toku:** obrazek zakładki jest gotowy i czeka na akceptację Ilinara: `tmp/foundry-do-poprawy/ekwipunek/1-zwykla.png` i `2-przeladowana.png`. Źródło: `buduj.mjs` i `ekwipunek.css` w tym samym folderze (style można przenieść do `styles/eleora.css`). Kodu systemu jeszcze nie zmieniano. Decyzje Ilinara: nadliczbowe rzeczy są pod siatką na liście „Ponad limit”, takiej jak „Rzucone”, a licznik pokazuje np. „4 / 3” i dodany Ciężar; mówimy „ponad limit”, nie „ponad miejscami”. „Dobądź” na zakładce zużywa Reakcję. Kołczan to broń: stoi w Uzbrojeniu i zajmuje miejsce. Pas Stalomiota jest w Uzbrojeniu osobnym pojemnikiem, jak plecak, a każda rzecz w nim zajmuje miejsce użytkowe (tam widać ją wyszarzoną). Przyjęte, do potwierdzenia: sam pas nie zajmuje miejsca, a Pas Alchemika działa odwrotnie (pojemnik w użytkowych, zajmuje miejsca na broń). Ikony przedmiotów i receptur są już zmienione (w `content/` i `RODZAJE_RECEPTUR`). Otwarte: czy układ po poprawce zostaje.

Decyzje Ilinara i zakres każdego etapu są niżej.

**Gdzie zacząć w następnych etapach** (numery wierszy mogły się przesunąć)
- Zapisana kopia strony zasad leży poza gitem w `tmp/foundry-do-poprawy/strona/` (postać, walka, tworzenie; `.txt` do czytania).
- „Odśwież z kompendium”: porównanie w `module/rules/odswiezanie.mjs`, zapis w `module/postac/odswiezanie.mjs`. Nowe pole, które należy do gracza
  (np. miejsce broni z etapu 6), trzeba dopisać do `STAN_GRACZA`. Znane ograniczenie: gdy kompendium przeniesie okrzyk na wyższy poziom typu,
  odświeżenie usunie go z karty bez uprzedzenia na liście (na razie takiej zmiany w treści nie ma).
- Etap 6: ciężar w `module/data/actor.mjs` (ok. 205-220), `amunicja` w `module/data/items.mjs` (ok. 177). Strona: 3 bronie i 3 rzeczy
  użytkowe, każda dodatkowa +1 Ciężaru; Kołczan kosztuje 1 G i mieści 20 pocisków.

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

**Najpierw projekt:** obrazek nowej zakładki w wyglądzie karty, do akceptacji Ilinara. Dopiero potem kod.

- **Uzbrojenie, 3 miejsca** (broń i tarcze). Rzecz w miejscu jest przy postaci, a osobny znak pokazuje, czy jest dobyta.
- **Przedmioty użytkowe, 3 miejsca.** Każda sztuka preparatu zajmuje jedno. Receptura bez sztuk nie zajmuje nic.
- **Plecak:** sam zajmuje 1 miejsce użytkowe i daje 3 miejsca w środku. Wyjęcie z niego przypomina o akcji Interakcji.
- **Ponad limit:** każda następna rzecz daje +1 Ciężaru. System podświetla, nie blokuje.
- **Pas Stalomiota** wpuszcza broń miotaną i jednoręczne pistolety na miejsca użytkowe, **Pas Alchemika** preparaty na
  miejsca broni. Liczba rzeczy na jedno takie miejsce to jedna wartość w pliku pasa w `content/przedmioty/`, domyślnie 1.
  Liczenie miejsc od razu z niej korzysta, a testy sprawdzają też 2 i 3.
- **Zestaw Podróżny** rozkłada się na plecak, a w nim koc i zestaw obozowy; na starych kartach robi to przycisk. Nowa postać
  ma więc wolne 2 miejsca użytkowe i 1 w plecaku.
- **Ubiór, pancerz i ozdoby** nie zajmują miejsc. Schowek zostaje bez ciężaru.
- **Kołczan:** zajmuje miejsce na broń, mieści 20 pocisków, każdy strzał zabiera jeden. Bez kołczanu okno ataku ostrzega. Broń miotana go nie potrzebuje (etap 7).
- **Przygotowanie do etapu 7:** pole `miejsce` broni od razu dopuszcza wartość „rzucona”, żeby nie zmieniać danych dwa razy.
- Rzeczy przenosi się myszą między wszystkimi miejscami.

Pliki: `templates/actor/ekwipunek.hbs`, `styles/eleora.css`, `module/data/items.mjs` (pole `miejsce` dla broni i tarcz,
pole na zawartość zestawu) i `tools/pola.mjs`, liczenie miejsc jako nowy plik w `module/rules/`, ciężar
w `prepareDerivedData` w `module/data/actor.mjs`, Dobycie w `module/walka/`. Rzeczy z obecnych kart trafiają
na wolne miejsca, nic nie znika. Zmiana danych, więc przegląd od razu po zrobieniu.

Przyjęte do odpowiedzi autora: tarcza zajmuje miejsce na uzbrojenie; przeciążenie nadal tylko
podświetla Ciężar, choć strona liczy nadmiar jako tymczasowe Zmęczenie.

## Etap 7. Rzucona broń

- Po rzucie broń miotana dostaje na karcie znak „rzucona” i napis, gdzie jest: w kim utkwiła (trafienie) albo przy kim leży
  (pudło). Nie zajmuje miejsca i nie da się nią atakować bez ostrzeżenia.
- Przycisk „Podnieś” zużywa reakcję Dobycia, bo strona pozwala nią podnieść upuszczoną broń. Drugi przycisk zwraca broń bez
  kosztu, np. po walce.
- Znacznika na mapie na razie nie robimy. To możliwe rozszerzenie, jeśli sam napis nie wystarczy.
- Do pytań dla autora: czy wyjęcie broni z przeciwnika kosztuje tyle samo co podniesienie z ziemi. Przyjęte: tak.

Pliki: `module/walka/atak.mjs` (po rzucie i po obronie), okno Dobycia w `module/walka/`, `templates/actor/ekwipunek.hbs`
i `bitwa.hbs`.

## Jak pracuję w każdym etapie

1. Na początku pierwszego etapu: wpis w `docs/STAN.md` („Kto nad czym pracuje”) i ten plan z postępem
   w `.superpowers/sdd/foundry-do-poprawy/progress.md`.
2. Niejasne zasady dopisuję do `docs/PYTANIA-DO-AUTORA.md` z „Przyjęte: …”, wybory wyglądu do `docs/DO-DECYZJI.md`.
   Decyzje Ilinara z tego planu trafiają do `docs/DECYZJE.md`.
3. Uzupełniam `docs/POSTEPY.md`, a przy nowych polach `CONTRIBUTING.md`.
4. Po etapie mówię, co zrobione, i czekam na polecenie. Commit robię sam, wysyłka i wydanie tylko na prośbę.

Kolejność ma znaczenie: etap 5 stoi po etapach 3 i 4, bo to ich poprawki przenosi na stare karty. Etap 6 jest
największy i czeka na akceptację obrazka, a etap 7 z niego korzysta. Wydanie: jedno, po wszystkich etapach i pełnej próbie.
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
