# Zwierzęcy Towarzysze i obszary na mapie: projekt

Dwie duże części gry mają dziś na karcie sam opis: Zwierzęcy Towarzysze (prawie cały Władca Bestii) i obszary na
mapie (Pył, Oliwy, Miny, Sztandar). Ten dokument opisuje, co mówią zasady, jak można to zrobić w Foundry i co ustalił użytkownik (sekcje
„Decyzje użytkownika”). Przy obszarach decyzje użytkownika zastępują wariant 2 w części, w której się różnią.

## Co już działa w systemie

- Bestia ma własny rodzaj aktora i własną kartę. Atakuje, broni się, dostaje obrażenia i stany tak jak postać.
  W Bestiariuszu jest na razie tylko Wilk.
- Karta postaci liczy Akcje i Reakcje (śledzi, nie blokuje). Akcja albo reakcja zapisana w ramce w opisie zdolności
  staje się przyciskiem na liście akcji. Efekty czasowe („do początku twojej następnej tury”) trafiają na kartę
  postaci jako osobny wpis i same się kończą.
- Nie ma: powiązania postaci z jej bestią, rzutu preparatem alchemicznym (receptury są tylko listą z liczbą sztuk)
  ani niczego, co system sprawdzałby na mapie poza odległością do celu w oknie ataku. Flanka jest pozycją do
  zaznaczenia w oknie ataku.
- Foundry v14 bez modułów daje Regiony: obszar narysowany na scenie (koło, prostokąt, wielokąt), który można
  przypiąć do żetonu i który sam zgłasza, że żeton do niego wszedł, wyszedł albo zaczyna w nim turę. System może
  dopisać Regionowi własne zachowanie. Dokumentacja v14 przenosi dane dawnych szablonów obszaru do Regionów, więc
  obszary budowałbym na Regionach. Sprawdziłem to tylko w dokumentacji, nie w działającym Foundry.

## A. Zwierzęcy Towarzysze

### Co mówią zasady

- **Więź Empatyczna.** Władca Bestii wybiera zwierzę z Księgi Bestii. Umiejętność Zwierzęta musi być co najmniej
  równa Trudności zwierzęcia, a więź kosztuje Trudność × 5 PD. Gdy jedna strona więzi dostaje obrażenia, druga
  dostaje 1 nieuniknione obrażenie Ogłuszające. Gdy jedna strona ginie, druga dostaje 5 obrażeń i rzuca test Woli
  o trudności 3; przy porażce traci 1 poziom Intuicji.
- **Komendy** to akcje właściciela: Atakuj (najwyżej jeden atak towarzysza na turę z tej Komendy), Ruszaj
  i Broń się (Intuicja towarzysza dodana do jego Obrony do początku następnej tury właściciela). **Szybkie
  Komendy** to reakcje właściciela: Przeczucie, Teraz, Znikaj. Na poziomach 3, 6 i 9 Trening Towarzysza podnosi
  dwa atrybuty towarzysza. Kleszcze to wspólny atak właściciela i towarzysza.
- **Kogo dotyczy:** archetyp Władca Bestii i jego 7 typów (Asan z wierzchowcem, Mistrz Stada z kilkoma
  towarzyszami, Pan Kotów, Psubrat, Sokolnik, Treser, Żmijołap), razem ok. 72 zdolności. Do tego 7 atutów: Sfora,
  Alfa, Komendy Bojowe, Bezpieczny Splot, Pomocne Przeczucie, Zasłona Towarzysza i Chowaniec (ten wymaga też
  Czarownika, więc czeka na przebudowę magii).
- Zdolności typów dzielą się na cztery grupy: Komendy i reakcje kosztujące akcje właściciela (najwięcej), premie
  na czas (efekty czasowe już to umieją), położenie na mapie (sąsiedztwo, flanka, ruch w linii prostej przy Pędzie,
  Oplecenie, przy którym wąż jedzie razem z postacią, Tratowanie, W Niebo) oraz warunek „gdy w jednej turze ty
  i twój towarzysz traficie tego samego przeciwnika”.

### Warianty

