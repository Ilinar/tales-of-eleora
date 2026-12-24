# Liczenie przez system: lista kontrolna

Cel: system liczy sam to, co dziś liczy gracz. Lista obejmuje dopiski „W Foundry: …” w treści (`content/`), które mówią,
że system czegoś nie liczy albo nie sprawdza. Każdą taką pozycję przypisaliśmy do jednego rodzaju pracy:

- **A**: system sprawdza warunek z danych, które już ma, i podsuwa przycisk albo sam zaznacza pozycję w oknie testu.
  Gracz może ją odznaczyć. Bez mapy (żetonów na scenie) przycisk zostaje taki jak dziś.
- **B**: system zaczyna zapisywać w pamięci walki nowe zdarzenia, a warunki i liczniki biorą się z nich.
- **D**: gdy postać zaczyna turę w obszarze, wchodzi do niego albo podobnie, czat pokazuje kartę z przyciskiem „Nałóż”
  albo „Zadaj”. Gracz nie musi szukać efektu, który dawno przeleciał w czacie.
- **E**: potrzebny jest nowy rodzaj efektu (zmiana atrybutu, zdjęcie stanu, odporność i podobne).
- **C**: zostaje opisem; powody są w części „Zostaje opisem”.

Po partii odhacz ją i jej pozycje. Pozycja odhaczona ma w kodzie działanie i nowy dopisek „W Foundry: …” w treści.
Gdy pozycja jednak zostaje opisem, przenieś ją do części „Zostaje opisem” pod właściwy powód. Wątpliwości dopisuj do
`docs/DO-DECYZJI.md`, a pytania o zasady do `docs/PYTANIA-DO-AUTORA.md`.

Jedna zdolność może stać w dwóch partiach, gdy jej dopisek ma dwie luki (na przykład Klucznik w 2.4 i 2.5, Srebrny
Księżyc w 2.2 i 2.5, Błyskawica w 2.1 i 2.5). Paraliż Bojowy z 2.5 czeka na Siłę Unieruchomienia z 4.4.

Pozycje, przy których rodzaj pracy nie jest pewny:

- Władca Bestii/Żmijołap, poziom 10 – Pożarcie (`content/archetypy/wladca-bestii/zmijolap.md`): Kleszcze nie przerywają Oplątania; zapis zdarzenia (B) albo opis (C).
- Nagły Atak, Sowia Pułapka, Taniec Śmierci: warunek ze stanu celu (2.2) albo z zapisanych zdarzeń (2.4).
- Duszenie u Kolczenia i Salamandrzyna: decyzja MG (C) albo nowy efekt.
- Róża Cieni, Niewinność: ostrzeżenie z położenia (2.1) albo zakaz, który zostaje opisem.
- Magiczne Celowanie, Stróż Niebios i Niespodziewany: nowy efekt (E) albo sprawdzenie warunku (A).

## Etapy i partie

- [x] Etap 1.1: Inkantacje i zaklęcia (B)
- [x] Etap 1.2: akcje i reakcje, których system nie zapisuje (B)
- [x] Etap 1.3: kto powalił i kto unieruchomił (B)
- [x] Etap 1.4: Tatuaże Mazari i trucizny (B)
- [x] Etap 1.5: jednorazowe znaczniki, powtórne „Nałóż” i Moc po zdarzeniu (B)
- [x] Etap 1.6: zapamiętane wybory (B)
- [x] Przegląd etapu 1
- [ ] Etap 2.1: położenie żetonów na mapie (A)
- [ ] Etap 2.2: stan celu i własny stan (A)
- [ ] Etap 2.3: wynik ataku: trafienie, chybienie, zranienie (A)
- [ ] Etap 2.4: warunki i liczniki z zapisanych już zdarzeń (A, po etapie 1)
- [ ] Etap 2.5: ekwipunek, karta postaci i pierwsza tura walki (A)
- [x] Etap 2.6: limity rozwoju na karcie (A)
- [x] Etap 2.7: zasady formuł i emocji (A)
- [ ] Przegląd etapu 2
- [x] Etap 3.1: obszary na mapie (D)
- [x] Etap 3.2: skutki na początku tury z efektu na postaci (D)
- [x] Przegląd etapu 3
- [x] Etap 4.1: efekt podnosi albo obniża poziom atrybutu (E)
- [x] Etap 4.2: efekt zdejmuje stan, leczy albo zmniejsza Zatrucie (E)
- [ ] Etap 4.3: odporność na stan przez pewien czas (E)
- [ ] Etap 4.4: Siła Unieruchomienia zapisana w stanie (E)
- [ ] Etap 4.5: Koncentracja jako efekt (E)
- [ ] Etap 4.6: inne rodzaje efektów (E)
- [ ] Przegląd etapu 4

## Pozycje według partii

### Etap 1: system zaczyna zapisywać zdarzenia, których dziś nie zapisuje (B)

Nowe zdarzenia trafiają do pamięci walki (`module/rules/pamiec.mjs`, `module/walka/pamiec.mjs`, zapis przez `Actor.zapiszZdarzenia`), a warunki i liczniki z nich do `WARUNKI_GDY` i `LICZNIKI_ZDARZEN` w `module/config.mjs`. Po zapisaniu zdarzenia zdolność dostaje zaznaczoną pozycję albo przycisk tak jak w etapie 2.

#### 1.1 Inkantacje i zaklęcia (B)

Zdarzenia (`module/rules/zdarzenia-magii.mjs`, zapis i karty w `module/walka/zdarzenia-magii.mjs`): `inkantacja` z formą, rodzajem słowa, grupą, Wezwaniem i rodzajem zaklęcia, `inkantacjaObokPrzeciwnika`, `wyzwolenieFormuly`, `koniecFormuly`, `wyzwolenieSpodZaklecia`; do tego zapamiętane wartości w pamięci walki (ostatnie słowo i Wezwanie, cele Intencji, Alokacji i Projekcji, Gusła, Iluzje). Po Inkantacji obok uzbrojonego przeciwnika czat pokazuje kartę Ataku Okazyjnego z przyciskami albo z nazwą zdolności, która go wyklucza.

- [x] Czarownik/Dziki Mag, poziom 1 – Pierwsza Emocja (`content/archetypy/czarownik/dziki-mag.md`): zapisać wybraną Pierwszą Emocję na karcie (żeby pozycja w oknie Wyładowania zaznaczała się sama) i to samo zdarzenie Inkantacji przy Ataku Okazyjnym co u Czarownika.
- [x] Archetyp Czarownik, poziom 7 – Świadoma Inkantacja (`content/archetypy/czarownik/_archetyp.md`): zapisać Inkantację w pamięci walki i przy Ataku Okazyjnym na inkantującego (`atakiOkazyjne` w `module/rules/skrypty.mjs`) pokazać, że ta zdolność go wyklucza.
- [x] Archetyp Guślarz, poziom 7 – Świadoma Inkantacja (`content/archetypy/guslarz/_archetyp.md`): to samo zdarzenie Inkantacji i ta sama podpowiedź przy Ataku Okazyjnym co u Czarownika.
- [x] Archetyp Kapłan, poziom 7 – Świadoma Inkantacja (`content/archetypy/kaplan/_archetyp.md`): to samo zdarzenie Inkantacji i ta sama podpowiedź przy Ataku Okazyjnym co u Czarownika.
- [x] Archetyp Mag, poziom 7 – Świadoma Inkantacja (`content/archetypy/mag/_archetyp.md`): to samo zdarzenie Inkantacji i ta sama podpowiedź przy Ataku Okazyjnym co u Czarownika.
- [x] Mag/Róża Cieni, poziom 1 – Ukryta Inkantacja (Ukrycie ) (`content/archetypy/mag/roza-cieni.md`): przy Ataku Okazyjnym na Różę Cieni w Ukryciu pokazać z pamięci walki, że Inkantacja była ukryta.
- [x] Atut – Szkolenie Bojowe (`content/atuty/szkolenie-bojowe.md`): zdarzenie Inkantacji i Przygotowania z tej zdolności w pamięci walki, a przy Ataku Okazyjnym podpowiedź, że ich nie prowokują.
- [x] Atut – Szybkie Czarowanie (`content/atuty/szybkie-czarowanie.md`): zdarzenie Inkantacji w pamięci walki, żeby karta czatu mogła pokazać kolejność Inkantacji i ataku.
- [x] Guślarz/Lirnik, poziom 5 – Echo (`content/archetypy/guslarz/lirnik.md`): zapisać w pamięci walki ostatnie Wezwanie (nazwa i efekt) i na początku tury dać przycisk „Echo”, który nakłada je jeszcze raz.
- [x] Kapłan/Paladyn, poziom 7 – Święty Ferwor (`content/archetypy/kaplan/paladyn.md`): liczyć Wezwania w turze (nowy licznik `wezwaniaTura` w `LICZNIKI_ZDARZEN`) i zaznaczać „Święty Ferwor” przy dwóch.
- [x] Mag/Błękitne Czarodziejki, poziom 7 – Nowa Forma (`content/archetypy/mag/blekitne-czarodziejki.md`): zapisać drugą Projekcję w turze jako zdarzenie `przygotowanie`, żeby zadziałały zdolności „po Przygotowaniu”.
- [x] Mag/Błękitne Czarodziejki, poziom 8 – Siła Pływu (`content/archetypy/mag/blekitne-czarodziejki.md`): zapisać trafienie Projekcją (`trafienieZakleciem@cel`) i przy drugim w turze dać na karcie przycisk „Nałóż: Powalenie”.
- [x] Mag/Fioletowi Magowie, poziom 7 – Taktyka Magiczna (`content/archetypy/mag/fioletowi-magowie.md`): zapisać zdarzenie z tej zdolności jako `przygotowanie` w pamięci walki, żeby zadziałały zdolności „po Przygotowaniu”.
- [x] Mag/Granatowi Magowie, poziom 3 – Formuła Bryzara (Projekcja > Intencja > Alokacja (+) > Zamknięcie) (`content/archetypy/mag/granatowi-magowie.md`): zapisać obszar każdej Alokacji w trwającej formule i ostrzec, gdy druga pada na ten sam obszar.
- [x] Mag/Granatowi Magowie, poziom 6 – Powalenie (`content/archetypy/mag/granatowi-magowie.md`): zapisać w pamięci walki, kogo trafiła Intencja, żeby karta reakcji sama zaznaczyła trafione żetony.
- [x] Mag/Karmazynowi Magowie, poziom 6 – Zaciskające się więzy (`content/archetypy/mag/karmazynowi-magowie.md`): zapisać próbę wyzwolenia z Łańcucha jako zdarzenie i dać właścicielowi Łańcucha przycisk „Zadaj” z obrażeniami.
- [x] Mag/Karmazynowi Magowie, poziom 9 – Swoboda Działania (`content/archetypy/mag/karmazynowi-magowie.md`): liczyć Słowa Kontroli w turze i po pierwszym oddać Akcję sama.
- [x] Mag/Róża Cieni, poziom 5 – Ostatni Rozkaz (`content/archetypy/mag/roza-cieni.md`): zapisać zdarzenie „wyzwolił się” (zdjęcie Unieruchomienia lub Łańcucha) i zaznaczać warunek przy Słowie Rozkazu.
- [x] Mag/Szarzy Magowie, poziom 2 – Podtrzymanie Złudzeń (`content/archetypy/mag/szarzy-magowie.md`): prowadzić listę trwających Iluzji maga i na początku tury przypomnieć o Podtrzymaniu.
- [x] Mag/Szarzy Magowie, poziom 6 – Namacalne Iluzje (`content/archetypy/mag/szarzy-magowie.md`): zapisać trwającą Pustą Formułę w stanie formuły i sprawdzać ją przy Słowie Żywiołu.
- [x] Mag/Wolni Magowie, poziom 7 – Domknięcie (`content/archetypy/mag/wolni-magowie.md`): zapisać zdarzenie z tej zdolności jako `przygotowanie` w pamięci walki, żeby zadziałały zdolności „po Przygotowaniu”.
- [x] Mag/Wolni Magowie, poziom 9 – Błyskawiczne Inkantacje (`content/archetypy/mag/wolni-magowie.md`): liczyć Inkantacje w turze (`inkantacjaTura`) i sprawdzać limit dwóch.
- [x] Mag/Zieloni Magowie, poziom 7 – Spokój Lasu (`content/archetypy/mag/zieloni-magowie.md`): zapisać zdarzenie z tej zdolności jako `przygotowanie` w pamięci walki, żeby zadziałały zdolności „po Przygotowaniu”.
- [x] Archetyp Mag, poziom 8 – Ciągłość Inkantacji (`content/archetypy/mag/_archetyp.md`): liczyć Inkantacje w rundzie i zaznaczać „Ciągłość Inkantacji” przy drugiej.
- [x] Arkana – Formuła Bryzara (`content/arkana/formuly/formula-bryzara.md`): zapisać w formule obszar każdej Alokacji i ostrzec, gdy w turze druga Alokacja pada na ten sam obszar.
- [x] Arkana – Wodne Oko (`content/arkana/slowa-wizji/wodne-oko.md`): zapisać ostatnie słowo formuły i sprawdzić, czy Wolne Słowo pada zaraz po Spojrzeniu albo Wizji.
- [x] Wiara – Inwokacja Bojowa (`content/wiara/inwokacje/inwokacja-bojowa.md`): z trwającej Litanii w panelu Magia nakładać Wezwania tej Inwokacji tylko na rzucającego, bez wyboru celu.

#### 1.2 Akcje i reakcje, których system nie zapisuje (B)

- [x] Alchemik/Cień, poziom 9 – Rozmycie (`content/archetypy/alchemik/cien.md`): dodać reakcję Gra Cieni do listy reakcji i zapisywać ją jako `przygotowanie`.
- [x] Wojownik/Gwardzista, poziom 2 – Mam cię! (`content/archetypy/wojownik/gwardzista.md`): przy Wojskowym Przygotowaniu sprawdzić, czy cel wszedł w zasięg broni (`wZasiegu` w `module/rules/polozenie.mjs`), i liczyć Ataki Okazyjne z tej broni w rundzie.
- [x] Łotr/Awanturnik, poziom 6 – Mocne uderzenia (`content/archetypy/lotr/awanturnik.md`): zapisać Reakcję Bojową z tej zdolności jako zdarzenie i oddawać Reakcję sama.
- [x] Łotr/Awanturnik, poziom 8 – Przewaga (`content/archetypy/lotr/awanturnik.md`): zapamiętać broń ze „Zgarnięcia” i zaznaczać „Atak z Zaskoczenia” tylko przy ataku tą bronią.
- [x] Łotr/Zawadiaka, poziom 6 – Mignięcie (`content/archetypy/lotr/zawadiaka.md`): zapisać Unik z Mignięcia jako zdarzenie `unik`, żeby liczył się w oknie obrony i wywoływał Rytm.
- [x] Łotr/Awanturnik, poziom 10 – Płynny Ruch (`content/archetypy/lotr/awanturnik.md`): dodać zdarzenie Dobycia i podniesienia broni i pokazywać „Płynny Ruch” tylko po nim.
- [x] Łotr/Zbir, poziom 1 – Kombinacja (`content/archetypy/lotr/zbir.md`): zapisać Brudną Sztuczkę wykonaną atakiem jako zdarzenie, żeby `brudneSztuczkiWRundzie` zaznaczało „Kombinację” także wtedy.
- [x] Łotr/Zbir, poziom 2 – Z Bara! (`content/archetypy/lotr/zbir.md`): zapisać użycie „Z Bara!” i dać na karcie ataku wybór między obrażeniami a Odepchnięciem.
- [x] Strzelec/Zwiadowca, poziom 1 – Zawsze w ruchu (`content/archetypy/strzelec/zwiadowca.md`): zapisywać metry z wcześniejszych tur tej rundy (`metryTura` za rundę), żeby „Zawsze w ruchu” liczyło całą rundę.
- [x] Atut – Stado Hyżar (`content/atuty/stado-hyzar.md`): zapisywać, w której części tury użyto reakcji, i zaznaczać warunek atutu.
- [x] Atut – Komendy Bojowe (`content/atuty/komendy-bojowe.md`): zapisać wybraną akcję atutu i po jej wykonaniu zaznaczać sama koszt „Darmowa”.
- [x] Atut – Morderczy Taniec (`content/atuty/szkoly-fechtunku/morderczy-taniec.md`): zapisać użycie w pamięci walki i ukryć przycisk po pierwszym użyciu w rundzie.
- [x] Atut – Postawa Róży (`content/atuty/szkoly-fechtunku/postawa-rozy.md`): zapisać Postawę Róży w pamięci walki i sprawdzać jej warunek przy obronie.
- [x] Atut – Postawa Sowy (`content/atuty/szkoly-fechtunku/postawa-sowy.md`): zapisać Postawę Sowy i pokazywać jej Atak Okazyjny tylko wtedy, gdy postawa trwa.
- [x] Atut – Sowia Strategia (`content/atuty/szkoly-fechtunku/sowia-strategia.md`): zapisać, po czym przysługuje darmowy Ruch, i pokazywać przycisk tylko po tym zdarzeniu.
- [x] Atut – Nadpobudliwość (`content/atuty/nadpobudliwosc.md`): zapisywać ostatnią akcję i reakcję postaci i zaznaczać „Nadpobudliwość”, gdy następna jest taka sama.
- [x] Atut – Podwójne Dobycie (`content/atuty/podwojne-dobycie.md`): dodać zdarzenie Dobycia i przy nim zakładać obie rzeczy w Ekwipunku.
- [x] Bestia – Czart, cecha Bycza Szarża (`content/bestiariusz/hybrydy/czart.md`): atak z tej reakcji rzucać z karty reakcji, bez zużycia Akcji.
- [x] Bestia – Gryf, cecha Wzbicie (`content/bestiariusz/hybrydy/gryf.md`): atak ze Wzbicia rzucać z karty, bez drugiego zużycia Akcji.

#### 1.3 Kto powalił i kto unieruchomił (B)

Nowe zdarzenia: `powalenie` i `powalenie@cel` u atakującego (przycisk stanu na karcie ataku), `powalony@cel` u wrogów Powalonego (każde Powalenie na scenie) i Seria w pamięci walki; sprawcy stanu (kto ile poziomów nałożył) we fladze stanu nałożonego z karty ataku.

- [x] Strzelec/Łowca, poziom 10 – Łowy (`content/archetypy/strzelec/lowca.md`): liczyć Powalenia w rundzie (nowy licznik `powaleniaRunda`) i wpisywać tę liczbę w pozycję „Łowy”.
- [x] Strzelec/Snajper, poziom 3 – Seria (`content/archetypy/strzelec/snajper.md`): liczyć Powalenia w Serii i wpisywać tę liczbę w pozycję „Seria”.
- [x] Władca Bestii/Psubrat, poziom 6 – Wystawienie (`content/archetypy/wladca-bestii/psubrat.md`): zapisać w stanie Unieruchomienie, kto go nałożył, i zaznaczać „Wystawienie” tylko wtedy, gdy był to pies.
- [x] Alchemik/Mazari, droga Rak, poziom 5 – Uścisk Raka (Uścisk raka) (`content/archetypy/alchemik/mazari.md`): zapisać w stanie, że Unieruchomienie pochodzi z Uścisku Raka, i liczyć z niego dalsze skutki.
- [x] Atut – Sprawność Bojowa: Szybkie Unieruchomienie (`content/atuty/sprawnosc-bojowa-szybkie-unieruchomienie.md`): zapisać darmowe Unieruchomienie jako zdarzenie i liczyć je raz na rundę.

#### 1.4 Tatuaże Mazari i trucizny (B)

Nowe zdarzenia: `tatuaz` i `tatuaz:<droga>` (aktywacja tatuażu), `nalozenieTrucizny`, ostatnia trucizna w pamięci walki; pole `usta` postaci z dawkami w ustach; liczba ataków w efekcie Podpalonej Broni.

- [x] Alchemik/Mazari, poziom 2 – Szkolenie Mazari (`content/archetypy/alchemik/mazari.md`): dodać zdarzenie Dobycia preparatu i po nim przycisk użycia preparatu bez zużycia akcji.
- [x] Alchemik/Mazari, poziom 6 – Wyostrzone Zmysły (`content/archetypy/alchemik/mazari.md`): zapisać aktywację tatuażu jako `przygotowanie`, żeby zadziałały zdolności „po Przygotowaniu”.
- [x] Alchemik/Mazari, poziom 8 – Nowy Tatuaż (`content/archetypy/alchemik/mazari.md`): przy aktywacji tatuażu odejmować sama mniejsze Zatrucie.
- [x] Alchemik/Mazari, poziom 9 – Alchemiczna Skóra (`content/archetypy/alchemik/mazari.md`): liczyć aktywne tatuaże i doliczać Pancerz sama.
- [x] Alchemik/Mazari, poziom 4 – Nowy Tatuaż (`content/archetypy/alchemik/mazari.md`): policzyć Tatuaże Mazari na karcie i doliczać sama premię 2 do Zatrucia za każdy inny tatuaż.
- [x] Alchemik/Mazari, droga Żaba, poziom 1 – Tatuaż (`content/archetypy/alchemik/mazari.md`): liczyć dawki w ustach jako zasób na karcie i odejmować je przy ataku Kłami.
- [x] Alchemik/Mazari, droga Żaba, poziom 3 – Oplucie (`content/archetypy/alchemik/mazari.md`): odejmować dawkę przy Opluciu i pomijać ostrzeżenie o zasięgu 10 m.
- [x] Alchemik/Mazari, droga Żaba, poziom 10 – Trujący Rzyg (`content/archetypy/alchemik/mazari.md`): odejmować dawkę przy Trującym Rzygu z zasobu dawek w ustach.
- [x] Alchemik/Mazari, droga Żmija, poziom 1 – Tatuaż (`content/archetypy/alchemik/mazari.md`): odejmować dawkę przy Ugryzieniu z zasobu dawek w ustach.
- [x] Alchemik/Mazari, droga Żmija, poziom 10 – Gruczoły Jadowe (`content/archetypy/alchemik/mazari.md`): zapamiętać ostatnią użytą truciznę (zdarzenie `trucizna` ma już nazwę) i dać na karcie Ugryzienia przycisk, który ją aktywuje na trafionym.
- [x] Atut – Tatuaż Mazari: Żaba (`content/atuty/tatuaz-mazari-zaba.md`): liczyć dawki w ustach przy ataku Kłami i nie ostrzegać o zasięgu do 10 m.
- [x] Atut – Tatuaż Mazari: Żmija (`content/atuty/tatuaz-mazari-zmija.md`): liczyć dawki w ustach przy ukąszeniu i nie ostrzegać o zasięgu.
- [x] Atut – Podpalona Broń (`content/atuty/podpalona-bron.md`): liczyć Podpalenia z jednej oliwy (do 3) i zdjąć efekt po trzecim.
#### 1.5 Jednorazowe znaczniki, powtórne „Nałóż” i Moc po zdarzeniu (B)

Litanie dają dotkniętym jednorazowy znacznik (darmowa akcja, chybiony atak), który znika po użyciu. Wyładowania trafiające kilka razy ten sam cel potrzebują, żeby „Nałóż” działało na cel więcej niż raz. Atuty dodające Moc potrzebują zdarzenia, po którym system sam dopisze punkty.

- [x] Wiara – Litania (Uświęcenie, poziom 5) (`content/wiara/litanie-uswiecenia/litania-uswiecenie-poziom-5.md`): nałożyć dotkniętym znacznik „następny Atak chybia”, który okno ataku na nich zaznacza i zdejmuje po ataku.
- [x] Wiara – Litania Wiekuistej Obecności (`content/wiara/litanie-uswiecenia/litania-wiekuistej-obecnosci.md`): nałożyć dotkniętym jednorazowy znacznik i zdejmować go po pierwszym teście, którego dotyczy.
- [x] Wiara – Litania Natychmiastowej Odpowiedzi (`content/wiara/litanie-uswiecenia/litania-natychmiastowej-odpowiedzi.md`): nałożyć dotkniętym znacznik pierwszego Ataku i zdejmować go po tym ataku.
- [x] Wiara – Litania Boskiej Mocy (`content/wiara/litanie-uswiecenia/litania-boskiej-mocy.md`): dać dotkniętym znacznik darmowej akcji z przyciskiem, który nie zużywa Akcji i znika po użyciu.
- [x] Wiara – Litania Niesionego na Skrzydłach (`content/wiara/litanie-uswiecenia/litania-niesionego-na-skrzydlach.md`): dać dotkniętym znacznik darmowej akcji z przyciskiem, który nie zużywa Akcji i znika po użyciu.
- [x] Wiara – Litania Wiecznego Stróża (`content/wiara/litanie-uswiecenia/litania-wiecznego-stroza.md`): dać dotkniętym znacznik darmowego Przygotowania, który zapisuje zdarzenie `przygotowanie` i znika po użyciu.
- [x] Wiara – Litania Zagrzewającego do Boju (`content/wiara/litanie-uswiecenia/litania-zagrzewajacego-do-boju.md`): dać dotkniętym znacznik darmowej reakcji, który nie zużywa Reakcji i znika po użyciu.
- [x] Wiara – Litania Zrzucenia Kajdan (`content/wiara/litanie-uswiecenia/litania-zrzucenia-kajdan.md`): do końca rundy dać dotkniętym Atak Okazyjny na liście reakcji po Zasłonie i Zasłonę za Reakcję (na stronie: „Atak Okazyjny, jeśli wykona Zasłonę, lub Zasłona w ramach reakcji, jeśli wykonał Atak”).
- [x] Wiara – Litania Zrzucenia Kajdanów (`content/wiara/litanie-uswiecenia/litania-zrzucenia-kajdanow.md`): dać dotkniętym znacznik darmowego Wyzwolenia z przyciskiem, który nie zużywa Akcji.
- [x] Arkana – Wybuch (`content/arkana/intencje-destrukcji/wybuch.md`): pozwolić, żeby „Nałóż” trafiało ten sam cel kilka razy, zgodnie z liczbą wybuchów w jego obszarze.
- [x] Dzika magia – Drzazga Wściekłości (`content/dzika-magia/gniew/drzazga-wscieklosci.md`): pozwolić „Nałóż” na kolejny skok Drzazgi w ten sam cel przy Przesyceniach.
- [x] Dzika magia – Igły Zgorszenia (`content/dzika-magia/wstret/igly-zgorszenia.md`): pozwolić „Nałóż” kilka razy na ten sam cel, gdy dostaje kilka Igieł.
- [x] Dzika magia – Odpady (`content/dzika-magia/wstret/odpady.md`): pozwolić „Nałóż” kilka razy na ten sam cel, po 4 punkty Zatrucia za każdy odłamek.
- [x] Dzika magia – Błyskawica (`content/dzika-magia/entuzjazm/blyskawica.md`): pozwolić „Nałóż” na odbicia Błyskawicy, także w cel trafiony wcześniej.
- [x] Atut – Empatyczne Skupienie: Gniew (`content/atuty/empatyczne-skupienie-gniew.md`): po zdarzeniu z atutu (zapisanym w pamięci walki) dopisać sama 1 punkt Mocy Gniewu.
- [x] Atut – Empatyczne Skupienie: Radość (`content/atuty/empatyczne-skupienie-radosc.md`): po zdarzeniu z atutu dopisać sama 1 punkt Mocy Radości.
- [x] Atut – Empatyczne Skupienie: Smutek (`content/atuty/empatyczne-skupienie-smutek.md`): po zdarzeniu z atutu dopisać sama 1 punkt Mocy Smutku.
- [x] Atut – Empatyczne Skupienie: Strach (`content/atuty/empatyczne-skupienie-strach.md`): po zdarzeniu z atutu dopisać sama 1 punkt Mocy Strachu.
- [x] Atut – Spokojne Skupienie (`content/atuty/spokojne-skupienie.md`): na końcu tury dopisać sama 2 punkty Mocy wybranej emocji (wybór zapamiętany na karcie).
- [x] Atut – Wolność od Emocji (`content/atuty/wolnosc-od-emocji.md`): na końcu tury dopisać sama 2 punkty Mocy wybranej emocji, gdy postać nie ma skupionej Emocji.
- [x] Czarownik/Mnich, poziom 10 – Nieustająca Radość (`content/archetypy/czarownik/mnich.md`): gdy „Nałóż” z Emanacji trafi sojusznika, dopisać sama 2 punkty Mocy wyładowanej emocji.
- [x] Atut – Wyłączenie (`content/atuty/wylaczenie.md`): odjąć sama rozładowane punkty Mocy i zdjąć wyłączone postacie z listy celów Wyładowania.

#### 1.6 Zapamiętane wybory (B)

Wybór gracza zapisany na karcie albo w efekcie, żeby system mógł z niego korzystać później.

- [x] Herold/Chorąży, poziom 3 – Wybrany Okrzyk (`content/archetypy/herold/chorazy.md`): zapamiętać na karcie Wybrany Okrzyk i podsuwać go w oknie reakcji.
- [x] Kapłan/Kapelan, poziom 10 – Święty Pasterz (`content/archetypy/kaplan/kapelan.md`): zapisać Łaskę jako efekt na postaci i przy „Nałóż” z Wezwania zwiększać „Ile razy” o 1 dla postaci z Łaską.
- [x] Kapłan/Żerca, poziom 6 – Podwójnie Błogosławiony (`content/archetypy/kaplan/zerca.md`): zapisać Łaskę jako efekt na postaci i przy „Nałóż” z Wezwania zwiększać „Ile razy” o 1 dla postaci z Łaską.
- [x] Guślarz/Szeptun, poziom 2 – Dodatkowy Głos (Dodatkowy Głos ) (`content/archetypy/guslarz/szeptun.md`): zapisać efekt „pod wpływem Szeptów” na postaciach i sprawdzać go przy Dodatkowym Głosie.
- [x] Archetyp Alchemik, poziom 4 – Analiza (`content/archetypy/alchemik/_archetyp.md`): zapisać cel Analizy na karcie i zaznaczać pozycję w oknie obrony, gdy ten przeciwnik atakuje.
- [x] Broń – Krwiopijca (`content/bron/artefakty/krwiopijca.md`): prowadzić premię Łaknienia Krwi jako licznik na broni (do 10) i wpisywać ją w okno ataku.
### Etap 2: system sprawdza warunek z danych, które już ma (A)

Zasada dla całego etapu: system sprawdza warunek i proponuje przycisk albo zaznacza pozycję w oknie rzutu, a gracz może ją odznaczyć. Bez mapy przycisk zostaje taki jak dziś.

#### 2.1 Położenie żetonów na mapie (A)

Narzędzia są w `module/rules/polozenie.mjs` (`sasiaduja`, `metryMiedzy`, `wZasiegu`, `ileObok`, `naLinii`, `celeNaLinii`) i `module/walka/obszary.mjs` (`zetonWObszarze`, `zetonyWObszarze`).