1. **Sam opis (prawie bez pracy).** MG daje graczowi bestię jako drugiego aktora, którego gracz jest właścicielem.
   Gracz stawia jej żeton, atakuje z karty bestii i sam odejmuje sobie Akcję na swojej karcie. System liczy atak,
   obronę i obrażenia bestii, bo to już działa. Nie liczy Więzi, kosztu PD ani Komend. Ryzyko: wszystko zależy od
   pamięci gracza, a Władca Bestii gra się trudniej niż inne archetypy.
2. **Towarzysz przypięty do postaci (średnio dużo pracy). Moja propozycja.** Na karcie postaci jest miejsce
   „Towarzysze”; gracz przeciąga tam bestię z Bestiariusza albo z listy aktorów. Od tej chwili:
   - Komendy (Atakuj, Ruszaj, Broń się i Komendy typów) są przyciskami na liście akcji właściciela. Gracz klika
     „Atakuj”, system odejmuje mu Akcję i otwiera okno ataku bestii z jej żetonu. „Broń się” odejmuje Akcję i kładzie
     na bestię efekt czasowy. Szybkie Komendy odejmują Reakcję. Darmowe Komendy (Trening Obronny, Bez Słów) system
     tylko odnotowuje.
   - Gdy MG albo gracz zadaje obrażenia przyciskiem „Zadaj obrażenia” jednej stronie więzi, druga od razu dostaje
     1 punkt obrażeń Ogłuszających. Przy śmierci jednej strony czat pokazuje drugiej przycisk testu Woli.
   - Koszt więzi wlicza się do PD wydanych przez postać. Trening Towarzysza gracz wpisuje sam na karcie bestii.
   - Przy kilku towarzyszach (Mistrz Stada, Sfora) gracz wybiera bestię w oknie Komendy.
   - Warunki zależne od mapy (towarzysz sąsiaduje, flanka, Oplecenie, W Niebo) są pozycjami do zaznaczenia w oknie
     ataku albo obrony, tak jak dziś flanka. Żeton bestii gracz przesuwa sam.

   System liczy więc akcje, więź, premie na czas i PD; nie sprawdza położenia żetonów. Praca: nowe powiązanie
   postaci z bestią, przyciski Komend, obrażenia z więzi i ok. 72 zdolności jako treść z efektami, które system już
   zna. Ryzyko: gracz musi być właścicielem bestii, a obrażenia z więzi muszą dojść do karty, której właściciel jest
   przy innym komputerze (system ma już na to mechanizm przy nakładaniu efektów).
3. **Pełna obsługa mapy (dużo pracy).** Wariant 2, a do tego system sam sprawdza sąsiedztwo i flankę żetonów,
   przesuwa żeton bestii przy Opleceniu, Goń! i Podmianie, liczy metry w linii prostej, pamięta trafienia w turze
   i prowadzi Tratowanie pole po polu. Ryzyko: dużo kodu dla jednego archetypu i dużo przypadków na mapie (rozmiar
   żetonu, ruch cofnięty przez gracza). Błąd w takim sprawdzaniu blokuje gracza, a zasada projektu każe śledzić,
   nie blokować.

Propozycja: wariant 2. Z wariantu 3 warto później wziąć tylko samo sprawdzanie sąsiedztwa i flanki, bo przyda się
też poza towarzyszami.

### Decyzje użytkownika

Wariant 2, z tymi ustaleniami:
1. Bestia nie ma własnego miejsca w kolejce inicjatywy: działa tylko przez Komendy w turze właściciela.
2. Żetonem bestii rusza i rzuca za nią gracz, jej właściciel.
3. Obrażenie z więzi: czat pokazuje przycisk „Zadaj”, system nie zadaje go sam.
4. Koszt więzi gracz wpisuje ręcznie w PD na karcie; system go nie liczy.
5. Bestiariusz (bestie dla każdego typu Władcy Bestii) to osobna praca do zaplanowania, przed towarzyszami albo
   razem z nimi.

### Pytania do autora zasad

1. Własne akcje towarzysza: rozstrzygnięte (odpowiedzi graczy, gracze 17 · P3-1, `docs/ODPOWIEDZI-GRACZY.md`):
   towarzysz działa tylko na Komendy.