- [x] Alchemik/Cień, poziom 3 – Przyczajony w dymie (`content/archetypy/alchemik/cien.md`): gdy przeciwnik rusza się w obszarze Pyłu Cienia (`zetonWObszarze`), pokazać przycisk Ataku Okazyjnego.
- [ ] Alchemik/Cień, poziom 4 – Niosący Pył (`content/archetypy/alchemik/cien.md`): po „Niosącym Pyle” sprawdzić, czy żeton stoi w Pyle, i przesunąć obszar o 3 m razem z żetonem.
- [x] Alchemik/Mazari, droga Baran, poziom 5 – Z główki (`content/archetypy/alchemik/mazari.md`): sprawdzić z przebytych metrów i celu obok, czy był to atak po Szarży, i zaznaczyć pozycję w oknie.
- [x] Alchemik/Mazari, droga Baran, poziom 7 – Rogi (`content/archetypy/alchemik/mazari.md`): sprawdzić z metrów w turze (`metryTura`), czy atak idzie po Szarży, i zaznaczyć „Rogi (Baran)”.
- [x] Alchemik/Mazari, droga Sokół, poziom 1 – Tatuaż (`content/archetypy/alchemik/mazari.md`): gdy działa mikstura, nie dodawać kary za zasłoniętego przeciwnika w oknie ataku.
- [x] Alchemik/Mazari, droga Sokół, poziom 5 – Pikujący Sokół (`content/archetypy/alchemik/mazari.md`): sprawdzić drugi atak dystansowy w turze (`atakTura`) i cel w zasięgu broni białej, potem podsunąć „Pikujący Sokół”.
- [ ] Czarownik/Mnich, poziom 7 – Duchowe wsparcie (`content/archetypy/czarownik/mnich.md`): sprawdzić zasięg 10 m Rozładowania (`metryMiedzy`) i ostrzec przy celu dalej.
- [ ] Czarownik/Bard, poziom 9 – Dźwięk Emocji (`content/archetypy/czarownik/bard.md`): przy „Nałóż” z Wyładowania sama zwiększyć „Ile razy” o 1 dla postaci sąsiadujących z Bardem.
- [ ] Czarownik/Mnich, poziom 3 – Radosna Ofiara (`content/archetypy/czarownik/mnich.md`): przy „Nałóż” z Wyładowania wybrać sama tylko sojuszników spośród celów i postaci w obszarze.
- [ ] Guślarz/Szeptun, poziom 6 – Zdradzieckie Podszepty (`content/archetypy/guslarz/szeptun.md`): liczyć Flankę i Osaczenie także od postaci pod wpływem Szeptów, które stoją obok celu.
- [ ] Herold/Dowódca, poziom 7 – Przegrupowanie (`content/archetypy/herold/dowodca.md`): podsunąć sojuszników w zasięgu Okrzyku jako cele Przegrupowania (`metryMiedzy`).
- [x] Herold/Prowokator, poziom 2 – Prowokacja (`content/archetypy/herold/prowokator.md`): sprawdzić, czy Prowokator skończył ruch obok przeciwnika (`sasiaduja`), i dopiero wtedy podsunąć Prowokację.
- [x] Herold/Wichrzyciel, poziom 2 – Zamęt (`content/archetypy/herold/wichrzyciel.md`): z drogi żetonu w tej turze wybrać postacie mijane podczas Ruchu i zaznaczyć je jako cele Zamętu.
- [x] Kawalerzysta/Turak, poziom 8 – Pogoń (Pogoń ) (`content/archetypy/kawalerzysta/turak.md`): sprawdzić po ruchu, czy przeciwnik jest w zasięgu broni, zanim system zapyta o Atak Okazyjny.
- [x] Łotr/Rzezimieszek, poziom 5 – Znienacka (`content/archetypy/lotr/rzezimieszek.md`): sprawdzić, gdzie skończył się ruch (obok przeciwnika), i podsunąć Atak Okazyjny.
- [x] Mag/Róża Cieni, poziom 7 – Smycz (`content/archetypy/mag/roza-cieni.md`): na początku tury sprawdzić, czy Róża stoi obok postaci z jej Zaklęciem Umysłu, i zapisać `przygotowanie`.
- [x] Mag/Róża Cieni, poziom 8 – Niewinność (`content/archetypy/mag/roza-cieni.md`): w oknie ataku na Różę ostrzec, gdy sąsiaduje ona z postacią pod jej Zaklęciem Umysłu.
- [ ] Mag/Szarzy Magowie, poziom 3 – Przerażające Wizje (`content/archetypy/mag/szarzy-magowie.md`): zaznaczyć jako cele postacie w obszarze Iluzji (`zetonyWObszarze`) i przypomnieć im o Ucieczce.
- [ ] Mag/Szarzy Magowie, poziom 9 – Koszmar (`content/archetypy/mag/szarzy-magowie.md`): zaznaczyć wszystkich przeciwników w obszarze Iluzji i dać przycisk Ucieczki na karcie.
- [ ] Strzelec/Snajper, poziom 5 – Idealny Moment (`content/archetypy/strzelec/snajper.md`): sprawdzić zasięg broni, przeładowanie i liczbę znaczników Celowania przed „Idealnym Momentem”.
- [x] Strzelec/Snajper, poziom 8 – Na Wylot (`content/archetypy/strzelec/snajper.md`): sprawdzić, czy atak nie jest Zasłonięty, z linii strzału między żetonami.
- [x] Strzelec/Strzelec Wyborowy, poziom 2 – Odpowiedz strzałem! (`content/archetypy/strzelec/strzelec-wyborowy.md`): sprawdzić, czy Oznaczony przeciwnik jest w zasięgu broni (`wZasiegu`), zanim pokaże przycisk Ataku Okazyjnego.
- [x] Strzelec/Strzelec Wyborowy, poziom 5 – Walnięcie Kolbą (`content/archetypy/strzelec/strzelec-wyborowy.md`): sprawdzić, czy przeciwnik sąsiaduje, i ustawić obrażenia jako Ogłuszające.
- [x] Strzelec/Zwiadowca, poziom 3 – Dobijający strzał (`content/archetypy/strzelec/zwiadowca.md`): sprawdzić zasięg broni do trafionego przeciwnika, zanim pokaże przycisk Ataku Okazyjnego.
- [ ] Władca Bestii/Mistrz Stada, poziom 4 – Taktyka Obronna (`content/archetypy/wladca-bestii/mistrz-stada.md`): na początku tury zdjąć premię „Broń się” towarzyszowi, który odszedł od chronionego.
- [ ] Władca Bestii/Pan Kotów, poziom 6 – Znikające (`content/archetypy/wladca-bestii/pan-kotow.md`): sprawdzić zasięg Ruchu do miejsca skoku i ostrzec, gdy jest za daleko.
- [x] Władca Bestii/Psubrat, poziom 4 – Karcenie (`content/archetypy/wladca-bestii/psubrat.md`): sprawdzić zasięg broni do atakującego, zanim pokaże przycisk Ataku Okazyjnego.
- [x] Władca Bestii/Psubrat, poziom 8 – Przygotowany Atak (`content/archetypy/wladca-bestii/psubrat.md`): sprawdzić zasięg broni do trafionego przeciwnika, zanim pokaże przycisk Ataku Okazyjnego.
- [ ] Władca Bestii/Sokolnik, poziom 2 – W Niebo (`content/archetypy/wladca-bestii/sokolnik.md`): sprawdzić zasięg ataków Sokoła po „W Niebo” (`metryMiedzy`).
- [x] Władca Bestii/Treser, poziom 8 – Kontrola (`content/archetypy/wladca-bestii/treser.md`): sprawdzić warunki „Okazji!” z położenia żetonów i podsunąć przycisk tylko wtedy.
- [x] Władca Bestii/Treser, poziom 9 – Trening Towarzysza (`content/archetypy/wladca-bestii/treser.md`): pokazać przycisk Ataku Okazyjnego tylko postaci, która stoi obok towarzysza.
- [x] Wojownik/Fechmistrz, poziom 5 – Wypad (`content/archetypy/wojownik/fechmistrz.md`): liczyć zasięg Wojskowego Przygotowania z broni i znaczników Celowania tak jak przy ataku.
- [ ] Wojownik/Obrońca, poziom 8 – Bezpieczeństwo (`content/archetypy/wojownik/obronca.md`): na początku tury zdjąć efekt Zasłony sojusznikowi, który odszedł z sąsiedniego pola.
- [x] Archetyp Wojownik, poziom 2 – Wojskowe Przygotowanie (`content/archetypy/wojownik/_archetyp.md`): gdy po Przygotowaniu przeciwnik rusza się w zasięgu broni białej albo z niego wychodzi, podsunąć Atak Okazyjny.
- [x] Archetyp Wojownik, poziom 10 – Mistrz Wojny (`content/archetypy/wojownik/_archetyp.md`): sprawdzić, czy wskazany przeciwnik jest w zasięgu broni (`wZasiegu`), i ostrzec, gdy nie jest.
- [x] Strzelec/Łowca, poziom 3 – Postawa Strzelecka (`content/archetypy/strzelec/lowca.md`): gdy po Przygotowaniu Oznaczony przeciwnik rusza się w zasięgu przeładowanej broni, podsunąć Atak Okazyjny.
- [x] Atut – Bezpieczna Opoka (`content/atuty/bezpieczna-opoka.md`): zaznaczyć tyle pozycji „Bezpieczna Opoka”, ile jest par sojuszników sąsiadujących z rzucającym (`ileObok`).
- [x] Atut – Sprawność Bojowa: Szeroki Zamach (`content/atuty/sprawnosc-bojowa-szeroki-zamach.md`): sprawdzić, czy drugi cel Zamachu stoi w zasięgu i obok pierwszego.
- [x] Atut – Sprawność Bojowa: Potężny Zamach (`content/atuty/sprawnosc-bojowa-potezny-zamach.md`): sprawdzić zasięg do celów Zamachu z położenia żetonów.
- [ ] Atut – Lęk przed Alchemią (`content/atuty/lek-przed-alchemia.md`): gdy obok postaci ktoś użyje preparatu wybranego rodzaju, przypomnieć w czacie o Ucieczce.
- [ ] Atut – Lęk przed Magią (`content/atuty/lek-przed-magia.md`): gdy obok postaci ktoś wyzwoli wybraną Magię, przypomnieć w czacie o Ucieczce.
- [x] Atut – Lęk przed rodzajem broni (`content/atuty/lek-przed-rodzajem-broni.md`): na początku tury sprawdzić, czy obok stoi przeciwnik z wybraną bronią, i przypomnieć o Odskoku.
- [x] Atut – Lęk przed typem Bestii (`content/atuty/lek-przed-typem-bestii.md`): na początku tury sprawdzić, czy obok stoi Bestia wybranego typu, i przypomnieć o Odskoku.
- [ ] Atut – Wyczulone Zmysły (`content/atuty/wyczulone-zmysly.md`): gdy postać jest Oślepiona, ostrzec przy ataku na cel poza sąsiednim polem i liczyć atak z dalszego pola jak z Zaskoczenia.
- [x] Atut – Okrążenie (`content/atuty/szkoly-fechtunku/okrazenie.md`): zaznaczyć „Flankę” z położenia żetonów także na polach, które daje ta technika.
- [ ] Atut – Pętla (`content/atuty/szkoly-fechtunku/petla.md`): sprawdzić zasięg do celu Pętli przed nałożeniem Unieruchomienia.
- [x] Atut – Szkoła Dzika (`content/atuty/szkoly-fechtunku/szkola-dzika.md`): wpisać w pozycję „Szkoła Dzika” metry przebyte w tej turze (`metryTura`).
- [x] Atut – Szkoła Łasicy (`content/atuty/szkoly-fechtunku/szkola-lasicy.md`): na końcu tury sprawdzić, czy obok nie ma przeciwnika, i zaznaczać „Szkołę Łasicy” w oknie obrony.
- [x] Atut – Postawa Czapli (`content/atuty/szkoly-fechtunku/postawa-czapli.md`): po Przygotowaniu włączyć przełącznik sama i wyłączać go po Ruchu albo na początku następnej tury.
- [ ] Atut – Sprawność Bojowa: Język Ognia (`content/atuty/sprawnosc-bojowa-jezyk-ognia.md`): wyznaczyć linię strzału (`celeNaLinii`) i dać przycisk obrażeń z Więcej Prochu dla postaci na niej.
- [ ] Atut – Dotknięty Mgłą: Rogi (`content/atuty/dotkniety-mgla-rogi.md`): wpisać przebyte metry w okno ataku Rogami i dać „Nałóż: Powalenie” po 4 metrach.
- [ ] Atut – Niespodziewany wypad (`content/atuty/niespodziewany-wypad.md`): sprawdzić z przebytych metrów (co najmniej 2) warunek i zaznaczyć Zaskoczenie w oknie ataku.
- [x] Atut – Siła Mgły (`content/atuty/sila-mgly.md`): zaznaczać „Siłę Mgły”, gdy żeton stoi w obszarze Mgły na mapie.
- [x] Pancerz – Kaczątko (`content/pancerze/kaczatko.md`): liczyć Osaczenie i sąsiadów z położenia żetonów zgodnie z opisem tarczy.
- [x] Broń – Kosa (`content/bron/niezwykla/kosa.md`): zaznaczyć jako cele postacie na trzech polach przed atakującym.
- [ ] Broń – Garłacz (`content/bron/garlacz.md`): zaznaczyć jako cele postacie w stożku i nie dawać im Uniku ani Parowania.
- [ ] Broń – Błyskawica (`content/bron/artefakty/blyskawica.md`): wyznaczyć postacie na linii strzału (`celeNaLinii`) i dać przycisk „Zadaj” z 4 obrażeniami.
- [ ] Przedmiot – Trofeum z Dzika (`content/przedmioty/trofeum-z-dzika.md`): sprawdzić długość Szarży z przebytych metrów i obniżyć wymóg zgodnie z trofeum.
- [ ] Dzika magia – Uderzenie Fali (`content/dzika-magia/strach/uderzenie-fali.md`): zaznaczyć postacie w stożku jako cele ataku.
- [ ] Arkana – Jad Bazylisza (`content/arkana/projekcje-transformacji/jad-bazylisza.md`): zaznaczyć postacie w stożku Zionięcia jako cele i pilnować jednego użycia w turze.
- [x] Dzika magia – Osamotnienie (`content/dzika-magia/smutek/osamotnienie.md`): w oknie ataku nie liczyć Flanki ani Osaczenia dla postaci w obszarze Emanacji.
- [ ] Wiara – Litania Świętej Włóczni (`content/wiara/litanie-uswiecenia/litania-swietej-wloczni.md`): wybrać sama postacie na linii Włóczni jako cele.
- [ ] Bestia – Damokosz, cecha Daleki Zasięg (`content/bestiariusz/gady/damokosz.md`): ostrzec w oknie ataku, gdy cel stoi poza Dalekim Zasięgiem bestii.
- [ ] Bestia – Kolczeń Leśny, cecha Daleki Zasięg (`content/bestiariusz/gady/kolczen-lesny.md`): ostrzec w oknie ataku, gdy cel stoi poza zasięgiem z cechy Zasięg.
- [ ] Bestia – Stalownik, cecha Daleki Zasięg (`content/bestiariusz/gady/stalownik.md`): ostrzec w oknie ataku, gdy cel stoi poza zasięgiem z cechy Zasięg.
- [ ] Bestia – Turiańska Śmieszka, cecha Daleki Zasięg (`content/bestiariusz/gady/turianska-smieszka.md`): ostrzec w oknie ataku, gdy cel stoi poza zasięgiem z cechy Zasięg.
- [ ] Bestia – Złocień Królewski, cecha Daleki Zasięg (`content/bestiariusz/gady/zlocien-krolewski.md`): ostrzec w oknie ataku, gdy cel stoi poza zasięgiem z cechy Zasięg.
- [ ] Bestia – Żytnik, cecha Daleki Zasięg (`content/bestiariusz/gady/zytnik.md`): ostrzec w oknie ataku, gdy cel stoi poza zasięgiem z cechy Zasięg.
- [x] Bestia – Pantera, cecha Zaskakujący Skok (`content/bestiariusz/kotowate/pantera.md`): sprawdzić z położenia i przebytych metrów warunek Zaskakującego Skoku i zaznaczyć Zaskoczenie w oknie ataku.
- [x] Bestia – Wargin, cecha Zaskakujący Skok (`content/bestiariusz/kotowate/wargin.md`): sprawdzić warunek Zaskakującego Skoku i zaznaczyć Zaskoczenie w oknie ataku.
- [ ] Bestia – Wargin, cecha Zniknięcie (`content/bestiariusz/kotowate/wargin.md`): sprawdzić odległość do przeciwników przed testem Ukrywania przy Zniknięciu.
- [x] Bestia – Wilk, cecha Otoczenie (`content/bestiariusz/wilk.md`): zaznaczać Zaskoczenie, gdy cel otaczają wilki z watahy (`ileObok`).
- [ ] Bestia – Bazyliszek, cecha Stożek Jadu (`content/bestiariusz/odmience/bazyliszek.md`): zaznaczyć postacie w stożku jako cele i dać przycisk „Zadaj” z 2 obrażeniami.
- [x] Bestia – Brzeżyk Stróżujący, cecha Stróż (`content/bestiariusz/psowate/brzezyk-strozujacy.md`): w oknie obrony sojusznika stojącego obok bestii doliczać 1 punkt Obrony.
- [x] Receptura – Pył Węgielny (`content/receptury/pyly/pyl-wegielny.md`): przy ataku dystansowym na żeton w obszarze Pyłu (`zetonWObszarze`) zaznaczyć samo „Przeszkodę”.
- [x] Receptura – Zasłona Dymna (`content/receptury/pyly/zaslona-dymna.md`): przy ataku na żeton w obszarze albo z obszaru zaznaczyć karę samo.
- [x] Receptura – Flakon Oddechu (`content/receptury/pyly/flakon-oddechu.md`): przy Inkantacji w obszarze zaznaczyć karę w oknie zaklęcia samo.
- [x] Receptura – Pył z Czarnej Stali (`content/receptury/pyly/pyl-z-czarnej-stali.md`): przy Inkantacji w obszarze zaznaczyć premię w oknie zaklęcia samo.
#### 2.2 Stan celu i własny stan (A)

Warunki ze stanów na żetonach i znaczników Celowania. Część jest już w `WARUNKI_GDY` (`celPowalony`, `celUnieruchomiony`, `celKrwawi`, `celZaskoczony`, `celCelowanie`).

- [ ] Alchemik/Mazari, droga Rak, poziom 10 – Rozerwanie (Rozerwanie ) (`content/archetypy/alchemik/mazari.md`): odczytać poziom Unieruchomienia celu i dać przycisk „Zadaj” z obrażeniami równymi Sile, gdy warunek jest spełniony.
- [ ] Alchemik/Medyk Bojowy, poziom 7 – Analiza Bitewna (`content/archetypy/alchemik/medyk-bojowy.md`): zapamiętać, u kogo jest premia Analizy Bitewnej, i odznaczać ją u Medyka, dopóki sojusznik ją ma.
- [ ] Guślarz/Szeptun, poziom 7 – Krwawe Gusła (`content/archetypy/guslarz/szeptun.md`): po Gusłach dać przycisk „Zadaj” krwawiącym przeciwnikom (`celKrwawi`) z obrażeniami ich Krwawienia.
- [ ] Herold/Oprawca, poziom 3 – Pognębienie (`content/archetypy/herold/oprawca.md`): podsunąć Atak Okazyjny, gdy w zasięgu broni rusza się przeciwnik ze stanem Przerażenie.
- [ ] Łotr/Zabójca, poziom 5 – Ruchome Cienie (`content/archetypy/lotr/zabojca.md`): sprawdzić trzeci znacznik Celowania na przeciwniku (`celCelowanie`) i dopiero wtedy podsunąć „Wyjście z cienia”.
- [ ] Mag/Biali Magowie, poziom 9 – Zaczepienie w Znaku (`content/archetypy/mag/biali-magowie.md`): sprawdzić, czy oznaczony przeciwnik ma Świetlisty Znak, zanim „Nałóż” przeniesie na niego zaklęcie.
- [ ] Mag/Róża Cieni, poziom 2 – Potęga Manipulacji (`content/archetypy/mag/roza-cieni.md`): przy próbie wyzwolenia spod Zaklęcia Umysłu Róży podnieść sama Trudność o 2.
- [ ] Strzelec/Łowca, poziom 7 – Płynne ładowanie (`content/archetypy/strzelec/lowca.md`): sprawdzić liczbę znaczników Celowania na trafionym i dopiero wtedy pokazać „Płynne ładowanie”.
- [ ] Strzelec/Snajper, poziom 2 – Znak Śmierci (`content/archetypy/strzelec/snajper.md`): sprawdzić, czy przeciwnik jest Zaskoczony albo bez Reakcji, zanim pokaże „Znak Śmierci”.
- [ ] Strzelec/Strzelec Wyborowy, poziom 6 – Widzę was (`content/archetypy/strzelec/strzelec-wyborowy.md`): po Zasłonie (`zaslonaWRundzie`) zaznaczyć sąsiadujących przeciwników jako cele „Widzę was”.
- [ ] Strzelec/Strzelec Wyborowy, poziom 9 – Wybicie z rytmu (`content/archetypy/strzelec/strzelec-wyborowy.md`): gdy trafiony jest Oznaczony, dać na karcie ataku przycisk „Nałóż” z Wybiciem z rytmu.
- [ ] Władca Bestii/Sokolnik, poziom 6 – Wyrok (`content/archetypy/wladca-bestii/sokolnik.md`): po Przygotowaniu sprawdzić przeciwników w zasięgu z 3 znacznikami Celowania i podsunąć Atak Okazyjny.
- [ ] Władca Bestii/Żmijołap, poziom 10 – Pożarcie (`content/archetypy/wladca-bestii/zmijolap.md`): nie zdejmować Unieruchomienia po Kleszczach, gdy Żmijołap ma Pożarcie (klasa niepewna, może 2.4).
- [ ] Wojownik/Fechmistrz, poziom 7 – Atak i Obrona (`content/archetypy/wojownik/fechmistrz.md`): sprawdzić liczbę poziomów Celowania na trafionym i dopiero wtedy pokazać „Atak i Obrona”.
- [ ] Wojownik/Obrońca, poziom 1 – Obrona (`content/archetypy/wojownik/obronca.md`): sprawdzić, czy broniony sojusznik nie użył już reakcji obronnej w tej rundzie (pamięć walki sojusznika).
- [ ] Arkana – Kokon (`content/arkana/slowa-kontroli/kokon.md`): sprawdzić, czy wybrana postać ma 3 poziomy Unieruchomienia, i ostrzec, gdy nie ma.
- [ ] Wiara – Prowadzący do Celu (`content/wiara/blogoslawienstwa/prowadzacy-do-celu.md`): liczyć znaczniki Celowania z darmowego Celowania i pilnować limitu z Wzmocnień.
- [ ] Wiara – Litania Świętego Ognia (`content/wiara/litanie-klatwy/litania-swietego-ognia.md`): dać przycisk „Zadaj” dotkniętym z obrażeniami równymi ich poziomowi Podpalenia.
- [ ] Wiara – Litania Palącego Wrogów (`content/wiara/litanie-uswiecenia/litania-palacego-wrogow.md`): w oknie ataku dotkniętego doliczyć obrażenia równe poziomowi Podpalenia celu.
- [ ] Bestia – Hiena, cecha Rozszarpanie (`content/bestiariusz/psowate/hiena.md`): wpisać w „Nałóż” poziom Krwawienia z opisu i sprawdzić warunek Rozszarpania na stanie celu.
- [ ] Bestia – Warg, cecha Rozszarpanie (`content/bestiariusz/psowate/warg.md`): wpisać w „Nałóż” poziom Krwawienia z opisu i sprawdzić warunek Rozszarpania na stanie celu.
- [ ] Bestia – Wilk Alfa, cecha Rozszarpanie (`content/bestiariusz/psowate/wilk-alfa.md`): przy ponownym Rozszarpaniu podnosić poziom Krwawienia celu (do 3) zamiast nakładać poziom 1.
- [ ] Bestia – Wilk, cecha Rozszarpanie (`content/bestiariusz/wilk.md`): przy ponownym Rozszarpaniu podnosić poziom Krwawienia celu (do 3) zamiast nakładać poziom 1.
- [ ] Bestia – Strzyga, cecha Trzecie Oko (`content/bestiariusz/ptaki/strzyga.md`): gdy atakujący nie ma Celowania na Strzydze, dać mu przycisk testu Hartu i odjąć Akcję przy porażce.
- [ ] Przedmiot – Trofeum z Rysia (`content/przedmioty/trofeum-z-rysia.md`): liczyć znaczniki z Trofeum na początku walki i ukryć przycisk po trzecim.
- [ ] Broń – Srebrny Księżyc (`content/bron/artefakty/srebrny-ksiezyc.md`): gdy cel się Zasłania (`zaslona` celu), zaznaczyć w oknie ataku obronę jak Zaskoczonego.
- [ ] Atut – Bezpieczny Splot (`content/atuty/bezpieczny-splot.md`): sprawdzić, czy wybrana postać jest oplatana, zanim „Nałóż” doda jej premię.
- [ ] Atut – Pomocne Przeczucie (`content/atuty/pomocne-przeczucie.md`): sprawdzić, czy sojusznik jest oplatany, zanim „Nałóż” doda mu kości.
- [ ] Atut – Gawędziarz (`content/atuty/gawedziarz.md`): zaznaczać „Gawędziarza” w teście Blefu, gdy postać ma pełny poziom Zatrucia.
- [ ] Atut – Nagły Atak (`content/atuty/szkoly-fechtunku/nagly-atak.md`): zaznaczyć Zaskoczenie w oknie Ataku Okazyjnego z tej techniki, bez nakładania stanu na żeton (klasa niepewna, może 2.4).
- [ ] Atut – Rozwiązanie (`content/atuty/szkoly-fechtunku/rozwiazanie.md`): zaznaczyć Zaskoczenie w oknie ataku na Unieruchomionego przeciwnika (`celUnieruchomiony`).
- [ ] Atut – Sowia Pułapka (`content/atuty/szkoly-fechtunku/sowia-pulapka.md`): zaznaczyć Zaskoczenie w oknie ataku, gdy warunek techniki jest spełniony (klasa niepewna, może 2.4).
- [ ] Atut – Taniec Śmierci (`content/atuty/szkoly-fechtunku/taniec-smierci.md`): po „Tańcu Śmierci” zaznaczyć Zaskoczenie w oknie następnego ataku (klasa niepewna, może 2.4).
#### 2.3 Wynik ataku: trafienie, chybienie, zranienie (A)

Karta ataku zna wynik. Na niej system ma dać przycisk „Nałóż” albo „Zadaj” albo podsunąć reakcję.

- [ ] Alchemik/Mazari, droga Żaba, poziom 7 – Żabie Wycofanie (`content/archetypy/alchemik/mazari.md`): gdy atak na Mazari po Żabim Skoku dotarł do obrony, pokazać na karcie ataku przycisk „Oplucie”.
- [ ] Guślarz/Charakternik, poziom 1 – Przeklęty Dotyk (Przeklęty Dotyk ) (`content/archetypy/guslarz/charakternik.md`): na karcie ataku Przeklętego Dotyku dać przycisk „Nałóż” z efektem wybranego Wezwania i Wzmocnieniami z Przebić.
- [ ] Herold/Oprawca, poziom 1 – Wyzwanie (`content/archetypy/herold/oprawca.md`): pokazać „Wyzwanie” na karcie ataku po trafieniu, zamiast zostawiać je na liście reakcji.
- [ ] Herold/Prowokator, poziom 3 – Karniak (`content/archetypy/herold/prowokator.md`): gdy przeciwnik pod wpływem Okrzyku Prowokatora chybi, pokazać na karcie jego ataku przycisk Ataku Okazyjnego.
- [ ] Herold/Prowokator, poziom 10 – Drwina (`content/archetypy/herold/prowokator.md`): gdy atak na Prowokatora chybi, pokazać na karcie przycisk „Drwina”.
- [ ] Herold/Wichrzyciel, poziom 3 – Szansa (`content/archetypy/herold/wichrzyciel.md`): gdy sojusznik trafi przeciwnika, pokazać na karcie jego ataku przycisk Ataku Okazyjnego Wichrzyciela.
- [ ] Kapłan/Kapelan, poziom 5 – Nałożenie Dłoni (`content/archetypy/kaplan/kapelan.md`): wpisać „Ile razy” z sukcesów testu Magii (podzielonych przez 3) i liczyć Nałożenie Dłoni jako Inkantację dla Koncentracji.
- [ ] Łotr/Rzezimieszek, poziom 3 – Okazja (`content/archetypy/lotr/rzezimieszek.md`): sprawdzić warunek Okazji na karcie ataku i pokazać tam przycisk Ataku Okazyjnego.
- [ ] Łotr/Zabójca, poziom 4 – Wyczucie Momentu (`content/archetypy/lotr/zabojca.md`): gdy atak na Zabójcę chybi, dać na karcie ataku przycisk „Nałóż: Odsłonięcie” na atakującego.
- [ ] Mag/Brązowi Magowie, poziom 9 – Powrót do zdrowia (`content/archetypy/mag/brazowi-magowie.md`): po Zamknięciu zliczyć Przebicia z karty testu i dać przycisk leczenia o tę liczbę.
- [ ] Władca Bestii/Asan, poziom 1 – Tratowanie (`content/archetypy/wladca-bestii/asan.md`): przy Tratowaniu rzucić testy Obrony przeciwników i dać przycisk „Zadaj” z Przebiciami.
- [ ] Władca Bestii/Asan, poziom 6 – Z dwóch nóg (`content/archetypy/wladca-bestii/asan.md`): przy drugim trafieniu tego samego przeciwnika w turze dać przycisk „Nałóż” ze stanem (czat już to wykrywa).
- [ ] Władca Bestii/Asan, poziom 9 – Rozgniatanie (`content/archetypy/wladca-bestii/asan.md`): po trafieniu z Rozgniatania dać na karcie przycisk „Nałóż: Powalenie”.
- [ ] Władca Bestii/Pan Kotów, poziom 8 – Przygotowane Natarcie (`content/archetypy/wladca-bestii/pan-kotow.md`): sprawdzić, czy towarzysz trafił przeciwnika, zanim pokaże przycisk „Natarcie”.
- [ ] Władca Bestii/Psubrat, poziom 5 – Rozszarpanie (`content/archetypy/wladca-bestii/psubrat.md`): po trafieniu z Rozszarpania dać na karcie przycisk „Nałóż: Krwawienie”.
- [ ] Władca Bestii/Treser, poziom 4 – Okazja (Okazja!) (`content/archetypy/wladca-bestii/treser.md`): sprawdzić warunek „Okazji!” z wyniku ataku i podsunąć przycisk.
- [ ] Władca Bestii/Żmijołap, poziom 5 – Duszenie / Ugryzienie (Ugryzienie) (`content/archetypy/wladca-bestii/zmijolap.md`): na karcie Duszenia i Ugryzienia dać przycisk „Zadaj” z obrażeniami.
- [ ] Bestia – Kikimora, cecha Trucizna Kikimory (`content/bestiariusz/robactwo/kikimora.md`): gdy atak zranił cel, dać na karcie przycisk „Zadaj” z 2 Obrażeniami Fizycznymi.
- [ ] Bestia – Dorosła Kikimora, cecha Trucizna Kikimory (`content/bestiariusz/robactwo/dorosla-kikimora.md`): gdy atak zranił cel, dać na karcie przycisk „Zadaj” z 2 Obrażeniami Fizycznymi.
- [ ] Bestia – Królowa Kikimor, cecha Trucizna Kikimory (`content/bestiariusz/robactwo/krolowa-kikimor.md`): gdy atak zranił cel, dać na karcie przycisk „Nałóż” z 2 Zatruciami.
- [ ] Dzika magia – Płomienny Zamach (`content/dzika-magia/gniew/plomienny-zamach.md`): po trafieniu Atakiem Okazyjnym z tym efektem dać przycisk „Nałóż: Podpalenie” z poziomem z Wzmocnień.
- [ ] Dzika magia – Grzmot (`content/dzika-magia/smutek/grzmot.md`): gdy Atak Okazyjny z tym efektem zada co najmniej 5 obrażeń Ogłuszających, dać przycisk „Nałóż: Oszołomienie”.
- [ ] Wiara – Święty Młot (`content/wiara/blogoslawienstwa/swiety-mlot.md`): gdy trafienie z tym efektem zada co najmniej 4 obrażenia, dać przycisk „Nałóż: Oszołomienie”.
- [ ] Wiara – Litania Łamacza Światów (`content/wiara/litanie-uswiecenia/litania-lamacza-swiatow.md`): do końca rundy dawać na karcie trafienia dotkniętych przycisk „Nałóż: Powalenie”.
- [ ] Wiara – Litania Nieuniknionego Ognia (`content/wiara/litanie-uswiecenia/litania-nieuniknionego-ognia.md`): po nietrafionym ataku dotkniętego dać przycisk „Nałóż: Podpalenie” do następnej rundy.
- [ ] Wiara – Litania Walki z Olbrzymami (`content/wiara/litanie-uswiecenia/litania-walki-z-olbrzymami.md`): po chybionym ataku na dotkniętego pokazać na karcie przycisk jego darmowego Ataku Okazyjnego.
- [ ] Wiara – Litania Nieudolnych (`content/wiara/litanie-klatwy/litania-nieudolnych.md`): po nietrafionym ataku dotkniętego pokazać na karcie przycisk Ataku Okazyjnego dla jego przeciwnika.
- [ ] Wiara – Litania Wypalonej Ziemi (`content/wiara/litanie-klatwy/litania-wypalonej-ziemi.md`): po trafieniu dotkniętego Obrażeniami Fizycznymi dać przycisk „Nałóż” z punktami Zatrucia.
- [ ] Broń – Kietlicz (`content/bron/artefakty/kietlicz.md`): doliczać sama 2 obrażenia za każde Przebicie przy ataku Kietliczem.
- [ ] Broń – Kopia (`content/bron/kopia.md`): po trafieniu kopią rzucić k6 i przy 1 albo 2 oznaczyć kopię jako złamaną.
- [ ] Kawalerzysta/Elear, poziom 2 – Kopiejnik (`content/archetypy/kawalerzysta/elear.md`): po ataku kopią rzucić k6 i przy 1 albo 2 oznaczyć kopię jako złamaną.
- [ ] Okrzyk – Tam! (`content/okrzyki/tam.md`): pozwolić „Nałóż” także przy zerze sukcesów, skoro zasady nie każą tu rzucać.
- [ ] Atut – Bezpośrednie Trafienie (`content/atuty/bezposrednie-trafienie.md`): gdy preparat trafi cel, w który celowano, dać przycisk „Zadaj” z 1 obrażeniem Ogłuszającym.
#### 2.4 Warunki i liczniki z zapisanych już zdarzeń (A)

Pamięć walki już te zdarzenia zapisuje (`atak`, `przygotowanie`, `zaslona`, `uzycie:ruch`, `okrzyk`, `akcja:<nazwa>`), a brakuje tylko warunku w `WARUNKI_GDY` albo licznika w `LICZNIKI_ZDARZEN` i podpięcia go do zdolności.

- [ ] Łotr/Zbir, poziom 5 – Grad Ciosów (`content/archetypy/lotr/zbir.md`): pokazywać „Grad Ciosów” tylko po Brudnych Sztuczkach w tej rundzie (`brudneSztuczkiWRundzie`).
- [ ] Władca Bestii/Mistrz Stada, poziom 8 – Kontratak (`content/archetypy/wladca-bestii/mistrz-stada.md`): pokazywać przycisk Kontrataku tylko po Przygotowaniu w tej rundzie (`przygotowanieWRundzie`).
- [ ] Alchemik/Mazari, droga Salamandra, poziom 7 – Marsz Ognia (`content/archetypy/alchemik/mazari.md`): liczyć z drogi żetonu przeciwników, obok których Mazari przeszedł, i zaznaczyć ich jako cele natarcia Oliwą.
- [ ] Alchemik/Mazari, droga Sokół, poziom 3 – Szybowanie (`content/archetypy/alchemik/mazari.md`): pokazywać „Szybowanie” dopiero po drugim ataku dystansowym w turze (`atakTura`).
- [ ] Alchemik/Mazari, droga Tygrys, poziom 7 – Krwawy Zew (`content/archetypy/alchemik/mazari.md`): liczyć Krwawe Skoki na różnych przeciwnikach w turze (`trafieniPrzeciwnicyTura`) i zaznaczać koszt przy trzecim.
- [ ] Alchemik/Mazari, droga Żmija, poziom 5 – Moment Słabości (`content/archetypy/alchemik/mazari.md`): sprawdzać warunek „Momentu Słabości” z pamięci walki i pokazywać przycisk tylko wtedy.
- [ ] Alchemik/Mazari, droga Żółw, poziom 7 – Żółwie Tępo (`content/archetypy/alchemik/mazari.md`): pokazywać „Żółwie Tępo” tylko w turze bez akcji Ruchu (`ruchWlasnaTura` równe 0).
- [ ] Alchemik/Mazari, droga Żmija, poziom 3 – Atak Żmii (`content/archetypy/alchemik/mazari.md`): pokazywać „Atak Żmii” przy Ataku z Zaskoczenia i raz na turę z `zdarzenieUzycia`.
- [ ] Alchemik/Mazari, droga Motyl, poziom 3 – Prószenie (Prószenie ) (`content/archetypy/alchemik/mazari.md`): liczyć Prószenia (`uzycie:proszenie`) i co czwarte odejmować sama Ilość Pyłu.
- [ ] Alchemik/Medyk Bojowy, poziom 2 – Bieg Medyka (`content/archetypy/alchemik/medyk-bojowy.md`): pokazywać „Bieg Medyka” tylko w turze z akcją Ruchu (`ruchTura`).
- [ ] Archetyp Alchemik, poziom 7 – Wycofanie (`content/archetypy/alchemik/_archetyp.md`): pokazywać „Wycofanie” tylko po użyciu Preparatu w tej turze.
- [ ] Archetyp Alchemik, poziom 8 – Ofensywna Analiza (`content/archetypy/alchemik/_archetyp.md`): dodawać kości „Ofensywnej Analizy” za każde Przygotowanie w tej turze, nie tylko za pierwsze.
- [ ] Herold/Minstrel, poziom 3 – Wolność Artystyczna (`content/archetypy/herold/minstrel.md`): sprawdzać z pamięci walki, czy Okrzyk jest inny niż poprzedni (`okrzyk:<nazwa>`).
- [ ] Herold/Minstrel, poziom 9 – Improwizacja (`content/archetypy/herold/minstrel.md`): liczyć różne Okrzyki od początku rundy, nie tylko w bieżącej turze (`inneOkrzykiTura` za rundę).
- [ ] Herold/Prowokator, poziom 4 – Rozegranie (`content/archetypy/herold/prowokator.md`): wpisywać liczbę Okrzyków na atakującym (`twojeOkrzykiNaCelu`) we wszystkich oknach obrony, nie tylko z karty ataku.
- [ ] Herold/Prowokator, poziom 8 – Tu jestem (`content/archetypy/herold/prowokator.md`): sprawdzać, czy użyto już dwóch Okrzyków w turze, zanim pokaże „Tu jestem”.
- [ ] Herold/Wichrzyciel, poziom 8 – Połączenie (`content/archetypy/herold/wichrzyciel.md`): sprawdzać z pamięci walki, czy Okrzyk dotknął co najmniej dwóch celów, i dać przycisk przeniesienia efektu.
- [ ] Archetyp Kawalerzysta, poziom 1 – Szybkie sterowanie (`content/archetypy/kawalerzysta/_archetyp.md`): pilnować limitu „raz na turę” dla Szybkiego sterowania z `zdarzenieUzycia`.
- [ ] Łotr/Rzezimieszek, poziom 2 – Miraż (`content/archetypy/lotr/rzezimieszek.md`): pokazywać przycisk Mirażu na karcie po Przemknięciu (`akcja:przemkniecie`).
- [ ] Mag/Biali Magowie, poziom 6 – Świetlisty Znak (Świetlisty Znak ) (`content/archetypy/mag/biali-magowie.md`): po „Świetlistym Znaku” w tej turze zaznaczać pozycję w oknie następnej Inkantacji.
- [ ] Mag/Brązowi Magowie, poziom 7 – Zwierzęca Gotowość (`content/archetypy/mag/brazowi-magowie.md`): zapisywać zdarzenie z tej zdolności jako `przygotowanie`.
- [ ] Mag/Granatowi Magowie, poziom 7 – Odrzucenie (`content/archetypy/mag/granatowi-magowie.md`): po Przygotowaniu podsunąć Pchnięcie na wszystkie postacie wokół (`ileObok`).
- [ ] Mag/Szarzy Magowie, poziom 10 – Nieustające Omamy (`content/archetypy/mag/szarzy-magowie.md`): zapisywać zdarzenie z tej zdolności jako `przygotowanie`.
- [ ] Strzelec/Stalomiot, poziom 5 – Mordercze Tempo (`content/archetypy/strzelec/stalomiot.md`): pilnować warunku „Morderczego Tempa” z liczby ataków w turze (`atakTura`).
- [ ] Strzelec/Strzelec Wyborowy, poziom 3 – Zasiek (`content/archetypy/strzelec/strzelec-wyborowy.md`): na początku tury sprawdzić, czy w poprzedniej turze nie było akcji Ruchu, i dopiero wtedy pokazać „Zasiek”.
- [ ] Władca Bestii/Asan, poziom 3 – Wyczucie Sterowania (`content/archetypy/wladca-bestii/asan.md`): zaznaczać „Wyczucie Sterowania”, gdy w tej turze była reakcja Sterowania (`akcja:sterowanie`).
- [ ] Wojownik/Fechmistrz, poziom 2 – Szermiercze Skupienie (`content/archetypy/wojownik/fechmistrz.md`): pokazywać „Szermiercze Skupienie” tylko po Przygotowaniu (`poPrzygotowaniu`) przy prowokującym przeciwniku.
- [ ] Kawalerzysta/Turak, poziom 4 – Turacka Zasłona (`content/archetypy/kawalerzysta/turak.md`): sprawdzać warunek Turackiej Zasłony z pamięci walki i zdejmować premię zgodnie z opisem.
- [ ] Atut – Czekota: Wymach (`content/atuty/czekota-wymach.md`): po Pchnięciu w tej turze (`akcja:pchniecie`) nie ostrzegać o celu najwyżej 1 m poza zasięgiem.
- [ ] Atut – Droga Łańcucha (`content/atuty/droga-lancucha.md`): po Pchnięciu w tej turze nie ostrzegać o celu najwyżej 1 m poza zasięgiem broni rzemieniowej.
- [ ] Atut – Halabardnicze Pchnięcie (`content/atuty/halabardnicze-pchniecie.md`): po Pchnięciu w tej turze nie ostrzegać o celu najwyżej 1 m poza zasięgiem.
- [ ] Atut – Kolczasta Ściana (`content/atuty/kolczasta-sciana.md`): po Zasłonie z Pawężą i Włócznią (`zaslonaWRundzie`) zaznaczać premię w następnym ataku.
- [ ] Atut – Sprawność Bojowa: Długie Pchnięcie (`content/atuty/sprawnosc-bojowa-dlugie-pchniecie.md`): po Pchnięciu w tej turze nie ostrzegać o celu najwyżej 1 m poza zasięgiem.
- [ ] Atut – Magiczne Celowanie (`content/atuty/magiczne-celowanie.md`): zaznaczać pozycję, gdy w tej turze położono dwa znaczniki Celowania (`akcja:celowanie` liczone w turze).
- [ ] Atut – Ślizg (`content/atuty/szkoly-fechtunku/slizg.md`): liczyć ataki w turze (`atakTura`) i pokazywać przycisk Ślizgu tylko przy spełnionym warunku.
- [ ] Atut – Napędzony Szałem (`content/atuty/napedzony-szalem.md`): sprawdzać, czy w Szale postać zaatakowała w tej turze (`atakTura`), zanim zaznaczy pozycję.
- [ ] Broń – Klucznik (`content/bron/artefakty/klucznik.md`): przy Potężnym Ataku Klucznikiem dodawać kość Celowania i obniżać Pancerz celu o 1.
- [ ] Arkana – Pajęcze Odnóża (`content/arkana/projekcje-transformacji/pajecze-odnoza.md`): liczyć ataki z darmowego ataku w turze i pilnować limitu z Wzmocnień.
- [ ] Wiara – Litania Świętej Krucjaty (`content/wiara/litanie-uswiecenia/litania-swietej-krucjaty.md`): liczyć przebyte metry w turze (`metryTura`) i wpisywać premię do Obrony i Ataku.
- [ ] Wiara – Litania Nadchodzącego Gniewu (`content/wiara/litanie-uswiecenia/litania-nadchodzacego-gniewu.md`): po Szarży w tej turze pokazać dotkniętym przycisk Ataku Okazyjnego.
- [ ] Receptura – Redest (`content/receptury/mikstury/redest.md`): na końcu tury bez ruchu (`ruchWlasnaTura` równe 0) dać przycisk „Nałóż: Rozkojarzenie”.
- [ ] Plemię – Beregowie, Gniew Morza (`content/plemiona/beregowie.md`): pokazywać „Gniew Morza” tylko w pierwszej turze walki, nakładać Szał sam i zdejmować go po rundzie bez ataku (`atakRunda`).
- [ ] Plemię – Rzeczniacy, Gniew Morza (`content/plemiona/rzeczniacy.md`): to samo co u Beregów: pierwsza tura walki, Szał nałożony sam i zdjęty po rundzie bez ataku.
- [ ] Plemię – Rzeczniacy, Najwierniejsi (Smołycz) (`content/plemiona/rzeczniacy.md`): liczyć użycia „Najwierniejszych” w walce i wpisywać je w okno Hartu, pilnując limitu raz na rundę.
- [ ] Plemię – Smołycze, Cecha – Najwierniejsi (`content/plemiona/smolycze.md`): liczyć udane uniknięcia Przypadłości w walce i wpisywać je w okno Hartu, pilnując limitu raz na rundę.
#### 2.5 Ekwipunek, karta postaci i pierwsza tura walki (A)