2. Komenda Atakuj przy kilku towarzyszach: rozstrzygnięte (gracze 18 · P3-2): atakuje jeden z nich.
3. Ból z więzi: rozstrzygnięte (gracze 15 · P3-3): nie wraca na pierwszą stronę.

## B. Obszary na mapie

### Co mówią zasady

- **Rzut preparatem:** test Ataku umiejętnością Alchemia, zasięg 10 m. Rzut w przeciwnika to spór z jego Obroną,
  rzut w miejsce ma trudność 4. Każdy brakujący sukces przesuwa preparat o 1 m w kierunku z rzutu 1k8. Każdy
  w zasięgu efektu poza celem może wykonać reakcję Ucieczki.
- **Pył** unosi się do początku następnej tury rzucającego. Kto zaczyna turę na polu z Pyłem albo przez nie
  przechodzi, dostaje efekt i Zatrucie, najwyżej raz na jeden ruch.
- **Oliwa** pali się do początku trzeciej tury rzucającego i działa jak Pył, a do tego każdy metr przebyty po
  płonącym polu zadaje 1 nieuniknione obrażenie Fizyczne.
- **Petarda** wybucha od razu w trzech strefach o malejącej sile. **Mina** (Saper) to petarda zostawiona na polu:
  wybucha, gdy ktoś na nie wejdzie, albo na reakcję Boom!; Ukryta Mina dokłada test Ukrywania.
- **Sztandar** (Herold, typ Chorąży): Okrzyk rzucony na Sztandar działa na pola w promieniu 1 m, później 2 m i 3 m.
  Sojusznicy w obszarze mogą dostać 1 kość do Ataku albo Obrony, a postać wchodząca w obszar może dostać reakcję
  Obdarowania. Obszar liczy się od pola Sztandaru: gdy chorąży go trzyma, od pola chorążego, a gdy Sztandar jest
  wbity, od pola, na którym stoi. 1 m to pola sąsiednie, a chorąży trzymający Sztandar też jest w obszarze
  (Siła Symbolu: „wszyscy sojusznicy (i ty) w jego obszarze”).
- **Pył i Oliwa działają na każdego w obszarze**, także na rzucającego i jego sojuszników. Gdy efekt ma dotyczyć tylko
  wrogów, strona pisze to wprost („każdy przeciwnik” w Duszącej Mieszance).
- **Kogo dotyczy:** Alchemik (Cień, Piroman, Saper i Droga Motyla u Mazari) oraz Herold (Chorąży), razem ok. 26
  zdolności, do tego atuty Wybuch, Rozpylanie i Roznoszenie Pyłu, a w opisie Rozsypanie, Ukryta Mina i punkt
  obrażeń przy wybuchu z Akademii Wojennej w Żagwi.
- Na stronie zasad nie znalazłem rozmiaru podstawowego obszaru Pyłu i Oliwy ani zasięgu stref Petard; są tylko
  zdolności, które ten obszar zwiększają.

### Warianty

1. **Rzut preparatem bez mapy (mało pracy).** Przy każdej Oliwie, Pyle i Petardzie w panelu Alchemii jest przycisk
   „Rzuć”. Otwiera okno ataku Alchemią (w przeciwnika albo w miejsce), odejmuje Akcję i jedną sztukę. Karta czatu
   pokazuje wynik, o ile metrów i w którą stronę preparat poleciał (system sam rzuca 1k8), opis efektu i przycisk
   „Nałóż” dla zaznaczonych żetonów, z punktem obrażeń z Akademii w Żagwi. Obszar MG rysuje sam albo pomija, a kto
   w niego wchodzi, pilnują gracze. Ryzyko małe. Ten krok jest potrzebny w każdym wariancie.