Warunek wynika z założonej broni, rodzaju broni, posiadanych przedmiotów, Mocy na karcie albo numeru tury w walce.

- [ ] Alchemik/Saper, poziom 3 – Więcej Prochu (`content/archetypy/alchemik/saper.md`): przy Broni Palnej po „Więcej Prochu” zaznaczać tę samą pozycję (+2 obrażenia) co przy Petardzie.
- [ ] Alchemik/Piroman, poziom 2 – Podpalenie (`content/archetypy/alchemik/piroman.md`): sprawdzić, czy Oliwa jest w dłoni (założona w Ekwipunku), i ostrzec, gdy nie jest.
- [ ] Alchemik/Mazari, droga Rak, poziom 1 – Tatuaż (`content/archetypy/alchemik/mazari.md`): zaznaczać „pod działaniem maści” samo, gdy na postaci trwa efekt maści.
- [ ] Alchemik/Mazari, droga Tygrys, poziom 3 – Pazury (Potężny Atak) (`content/archetypy/alchemik/mazari.md`): pokazywać pozycję Potężnego Ataku z Pazurów tylko przy ataku wręcz.
- [ ] Czarownik/Dziki Mag, poziom 2 – Przeładowanie Mocą (`content/archetypy/czarownik/dziki-mag.md`): policzyć emocje, które mają Moc, i dopisać tyle metrów do ruchu w czacie.
- [ ] Czarownik/Mnich, poziom 2 – Radosna Pomoc (`content/archetypy/czarownik/mnich.md`): przy Radosnej Pomocy odjąć sama 1 punkt Mocy Radości.
- [ ] Czarownik/Mnich, poziom 4 – Oczyszczenie (Radosna Pomoc) (`content/archetypy/czarownik/mnich.md`): przy Oczyszczeniu odjąć sama 2 punkty Mocy Radości i dać przycisk zdjęcia przypadłości.
- [ ] Czarownik/Mnich, poziom 6 – Uzdrowienie (Uzdrowienie ) (`content/archetypy/czarownik/mnich.md`): wpisać w „Ile razy” rozładowane punkty Radości i odjąć je z Mocy sama.
- [ ] Herold/Dowódca, poziom 3 – Dowodzenie Polowe (`content/archetypy/herold/dowodca.md`): sprawdzić z trackera walki, czy trwa tura sojusznika, zanim pokaże „Dowodzenie Polowe”.
- [ ] Archetyp Herold, poziom 4 – Okrzyk Obronny (`content/archetypy/herold/_archetyp.md`): po drugim Okrzyku w turze podnieść Okrzyk Obronny do 2 sama, a przy Okrzyku w cudzej turze ustawić czas do końca następnej tury.
- [ ] Mag/Biali Magowie, poziom 2 – Zaczepienie w sobie (`content/archetypy/mag/biali-magowie.md`): pokazywać Inkantację w reakcji przy słowie Na Siebie tylko postaci z tą zdolnością.
- [ ] Mag/Brązowi Magowie, poziom 5 – Nieustająca Przemiana (`content/archetypy/mag/brazowi-magowie.md`): pokazywać Inkantację w reakcji przy słowie Transformacji tylko postaci z tą zdolnością.
- [ ] Mag/Brązowi Magowie, poziom 8 – Znajomość Kształtów (`content/archetypy/mag/brazowi-magowie.md`): przy Kształcie Bestii porównać poziom bestii z poziomem zdolności i ostrzec.
- [ ] Archetyp Mag, poziom 5 – Szybki Prefiks (`content/archetypy/mag/_archetyp.md`): pokazywać Inkantację w reakcji przy Wolnym Słowie tylko postaci z tą zdolnością.
- [ ] Władca Bestii/Mistrz Stada, poziom 1 – Więź Stada (`content/archetypy/wladca-bestii/mistrz-stada.md`): sprawdzić liczbę towarzyszy w ramce z limitem z Intuicji i ostrzec przy przekroczeniu.
- [ ] Archetyp Wojownik, poziom 1 – Zawsze przygotowany (`content/archetypy/wojownik/_archetyp.md`): pokazywać „Zawsze przygotowany” tylko w pierwszej turze walki albo przy akcji Zaskoczenia.
- [ ] Atut – Sfora (`content/atuty/sfora.md`): sprawdzić liczbę i Trudność towarzyszy w ramce z limitem z Intuicji i ostrzec przy przekroczeniu.
- [ ] Atut – Niekontrolowany Szał (`content/atuty/niekontrolowany-szal.md`): od trzeciej tury walki traktować Gniew Morza jak zwykły Szał bez ręcznej zmiany.
- [ ] Atut – Paraliż Bojowy (`content/atuty/paraliz-bojowy.md`): na początku walki nałożyć sama Unieruchomienie z Siłą 3.
- [ ] Atut – Potężne Cięcie (`content/atuty/szkoly-fechtunku/potezne-ciecie.md`): pokazywać Potężny Atak z tej techniki tylko przy założonej Szabli.
- [ ] Atut – Szkoła Młyna (`content/atuty/szkoly-fechtunku/szkola-mlyna.md`): dodać Puklerz jako broń do ataku i zostawić pozycję „Szermiercza” przy Puklerzu.
- [ ] Atut – Tatuaż Mazari: Rak (`content/atuty/tatuaz-mazari-rak.md`): zaznaczać „pod działaniem maści” samo, gdy na postaci trwa efekt maści.
- [ ] Atut – Kołowrót (`content/atuty/szkoly-fechtunku/kolowrot.md`): sprawdzić, czy w tej turze był atak Szablą i Puklerzem, zanim pokaże „Kołowrót”.
- [ ] Atut – Żelazne Skrzydła (`content/atuty/szkoly-fechtunku/zelazne-skrzydla.md`): wpisywać 2 albo 3 kości z rodzaju założonego Pancerza (Średni albo Ciężki).
- [ ] Atut – Tylko Włócznia (`content/atuty/szkoly-fechtunku/tylko-wlocznia.md`): po Pchnięciu z tej techniki nie ostrzegać o celu najwyżej 1 m poza zasięgiem włóczni.
- [ ] Atut – Czysty Umysł (`content/atuty/czysty-umysl.md`): zaznaczać „bez skupionej Emocji” samo, gdy żadna emocja nie jest skupiona w sekcji Dzika Magia.
- [ ] Atut – Wychowanek Akademii: Akademia Salamandry w Wyskrze (`content/atuty/wychowanek-akademii-akademia-salamandry-w-wyskrze.md`): dodawać 1 turę do czasu palenia oliw (`czasOliwy` w `CELE_OBSZAROW`).
- [ ] Atut – Specjalizacja w Tarczy (`content/atuty/specjalizacja-w-tarczy.md`): odejmować Ciężar tarczy sama, gdy tarcza jest w Ekwipunku, także przy kilku tarczach.
- [ ] Atut – Specjalizacja w Broni: Dwuręczna (`content/atuty/specjalizacja-w-broni-dwureczna.md`): pokazywać Potężny Atak tylko przy broni, która go sama nie daje.
- [ ] Broń – Biała Harfa (`content/bron/artefakty/biala-harfa.md`): sprawdzać wymaganą Siłę 4 przy założeniu Białego Łuku i ostrzec, gdy jest za mała.
- [ ] Broń – Biały Łuk (`content/bron/artefakty/bialy-luk.md`): sprawdzać wymaganą Siłę 4 przy założeniu Białego Łuku i ostrzec, gdy jest za mała.
- [ ] Broń – Błyskawica (`content/bron/artefakty/blyskawica.md`): sprawdzać wymaganą Siłę 4 przy założeniu Białego Łuku i ostrzec, gdy jest za mała.
- [ ] Broń – Dwugłos (`content/bron/artefakty/dwuglos.md`): liczyć podwójny strzał: dodatkowe Przeładowanie i drugie 4 obrażenia przy trafieniu.
- [ ] Broń – Klucznik (`content/bron/artefakty/klucznik.md`): sprawdzać wymaganą Siłę 4 przy założeniu Białego Łuku i ostrzec, gdy jest za mała.
- [ ] Broń – Srebrny Księżyc (`content/bron/artefakty/srebrny-ksiezyc.md`): sprawdzać wymaganą Siłę 4 przy założeniu Białego Łuku i ostrzec, gdy jest za mała.
- [ ] Broń – Stróżyciel (`content/bron/artefakty/strozyciel.md`): doliczać punkt Parowania, Obronę sojusznika i dłuższe działanie Parowania przy założonym Stróżycielu.
- [ ] Broń – Kieł (`content/bron/niezwykla/kiel.md`): przy nakładaniu trucizny bronią Kieł doliczać sama dodatkową dawkę.
- [ ] Broń – Skalpel (`content/bron/niezwykla/skalpel.md`): dodawać 1 kość do testu Medycyny, gdy Skalpel jest w Ekwipunku.
- [ ] Broń – Wąsata (`content/bron/niezwykla/wasata.md`): dodawać 1 kość do Parowania przy założonej Wąsatej.
- [ ] Broń – Karabela (`content/bron/niezwykla/karabela.md`): doliczać punkt Splendoru, dopóki Karabela jest w Ekwipunku.
- [ ] Wiara – Litania Słusznej Odpowiedzi (`content/wiara/litanie-uswiecenia/litania-slusznej-odpowiedzi.md`): wpisywać w okno ataku dotkniętych wartość Obrony z premią z Zasłony.
- [ ] Wiara – Pierwszy i Ostatni (`content/wiara/przeklenstwa/pierwszy-i-ostatni.md`): obniżać wynik Inicjatywy celu w trackerze walki przyciskiem z karty Wezwania.

#### 2.6 Limity rozwoju na karcie (A)

Przy darmowym podniesieniu umiejętności i przy Treningu karta ma sama sprawdzić limit z poziomu atrybutu albo dostępne PD. Te same pozycje w każdym archetypie, więc jedna zmiana w kodzie obsłuży całą partię.

- [x] Archetyp Czarownik, poziom 3 – Wzrost Mocy (`content/archetypy/czarownik/_archetyp.md`): przy „Podnieś” sprawdzić limit z poziomu atrybutu i zablokować przycisk albo ostrzec. Zrobione: przycisk „Podnieś” ma znak ostrzeżenia, gdy podniesienie przekroczy 2 × atrybut, a po kliknięciu karta ostrzega i podnosi; nowa notatka „W Foundry”.
- [x] Archetyp Czarownik, poziom 6 – Wzrost Mocy (`content/archetypy/czarownik/_archetyp.md`): to samo sprawdzenie limitu z poziomu atrybutu. Zrobione: przycisk „Podnieś” ma znak ostrzeżenia, gdy podniesienie przekroczy 2 × atrybut, a po kliknięciu karta ostrzega i podnosi; nowa notatka „W Foundry”.
- [x] Archetyp Czarownik, poziom 9 – Wzrost Mocy (`content/archetypy/czarownik/_archetyp.md`): to samo sprawdzenie limitu z poziomu atrybutu. Zrobione: przycisk „Podnieś” ma znak ostrzeżenia, gdy podniesienie przekroczy 2 × atrybut, a po kliknięciu karta ostrzega i podnosi; nowa notatka „W Foundry”.
- [x] Archetyp Guślarz, poziom 3 – Wzrost Mocy (`content/archetypy/guslarz/_archetyp.md`): to samo sprawdzenie limitu z poziomu atrybutu. Zrobione: przycisk „Podnieś” ma znak ostrzeżenia, gdy podniesienie przekroczy 2 × atrybut, a po kliknięciu karta ostrzega i podnosi; nowa notatka „W Foundry”.
- [x] Archetyp Guślarz, poziom 6 – Wzrost Mocy (`content/archetypy/guslarz/_archetyp.md`): to samo sprawdzenie limitu z poziomu atrybutu. Zrobione: przycisk „Podnieś” ma znak ostrzeżenia, gdy podniesienie przekroczy 2 × atrybut, a po kliknięciu karta ostrzega i podnosi; nowa notatka „W Foundry”.
- [x] Archetyp Guślarz, poziom 9 – Wzrost Mocy (`content/archetypy/guslarz/_archetyp.md`): to samo sprawdzenie limitu z poziomu atrybutu. Zrobione: przycisk „Podnieś” ma znak ostrzeżenia, gdy podniesienie przekroczy 2 × atrybut, a po kliknięciu karta ostrzega i podnosi; nowa notatka „W Foundry”.
- [x] Archetyp Herold, poziom 3 – Wzrost Mocy (`content/archetypy/herold/_archetyp.md`): to samo sprawdzenie limitu z poziomu atrybutu dla wybranej umiejętności. Zrobione: przycisk „Podnieś” ma znak ostrzeżenia, gdy podniesienie przekroczy 2 × atrybut, a po kliknięciu karta ostrzega i podnosi; nowa notatka „W Foundry”.
- [x] Archetyp Herold, poziom 6 – Wzrost Mocy (`content/archetypy/herold/_archetyp.md`): to samo sprawdzenie limitu z poziomu atrybutu dla wybranej umiejętności. Zrobione: przycisk „Podnieś” ma znak ostrzeżenia, gdy podniesienie przekroczy 2 × atrybut, a po kliknięciu karta ostrzega i podnosi; nowa notatka „W Foundry”.
- [x] Archetyp Herold, poziom 9 – Wzrost Mocy (`content/archetypy/herold/_archetyp.md`): to samo sprawdzenie limitu z poziomu atrybutu dla wybranej umiejętności. Zrobione: przycisk „Podnieś” ma znak ostrzeżenia, gdy podniesienie przekroczy 2 × atrybut, a po kliknięciu karta ostrzega i podnosi; nowa notatka „W Foundry”.
- [x] Archetyp Kapłan, poziom 3 – Wzrost Mocy (`content/archetypy/kaplan/_archetyp.md`): to samo sprawdzenie limitu z poziomu atrybutu. Zrobione: przycisk „Podnieś” ma znak ostrzeżenia, gdy podniesienie przekroczy 2 × atrybut, a po kliknięciu karta ostrzega i podnosi; nowa notatka „W Foundry”.
- [x] Archetyp Kapłan, poziom 6 – Wzrost Mocy (`content/archetypy/kaplan/_archetyp.md`): to samo sprawdzenie limitu z poziomu atrybutu. Zrobione: przycisk „Podnieś” ma znak ostrzeżenia, gdy podniesienie przekroczy 2 × atrybut, a po kliknięciu karta ostrzega i podnosi; nowa notatka „W Foundry”.
- [x] Archetyp Kapłan, poziom 9 – Wzrost Mocy (`content/archetypy/kaplan/_archetyp.md`): to samo sprawdzenie limitu z poziomu atrybutu. Zrobione: przycisk „Podnieś” ma znak ostrzeżenia, gdy podniesienie przekroczy 2 × atrybut, a po kliknięciu karta ostrzega i podnosi; nowa notatka „W Foundry”.
- [x] Archetyp Mag, poziom 3 – Wzrost Mocy (`content/archetypy/mag/_archetyp.md`): to samo sprawdzenie limitu z poziomu atrybutu. Zrobione: przycisk „Podnieś” ma znak ostrzeżenia, gdy podniesienie przekroczy 2 × atrybut, a po kliknięciu karta ostrzega i podnosi; nowa notatka „W Foundry”.
- [x] Archetyp Mag, poziom 6 – Wzrost Mocy (`content/archetypy/mag/_archetyp.md`): to samo sprawdzenie limitu z poziomu atrybutu. Zrobione: przycisk „Podnieś” ma znak ostrzeżenia, gdy podniesienie przekroczy 2 × atrybut, a po kliknięciu karta ostrzega i podnosi; nowa notatka „W Foundry”.
- [x] Archetyp Mag, poziom 9 – Wzrost Mocy (`content/archetypy/mag/_archetyp.md`): to samo sprawdzenie limitu z poziomu atrybutu. Zrobione: przycisk „Podnieś” ma znak ostrzeżenia, gdy podniesienie przekroczy 2 × atrybut, a po kliknięciu karta ostrzega i podnosi; nowa notatka „W Foundry”.
- [x] Archetyp Kawalerzysta, poziom 3 – Trening Bojowy (`content/archetypy/kawalerzysta/_archetyp.md`): to samo sprawdzenie limitu dla obu umiejętności. Zrobione: przycisk „Podnieś” ma znak ostrzeżenia, gdy podniesienie przekroczy 2 × atrybut, a po kliknięciu karta ostrzega i podnosi; nowa notatka „W Foundry”.
- [x] Archetyp Kawalerzysta, poziom 6 – Trening Bojowy (`content/archetypy/kawalerzysta/_archetyp.md`): to samo sprawdzenie limitu dla obu umiejętności. Zrobione: przycisk „Podnieś” ma znak ostrzeżenia, gdy podniesienie przekroczy 2 × atrybut, a po kliknięciu karta ostrzega i podnosi; nowa notatka „W Foundry”.
- [x] Archetyp Kawalerzysta, poziom 9 – Trening Bojowy (`content/archetypy/kawalerzysta/_archetyp.md`): to samo sprawdzenie limitu dla obu umiejętności. Zrobione: przycisk „Podnieś” ma znak ostrzeżenia, gdy podniesienie przekroczy 2 × atrybut, a po kliknięciu karta ostrzega i podnosi; nowa notatka „W Foundry”.
- [x] Archetyp Strzelec, poziom 3 – Trening Bojowy (`content/archetypy/strzelec/_archetyp.md`): to samo sprawdzenie limitu z poziomu atrybutu dla wybranej umiejętności. Zrobione: przycisk „Podnieś” ma znak ostrzeżenia, gdy podniesienie przekroczy 2 × atrybut, a po kliknięciu karta ostrzega i podnosi; nowa notatka „W Foundry”.
- [x] Archetyp Strzelec, poziom 6 – Trening Bojowy (`content/archetypy/strzelec/_archetyp.md`): to samo sprawdzenie limitu z poziomu atrybutu dla wybranej umiejętności. Zrobione: przycisk „Podnieś” ma znak ostrzeżenia, gdy podniesienie przekroczy 2 × atrybut, a po kliknięciu karta ostrzega i podnosi; nowa notatka „W Foundry”.
- [x] Archetyp Strzelec, poziom 9 – Trening Bojowy (`content/archetypy/strzelec/_archetyp.md`): to samo sprawdzenie limitu z poziomu atrybutu dla wybranej umiejętności. Zrobione: przycisk „Podnieś” ma znak ostrzeżenia, gdy podniesienie przekroczy 2 × atrybut, a po kliknięciu karta ostrzega i podnosi; nowa notatka „W Foundry”.
- [x] Archetyp Wojownik, poziom 3 – Trening Bojowy (`content/archetypy/wojownik/_archetyp.md`): to samo sprawdzenie limitu z poziomu atrybutu dla wybranej umiejętności. Zrobione: przycisk „Podnieś” ma znak ostrzeżenia, gdy podniesienie przekroczy 2 × atrybut, a po kliknięciu karta ostrzega i podnosi; nowa notatka „W Foundry”.
- [x] Archetyp Wojownik, poziom 6 – Trening Bojowy (`content/archetypy/wojownik/_archetyp.md`): to samo sprawdzenie limitu z poziomu atrybutu dla wybranej umiejętności. Zrobione: przycisk „Podnieś” ma znak ostrzeżenia, gdy podniesienie przekroczy 2 × atrybut, a po kliknięciu karta ostrzega i podnosi; nowa notatka „W Foundry”.
- [x] Archetyp Wojownik, poziom 9 – Trening Bojowy (`content/archetypy/wojownik/_archetyp.md`): to samo sprawdzenie limitu z poziomu atrybutu dla wybranej umiejętności. Zrobione: przycisk „Podnieś” ma znak ostrzeżenia, gdy podniesienie przekroczy 2 × atrybut, a po kliknięciu karta ostrzega i podnosi; nowa notatka „W Foundry”.
- [x] Zasady – Czas wolny (Okna), Trening (`content/zasady/czas-wolny.md`): w oknie Treningu sprawdzić, czy postać ma PD na następny poziom, i ostrzec, gdy nie ma. Zrobione: lista celów w oknie pisze, ile PD brakuje, a karta po teście porównuje wolne PD z ceną po zniżce (bez blokady); nowa notatka „W Foundry”.

#### 2.7 Zasady formuł i emocji (A)

Formuła w panelu Magia zna już swoje słowa, więc może sama sprawdzić powtórzenia i kolejność.

- [x] Atut – Intencja Żywiołu (`content/atuty/intencja-zywiolu.md`): pozwolić, żeby Słowo Żywiołu zajęło miejsce Intencji w formule, gdy postać ma ten atut. Zrobione: skrypt `intencjaZywiolu`, `ocenSlowo` z opcją `zywiolJakoIntencja` (Słowo Żywiołu na następnym zwykłym miejscu Intencji) i nowa notatka „W Foundry”.
- [x] Atut – Mieszanie Żywiołów (`content/atuty/mieszanie-zywiolow.md`): liczyć Słowa Żywiołów w formule i ostrzec przy przekroczeniu limitu. Zrobione: `uwagiFormuly` liczy Słowa Żywiołów w formule, limit 1 albo 2 ze skryptem `mieszanieZywiolow` (`MAGIA.arkana`), ostrzeżenie w oknie Inkantacji i nowa notatka „W Foundry”.
- [x] Atut – Własny Język (`content/atuty/wlasny-jezyk.md`): przy Kontrczarowaniu przeciw tej postaci podnosić sama Trudność i dodawać karę. Zrobione: skrypt `wlasnyJezyk`: kara z Kontrczarowania na tę postać liczy 1 kość za 2 sukcesy (`MAGIA.arkana.wlasnyJezyk`). Trudność rozpoznania zaklęć (+2) zostaje w notatce, bo system nie prowadzi rozpoznawania.
- [x] Atut – Wykluczenie (`content/atuty/wykluczenie.md`): ostrzegać przy Skupieniu Mocy, gdy postać kumuluje naraz przeciwne emocje. Zrobione: skrypt `wykluczenie`, `przeciwnaSkupiona` w `module/rules/emocje.mjs` i ostrzeżenie w oknie Skupienia Mocy, nowa notatka „W Foundry”.
- [x] Atut – Kontrczarowanie (`content/atuty/kontrczarowanie.md`): rzucać test Magii z puli Mocy w oknie i wpisywać karę przeciwnikowi sama. Zrobione: wywołanie `kontrczarowanie` (test Magii z puli Mocy, Reakcja), `czasowy` atutu z karą `pula: magia` rosnącą z sukcesami (`ileRazy`) do końca bieżącej tury, nowa notatka „W Foundry”.
- [x] Mag/Karmazynowi Magowie, poziom 3 – Formuła Pętająca (Projekcja > Alokacja > Intencja (+) > Zamknięcie) (`content/archetypy/mag/karmazynowi-magowie.md`): sprawdzić, czy Projekcja to Łańcuch albo Pole Łańcuchów, i ostrzec przy powtórzonej Intencji. Zrobione: pola `projekcje` i `bezPowtorzen` w Formule Pętającej, ostrzeżenia w oknie Inkantacji i nowa notatka „W Foundry”.
- [x] Mag/Karmazynowi Magowie, poziom 8 – Pewny Chwyt (`content/archetypy/mag/karmazynowi-magowie.md`): przy Inkantacji Na Kogoś zaznaczyć celowi obronę jak Zaskoczonego, bez nakładania stanu. Zrobione: skrypt `pewnyChwyt`: karta Słowa Na Kogoś ma `zZaskoczenia`, obrona celu idzie jak Zaskoczonego (bez Uniku i Parowania), nowa notatka „W Foundry”.
- [x] Mag/Wolni Magowie, poziom 10 – Poza Granice (`content/archetypy/mag/wolni-magowie.md`): przy co najmniej 4 Wzmocnieniach liczyć Trudność od niższego Poziomu sama. Zrobione: skrypt `pozaGranice`, `poziomPozaGranicami` i `trudnoscZaklecia` w `module/rules/magia.mjs`: pole Wzmocnień w oknie liczy Trudność od niższego Poziomu, nowa notatka „W Foundry”.
- [x] Arkana – Formuła Mokoszy (`content/arkana/formuly/formula-mokoszy.md`): ostrzec przy tej samej Intencji na celu w jednej turze i przy powtórzonej Projekcji. Zrobione: pola `bezPowtorzen: [projekcja]` i `celRazNaTure: projekcja` (pamięć `celeRazNaTure`), ostrzeżenia w oknie Inkantacji i nowa notatka „W Foundry”.
- [x] Arkana – Formuła Pętająca (`content/arkana/formuly/formula-petajaca.md`): sprawdzić, czy Projekcja to Łańcuch albo Pole Łańcuchów, i ostrzec przy powtórzonej Intencji. Zrobione: pola `projekcje` i `bezPowtorzen: [intencja]`, ostrzeżenia w oknie Inkantacji i nowa notatka „W Foundry”.
- [x] Arkana – Formuła Rarogona (`content/arkana/formuly/formula-rarogona.md`): ostrzec przy powtórzonej Intencji. Zrobione: pole `bezPowtorzen: [intencja]`, ostrzeżenie w oknie Inkantacji i nowa notatka „W Foundry”.
- [x] Arkana – Formuła Welesa (`content/arkana/formuly/formula-welesa.md`): ostrzec przy powtórzonym Słowie Transformacji. Zrobione: pole `bezPowtorzen: [projekcje-transformacji]`, ostrzeżenie w oknie Inkantacji i nowa notatka „W Foundry”.
- [x] Arkana – Wolna Formuła (`content/arkana/formuly/wolna-formula.md`): ostrzec przy powtórzonej Intencji i Alokacji w to samo miejsce. Zrobione: pole `bezPowtorzen: [intencja]`; Alokację na cel trafiony w tej turze sprawdzało już okno (pamięć `alokacje`). Nowa notatka „W Foundry”.
- [x] Arkana – Formuła Zaklinająca (`content/arkana/formuly/formula-zaklinajaca.md`): pilnować, żeby każde Słowo Zaklinania padło w formule raz. Zrobione: pole `bezPowtorzen: [slowa-zaklinania]`, ostrzeżenie w oknie Inkantacji i nowa notatka „W Foundry”.
- [x] Arkana – Powiększenie (`content/arkana/slowa-zaklinania/powiekszenie.md`): dopuszczać to słowo tylko w Formule Zaklinającej i raz na formułę. Zrobione: pole słowa `formuly: [Formuła Zaklinająca]`, powtórzenie z `bezPowtorzen` formuły, nowa notatka „W Foundry”.
- [x] Arkana – Przedłużenie (`content/arkana/slowa-zaklinania/przedluzenie.md`): dopuszczać to słowo tylko w Formule Zaklinającej i raz na formułę. Zrobione: pole słowa `formuly: [Formuła Zaklinająca]`, powtórzenie z `bezPowtorzen` formuły, nowa notatka „W Foundry”.
- [x] Arkana – Wyostrzenie (`content/arkana/slowa-zaklinania/wyostrzenie.md`): dopuszczać to słowo tylko w Formule Zaklinającej i raz na formułę. Zrobione: pole słowa `formuly: [Formuła Zaklinająca]`, powtórzenie z `bezPowtorzen` formuły, nowa notatka „W Foundry”.
- [x] Arkana – Wyważenie (`content/arkana/slowa-zaklinania/wywazenie.md`): dopuszczać to słowo tylko w Formule Zaklinającej i raz na formułę. Zrobione: pole słowa `formuly: [Formuła Zaklinająca]`, powtórzenie z `bezPowtorzen` formuły, nowa notatka „W Foundry”.
- [x] Arkana – Przez Wodę (`content/arkana/slowa-alokacji/przez-wode.md`): sprawdzić, czy w formule padła Intencja Spojrzenie, i ostrzec, gdy nie padła. Zrobione: pole słowa `wymagaSlow: [Spojrzenie]`, ostrzeżenie w oknie Inkantacji i nowa notatka „W Foundry”.
- [x] Dzika magia – Żywa Woda (`content/dzika-magia/strach/zywa-woda.md`): dodawać w oknie obrony kość za każde Przesycenie, zapisane w efekcie z „Nałóż”. Zrobione: pole Emanacji `razyZ: przesycenia` i rosnące wpisy Parowania i Uniku w `czasowy`: „Nałóż” liczy Przesycenia sam. Nowa notatka „W Foundry”.

### Etap 3: przypomnienie w czacie z przyciskiem „Nałóż” albo „Zadaj” (D)

Gdy postać zaczyna albo kończy turę w obszarze na mapie, wchodzi do niego albo go opuszcza, czat pokazuje kartę z przyciskiem, który nakłada skutek. Gracz nie musi szukać efektu, który dawno przeleciał w czacie. Mechanizm już działa: w treści wpisuje się pole `skutkiObszaru` (wejście, początek tury, ruch, raz), a karty wysyła `module/walka/obszary-skutki.mjs` (zasady w `module/rules/obszary-skutki.mjs`, opis pola w `CONTRIBUTING.md`, wybory w `docs/DO-DECYZJI.md`, część „Obszary: karty w czacie”). Pozostałe pozycje to głównie dopisanie `skutkiObszaru` w treści; nowy kod potrzebny jest tam, gdzie obszaru jeszcze nie ma na mapie (aury wokół żetonu, pola po ruchu, iluzje).

#### 3.1 Obszary na mapie (D)

- [x] Receptura – Pył Śnieżny (`content/receptury/pyly/pyl-sniezny.md`): początek tury w obszarze: karta z „Nałóż: Zmrożenie” (1 poziom). Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Receptura – Pył z Kleszcznika (`content/receptury/pyly/pyl-z-kleszcznika.md`): wejście do obszaru: karta z „Nałóż: Krwawienie”. Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Receptura – Pył Lebiody i Bylicy (`content/receptury/pyly/pyl-lebiody-i-bylicy.md`): wejście do obszaru: karta z „Nałóż: Inspiracja” (1). Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Receptura – Pył z Rusałki (`content/receptury/pyly/pyl-z-rusalki.md`): wejście do obszaru: karta z „Nałóż: Oszołomienie” na 1 turę, a przed każdym ruchem w obszarze przycisk testu Woli (3). Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Receptura – Miękinog (`content/receptury/pyly/miekinog.md`): wejście do obszaru albo początek tury w nim: karta z „Nałóż: Powalenie”. Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Receptura – Pył z Szamury (`content/receptury/pyly/pyl-z-szamury.md`): wejście do obszaru: „Nałóż: Oślepienie”; wyjście z obszaru: zdjęcie Oślepienia. Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Receptura – Ognista Oliwa (`content/receptury/oliwy/ognista-oliwa.md`): wejście do obszaru i początek tury w nim: karta z „Nałóż: Podpalenie” (2 poziomy); to samo dla oliw, które palą się jak ona (Bieluń, Cykuta, Dusiołek, Kleszcznik, Mrzechlina, Sennik, Szałun, Szamura, Uklejec, Szara Śmierć, Wodraczeń). Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Receptura – Oliwa z Szamury (`content/receptury/oliwy/oliwa-z-szamury.md`): wejście do obszaru: „Nałóż: Oślepienie”; wyjście z dymu: zdjęcie Oślepienia. Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Alchemik/Cień, poziom 7 – Dusząca Mieszanka (`content/archetypy/alchemik/cien.md`): początek tury przeciwnika w obszarze dwóch różnych Pyłów Cienia: karta z „Zadaj” (3 obrażenia Ogłuszające). Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Alchemik/Cień, poziom 8 – Wysokie Stężenie (`content/archetypy/alchemik/cien.md`): początek tury postaci, która wyszła z obszaru Pyłu Cienia: karta z „Nałóż” z efektem tego Pyłu. Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Alchemik/Saper, poziom 2 – Mina (`content/archetypy/alchemik/saper.md`): wejście przeciwnika na pole Miny albo początek tury na nim: karta z wybuchem Miny. Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Mag/Błękitne Czarodziejki, poziom 4 – Topienie (`content/archetypy/mag/blekitne-czarodziejki.md`): koniec tury przeciwnika w obszarze: karta z „Zadaj” (2 obrażenia Ogłuszające). Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Mag/Błękitne Czarodziejki, poziom 9 – Uchwyt Wody (`content/archetypy/mag/blekitne-czarodziejki.md`): początek tury przeciwnika w obszarze: karta z „Nałóż: Unieruchomienie” z Siłą 1 i 1 więcej za każde Wzmocnienie Słowa Woda. Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Herold/Chorąży, poziom 7 – Obdarowanie (`content/archetypy/herold/chorazy.md`): wejście postaci w obszar Sztandaru: czat podsuwa reakcję „Obdarowanie” z tą postacią jako celem. Zrobione: przycisk reakcji na karcie w czacie i nowa notatka „W Foundry”.
- [x] Dzika magia – Żar (`content/dzika-magia/wstret/zar.md`): pierwszy ruch w obszarze: karta z „Nałóż: Podpalenie” (2 poziomy). Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Dzika magia – Kurz / Piach w Oczy (`content/dzika-magia/smutek/kurz-piach-w-oczy.md`): wejście do obszaru: karta z „Nałóż: Oślepienie” do końca tury. Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Dzika magia – Popiół (`content/dzika-magia/wstret/popiol.md`): pierwszy początek tury w obszarze: karta z „Zadaj” (3 obrażenia Ogłuszające). Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Dzika magia – Grzęzawisko Osłabienia (`content/dzika-magia/zwatpienie/grzezawisko-oslabienia.md`): pierwszy początek tury albo wejście w rundzie: karta z „Nałóż: Osłabienie” (1). Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Dzika magia – Trujące Błota (`content/dzika-magia/zwatpienie/trujace-blota.md`): pierwszy początek tury albo wejście na pole: karta z „Nałóż” (2 punkty Zatrucia i 2 więcej za Wzmocnienie). Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Dzika magia – Wulkan (`content/dzika-magia/wstret/wulkan.md`): pierwszy początek tury albo wejście na pole: karta z „Zadaj” (5 Obrażeń Fizycznych). Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Dzika magia – Miecz Gniewu (`content/dzika-magia/gniew/miecz-gniewu.md`): wejście postaci w aurę 1 m: czat podsuwa atak ostrzem na tę postać. Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Dzika magia – Ukochani (`content/dzika-magia/oddanie/ukochani.md`): pierwszy początek tury obok Ukochanego: karta z „Nałóż: Rozproszenie”. Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Dzika magia – Nosiciel (`content/dzika-magia/wstret/nosiciel.md`): początek tury wybranej postaci: zaznaczyć jej sąsiadów i dać „Nałóż” (4 punkty Zatrucia). Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Arkana – Zbrojny (`content/arkana/projekcje-iluzji/zbrojny.md`): początek tury przeciwnika obok Zbrojnego: karta z „Zadaj” (3) i przyciskiem reakcji obronnej. Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Arkana – Oddział (`content/arkana/projekcje-iluzji/oddzial.md`): początek tury przeciwnika obok któregoś Zbrojnego z Oddziału: karta z „Zadaj” (3) i przyciskiem reakcji obronnej. Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Arkana – Bestia (`content/arkana/projekcje-iluzji/bestia.md`): początek tury przeciwnika obok Bestii: karta z „Zadaj” (5) i przyciskiem reakcji obronnej. Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Dzika magia – Gorączka (`content/dzika-magia/wstret/goraczka.md`): początek tury postaci w aurze: karta z „Zadaj” (2 obrażenia Ogłuszające). Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Dzika magia – Mdłości (`content/dzika-magia/wstret/mdlosci.md`): pierwszy początek tury postaci pod wpływem zaklęcia: karta z „Nałóż” (3 punkty Zatrucia). Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Dzika magia – Przygniatający Presja (`content/dzika-magia/smutek/przygniatajacy-presja.md`): początek tury postaci w obszarze: karta z „Nałóż” (1 punkt Zmęczenia). Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [ ] Arkana – Deszcz (`content/arkana/projekcje-formy/deszcz.md`): liczyć pola Deszczu (projekcje 1×1 m), które trafiły każdy żeton, i nakładać efekt projekcji tyle razy. Przeniesione z partii 1.5: liczenie pól to praca obszarów na mapie; powtórne „Nałóż” (pole `wielokrotny`) już działa.