2. **Obszar na mapie, który pamięta czas i przypomina (średnio dużo pracy). Moja propozycja.** Wariant 1, a do tego
   system po rzucie stawia na scenie Region w miejscu trafienia, w kolorze rodzaju preparatu. Region pamięta, kto
   rzucił, i sam znika w porę: Pył na początku następnej tury rzucającego, Oliwa na początku jego trzeciej tury,
   dłużej przy zdolnościach Piromana, Cienia i Motyla. Gdy żeton wejdzie w obszar albo zacznie w nim turę, w czacie
   pojawia się karta, np. „Wilk wszedł w Ognistą Oliwę: Podpalenie 2, 1 obrażenie za każdy metr”, z przyciskiem
   „Nałóż”. System nic nie nakłada sam, bo gracz może cofnąć ruch.
   - Sztandar to Region przypięty do żetonu Chorążego o promieniu zależnym od poziomu. Okrzyk na Sztandar pokazuje
     przyciski dla wszystkich żetonów w obszarze.
   - Mina to mały Region widoczny tylko dla MG i Sapera; wejście w niego daje kartę „Mina wybucha” z rzutem
     obrażeń.
   - Niosący Pył i Rozpylanie: gracz sam przesuwa albo poszerza Region na mapie.

   Ryzyko: Foundry zgłasza wejście w Region tylko wtedy, gdy MG jest zalogowany (przy grze zawsze jest), a rozmiary
   obszarów musi podać autor zasad.
3. **Pełna automatyka (dużo pracy).** Wariant 2, a system sam nakłada efekty i Zatrucie, liczy metry po płonących
   polach, liczy strefy Petard dla każdego w zasięgu razem z jego Ucieczką, sprawdza, czy obszary na siebie
   zachodzą (Wybuch, Dusząca Mieszanka), a Taniec Motyla atakuje wszystkie pola z Pyłem. Ryzyko: cofnięty ruch
   nakłada efekt dwa razy, a wiele szczegółów zasad trzeba by najpierw ustalić z autorem.

Propozycja: najpierw wariant 1, potem wariant 2. Wariantu 3 nie robić.

### Decyzje użytkownika

1. Obszar jak w systemie WFRP4e: gracz bierze z karty czatu albo z karty postaci kształt obszaru i kładzie go na
   mapie; żetony w obszarze stają się zaznaczonymi celami (jak klawisz T). Obszar może zostać na mapie dla pamięci.
   Jak dokładnie robi to WFRP4e, trzeba podejrzeć na komputerze, na którym jest zainstalowany (na tym go nie ma).
2. Efekt nakłada się przyciskiem „Nałóż” z karty czatu albo z karty postaci tego, kto efekt wywołał, na zaznaczone
   cele. Gdy ktoś wejdzie w obszar leżący na mapie, gracz albo MG zaznacza go (T) i nakłada efekt tym samym
   przyciskiem. System nic nie nakłada sam.
3. Obszar kładzie na mapie gracz (punkt 1), nie system.
4. Mina jest widoczna dla wszystkich.

### Pytania do autora zasad

1. Rozmiary obszarów: rozstrzygnięte. Użytkownik z podręcznika (Receptury alchemiczne): Oliwa 3 × 3 pola, Pył 5 × 5,
   Petarda 5 × 5 w trzech strefach (pole wybuchu, pola o 1 kratkę dalej, pola o 2 kratki dalej). Gracze 14 · P3-4:
   Pożar, Rozlanie i Potężny Wybuch dodają 1 m w każdą stronę.

## Od czego zacząć

- **Od razu, bez czekania na autora:** przycisk „Rzuć” przy preparatach (wariant 1 obszarów). Daje Alchemikowi
  podstawę pod obszary oraz pod atuty z premią do rzutu preparatem.
- **Potem obszar kładziony na mapie** według decyzji z sekcji B: gracz kładzie kształt z karty czatu albo z karty
  postaci, żetony w środku stają się celami, a efekt nakłada przycisk „Nałóż”. Najpierw podejrzeć, jak robi to WFRP4e.
  Rozmiary obszarów do czasu odpowiedzi autora gracz ustawia przy kładzeniu.
- **Bestiariusz:** bestie dla każdego typu Władcy Bestii, osobna praca.
- **Towarzysz przypięty do postaci** z Komendami Atakuj, Ruszaj i Broń się w turze właściciela i z przyciskiem
  „Zadaj” dla obrażeń z więzi. Potem zdolności typów, każdy typ razem ze swoją bestią w Bestiariuszu.