#### 3.2 Skutki na początku tury z efektu na postaci, bez obszaru (D)

Ten sam rodzaj karty w czacie, ale wyzwala ją efekt na postaci, nie obszar na mapie: listy `poczatekTuryEfektu` (początek tury postaci z efektem), `poczatekTuryUzywajacego` (początek tury postaci, która nałożyła efekt) i `poczatekTuryWlasnej` (cecha bestii działa na początku jej tury) w `module/walka/obszary-skutki.mjs`.

- [x] Receptura – Oliwa z Cykuty (`content/receptury/oliwy/oliwa-z-cykuty.md`): początek tury płonącej postaci: karta z „Nałóż” (Unieruchomienie i Zatrucie). Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Receptura – Oliwa z Kleszcznika (`content/receptury/oliwy/oliwa-z-kleszcznika.md`): początek tury płonącej postaci: karta z „Nałóż: Krwawienie”. Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Receptura – Szara Śmierć (`content/receptury/oliwy/szara-smierc.md`): początek tury płonącej postaci: karta z „Nałóż” (punkt Zmęczenia). Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Receptura – Wodraczeń (`content/receptury/oliwy/wodraczen.md`): początek tury płonącej postaci: karta z „Nałóż” (Zatrucie). Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Bestia – Hiena, cecha Potężny Uchwyt (`content/bestiariusz/psowate/hiena.md`): początek tury hieny: karta z „Zadaj” (obrażenia równe Sile) dla każdego Schwytanego przez nią; wymaga zapisu, kto schwytał (partia 1.3). Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Bestia – Warg, cecha Potężny Uchwyt (`content/bestiariusz/psowate/warg.md`): początek tury warga: karta z „Zadaj” (obrażenia równe Sile) dla każdego Schwytanego przez niego; wymaga zapisu, kto schwytał. Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Bestia – Damokosz, cecha Śluz Damokosza (`content/bestiariusz/gady/damokosz.md`): początek tury Damokosza: karta z leczeniem 2 Obrażeń Fizycznych dla niego i oplecionych postaci. Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Receptura – Maść ze Śluzu Damokosza (`content/receptury/masci/masc-z-sluzu-damokosza.md`): początek tury: karta z leczeniem 1 punktu Obrażeń Fizycznych. Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Arkana – Śluz Damokosza (`content/arkana/projekcje-transformacji/sluz-damokosza.md`): początek tury celu: karta z leczeniem (3 punkty i 3 więcej za każde Wzmocnienie). Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Arkana – Rozproszenie (`content/arkana/intencje-umyslu/rozproszenie.md`): początek tury celu w walce: karta z „Nałóż: Rozproszenie”. Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Arkana – Przerażenie (`content/arkana/intencje-umyslu/przerazenie.md`): początek tury celu: przypomnienie o reakcji Ucieczki z przyciskiem. Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
- [x] Arkana – Sokole Oczy (`content/arkana/projekcje-transformacji/sokole-oczy.md`): początek tury celu: przycisk darmowego Celowania raz na turę. Zrobione: pole `skutkiObszaru` w treści i nowa notatka „W Foundry”.
### Etap 4: nowe rodzaje efektów (E)

Tych pozycji nie da się zrobić samym warunkiem ani zdarzeniem, bo efekty w systemie (`module/data/` i obsługa „Nałóż”) nie umieją dziś tego, czego wymaga opis. Każda partia to jeden nowy rodzaj efektu; po jego dodaniu pozycje przechodzą na zwykłe „Nałóż”.

#### 4.1 Efekt podnosi albo obniża poziom atrybutu (E)

Dziś zmiana atrybutu działa tylko jako kości do testów, a wartości liczone z atrybutu (Zdrowie, Udźwig, obrażenia broni, Zasięg, Ruch) gracz poprawia sam.

- [x] Archetyp Kapłan, poziom 2 – Łaska (`content/archetypy/kaplan/_archetyp.md`): efekt „atrybut +2 do końca rundy” nakładany z Łaski, z powrotem wartości po czasie.
- [x] Kapłan/Paladyn, poziom 4 – Pomazaniec Boży (`content/archetypy/kaplan/paladyn.md`): efekt Łaski trwający do końca walki, ze zdjęciem po walce.
- [x] Kapłan/Żerca, poziom 4 – Nieustająca Łaska (`content/archetypy/kaplan/zerca.md`): efekt Łaski trwający do końca Litanii, ze zdjęciem po Doksologii.
- [x] Mag/Brązowi Magowie, poziom 6 – Wzmocniona Przemiany (`content/archetypy/mag/brazowi-magowie.md`): efekt podnoszący wybrane atrybuty na czas Przemiany.
- [x] Arkana – Kształt Bestii (`content/arkana/projekcje-transformacji/ksztalt-bestii.md`): efekt podstawiający Siłę, Zręczność i Krzepę bestii na czas Kształtu Bestii.
- [x] Dzika magia – Dominacja ciała (`content/dzika-magia/entuzjazm/dominacja-ciala.md`): efekt podnoszący Zręczność, Siłę i Krzepę o 1 z przyciskiem „Nałóż”.
- [x] Dzika magia – Zerwanie Barier (`content/dzika-magia/entuzjazm/zerwanie-barier.md`): efekt podnoszący wybrany atrybut postaciom w obszarze o 1 i 1 za każde Wzmocnienie.
- [x] Arkana – Gwałtowny Wzrost (`content/arkana/projekcje-transformacji/gwaltowny-wzrost.md`): efekt podnoszący poziom Siły tak, żeby rosły też Zasięg i Ruch liczone z niej.
- [x] Wiara – Ojcze Wszechmocny (`content/wiara/blogoslawienstwa/ojcze-wszechmocny.md`): efekt podnoszący poziomy atrybutów razem z wartościami z nich liczonymi.
- [x] Wiara – Potęgo Nieopisana (`content/wiara/blogoslawienstwa/potego-nieopisana.md`): efekt podnoszący poziom Siły razem z wartościami z niej liczonymi.
- [x] Wiara – Prowadzący me dłonie (`content/wiara/blogoslawienstwa/prowadzacy-me-dlonie.md`): efekt podnoszący poziom Zręczności razem z wartościami z niej liczonymi.
- [x] Wiara – Święta Obecności (`content/wiara/blogoslawienstwa/swieta-obecnosci.md`): efekt podnoszący poziom Intuicji razem z wartościami z niej liczonymi.
- [x] Wiara – Obezwładniający (`content/wiara/przeklenstwa/obezwladniajacy.md`): efekt obniżający poziom Zręczności razem z wartościami z niej liczonymi.
- [x] Dzika magia – Bezpieczna Przystań (`content/dzika-magia/strach/bezpieczna-przystan.md`): efekt zmieniający poziom atrybutu sąsiadów w aurze.
- [x] Receptura – Akasza (`content/receptury/masci/akasza.md`): efekt maści zmieniający poziom atrybutu razem ze Zdrowiem i Udźwigiem.
- [x] Receptura – Maść Perunowa (`content/receptury/masci/masc-perunowa.md`): efekt maści zmieniający poziom atrybutu razem z wartościami z niego liczonymi.
- [x] Receptura – Maść z Jarygwy (`content/receptury/masci/masc-z-jarygwy.md`): efekt maści zmieniający poziom atrybutu razem z wartościami z niego liczonymi.
- [x] Receptura – Maść z Wadeszu (`content/receptury/masci/masc-z-wadeszu.md`): efekt maści zmieniający poziom atrybutu razem z wartościami z niego liczonymi.
- [x] Receptura – Kryształowy Sen (`content/receptury/mikstury/krysztalowy-sen.md`): efekt mikstury zmieniający poziom atrybutu razem z wartościami z niego liczonymi.
- [x] Receptura – Mikstura z Jarygwy (`content/receptury/mikstury/mikstura-z-jarygwy.md`): efekt mikstury zmieniający poziom atrybutu razem z wartościami z niego liczonymi.
- [x] Receptura – Mikstura z Mordowiju (`content/receptury/mikstury/mikstura-z-mordowiju.md`): efekt mikstury zmieniający poziom atrybutu razem z wartościami z niego liczonymi.
- [x] Receptura – Mikstura z Różańca Kharskiego (`content/receptury/mikstury/mikstura-z-rozanca-kharskiego.md`): efekt mikstury zmieniający poziom atrybutu razem z wartościami z niego liczonymi.
- [x] Receptura – Mikstura z Wadeszu (`content/receptury/mikstury/mikstura-z-wadaszu.md`): efekt mikstury zmieniający poziom atrybutu razem z wartościami z niego liczonymi.
- [x] Receptura – Pot Jaryły (`content/receptury/mikstury/pot-jarylly.md`): efekt mikstury zmieniający poziom atrybutu razem z wartościami z niego liczonymi.
- [x] Receptura – Trzecie Oko (`content/receptury/mikstury/trzecie-oko.md`): efekt mikstury zmieniający poziom atrybutu razem z wartościami z niego liczonymi.

#### 4.2 Efekt zdejmuje stan, leczy albo zmniejsza Zatrucie (E)

Dziś „Nałóż” umie tylko dodać stan albo obrażenia, a zdjęcie stanu, leczenie wybranego rodzaju obrażeń i zmniejszenie Zatrucia gracz robi sam.

- [x] Receptura – Antidotum (`content/receptury/mikstury/antidotum.md`): efekt zmniejszający Zatrucie przy użyciu mikstury.
- [x] Receptura – Napar ze Słonego Czystka (`content/receptury/mikstury/napar-ze-slonego-czystka.md`): efekt zmniejszający Zatrucie i zdejmujący efekty innych mikstur.
- [x] Receptura – Mikstura Lecząca (`content/receptury/mikstury/mikstura-leczaca.md`): efekt leczący Zdrowie przy użyciu mikstury.
- [x] Receptura – Mikstura Ożywiająca (`content/receptury/mikstury/mikstura-ozywiajaca.md`): efekt leczący obrażenia Ogłuszające przy użyciu mikstury.
- [x] Receptura – Nadzieja Żaka (`content/receptury/mikstury/nadzieja-zaka.md`): efekt zdejmujący Zmęczenie i blokujący nowe, póki mikstura działa.
- [x] Receptura – Napój z Zakrzypu (`content/receptury/mikstury/napoj-z-zakrzypu.md`): efekt zdejmujący Krwawienie, z karą do testów Fizycznych w oknie testu.
- [x] Wiara – Dawco Ciepła i Zimna (`content/wiara/blogoslawienstwa/dawco-ciepla-i-zimna.md`): efekt zdejmujący po 1 poziomie Zmrożenia i Podpalenia postaciom w obszarze.
- [x] Wiara – Oczyszczający Płomieniu (`content/wiara/blogoslawienstwa/oczyszczajacy-plomieniu.md`): efekt zdejmujący jedną wybraną Przypadłość każdej objętej postaci.
- [x] Wiara – Światło Ukojenia (`content/wiara/blogoslawienstwa/swiatlo-ukojenia.md`): efekt zdejmujący punkty Zmęczenia postaciom w obszarze.
- [x] Wiara – Kojący Zmierzch (`content/wiara/blogoslawienstwa/kojacy-zmierzch.md`): efekt leczący tylko obrażenia Ogłuszające.
- [x] Wiara – Oczyszczające Tchnienie (`content/wiara/blogoslawienstwa/oczyszczajace-tchnienie.md`): efekt zmniejszający Zatrucie postaciom w obszarze.
- [x] Dzika magia – Orzeźwiająca Bryza (`content/dzika-magia/radosc/orzezwiajaca-bryza.md`): efekt leczący tylko obrażenia Ogłuszające.
- [x] Dzika magia – Wrzenie (`content/dzika-magia/gniew/wrzenie.md`): efekt zdejmujący poziomy Zmrożenia celu.
- [x] Dzika magia – Woda (`content/dzika-magia/strach/woda.md`): efekt zdejmujący poziomy Podpalenia celu.
- [x] Dzika magia – Oczyszczający Podmuch (`content/dzika-magia/radosc/oczyszczajacy-podmuch.md`): efekt zdejmujący Podpalenie, Oszołomienie i Oślepienie postaciom w obszarze.
- [x] Wiara – Litania Niepokalanego Blasku (`content/wiara/litanie-uswiecenia/litania-niepokalanego-blasku.md`): efekt zdejmujący jedną negatywną Przypadłość każdej dotkniętej postaci.
- [x] Wiara – Litania Odrodzonego Słońca (`content/wiara/litanie-uswiecenia/litania-odrodzonego-slonca.md`): efekt zdejmujący stan Nieprzytomności.
- [x] Receptura – Oliwa z Bielunia (`content/receptury/oliwy/oliwa-z-bielunia.md`): zdjęcie całego efektu oliwy (z Rozproszeniem) po ugaszeniu ognia.
- [x] Receptura – Oliwa z Dusiołka (`content/receptury/oliwy/oliwa-z-dusiolka.md`): zdjęcie całego efektu oliwy (z Rozkojarzeniem) po ugaszeniu ognia.
- [x] Receptura – Oliwa z Mrzechliny (`content/receptury/oliwy/oliwa-z-mrzechliny.md`): zdjęcie całego efektu oliwy (z Osłabieniem) po ugaszeniu ognia.
- [x] Receptura – Oliwa z Sennika (`content/receptury/oliwy/oliwa-z-sennika.md`): zdjęcie całego efektu oliwy po ugaszeniu ognia.

#### 4.3 Odporność na stan przez pewien czas (E)

- [ ] Receptura – Maść ze Śluzu Salamandry Ognistej (`content/receptury/masci/masc-ze-sluzu-salamandry-ognistej.md`): efekt, który nie dopuszcza Podpalenia, Zmrożenia i Krwawienia na posmarowanej postaci.
- [ ] Wiara – Litania Gładzącego Rany (`content/wiara/litanie-uswiecenia/litania-gladzacego-rany.md`): efekt, który do końca rundy nie dopuszcza Krwawienia na dotkniętych.
- [ ] Wiara – Litania Lotu Raroga (`content/wiara/litanie-uswiecenia/litania-lotu-raroga.md`): efekt, który do końca rundy nie dopuszcza negatywnych efektów na dotkniętych.
- [ ] Wiara – Litania Światła w Mroku (`content/wiara/litanie-uswiecenia/litania-swiatla-w-mroku.md`): efekt, który do końca rundy nie dopuszcza stanu Zaskoczenie na dotkniętych.

#### 4.4 Siła Unieruchomienia zapisana w stanie (E)

Dziś Siłę (Trudność Wyzwolenia) pamięta MG. Stan Unieruchomienie ma ją przechowywać, test Wyzwolenia ma ją brać jako Trudność i obniżać o sukcesy nieudanego testu.

- [ ] Receptura – Bazyleum (`content/receptury/masci/bazyleum.md`): Siła 4 zapisana w stanie z maści i użyta przy próbie uwolnienia.
- [ ] Receptura – Petarda Uklejcowa (`content/receptury/petardy/petarda-uklejcowa.md`): Siła ze strefy wybuchu zapisana w stanie każdego celu.
- [ ] Arkana – Pętanie (`content/arkana/slowa-kontroli/petanie.md`): podnoszenie Siły istniejącego Unieruchomienia zamiast nakładania nowego.
- [ ] Arkana – Poprawa Chwytu (`content/arkana/slowa-kontroli/poprawa-chwytu.md`): podnoszenie Siły Unieruchomienia u postaci dotkniętych Projekcją.
- [ ] Arkana – Pędy (`content/arkana/slowa-wzrostu/pedy.md`): Siła 2 i 2 za każde Wzmocnienie zapisana w stanie.
- [ ] Wiara – Paraliżująca Potęgo (`content/wiara/przeklenstwa/paralizujaca-potego.md`): Siła z Wezwania zapisana w stanie.
- [ ] Arkana – Stój! (`content/arkana/slowa-rozkazu/stoj.md`): Siła ze Słowa Rozkazu zapisana w stanie.
- [ ] Arkana – Łańcuch (`content/arkana/projekcje-petajace/lancuch.md`): Siła projekcji (3 i 3 za Wzmocnienie) zapisana w stanie.
- [ ] Arkana – Pole Łańcuchów (`content/arkana/projekcje-petajace/pole-lancuchow.md`): Siła projekcji zapisana w stanie każdego celu w obszarze.
- [ ] Arkana – Żywe Łańcuchy (`content/arkana/projekcje-petajace/zywe-lancuchy.md`): Siła projekcji (6 i 6 za Wzmocnienie) zapisana w stanie każdego celu.
- [ ] Dzika magia – Nić Zwątpienia (`content/dzika-magia/zwatpienie/nic-zwatpienia.md`): przy powtórnym „Nałóż” na tę samą postać dodawać Siłę Unieruchomienia zamiast odrzucać efekt. Przeniesione z partii 1.5: wymaga Siły zapisanej w stanie.

#### 4.5 Koncentracja jako efekt (E)

- [ ] Receptura – Maść z Korzenia Życia (`content/receptury/masci/masc-z-korzenia-zycia.md`): efekt dodający Koncentrację.
- [ ] Receptura – Maść z Wszechleka (`content/receptury/masci/masc-z-wszechleka.md`): efekt dodający Koncentrację.
- [ ] Wiara – Niepojęty Majestacie (`content/wiara/przeklenstwa/niepojety-majestacie.md`): efekt odbierający punkty Koncentracji postaciom w obszarze.

#### 4.6 Inne rodzaje efektów (E)

- [ ] Dzika magia – Animusz (`content/dzika-magia/entuzjazm/animusz.md`): efekt dodający 2 obrażenia do ataków i zaklęć.
- [ ] Dzika magia – Lojalność (`content/dzika-magia/oddanie/lojalnosc.md`): efekt podnoszący Pancerz i Osłonę postaci do wartości rzucającego.
- [ ] Dzika magia – Zemsta (`content/dzika-magia/wstret/zemsta.md`): efekt odbierający postaci cały Pancerz i Odporność.
- [ ] Wiara – Litania Niepowstrzymanego Gniewu (`content/wiara/litanie-uswiecenia/litania-niepowstrzymanego-gniewu.md`): efekt, przy którym Ataki dotkniętych pomijają Pancerz i Odporność celu.
- [ ] Wiara – Litania Pękniętej Ziemi (`content/wiara/litanie-klatwy/litania-peknietej-ziemi.md`): efekt odbierający dotkniętym premię do Obrony z Pancerza.
- [ ] Wiara – Przeklinający Wrogów (`content/wiara/przeklenstwa/przeklinajacy-wrogow.md`): efekt podnoszący naraz o 1 poziom każdą Przypadłość celu.
- [ ] Wiara – Gładzicielu Nierównych (`content/wiara/przeklenstwa/gladzicielu-nierownych.md`): efekt z wyborem atrybutu przy Inkantacji (kara do testów tym atrybutem).
- [ ] Wiara – Stróżu Niebios (`content/wiara/blogoslawienstwa/strozu-niebios.md`): efekt dodający premię do testu Sterowania w reakcji.
- [ ] Wiara – Niespodziewany (`content/wiara/przeklenstwa/niespodziewany.md`): efekt dodający karę do testu Sterowania w reakcji.

## Zostaje opisem

Tych dopisków system nie przejmie, bo brakuje mu danych albo decyzja należy do gracza lub MG. Przy zmianie zasad albo
nowym kodzie warto do nich wrócić. Zdolności archetypów i typów podajemy jako „Typ: Nazwa (poziom)”.

### Wariant bez mapy albo poza przypadkiem, który system już wykrywa (30)

Główna droga działa, a gracz zaznacza pozycję sam tylko w innej sytuacji.

Cień: Ostrze Pyłu (5), Mazari: droga Czapla, Przyczajona Czapla (7), Minstrel: Przygotowanie Pieśni (7), Oprawca: Wyzywająca Postawa (7), Prowokator: Przygotowana Prowokacja (7), Archetyp Herold: Doniosły Głos (1), Turak: Wojna Podjazdowa (2), Turak: Błyskawiczne Natarcie (5), Rzezimieszek: Podstępny Atak (1), Rzezimieszek: Osaczenie (8), Rzezimieszek: Dziura w całym (10), Zabójca: Wybrana Ofiara (1), Zabójca: Głębokie Rany (6), Zabójca: Niewyczuwalna obecność (10), Archetyp Łotr: Cios w Plecy (1), Archetyp Łotr: Zaskakujący Atak (7), Archetyp Łotr: Cios znikąd (10), Snajper: Niespodziewany Strzał (10), Zwiadowca: Strzały z bliska (8), Archetyp Strzelec: Nogi za pas (4), Pan Kotów: Kocia Flanka (7), Psubrat: Osaczenie (7), Sokolnik: Lot śmierci (8), Treser: Odsłonienie (7), Żmijołap: Skrycie (4), Żmijołap: Wężowa Flanka (7), Archetyp Władca Bestii: Zwierzęca Flanka (7), Archetyp Władca Bestii: Wyostrzone Zmysły (8), Gwardzista: Druga linia (1), Gwardzista: Przyjęcie (4).

### Gracz przesuwa żeton albo obszar (101)

Ruch, zamiana miejsc, odepchnięcie, Wymuszony Ruch. System nie przesuwa żetonów sam.

Archetypy i typy (58): Cień: Zniknąć w Pyle (6), Mazari: droga Baran, Tatuaż (1), Mazari: droga Baran, Barania Szarża (3), Mazari: droga Motyl, Lot motyla (5), Mazari: droga Rak, Krok w Bok (7), Mazari: droga Tygrys, Krwawy Skok (5), Mazari: droga Żaba, Żabi Skok (5), Bard: Taniec Barda (7), Charakternik: Przeklęty Krok (2), Lirnik: Taniec Śmierci (3), Lirnik: Rozerwanie (7), Archetyp Guślarz: Guślarski Taniec (5), Chorąży: Do Sztandaru! (2), Dowódca: Natarcie (2), Dowódca: Odwrót (6), Oprawca: Raban (2), Oprawca: Pogoń (8), Wichrzyciel: Zawsze w Ruchu (9), Archetyp Herold: Przybycie (2), Kapelan: Przynoszący Słowo (2), Archetyp Kapłan: Niosący Światło (4), Elear: Niepowstrzymana Szarża (5), Elear: Wyparowanie (6), Harcownik: Ucieczka (6), Zabójca: Wyjście z cienia (2), Zawadiaka: Zamiana (1), Zawadiaka: Wymuszenie (2), Zawadiaka: Zawadiacki Przygotowanie (8), Zbir: Przepychanie (6), Archetyp Łotr: Przemykanie (2), Fioletowi Magowie: Inkantacja w Ruchu (2), Granatowi Magowie: Pchnięcie (4), Róża Cieni: Jak Cień (4), Wolni Magowie: Własna Droga (1), Zieloni Magowie: Jeździec Konarów (4), Snajper: Zmiana Pozycji (4), Stalomiot: Pozycjonowanie (3), Strzelec Wyborowy: Odrzucenie (4), Strzelec Wyborowy: Odrzucający Strzał (8), Zwiadowca: Przemieszczenie (7), Asan: Na grzbiet (4), Asan: Przygotowany Bieg (8), Mistrz Stada: Rozmieszczenie (2), Pan Kotów: Koci Skok (1), Pan Kotów: Odskok (2), Pan Kotów: Zespół (3), Psubrat: Podmiana (2), Psubrat: Goń! (3), Psubrat: Krwawa Pogoń (9), Sokolnik: Pikowanie (3), Sokolnik: Kleszcze z nieba (10), Berserker: Rozpęd (6), Gwardzista: Odepchnięcie (6), Gwardzista: Bezpieczny Dystans (7), Obrońca: Ruchoma twierdza (4), Zbrojny: Metoda (2), Zieloni Magowie: Drzewna Tarcza (5).

Arkana (18): Kontrola, Przeniesienie, Skrzydła Kruka, Powietrze; Konary: Kolczasty Wzrost, Kolec, Konar, Las, Pień, Przyciśnięcie, Rozgałęzienie, Smagnięcie, Trzaśnięcie, Walec, Walnięcie, Żywe Drzewa; iluzje, które gracz stawia na mapie: Tłum, Postać.

Atuty (16): Alfa (zamiana miejsc członków Sfory; premia z Wystawienia zaznacza się sama przy celu Unieruchomionym przez członka Sfory), Akrobatyczne Podniesienie, Czekota: Hak, Gnany Radością, Lewitacja, Odciągnięcie, Pozycjonowanie, Przyjazny Splot, Ruchome Iluzje, Lot Koguta, Odlot, Skok Łasicy, Żelazna Defilada, Tatuaż Mazari: Baran, Tatuaż Mazari: Motyl, Sprawność Bojowa: Szybki Krok.

Dzika magia (4): Lot, Uniesienie, Fala, Ślizg (Strach). Bestie (2): Upiór, Wąpierz. Inne (3): Okrzyk Do Sztandaru, Plemię Kharowie, Receptura Petarda Odpychająca.

### Wysokość lotu (8)

System nie zna wysokości żetonu: Krugar, Kruk, Orzeł Biały – Srebrzyc, Orzeł, Puchacz, Puszczyk, Sokół Turiański, Dotknięty Mgłą: Skrzydła.

### Pojazdy i wierzchowce (17)

Bryczka, Dyliżans, Fura, Karawan, Karoca, Kolaska, Tabor Cyntiański, Wóz Taborowy i 8 koni z ekwipunku. Harcownik: Zasłona za towarzyszem (4): system nie wie, kto dosiada Wierzchowca, a zapis jeźdźca na karcie wierzchowca to osobna funkcja wierzchowców; okno obrony liczy sojuszników obok, a gracz poprawia liczbę.

### Obszar albo pola zaznacza gracz, bo system nie ma ich danych (12)

Dzika magia: Ognista Ścieżka (podpalone pola wybiera gracz po drodze, a system nie zapisuje drogi jako obszaru), Wiara: Litania Przynoszącego Zmianę (które obszary czarów i alchemii leżą w zasięgu Doksologii, rozstrzyga gracz i usuwa je z mapy sam), Receptura: Bomba Odłamkowa (pięć wybuchów w rogach zasięgu, a strona nie mówi, jak wyznaczyć rogi), Saper: Potężny Wybuch (8), Bard: Brzmienie Magii (3), Kapelan: Święta Aura (6), Żerca: Poświęcona Ziemia (1), Żerca: Krzewiciel (7), Zabójca: Zmysł Zabójcy (9), Zieloni Magowie: Potężne Uderzenie (8), Zieloni Magowie: Pełen Rozkwit (9), Zieloni Magowie: Niepowstrzymany Wzrost (10).

### Efekt bez czasu trwania zdejmuje gracz (3)

Medyk Bojowy: Wsparcie (4), Wichrzyciel: Podtrzymanie (5), Bestia Ognista Salamandra: Płonąca Skóra (pole „płonie” to przełącznik na karcie bez czasu trwania; 3 tury liczy MG).

### Poza walką, w kreatorze albo w czasie fabularnym (34)

Archetypy i typy (10): Archetyp Władca Bestii: Trening Towarzysza (3, 6 i 9), Mistrz Stada: Wspólny Trening (6) (atrybuty towarzysza podnosi się raz, przy awansie: gracz wpisuje je na karcie towarzysza, a karta sama jest zapisem wyboru), Archetyp Alchemik: Receptura testowa (1), Lirnik: Muzyka Liry (1), Minstrel: Pieśń (2), Karmazynowi Magowie: Projekcje Pętające (1), Wolni Magowie: Nowe Słowo (4), Wolni Magowie: Wyzwolona Magia (6).

Atuty z kreatora (4): Dziecko Dziczy, Dziecko Ulicy, Licencjonowany Mag, Mieszaniec. Rzemiosło (4): Aptekarz, Ślusarz, Zielarz, Skryba. Inne atuty (10): Forma Podróżna, Bezsenność, Jak na psie…, Medyk z powołania, Młodość, Nałóg, Zaszczytne Blizny: Pręgi po Batogu, Mentor, Osowiały, Czekota: Bruzda. Plemiona (2): Luborianie, Panorianie. Przedmioty (2): Magiczna Księga, Modlitewnik. Zasady (2): Czas wolny, Opieka Medyczna.

### Cecha fabularna (18)

Bractwo Magiczne, List Gończy, Niezrzeszony, Plotkarz, Pokojowy, Skąpy, Zaściankowy, 10 Ślubów, Licencjonowany Bard.

### Decyzja gracza albo MG (31)

Archetypy i typy (17): Archetyp Alchemik: Zawsze pod ręką (2), Bard: Kakofonia (5), Dziki Mag: Pełne Wyładowanie (5), Mnich: Podwójne Rozładowanie (9), Archetyp Czarownik: Rozładowanie Mocy (1), Lirnik: Moc Guseł (10), Szeptun: Nieustające Szepty (10), Archetyp Guślarz: Gusła (2), Archetyp Guślarz: Piętno (4), Wichrzyciel: Przygotowanie do Ruchu (7), Zawadiaka: Moja Kolej (9), Fioletowi Magowie: Zaklęta Broń (5), Róża Cieni: Władczynie Marionetek (10), Wolni Magowie: Wolna Formuła (5), Zieloni Magowie: Nowa Gałąź (6), Zwiadowca: Strzał Otwierający (10), Oprawca: Rozjuszenie (6) (Szał nakłada gracz przy niskiej liczbie sukcesów).

Arkana (3): Marionetka, Niechęć, Bliski. Dzika magia (4): Pociąg, Infamia, Wróg, Ohyda. Bestie (7): Wyssanie u Upiora i Wąpierza, Strzyga, Bazyliszek, Mgła Czada, Duszenie u Kolczenia i Salamandrzyna (rodzaj pracy niepewny).

### Zakaz, który system śledzi, ale nie blokuje (14)

Zasada projektu: system śledzi, nie blokuje gracza. Dzika magia (7): Hańba, Bezradność, Obojętność, Odrętwienie, Wątpliwości, Trema, Uziemienie. Okrzyk: Trafna Obelga. Wiara (2): Litania Przeklętych, Litania Altaru. Inne (4): Nogi Pumy, Trofeum z Jelenia, Sprawność Bojowa: Wyczekana Precyzja, Sprawność Bojowa: Wyczekane Ładowanie.

### Brak danych w zasadach (16)

Strona nie podaje liczby, rozmiaru albo Trudności. Broń: Lewa Łapka, Prawa Łapka. Wiara: Światłości Wiekuista, Rzucający Cień, Promienna Włócznio. Receptury: Oliwa z Uklejca (Trudny Teren), Srebrny Sen. Przedmioty: Zestaw Myśliwego, Zestaw Zielarza. Arkana: Ściana (Intencje Kinetyczne), Rozrost, Uchwyt, Nić. Kapelan: Leczące Dłonie (8). Archetyp Mag: Nieugięta Wola (10) (zasady nie opisują Zduszenia; pytanie 134 w `docs/PYTANIA-DO-AUTORA.md`). Atut: Pięść Bryzara (pula Uderzenia z atrybutu Własnej Dłoni, a słowa Własna Dłoń nie ma w kompendium, bo strona zasad oznacza je do usunięcia, i nie wiadomo, jaki ma atrybut).

### Czeka na odpowiedź autora (8)

Pyły, przy których strona nie mówi, czy działają na postać, która wejdzie do obszaru później. Wybór w `docs/DO-DECYZJI.md` („Obszary: karty w czacie”): działają przy rzucie przyciskiem „Nałóż”. Gdy autor powie, że działają też przy wejściu, wystarczy dopisać pole `skutkiObszaru` w pliku Pyłu.

Pył Alastrowy, Pył z Bielunia, Pył Pieprzowy, Pył z Dusiołka, Pył z Parzenicy, Pył z Sennika, Pył z Szałwii Wieszczej, Uśmiech Mory.

### Poprawka ręczna i rzadkie przypadki (10)

Mazari: droga Motyl, Efekt Motyla (10) (drugie działanie Pyłu na tę samą postać: system nie powtarza efektu, który już na niej jest, a Pyły nie mają listy skutków do powtórzenia), Jady bestii Czad (Jad Czada), Turiańska Śmieszka (Jad Śmieszki) i Złocień Królewski (Jad Złocienia) (trafienie cechą bestii nie zostawia na ofierze efektu, który karta na początku tury mogłaby znaleźć), Mazari: droga Sokół, Skrzydła (10) (różne bronie w jednym teście), Róża Cieni: Dotyk Róży (3) (wynik Ataku Wręcz z Alokacji), Sokolnik: Oślepienie (5) (Przebicia jako obrażenia), Szeptun: Szepty (1) (przypadłość opisana jako zasada), Wiara: Boska Opatrzności, Wiara: Mocy Promieniejąca.

### Gracz dodaje albo zakłada rzeczy na karcie (8)

Dziki Mag: Płynne Przeniesienie (7), Awanturnik: Zgarnięcie (2), Awanturnik: Szybka Wymiana (9), Brązowi Magowie: Magia Przemiany (1), Fioletowi Magowie: Formuła Zaklinająca (1), Zieloni Magowie: Zielona Magia (1), Grimuar, Popisowy Numer.

### Dopiski, które nie są lukami

Na liście nie ma dopisków, które tylko mówią, gdzie kliknąć (system liczy, a gracz wybiera cel albo moment), ani tych,
które mówią, że system liczy coś sam (na przykład mutacje, które karta odejmuje sama, cechy bestii liczone przez
kartę, tabele zasad). Przy przeglądzie odrzuciliśmy około 45 takich dopisków, które wyglądały na luki.

## Liczba pozycji

| Partia | Pozycje | Zrobione |
|---|---|---|
| 1.1 Inkantacje i zaklęcia | 27 | 27 |
| 1.2 Akcje i reakcje | 19 | 19 |
| 1.3 Kto powalił i kto unieruchomił | 5 | 5 |
| 1.4 Tatuaże Mazari i trucizny | 13 | 13 |
| 1.5 Znaczniki, powtórne „Nałóż”, Moc | 22 | 22 |
| 1.6 Zapamiętane wybory | 6 | 6 |
| 2.1 Położenie żetonów | 78 | 44 |
| 2.2 Stan celu i własny stan | 33 | 0 |
| 2.3 Wynik ataku | 33 | 0 |
| 2.4 Zapisane zdarzenia | 45 | 0 |
| 2.5 Ekwipunek, karta, pierwsza tura | 42 | 0 |
| 2.6 Limity rozwoju | 25 | 25 |
| 2.7 Formuły i emocje | 20 | 20 |
| 3.1 Obszary na mapie | 30 | 29 |
| 3.2 Początek tury z efektu na postaci | 12 | 12 |
| 4.1 Atrybuty | 25 | 25 |
| 4.2 Zdejmowanie stanu i leczenie | 21 | 21 |
| 4.3 Odporność | 4 | 0 |
| 4.4 Siła Unieruchomienia | 11 | 0 |
| 4.5 Koncentracja | 3 | 0 |
| 4.6 Inne efekty | 9 | 0 |
| **Razem do zrobienia (A, B, D, E)** | **483** | **268** |
| Zostaje opisem (C) | 310 | |
