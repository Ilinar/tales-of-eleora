# Do decyzji Ilinara

Tu trafiają wybory wyglądu i działania, których nie rozstrzygają ani zasady, ani wcześniejsze decyzje. Praca nad
nimi się nie zatrzymuje: system działa według wyboru opisanego niżej, a Ilinar może go zmienić. Po decyzji wpis
znika, a decyzja trafia do `docs/DECYZJE.md`. Pytania o treść zasad są w
`docs/PYTANIA-DO-AUTORA.md`.

Każdy wpis mówi: co wybrano, jakie są inne możliwości i gdzie to zmienić.

## Magia

- **Zdolności magiczne w oknie Inkantacji**: Ulubione Słowo to pozycja do zaznaczenia (albo tylko przy słowie
  wpisanym w efekcie); darmowe Wzmocnienia z „możesz dodać” (Potężna Inwokacja) są zaznaczone, gracz może odznaczyć;
  niższy poziom nie działa w Emanacjach i Pieśniach. Zmiana: `module/rules/magia-zdolnosci.mjs`.
- **Przedmioty z poziomu** (Podstawowa Formuła, Podstawowa Inwokacja i inne) dodają się raz, gdy postać osiąga poziom,
  i nie wracają po usunięciu; nie dublują przedmiotu o tej nazwie. Zmiana: `module/postac/rozwoj.mjs`.
- **Obszary zaklęć w treści**: Emanacje mają kształt i rozmiar z obrazków na stronie, a gdy obrazek przeczy tekstowi, wygrywa
  tekst. „3 sąsiadujące pola” to rząd trzech pól przed postacią, przy Dzikim Cięciu szerszy o jedno pole z każdego końca za
  Przesycenie. Obszar Emanacji rośnie sam za Przesycenia z rzutu. Gdy Dziki Mag wymienia
  Przesycenia na Wzmocnienia (Dzika Emanacja), system dalej liczy obszar ze wszystkich Przesyceń, a gracz sam go
  zmniejsza. Inna możliwość: pytanie o wymianę przed położeniem obszaru. Zmiana: pole `obszar` w plikach zaklęć,
  `poWyladowaniu` w `module/walka/emocje.mjs`.
- **Rzeka Ognia** („5 sąsiadujących pól”, zasięg 6 metrów): pas szeroki na 5 pól i długi na 6 metrów przed postacią. Na
  obrazku ma 5 metrów, a pierwszy rząd tylko 3 pola. Inna możliwość: dokładnie jak na obrazku. Zmiana: pole `obszar`
  w `content/dzika-magia/gniew/rzeka-ognia.md`.
- **Emanacje bez przycisku „Połóż obszar”.** Obrazek pokazuje kształt, którego system nie ma, więc wpis nie udaje dokładnego
  obszaru i pola zaznacza gracz:
  - „młot”, czyli jedno pole i za nim rzędy po trzy (Osamotnienie, Rdza, Pewność, Oczyszczający Podmuch, Odnowa,
    Trzask z Entuzjazmu, Przypływ Adrenaliny);
  - szeroki stożek od rzędu trzech pól (Fortuna, Animusz, Błysk, Grzmot z Entuzjazmu, Przełamanie Limitów);
  - krzyż, który rośnie (Mdłości, Gorycz, Pęta Smutku), grot (Hańba), trzy linie z pustymi polami między nimi (Bezradność,
    Przepełnienie Lękiem) i koło ze ściętymi rogami (Rozluźnienie, Uniesienie).

  Osamotnienie bez obszaru na mapie nie wyłącza flanki samo. Inna możliwość: dodać do systemu „młot” i szeroki stożek, co da
  przycisk 12 zaklęciom, albo położyć podobny kształt mimo różnicy. Zmiana: `polaKsztaltu` w `module/rules/obszary.mjs`,
  pole `obszar` w plikach zaklęć.
- **Emanacje, których obszaru nie da się ustalić** (Nosiciel, Izolacja, Ohyda, Czempion, Igły Zgorszenia, Wodrak, Tuba, Lekkość,
  Podporządkowanie, Błyskawica, Wiązka Błyskawic), też nie mają przycisku do odpowiedzi autora. Nie mają go też Emanacje bez
  obrazka i te, którym każde Przesycenie dodaje jedno pole (Płomienny Zamach, Uziemienie, Grzmot ze Smutku, Cięcie Tafli,
  Wichrowa Włócznia).
- **Emanacje z kilku części.** Szpony Śmierci i Pęknięcie to trzy linie, które zaczynają się na drugim polu od maga (na wprost
  i na oba skosy). Odpady to dwie linie i trzy kolejne za każde Wzmocnienie. Moczary to dwa rzędy trzech pól położone na krzyż.
  Gracz kładzie części po kolei, a postać w dwóch częściach dostaje efekt raz (przy Odpadach „Nałóż” można kliknąć kilka
  razy). Inna możliwość: jeden gotowy kształt. Zmiana: `czesci` w pliku zaklęcia.
- **Zaklęcia na jedną postać, które rosną za Przesycenia** (Zawahanie, Senność, Wywyższenie, Szept, Działaj!, Wyostrzenie
  Zmysłów): „Połóż obszar” pojawia się od pierwszego Przesycenia, z promieniem 1 metra za każde. Inna możliwość: przycisk
  zawsze, z obszarem jednego pola. Zmiana: `metry: 0` w pliku zaklęcia, `obszarZaklecia` w `module/rules/magia-zdolnosci.mjs`.
- **Małe różnice między systemem a obrazkiem.** Kurz i Zgniecenie z Przesyceniem mają w systemie zwykły stożek (na obrazku
  dalszy rząd ma o 2 pola mniej). Grzęzawisko Osłabienia ma w pierwszym rzędzie 5 pól, a nie 3. Bagno Zatracenia to koło wokół
  maga, bo tak mówi tekst, z rozmiarem 5 na 5 pól z obrazka. Zmiana: pole `obszar` w plikach zaklęć.
- **Pas i linia to pola kratki, jak Stożek.** Zaczynają się na polu obok kursora i mają 8 kierunków, bo na ukos zwykła
  linia Foundry obejmuje trzy razy więcej pól niż obrazek na stronie. Linii pod innym kątem (np. do celu 3 pola w bok
  i 1 w górę) położyć się nie da. Inna możliwość: dowolny kąt, ale z nadmiarem pól. Dotyczy to też Wiązki, Fali, Ściany
  i Języka Płomieni. Zmiana: `KSZTALTY_Z_POL` i `polaKsztaltu` w `module/rules/obszary.mjs`.
- **Ulubiony Kształt i Intuicyjna Przemiana** (Brązowi Magowie) obniżają Trudność słowa, a nie jego poziom, bo strona
  mówi o Trudności. Koszt Wzmocnienia zostaje więc bez zmian. Inna możliwość: niższy poziom słowa, czyli też tańsze
  Wzmocnienia. Zmiana: `content/archetypy/mag/brazowi-magowie.md`.
- **Brzmienie Magii** (Bard) ma na liście akcji przycisk, który tylko pokazuje opis i zużywa Akcję, bo każda ramka
  akcji ze strony dostaje przycisk. Emanację gracz wyładowuje w sekcji Dzika Magia, a opis ostrzega, żeby nie klikać
  obu. Inna możliwość: ramka bez przycisku. Zmiana: `content/archetypy/czarownik/bard.md`.
- **Obszar zaklęcia** trwa jedną turę; gracz przedłuża go w panelu „Obszary na mapie”. Gusła, Piętno i Łaska zostają
  ramką z opisem (Gusła i Piętno: +1 i +2 w polu „Liczba Wzmocnień”). Zmiana: `module/walka/obszary.mjs`, treść zdolności.
- **Premia Instrumentu do Koncentracji** (Bard): tylko u postaci z Muzyką Duszy, sama; liczy się najlepszy noszony
  przedmiot z kośćmi do Występów albo atut Pieśniarz, bez sumowania; Muzyk nie jest Instrumentem. Kości Instrumentu
  są też w oknie Pieśni do zaznaczenia. Zmiana: `premiaInstrumentu` w `module/rules/bard.mjs`, `inkantujPiesn`
  w `module/walka/emocje.mjs`.
- **Pieśni**: efekt „do końca tury” kończy się z końcem tury Barda; Ciągłość Pieśni zaznacza się sama przy tej samej
  Pieśni; Mistrzostwo daje +2 Wzmocnienia przy udanej; nieudana Pieśń kosztuje Akcję i Koncentrację, bez Wybuchu.
  Zmiana: `MAGIA.bard` w `module/config.mjs`, `inkantujPiesn`.
- **Dzika Magia, czas Emanacji**: efekt do następnej tury rzucającego. Inna możliwość: do końca tury celu. Zmiana:
  `domyslnyKoniec` w `module/rules/efekty-czasowe.mjs`.
- **Skupienie i Wyładowanie** kosztują Akcję albo Reakcję i obniżają Koncentrację o 1, jak inne Inkantacje. Skupienie
  z 0 sukcesów nie zaczyna zaklęcia. Inna możliwość: Skupienie bez spadku Koncentracji. Zmiana: `zaplac`
  w `module/walka/emocje.mjs`.
- **Nieudane Wyładowanie**: Zerwanie i osobny Wybuch Mocy dla każdej skupionej emocji; nieudana Emanacja złożona daje
  jeden Wybuch z sumą Mocy, a gracz wybiera tabelę jednej z emocji. Wyładowanie bez pasującej Emanacji pyta
  o potwierdzenie i zrywa zaklęcie bez testu. Zmiana: `wybuchyPoZerwaniu` w `module/rules/emocje.mjs`.
- **Dzika Emanacja** (Przesycenia na Wzmocnienia, 3 za 1) to podpowiedź na karcie; pole „Liczba Wzmocnień” poprawia gracz. Inna
  możliwość: drugi przycisk „Nałóż” z przeliczeniem. Zmiana: `wyladowanieMocy`, liczba
  w `MAGIA.emocje.przesyceniaNaWzmocnienie`.
- **Przypisany poziom Emanacji**: od poziomu Emanacji do puli Intuicji, najwyżej 6. Zmiana: `poziomyPrzypisania`.
- **Emanacje w polach** (Mdłości, Nosiciel, Popiół, Wulkan, Żar, Grzęzawisko, Trujące Błota, Senność, Ukochani):
  „Nałóż” klika gracz albo MG przy każdym wejściu do pola lub początku tury w nim. Gorączka: „Nałóż” daje Osłabienie,
  2 obrażenia na początku tury zadaje MG. Zawahanie (1 Smutku i 1 Strachu) i Fascynacja (1 Strachu i 1 Radości) mają
  wymagania przyjęte do odpowiedzi autora. Żar, Grzęzawisko i Senność działają dopiero przy ruchu, na początku tury albo po
  reakcji, więc przy „System nakłada sam” też czekają na „Nałóż” (`czeka: true` w polu `obszar`). Zmiana: pliki
  `content/dzika-magia/`.
- **Emanacje z Atakiem Okazyjnym** (Płomienny Zamach, Grzmot, Cięcie Tafli, Wichrowa Włócznia, Uskrzydlona Szarża):
  gracz nakłada je na siebie do końca swojej tury; premia działa tylko przy Ataku Okazyjnym. Zaklęcia Umysłu trwają
  do Wyzwolenia; Emanacje bez czasu do końca rundy. Dwie Inspiracje mają pliki `inspiracja-poziom-1.md`
  i `inspiracja-poziom-3.md`. Zmiana: pliki `content/dzika-magia/`.
- **Tabele Wybuchu Mocy** są w kompendium „Tabele losowania” w module z treścią; każdy wynik to nagłówek `## N – Nazwa`.
- **Wezwania i Doksologie ze stanami** mają stan bez limitu tur (kończy się według zasad stanu); efekty premii trwają
  do następnej tury rzucającego. Nazwy robocze Litanii bez nazwy i z powtórzoną nazwą są w dopiskach „W Foundry”.
  Zmiana: pliki `content/wiara/`.
- **Iluzje z obrażeniami na początku tury przeciwnika** (Zbrojny, Bestia, Oddział) i Bliski nie mają efektu w nagłówku, bo
  system zadałby obrażenia od razu; nakłada MG. Zmiana: `content/arkana/projekcje-iluzji/`.
- **Kształty Projekcji Formy na kratce kwadratowej.** Stożek położony na ukos to kwadrat, który dotyka punktu zaczepienia
  rogiem. Pole punktu zaczepienia nie należy do Stożka, Trójzęba i Gwiazdy. Trójząb to linia w wybranym kierunku i dwie na
  ukos obok niej. Kwadrat (Dłoń Bryzara, Baldachim Cieni, Sceneria, Budowla) ma punkt zaczepienia w rogu i cztery
  ułożenia. Ten sam układ pól ma każdy stożek, także Zionięcie i Trujący Rzyg. Bok i promień kształtu mają najwyżej 50 pól.
  Na heksach i bez siatki kształty są przybliżone liniami, stożkiem i kwadratem Foundry. Inna możliwość: węższy
  Trójząb albo punkt zaczepienia w obszarze. Zmiana: `polaKsztaltu` w `module/rules/obszary.mjs`.
- **Rozmiary przyjęte:** Niebezpieczeństwo to koło o promieniu 1 metra, a Baldachim Cieni kwadrat 3 na 3 metry. Zmiana: pole
  `obszar` w `content/arkana/projekcje-iluzji/`.
- **Szlak i Błyskawica** to jeden obszar z kilku części, więc postać, która stoi w dwóch, dostaje efekt raz. Tego, czy
  część zaczyna się tam, gdzie skończyła się poprzednia, pilnuje gracz. Inna możliwość: ostrzeżenie. Zmiana: pole
  `czesci` w pliku słowa, `polozObszar` w `module/walka/obszary.mjs`.
- **Okno „na kogo działa”** (Kontrolowana Sfera, Żywe Łańcuchy i każda formuła ze słowem Wyłączenie) zapisuje wybrane
  postacie. Kto wejdzie w obszar później, nie jest wybrany i zostaje mu „Nałóż na zaznaczone”. Zamknięcie okna anuluje
  położenie. Przy Deszczu okno pyta o tę samą postać tylko raz. Liczby odznaczonych przy Wyłączeniu system nie sprawdza.
  Inna możliwość: pytanie o każdego, kto wejdzie. Zmiana: `oknoWyboru` w `module/walka/obszary.mjs`.
- **Na kogo działa obszar.** Pole `obszar.dla` mówi, czy zaklęcie działa na wszystkich w obszarze, na sojuszników,
  na przeciwników czy na wszystkich oprócz rzucającego. Bez niego ustawienie „System nakłada sam” dawałoby premie Inwokacji
  Obronnej także wrogom. Mają je Pieśni oraz te Emanacje, których tekst wprost mówi, kogo dotyczą. Kto jest sojusznikiem,
  mówi nastawienie żetonu. Inna możliwość: efekt zawsze na wszystkich,
  a gracz cofa zbędne. Zmiana: pole `dla` w pliku zaklęcia, `obszarDotyczy` w `module/rules/obszary.mjs`.
- **Emanacje na „wszystkie postacie”** (np. Rozrzewnienie, Kraken, Żywa Woda, Płaszcz Wody, Gotowość, Inspiracja) nie mają `dla`,
  więc przy „System nakłada sam” dostają je wszyscy w obszarze: także wrogowie premie, a sojusznicy i sam mag kary. Zbędne
  nałożenie cofa prawy klik. Obrazki nie malują pola maga, więc możliwe, że aura go nie obejmuje (pytanie do autora). Inna
  możliwość: `dla: inni` przy aurach albo `dla: sojusznicy` przy premiach. Zmiana: pole `dla` w plikach zaklęć.
- **„System nakłada sam” po położeniu obszaru.** Efekt dostają ci, którzy stoją w obszarze w chwili położenia. Kto wejdzie
  później albo na kogo gracz przesunie obszar, ma na karcie przycisk „Nałóż”. Żetonów ukrytych przez MG system nie
  obejmuje sam, a gracz nie widzi ich na przyciskach. Porażka odwrócona Kością Heroizmu już po położeniu obszaru niczego
  sama nie nakłada. Inna możliwość: efekt także przy wejściu. Zmiana: `nalozPoObszarze` w `module/walka/efekty-czasowe.mjs`.
- **Dopóki obszar nie leży na mapie,** karta ma przyciski „Nałóż” dla postaci wskazanych przed rzutem, a gdy nikogo nie
  wskazano, „Nałóż na zaznaczone”. Efekt można więc nałożyć ręcznie także bez mapy. „System nakłada sam” czeka na
  położenie obszaru i nie nakłada efektu na wskazanych przed rzutem. Zmiana: `czekaNaObszar`
  w `module/walka/efekty-czasowe.mjs`.
- **Kolejna Alokacja albo Projekcja w formule** (Bryzara, Wolna, Mokoszy) daje kartę z nowym przyciskiem „Połóż obszar”.
  W nowym miejscu działają wszystkie Intencje i Słowa Żywiołów tej formuły. „System nakłada sam” pomija postać, którą ta
  formuła trafiła już w tej turze. Nowa Intencja bez nowej Alokacji i Projekcji nie daje przycisku. Zmiana: `obszarKarty`
  w `module/rules/arkana.mjs`.
- **Słowa Mocy dodane do karty postaci wcześniej** nie mają zapisanego obszaru, więc system bierze go z kompendium. Karty się
  przy tym nie zmieniają. Starsze Emanacje i Pieśni biorą z kompendium tylko to, na kogo działają: nowy rozmiar dostaną po
  usunięciu z karty i dodaniu jeszcze raz. Kto celowo usunął obszar ze Słowa Mocy, zobaczy go znowu. Zmiana: `obszarZKopii`
  w `module/rules/magia-zdolnosci.mjs`.
- **Siła Projekcji Pętających** (Sznur, Łańcuch, Pole Łańcuchów, Żywe Łańcuchy) to Trudność Wyzwolenia i punkty życia
  projekcji, nie poziom stanu; Unieruchomienie do Wyzwolenia. Zmiana: pliki `content/arkana/projekcje-petajace/`.
- **Projekcje Transformacji** działają bez limitu tur na celu Przemiany; gracz zdejmuje efekt po końcu zaklęcia.
  Gwałtowny Wzrost daje kość do rzutów z Siłą zamiast poziomu Siły (efekt nakładany nie zmienia poziomu atrybutu).
  Chitynowy Pancerz: +2 Zasłony i Parowania (tarcza 3 przy podstawie 1). Zmiana: `content/arkana/projekcje-transformacji/`.
- **Nastie** (Walnięcie, Smagnięcie, Trzaśnięcie, Przyciśnięcie, Żywe Drzewa): obrażenia za metr ruchu konaru,
  gracz wpisuje metry w polu „Liczba metrów”. Inna możliwość: osobne pole w kodzie. Zmiana: `content/arkana/slowa-wzrostu/`.
- **Niedźwiedzia Łapa**: ramkę „**Zamach** (reakcja)” zapisano jako „**Zamach (reakcja)**”, żeby nie dawała
  przycisku każdemu magowi, który zna słowo; Zamach dostaje cel Przemiany z efektu. Zmiana:
  `content/arkana/projekcje-transformacji/niedzwiedzia-lapa.md`.
- **Słowa Kontroli po skończonej formule** nie dostają karty z „Nałóż” (karta powstaje po Alokacji); gracz nakłada
  stan z HUD żetonu. Inna możliwość: rodzaj słowa „poza formułą z kartą” w `module/rules/arkana.mjs`.
- **Słowa Zaklinania** działają do końca tury rzucającego, jak Na Dłoń; Broń! do usunięcia po przyjętym Ataku.
  Zmiana: `content/arkana/slowa-zaklinania/`, `slowa-rozkazu/bron.md`.
- **Wiara, Wzmocnienia po rzucie**: liczbę Wzmocnień i „Nałóż” pokazuje druga karta pod kartą testu. Inna możliwość:
  „Nałóż” na samej karcie testu. Zmiana: `inkantujModlitwe` i `kartaWiary` w `module/walka/wiara.mjs`.
- **„System nakłada sam” przy Arkanach i Wierze**: karta Wiary (powstaje tylko po udanej Inkantacji) i karta efektów
  formuły nakładają efekty na zaznaczone cele same, z liczbą Wzmocnień z rzutu. Karta formuły nakłada sama tylko słowa
  nowe od poprzedniej karty (także nieudane, bo nieudane słowo i tak działa); starsze mają „Nałóż” do kliknięcia.
  Karta Wywołania nie nakłada sama, bo Wezwania w podstawowej formie zastąpiłyby mocniejsze efekty z Litanii.
  Darmowe Wzmocnienia gracz dopisuje potem w polu „Liczba Wzmocnień”, a przycisk nakłada mocniejszy wynik jeszcze raz.
  Inne możliwości: tylko słowa udane albo efekty rosnące ze Wzmocnieniami zawsze do kliknięcia. Zmiana:
  `kartaEfektow` w `module/walka/arkana.mjs`, `kartaWiary` w `module/walka/wiara.mjs`, `nakladaSamo`
  w `module/rules/efekty-czasowe.mjs`.
- **Doksologia przy niepasujących Wezwaniach**: przycisk działa zawsze, okno testu ostrzega. Inna możliwość: przycisk
  wyłączony. Zmiana: `templates/actor/czesci/magia-wiara.hbs`.
- **Wezwanie bez Inwokacji** zaczyna Litanię, z ostrzeżeniem w oknie. Inna możliwość: nie zaczyna jej. Zmiana:
  `inkantujModlitwe` w `module/walka/wiara.mjs`.
- **Dłuższa Litania**: pasuje, gdy pasują ostatnie Wezwania w liczbie Wezwań tej Litanii (strona: „co najmniej 3”).
  Zmiana: `pasujeLitania` w `module/rules/wiara.mjs`.
- **Czas efektów modlitw i Litanii**: domyślnie do następnej tury rzucającego. Zmiana: `domyslnyKoniec`
  w `module/rules/efekty-czasowe.mjs` albo pole `czasowy` w pliku modlitwy.
- **Wezwania Litanii w oknie przedmiotu**: jeden wiersz z nazwami po przecinku. Inna możliwość: osobne pola.
  Zmiana: `templates/item/przedmiot.hbs`.
- **Formuła Pętająca, koniec bez Zamknięcia**: przycisk „Zakończ” jest dopiero przy Zamknięciu, więc przy utracie
  przytomności albo Wyzwoleniu ostatniego Unieruchomionego gracz klika „Zerwij” i pomija skutek. Inna możliwość:
  „Zakończ” od pierwszej Intencji w tej formule. Zmiana: `moznaZakonczyc` w `module/rules/arkana.mjs`.
- **Słowa Formuły** (strona: „Rodzaj: Słowo Formy”) nie mają `rodzajZaklecia`, bo to nazwa grupy. Gdyby zdolność
  liczyła je według rodzaju zaklęcia, dopisać pole w plikach `content/arkana/slowa-formuly/`.
- **Słowa, które zmieniają inne słowa** (Otwarcie, Wzmocnienie, Powtórzenie, Wygaszenie): zostają opisem, gracz
  wpisuje kości, Wzmocnienia albo liczbę obrażeń w oknie. Inna możliwość: nowy efekt słowa działający na następne
  słowa formuły (`module/walka/arkana.mjs`).
- **Wygaszenie** jest w dwóch grupach (Intencje Destrukcji i Słowa Formuły), więc na liście słów są dwa wpisy o tej
  nazwie. Inna możliwość: jeden plik. Zmiana: `content/arkana/`.
- **Czas działania Intencji bez czasu na stronie**: Uniesienie i Wystrzał do końca rundy, jak Nacisk i Bariera;
  Zmiażdżenie, Wygaszenie, Wgniecenie, Zaciśnięcie, Chwyt i Słowa Umysłu bez limitu tur (gracz usuwa efekt po
  Wyzwoleniu albo walce); znaczniki Trzaśnięcia i Wytrącenia zdejmuje atak. Inna możliwość: Rozproszenie na 1 turę
  jak u Zwiadowcy. Zmiana: pola `tury` i `koniec` w plikach `content/arkana/intencje-*/`.
- **Intencje bez działania w systemie**: Wymuszone Poruszanie (Odrzucenie, Przyciągnięcie, Kontrola, Przeniesienie),
  zdejmowanie Zatrucia (Zniszczenie Trucizny), stan nakładany na początku każdej tury celu (Rozproszenie Umysłu)
  i Trudność Wyzwolenia przy efekcie zostają opisem. Inna możliwość: nowe pola efektu nakładanego
  (`module/walka/efekty-czasowe.mjs`).
- **Skutki porażki i Zerwania dla rzucającego** (obrażenia za nieudane słowo, 3 obrażenia Zerwania, Zmęczenie
  Świętokradztwa, Wybuch Mocy): wybrano przycisk na karcie czatu („Przyjmij obrażenia”, „Przyjmij Zmęczenie”, „Rzuć
  na Wybuch Mocy”), więc MG może go pominąć. Inna możliwość: system nakłada je sam. Zmiana: `module/walka/magia.mjs`
  (`zerwijZaklecie`) i karty form.
- **Zerwanie na końcu tury przy Koncentracji poniżej 0**: wybrano, że system sam kończy zaklęcie i pokazuje kartę
  Zerwania z przyciskiem skutku. Inna możliwość: tylko ostrzeżenie w czacie z przyciskiem „Zerwij”. Zmiana:
  `koniecTuryMagii` w `module/walka/magia.mjs`.
- **Jak inkantować słowo**: wybrano przyciski A/R przy każdym słowie na liście i „Zacznij” przy formule, która
  pokazuje postęp. Inna możliwość: jeden przycisk „Następne słowo” przy formule z oknem wyboru słowa. Zmiana:
  `templates/actor/czesci/magia-arkana.hbs`.
- **Karta efektów formuły z wieloma Alokacjami albo Projekcjami**: wybrano, że każda karta pokazuje wszystkie słowa
  formuły dotąd, a nowe są wyróżnione. Inna możliwość: tylko słowa nowe od poprzedniej karty. Zmiana:
  `kartaWyzwolenia` w `module/rules/arkana.mjs`.
- **Darmowe Wzmocnienia z innych słów** (Alokacje, Wolne Słowo Wzmocnienie, Powtórzenie, Rozszarpanie): wybrano,
  że gracz dopisuje je w polu „Liczba Wzmocnień” przy słowie na karcie efektów. Inna możliwość: system liczy je sam według
  słów w formule. Zmiana: `kartaWyzwolenia`.
- **Ponowienie Wezwań Kapłana**: wybrano kartę „Wezwania trwają” na początku tury Kapłana z „Nałóż” przy każdym
  Wezwaniu. Inna możliwość: system sam odnawia efekty na postaciach, które dostały je wcześniej. Zmiana:
  `poczatekTuryMagii`.
- **Kapłan czy Guślarz**: wybrano rozpoznanie po archetypie na karcie (`FORMY_MAGII.wiara.kolejnosc`). Inna
  możliwość: przełącznik w ustawieniach magii postaci. Zmiana: `module/config.mjs`.
- **Układ panelu Magia**: wybrano sekcje form jedna pod drugą w panelu Magia, widoczne, gdy postać ma archetyp albo
  przedmiot tej formy. Inna możliwość: osobne zakładki panelu dla każdej formy obok Ataków, Alchemii i Okrzyków.
  Zmiana: `templates/actor/bitwa.hbs` i `module/apps/arkusz-postaci.mjs`.
- **Proste zaklęcie (`zaklecie`) a Koncentracja**: wybrano, że rzut zaczyna śledzenie Koncentracji (spadek w turze
  bez Inkantacji, zerwanie), a „Reset Koncentracji” kończy zaklęcie. Inna możliwość: bez śledzenia, jak dotąd.
  Zmiana: `rzutZaklecia` w `module/walka/magia.mjs`.
- **Wybuch Mocy**: wybrano tabele losowania Foundry w nowym kompendium `tabele`, budowane z plików treści. Inna
  możliwość: wyniki w kodzie i sam rzut k6 na karcie. Zmiana: `tools/build-packs.mjs`, `module/walka/emocje.mjs`.
- **Inkantacja w reakcji**: wybrano przyciski A i R przy każdej Inkantacji, bez sprawdzania, czy zdolność na to
  pozwala. Inna możliwość: przycisk R tylko przy zdolności, która pozwala. Zmiana: szablony sekcji.
- **Forma prostego zaklęcia** (przedmiot `zaklecie`): system rozpoznaje ją po fragmentach pola „Typ magii”; przy
  nieznanym typie nieudana Inkantacja i Zerwanie nie mają skutku. Inna możliwość: pole wyboru formy w zaklęciu.
  Zmiana: `FORMY_MAGII` w `module/config.mjs` i `formaZTypuMagii` w `module/rules/magia.mjs`.
- **Mocniejszy efekt nałożony ponownie**: obrażeń i leczenia nie zadaje się drugi raz. Inna możliwość: zadać
  różnicę. Zmiana: `nalozNaAktora` w `module/walka/efekty-czasowe.mjs`.
- **Liczba „razy” z ramki** wypełnia pole „Ile razy”, gracz może ją zmienić (darmowe Wzmocnienia), a ramkę nakłada
  się raz na cel. Zmiana: `razyDlaCelu` w `module/rules/efekty-czasowe.mjs`.
- **„Zakończ zaklęcie”** (dawniej „Resetuj Koncentrację”) zeruje też ręczny modyfikator Koncentracji, tak jak dawny
  reset. Inna możliwość: osobne pole na ręczną zmianę. Zmiana: `zmianyKoncaZaklecia` w `module/rules/magia.mjs`.
- **Druga tura bestii** liczy się jako osobna tura, więc Koncentracja może spaść dwa razy w rundzie. Zmiana:
  `koniecTuryMagii` w `module/walka/magia.mjs`.
- **Podpowiedź przy Wzmocnieniach**: przy zmianie `MAGIA.wzmocnienie` na „stala” trzeba też poprawić tekst
  `EL.Magia.wzmocnieniaOpis` w `lang/pl.json`, bo mówi „o Poziom zaklęcia”.
- **Na Kogoś** to test sporny przeciw Zwinności celu, który broni się przyciskiem obrony. Inna możliwość: Trudność bez
  sporu. Zmiana: opcja `spor` w `inkantujSlowo`, `module/walka/arkana.mjs`.
- **Słowa Formy i Słowa Żywiołów** nie mają rodzaju zaklęcia, bo strona go nie podaje. Zmiana: pliki słów
  w `content/arkana/`.
- **Zamknięcie** system rozpoznaje po nazwie słowa. Inna możliwość: osobne pole w pliku słowa. Zmiana:
  `czyZamkniecie` w `module/rules/arkana.mjs`.
- **Darmowe Wzmocnienia z innych słów** (Na Siebie, Wzmocnienie, Powtórzenie i podobne) gracz dopisuje sam w polu
  „Liczba Wzmocnień”; mówią o tym dopiski „W Foundry” w plikach słów. Kości za Wzmocnienia Pocisku system liczy sam. Inna
  możliwość: system liczy je sam. Zmiana: `module/walka/arkana.mjs`.
- **Ikony** Słowa Mocy (`icons/svg/sun.svg`) i Formuły (`icons/svg/book.svg`) wybrane bez sprawdzenia w Foundry.
  Zmiana: `IKONY_PRZEDMIOTOW` w `module/config.mjs`.

## Zdolności typów

- **Osowiały** (Władca Bestii, śmierć towarzysza): cecha w kompendium atutów (negatywna, 0 PD, Intuicja −1 poziom),
  dodawana przyciskiem w wiadomości o śmierci, bez cofania prawym klikiem; druga śmierć nie daje drugiej cechy;
  2 tygodnie bez nowego towarzysza tylko przypomina wiadomość. Inna możliwość: efekt czasowy, cecha dodawana sama,
  ostrzeżenie przy przeciąganiu nowej bestii. Zmiana: `content/atuty/osowialy.md`, `nadajOsowialy`
  w `module/walka/towarzysze.mjs`, `maCeche` w `module/rules/towarzysze.mjs`.
- **Wyraźna Komenda** (Władca Bestii, poziom 4): dwie pozycje „+1 kość” w oknach ataku i testu towarzysza, które
  gracz zaznacza po Komendzie; Obrona towarzysza bez premii. Inna możliwość: zaznaczone same przy ataku, premia też do
  Obrony. Zmiana: `content/archetypy/wladca-bestii/_archetyp.md`, poziom 4.
- **Zatrucie z preparatów**: „Nałóż” każdej receptury z Zatruciem dolicza je celowi, także receptury bez innych
  efektów; Pył przy każdym „Nałóż” z obszaru. Oliwa nie dolicza, bo Wodraczeń zatruwa Podpalonego na początku jego
  tury. „O 1 mniej Zatrucia” dotyczy mikstur i maści tego, kto ich używa albo je podaje; efekty się sumują, Zatrucie
  nie spada poniżej 0. Pęknięta Śledziona dodaje 1 Zatrucia także z preparatów. Inna możliwość: karta tylko
  przypomina o Zatruciu. Zmiana: `daneNakladania` w `module/walka/efekty-czasowe.mjs` i `zatrucieReceptury`
  w `module/rules/efekty-czasowe.mjs`.
- **Głupik**: 2 obrażenia Ogłuszające przez Odporność przyciskiem „Nałóż”, bez wzrostu z liczbą dawek. Inna
  możliwość: nieuniknione, rosnące z dawkami. Zmiana: `content/receptury/trucizny/glupik.md`.
- **Dawki trucizny**: dawek ubywa przy „Nałóż” na karcie ataku (bez kliknięcia zostają na broni, cofnięcie ich nie
  przywraca). Truciznę można nałożyć na każdą założoną broń, także dystansową (zatrute pociski), domyślnie 3 dawki;
  dłonie tylko z Tatuażem Skorpiona. Zatrucie mnoży się przez liczbę dawek, a efekt receptury nakłada się raz. Mistrz
  Trucia czytany dosłownie: przy jednej aktywowanej dawce broń nic nie traci. Wstrząs zadaje 3 obrażenia Obuchowe
  przez Odporność. Jad, Wstrząs i Ukłucie liczą się wobec pierwszego celu; Jad, Wstrząs i Do Krwiobiegu działają
  tylko w trwającej walce. Szybkiego Trucia system nie sprawdza. Wiele skutków trucizn nadal zadaje się ręcznie, bo
  receptury trucizn nie mają efektów do „Nałóż”. Inna możliwość: dawki ubywają przy trafieniu, zawsze co najmniej
  jedna, tylko broń biała, każda dawka nakłada cały efekt. Zmiana: `module/rules/trucizny.mjs` i
  `module/walka/trucizny.mjs`.
- **Darmowy poziom umiejętności** (Trening Bojowy, Wzrost Mocy; także Mag, Czarownik, Guślarz i Kapłan): przycisk
  „Podnieś” przy zdolności podnosi umiejętność o 1, a karta nie liczy za ten poziom PD, dopóki umiejętność go ma;
  limitu z atrybutu system nie sprawdza. Gdy postać straci poziom archetypu, umiejętność zostaje wyższa, ale liczy się
  za pełne PD; poziom startowy z plemienia albo stanu rabatu nie daje. Inna możliwość: podnosić poziom startowy (mniejszy rabat), obniżać umiejętność przy
  utracie poziomu. Zmiana: `kosztPostaci` i `rabatyDarmowychPoziomow` w `module/rules/rozwoj.mjs`.
- **Rogi i Uścisk raka** (Mazari): system nie sprawdza, czy Rogi idą z Szarży, i nie liczy użyć Uścisku raka w turze.
  Uścisk raka to test Siły z przyciskiem „Nałóż” (1 obrażenie Obuchowe za sukces, przez Pancerz i Odporność), który
  pamięć walki nie liczy jako ataku. Inna możliwość: osobna karta ataku, licznik użyć. Zmiana: `atakAtrybutem`
  w `module/walka/zdolnosci.mjs` i `content/archetypy/alchemik/mazari.md`.
- **Skutki Okrzyków** (Zagubienie, Rozbrojenie, Dorżnięcie): działają na każdą inną postać poza sojusznikiem (to samo
  nastawienie żetonu), bo inaczej Okrzyk Do Ataku osłabiałby sojuszników. Zagubienie podnosi Osłabienie do liczby
  twoich Okrzyków na postaci (najwyżej 3) i go nie zmniejsza. Dorżnięcie liczy tylko „Nałóż” w walce, wiadomość
  pojawia się raz na turę. Podtrzymanie przedłuża efekty raz na turę, tylko w walce, a cofnięcie obrażeń ich nie
  skraca. Inna możliwość: wszystkie postacie, dokładanie znaczników przy każdym „Nałóż”, przedłużanie po każdym
  trafieniu. Zmiana: `module/walka/okrzyki.mjs` i `skutkiOkrzyku` w `module/rules/okrzyki.mjs`.
- **Okrzyki z poziomu** (Do Obrony!, Do Ataku!, Trafna Obelga) trafiają na kartę po osiągnięciu poziomu i znikają przy
  jego cofnięciu; inne przedmioty z poziomu (formuły, Inwokacje) zostają. Okrzyk usunięty ręcznie nie wraca. Postacie
  zrobione wcześniej dostaną Okrzyk po ponownym przeciągnięciu typu. Inna możliwość: migracja, która doda je
  wszystkim; usuwanie wszystkich przedmiotów z poziomu. Zmiana: `ZNIKAJA_Z_POZIOMEM` w `module/rules/rozwoj.mjs`
  i `uzgodnij` w `module/postac/rozwoj.mjs`.
- **Atak Okazyjny postaci spoza ataku** (Zawiązanie Walką, Odpowiedz strzałem!, Dobijający strzał): przycisk pojawia
  się na karcie ataku po obronie (kliknij go przed „Zadaj obrażenia”) i wymaga żetonów na scenie; bez mapy gracz
  bierze Atak Okazyjny z listy reakcji. „Przeładowana broń” to założona broń dystansowa naładowana albo bez
  Przeładowania. Zasięgu broni system nie sprawdza, promień Dobijającego strzału to 10 m. Inna możliwość: przycisk
  przed obroną, tylko broń z Przeładowaniem. Zmiana: `okazjeZeScenyAtaku` w `module/walka/atak.mjs` i `bronPrzeladowana`
  w `module/rules/skrypty.mjs`.
- **Liczniki Okrzyków** (Poskromienie, Rozegranie, Blask Odbity, Tu cię mam): liczą się Okrzyki nałożone przyciskiem
  „Nałóż”, a liczbę w oknie można poprawić. „Różne Okrzyki” w Tu cię mam i Rozbrojeniu to efekty Okrzyków o różnych
  nazwach od każdego Herolda; Rozegranie i Poskromienie liczą tylko twoje Okrzyki; Blask Odbity liczy inne postacie
  na scenie z twoim Do Ataku albo Do Obrony, bez sprawdzania strony. Tu cię mam tylko pokazuje liczbę w oknie Ataku
  Okazyjnego. Inna możliwość: tylko postacie przyjazne, przycisk ukryty poniżej 3 Okrzyków. Zmiana:
  `module/rules/okrzyki.mjs` i `liczbyOkrzykow`, `uwagiTuCieMam` w `module/walka/atak.mjs`.
- **Dziki Ruch**: znacznik Wyczerpania to 1 poziom Zmęczenia w jednym efekcie; każde użycie dodaje poziom i odnawia
  czas do końca następnej tury postaci (użyte poza własną turą: do końca najbliższej własnej), a na końcu znikają
  wszystkie poziomy naraz; liczą się do omdlenia przy 5 Zmęczenia. Drugie użycie w tej samej turze tylko ostrzega.
  Inna możliwość: osobny licznik bez skutków Zmęczenia, odmowa drugiego użycia. Zmiana: `akcjaZaReakcje`
  w `module/walka/zdolnosci.mjs` i `module/rules/wyczerpanie.mjs`.
- **Atak z Zaskoczenia z przebiegu walki** (Cios znikąd, Zaskakujący Cios, Przewaga, Niespodziewany Strzał,
  Błyskawiczne Natarcie, Lot śmierci, Skrycie): pozycja okna ataku zaznacza się sama, gdy postać (albo towarzysz) jest
  na liście walki; poza walką gracz zaznacza ją sam. Cios znikąd liczy pierwszy atak w każdej turze, także cudzej;
  Przewaga wymaga Zgarnięcia w tej turze i ataku dowolną Bronią Improwizowaną; Błyskawiczne Natarcie i Lot śmierci
  trwają do pierwszego ataku, także w następnej rundzie; każdy atak, także Okazyjny, kończy warunek „następny Atak”.
  „Nowy przeciwnik” Niespodziewanego Strzału to taki, którego postać w tej walce jeszcze nie atakowała. Inna
  możliwość: tylko własna tura, tylko pierwszy atak po Zgarnięciu, tylko ta tura. Zmiana: skrypty w `SKRYPTY_ATUTOW`
  (`module/config.mjs`) i `module/rules/zaskoczenie.mjs`.
- **Wężowa Flanka**: wąż jest „Opleciony wokół ciebie”, gdy jego żeton stoi na polu właściciela; okno ataku węża ma
  wtedy zaznaczoną Pełną Flankę. Inna możliwość: przełącznik na karcie. Zmiana: `wezowaFlanka`
  w `module/walka/polozenie.mjs`.
- **Mordercze strzały**: Krwawiący cel liczy się jak Oznaczony i po ataku zostaje na nim 1 znacznik Celowania, jak
  przy Oznaczeniu. Inna możliwość: tylko premie w oknie. Zmiana: `poAtaku` w `module/walka/atak.mjs`.
- **Mistrzowska Szermierka i Zmysł Zabójcy**: przeciwnik to wrogi uczestnik walki albo wrogi żeton sceny według
  nastawienia żetonu (ukryte nastawienie liczy się jak wrogie); ukrytych przez MG, pokonanych i nieprzytomnych system
  pomija, a zasięgu wzroku nie sprawdza. Kto dołączy do walki po starcie, Celowanie z Mistrzowskiej Szermierki dostaje
  ręcznie. Wiadomość po nokaucie (Postrach Bitwy, Zmysł Zabójcy, Znikające) pojawia się tylko po obrażeniach zadanych
  z karty ataku. Postrach Bitwy oddaje Reakcję sam, także ponad limit tury. Inna możliwość: tylko cele zaznaczone
  klawiszem T, przycisk zamiast samoczynnego oddania Reakcji, Reakcja najwyżej do maksimum. Zmiana: `startCombat`
  w `module/walka/walka.mjs` i `module/walka/nokaut.mjs`.
- **Odpowiedź, Riposta i Zawiązanie Walką**: przycisk Ataku Okazyjnego pojawia się na karcie ataku po obronie, choć
  zasada każe rozpatrzyć go przed atakiem przeciwnika; obrażenia ataku gracz zadaje dopiero po swoim Ataku
  Okazyjnym. Odpowiedź liczy każdą działającą Zasłonę, także przeciw wskazanej postaci. Inna możliwość: przycisk od
  razu przy celu, przed obroną; tylko zwykła Zasłona. Zmiana: `okazjeObroncy` w `module/rules/skrypty.mjs`
  i `okazjeMigawki` w `module/walka/atak.mjs`.
- **„Akcja Ataku”** (Wściekły Atak, Mistrz Wojny) to każdy atak, który kosztuje Akcję i nie jest Atakiem Okazyjnym,
  także atak z ramki zdolności. Finta działa po każdym ataku, także Okazyjnym („twój atak”). Inna możliwość: tylko
  podstawowa akcja Atak. Zmiana: `okazjeAtaku` w `module/walka/atak.mjs` i `okazjeAtakujacego`
  w `module/rules/skrypty.mjs`.
- **Przygotowany Atak po Przytrzymaniu** nie daje przycisku, bo Przytrzymanie nie tworzy karty ataku; gracz atakuje
  zwykłym przyciskiem broni.
- **Napad i Odruch po nokaucie**: darmowy Ruch (Napad) albo darmowa Interakcja (Odruch) wraca po każdym przeciwniku,
  który stracił przytomność od ataku postaci, a nie tylko raz na walkę. Wtedy system pyta o koszt z darmową pozycją
  zaznaczoną, więc przy kolejnym razie gracz wybiera zwykły koszt; bez nokautu nie pyta. Inna możliwość: osobny
  licznik „raz na walkę”. Zmiana: `pytaj` w `WARUNKI_GDY.poNokaucie` (`module/config.mjs`) i `ulgiKosztu`
  w `module/rules/ulgi.mjs`.
- **Odruch**: darmowa jest pierwsza Interakcja z listy akcji w walce; preparat rzucany przyciskiem „Rzuć” (Pył,
  Petarda, Oliwa) gracz rozlicza sam. Inna możliwość: ta sama ulga przy „Rzuć”. Zmiana: `content/plemiona/mazowie.md`,
  `rzeczniacy.md` i `rzucPreparat` w `module/walka/preparaty.mjs`.
- **Trofeum z Jelenia**: do „pierwszego Odskoku w walce” liczy się każdy Odskok, także ten, przy którym gracz odznaczył
  darmową pozycję. Inna możliwość: liczyć tylko darmowe. Zmiana: `ulgiKosztu` w `module/rules/ulgi.mjs`.
- **Szybka Zasłona**: zamiast osobnego przycisku każde kliknięcie „Zasłona” u Zbrojnego od 7 poziomu pyta o koszt
  z pozycją „Szybka Zasłona: Reakcja”. Odskok z zakładki Bitwa karty nie ma pozycji kosztu, ma je tylko Odskok z listy
  reakcji. Zmiana: `#testStatystyki` w `module/apps/arkusz-postaci.mjs`.
- **Limit celów i zasięg Okrzyku**: liczy się najwyższy limit celów (Trzecia Komenda daje 3, a nie 1+1+1). Okno
  Okrzyku tylko ostrzega: przy zbyt wielu zaznaczonych celach i przy celu dalej niż zasięg (liczba pól razy metry na
  pole); bez mapy i przy Pieśni nie ostrzega. Inna możliwość: sumowanie limitów. Zmiana: `zasiegICeleOkrzyku`
  w `module/rules/okrzyki.mjs` i `wskazaneDalejNiz` w `module/walka/polozenie.mjs`.
- **Przyjęcie**: Zasłona przeciw jednej postaci liczy się jak kolejna Zasłona w tej turze (bez innych Zasłon pełna
  wartość, po nich podstawa plus reszta) i zapisuje się w pamięci walki jak Zasłona, więc działają atuty „po
  Zasłonie”. Drugie użycie w turze zmienia wskazaną postać. Inna możliwość: zawsze pełna wartość, lista kilku postaci.
  Zmiana: `zaslonaPrzeciwWObronie` w `module/rules/pochodne.mjs` i `uzyjZaslonyPrzeciw` w `module/documents/actor.mjs`.
- **Przedłużenie Pięści**: pozycja „test Walki Wręcz” jest zaznaczona sama tylko wtedy, gdy nie pogarsza testu,
  jak przy broni Krótkiej. Inna możliwość: zawsze Walka Wręcz. Zmiana: `zamianyUmiejetnosci` w `module/rules/bron.mjs`.
- **W drzazgi!**: przy kilku założonych broniach improwizowanych liczą się najwyższe podstawowe obrażenia; po rzucie
  czat przypomina, że broń się rozpadła, ale jej nie usuwa. Inna możliwość: broń, którą się atakuje, i przycisk „Usuń
  broń”. Zmiana: `obrazeniaImprowizowanej` w `module/rules/bron.mjs` i `przypomnijRozpad` w `module/walka/atak.mjs`.
- **Mordercza Celność**: każdy zużyty poziom Celowania daje przebicie Pancerza +1 i Odporność celu −1. Inna
  możliwość: −1 Pancerza i Odporności łącznie, gdy postać ma jakiekolwiek Celowanie. Zmiana: `wartosc`
  w `content/archetypy/lotr/zabojca.md` albo `wierszeCelowaniaZAtutow` w `module/rules/atuty.mjs`.
- **Czyste Cięcia**: przy ataku na kilka celów Przebicia liczą się wobec każdego celu osobno. Zmiana: `wynikCelu`
  w `module/czat/karty.mjs`.
- **Mniejsza Odporność** (Mordercza Celność) działa na wszystkie Obrażenia Obuchowe tego ataku, także na obrażenia
  przy pudle z Przytłaczającej Siły. Inna możliwość: tylko główne trafienie. Zmiana: `wynikCelu`
  w `module/czat/karty.mjs`.
- **„Do końca tury” w cudzej turze** (W punkt, Okrzyk Obronny): system nie ma czasu „do końca tury, w której to się
  stało”, więc efekt znika na końcu tury tego, kto go użył; gdy użył go w cudzej turze, MG usuwa efekt sam. Inna
  możliwość: dodać taki czas trwania. Zmiana: `KONIEC_EFEKTU` i `ktoOdlicza` w `module/rules/efekty-czasowe.mjs`,
  `odliczEfekty` w `module/walka/efekty-czasowe.mjs`, `lang/pl.json` i oba pliki treści.
- **Kości czy punkty**: „premia 1 kostki do Obrony / do Ataku” to kości w puli (Miraż, Turacka Zasłona, Utrata Woli),
  a „zwiększa Obronę o 1” to punkt Obrony (Pewne Ładowanie, Okrzyk Obronny), jak w okrzyku Do Obrony. Inna
  możliwość: wszędzie kości. Zmiana: nagłówki plików w `content/archetypy/`.
- **Sumowanie premii z tej samej zdolności** (Pewne Ładowanie, Wybicie z rytmu, Strzał Otwierający, Okrzyk
  Obronny): drugi efekt tej samej zdolności zastępuje pierwszy, więc gracz wpisuje łączną liczbę w polu „Ile razy”.
  Inna możliwość: efekty tej samej zdolności dodają się same. Zmiana: `nalozNaAktora`
  w `module/walka/efekty-czasowe.mjs`.
- **Zatrzymanie i Rozproszenie** (Obrońca, Zwiadowca) kończą się na początku następnej tury używającego, jak okrzyk
  Rozproszenie. Inna możliwość: efekt bez końca, zdejmuje go MG. Zmiana: pole `czasowy` w
  `content/archetypy/wojownik/obronca.md` i `content/archetypy/strzelec/zwiadowca.md`.
- **Pancerny** zmniejsza o 1 ciężar każdego założonego pancerza (nie niżej niż 0), tylko w obciążeniu postaci. Inna
  możliwość: raz −1 od całego obciążenia. Zmiana: `policzPochodne` w `module/rules/pochodne.mjs`.
- **Taniec Stalomiota i Krwią i Blizną**: Obrona +1 za każdy Ruch w ostatniej własnej turze, a kości z paska Zdrowia
  (liczbę w oknie można poprawić). Zmiana: `content/archetypy/strzelec/stalomiot.md`, `content/plemiona/panorianie.md`
  i `rzeczniacy.md`.
- **„1 punkt Pancerza” w Tatuażu Żółwia i Skorupie** to ochrona przed obrażeniami Fizycznymi i Obuchowymi, jak
  w atucie Tatuaż Mazari: Żółw. Inna możliwość: osobna wartość Pancerza. Zmiana: `content/archetypy/alchemik/mazari.md`.
- **Widzę was** to przycisk wśród darmowych działań, który Oznacza wszystkich zaznaczonych przeciwników; system nie
  wiąże go z Zasłoną i nie sprawdza sąsiedztwa. Inna możliwość: Oznaczenie samo przy Zasłonie. Zmiana: `celuj`
  w `module/documents/actor.mjs` i `content/archetypy/strzelec/strzelec-wyborowy.md`.
- **Za dużo zaznaczonych celów przy Celowaniu na dwóch przeciwnikach** (Podzielność Uwagi): okno ostrzega i bierze
  pierwszych dwóch, nie blokuje. Postać bez wielu Oznaczeń, która Oznacza dwóch naraz, zostawia Oznaczenie na
  ostatnim. Zmiana: `dodajCelowanieWielu` w `module/rules/celowanie.mjs`.
- **Krwiopijca**: pozycja „Łaknienie Krwi” w oknie ataku z liczbą, którą gracz zmienia sam. Inna możliwość: licznik
  premii na broni, który system prowadzi sam. Zmiana: `content/bron/artefakty/krwiopijca.md` i kod broni.
- **„Zraniony przeciwnik” w Łaknieniu Krwi** (Lew, Wargin, Krugar, Kruk): cel ma jakiekolwiek obrażenia Fizyczne albo
  Obuchowe, a okno ataku zaznacza wtedy pozycję samo. Inna możliwość: tylko cel z Krwawieniem, jak u Warga. Zmiana:
  `maRany` w `module/rules/rany.mjs` albo pole `gdy` w plikach tych bestii (`celKrwawi` zamiast `celZraniony`).
- **Inny koszt działania** (Przemowa, Bez Słów, Odruch i inne ulgi): ulga bez warunku zaznacza się sama, a gracz
  może ją odznaczyć; ulga z warunkiem („po Przygotowaniu”, „na końcu tury”) czeka na zaznaczenie. System liczy
  wykonania działania w turze, a nie użyte ulgi: gdy gracz odznaczy Przemowę przy pierwszym Okrzyku, drugi Okrzyk nie
  dostanie jej sam. Inna możliwość: liczyć tylko użyte ulgi. Zmiana: `ulgiKosztu` w `module/rules/ulgi.mjs`.
- **Pamięć działań w turze** zapisuje się tylko u postaci, która ma jakąś ulgę. Inna możliwość: u wszystkich.
  Zmiana: `zapiszDzialanie` w `module/walka/ulgi.mjs`.
- **Liczba sztuk receptury** spada o 1 przy użyciu tylko wtedy, gdy była większa od 0 (0 = postać nie liczy sztuk).
  Zmiana: `uzyjReceptury` w `module/walka/preparaty.mjs`.
- **Obrażenia dla atakującego** (Walnięcie Tarczą, Potężne Walnięcie, Żółwia Przewaga): karta ataku pokazuje je
  przed Pancerzem, a przycisk „Zadaj obrażenia atakującemu” widzą właściciel obrońcy, właściciel atakującego i MG;
  gracz bez praw do atakującego zadaje je przez MG. Inna możliwość: przycisk tylko u jednej strony albo osobna
  wiadomość. Zmiana: `data-wlasciciel` w bloku `kontraOpis` w `templates/czat/karta.hbs`, `wynikCelu`
  i `zadajKontre` w `module/czat/karty.mjs`.
- **Odrzucenie** zeruje Przebicia tylko w obrażeniach; progi stanów z atutów liczą prawdziwe Przebicia. Zmiana:
  `przebicieObrazen` w `wynikCelu` (`module/czat/karty.mjs`).
- **Kości Brawury po zmianie atutu albo plemienia** przycinają się do limitu tylko wtedy, gdy limit spadł; kości
  zdobyte ponad limit przy niezmienionym limicie zostają. Zmiana: `brawuraPoZmianieLimitu` w `module/rules/heroizm.mjs`.
- **Przycisk „Atak Okazyjny” na karcie ataku** (Kontratak, Wystawienie, Trening Towarzysza) widzi każdy gracz;
  atakuje postać z jego zaznaczonego żetonu, a bez zaznaczenia jego postać z ustawień gracza. Gdy postać
  nie stoi obok celu, system tylko ostrzega. Inna możliwość: przycisk tylko dla sojuszników obok celu.
  Zmiana: `atakOkazyjnyZKarty` w `module/czat/karty.mjs` i blok `okazjeOpis` w `templates/czat/karta.hbs`.
- **Obrona i Pomocne Przeczucie** trwają do końca bieżącej tury (nowy koniec `turaBiezaca`). Inna możliwość: do
  końca tury używającego. Zmiana: pole `koniec` w treści.
- **Wspólny Cel Zwiadowcy** daje Celowanie każdemu, kto atakuje Oznaczony cel, bez sprawdzania, czy to sojusznik.
  Zmiana: `celowanieInnych` w `module/walka/atak.mjs`.
- **Pojedynek** działa tylko przy obronie przyciskiem z karty ataku, bo tylko wtedy okno obrony zna atakującego.
- **Analiza Bitewna** (Medyk Bojowy) jest w oknie Obrony zaznaczona domyślnie. Inna możliwość: odznaczona. Zmiana:
  `zawsze` w `content/archetypy/alchemik/medyk-bojowy.md`.
- **Liczniki z pamięci zdarzeń** liczą działania wykonane wcześniej, bez bieżącego (bieżący Atak zapisuje się po
  rzucie). Inna możliwość: dodawać 1 za bieżący. Zmiana: miejsce `zapiszDzialanie` w `module/walka/atak.mjs`.
- **Zdolności „do twojej następnej tury”** (Zasłona ciałem, Balans, Taniec Stalomiota) liczą ostatnią własną turę
  postaci (`wlasnaTura`), bo zwykła tura kończy się, zanim przeciwnicy zaatakują. Taniec Stalomiota daje 1 Obrony za
  każdą akcję Ruchu z listy akcji; żeton przesunięty bez akcji liczy się jako jeden ruch.
- **Trafienia w pamięci** liczą się po kliknięciu „Zadaj obrażenia” na karcie ataku. **W Punkt i Rozerwanie**
  dodają obrażenia osobną pozycją, której Pancerz nie zmniejsza. Zmiana: `skutkiTrafien` w
  `module/rules/skrypty.mjs` i `wynikCelu` w `module/czat/karty.mjs`.
- **Metry przebyte w turze** system bierze z drogi żetonu, którą Foundry czyści na początku każdej tury, więc
  metrów w rundzie nie zna (Zawsze w ruchu liczy tylko bieżącą turę).
- **Położenie żetonów na mapie**:
  - Półflanka to pola stykające się bokiem z polem Pełnej Flanki. Inna możliwość: także rogiem. Zmiana:
    `polaFlanki` w `module/rules/polozenie.mjs`.
  - Mapa z heksami liczy się jak mapa bez siatki: od środków żetonów. Zmiana: `siatkaSceny`
    w `module/walka/polozenie.mjs`.
  - Strony według nastawienia żetonu: przyjazny i wrogi, ukryty liczy się jak wrogi, neutralny nie ma stron. Zmiana:
    `strona` i `strony` w `module/walka/polozenie.mjs`.
  - Do flanki liczą się przytomni sojusznicy z dobytą bronią białą i bestie; postać bez broni liczy się tylko
    z atutem Pięściarz („możesz flankować bez broni”). Zmiana: `uzbrojony` w `module/walka/polozenie.mjs`.
  - Okno ataku ostrzega o celu poza zasięgiem broni białej, ale nie zna premii do zasięgu z Pchnięcia (atuty
    z Pchnięciem), więc może ostrzec niepotrzebnie; ostrzeżenie niczego nie blokuje.
  - Bez żetonów na scenie wszystko działa jak dotąd: pozycje zaznacza gracz.
  - Żetony ukryte przez MG nie liczą się do sąsiedztwa, flanki, Osaczenia ani podpowiedzi celów, także u MG, żeby
    gracz i MG widzieli to samo; liczą się tylko jako atakujący albo wskazany cel. Inna możliwość: u MG liczyć
    ukryte. Zmiana: `widoczneZetony` w `module/rules/polozenie.mjs` i `zetonySceny` w `module/walka/polozenie.mjs`.
  - Skala sceny: scena w metrach liczy swoją skalę (np. 1,5 m na pole), a scena w stopach albo bez jednostek liczy
    1 pole = 1 m jak w zasadach. Sąsiad jest zawsze w zasięgu broni białej. Inna możliwość: zawsze 1 pole = 1 m albo
    ostrzeżenie przy innej skali. Zmiana: `metryNaPoleSceny` i `wZasiegu` w `module/rules/polozenie.mjs`.
  - Pełna Flanka przy dużym celu: gdy atakujący dzieli z celem rząd albo kolumnę, Pełna Flanka to pola po drugiej
    stronie celu w tych samych rzędach albo kolumnach; po skosie liczy się pole najbliższe odbiciu środka
    atakującego. Inna możliwość: zawsze odbicie środka (sojusznik na wprost przy celu 2×2 ma wtedy tylko Półflankę).
    Zmiana: `polaFlanki` w `module/rules/polozenie.mjs`.
- **Postawa Czapli** dodaje 1 m zasięgu broni Szermierczej przełącznikiem na karcie: gracz włącza go po
  Przygotowaniu i wyłącza po Ruchu albo na początku następnej tury. **Pchnięcia** system nie śledzi, więc po
  Pchnięciu okno może ostrzec o celu 1 m poza zasięgiem, a gracz pomija ostrzeżenie.
- **Drogi Mazari w oknie typu** można tylko czytać. Zdolność drogi poprawia się na karcie postaci, a zmiana wraca
  do typu. Inna możliwość: edycja poziomów dróg w oknie typu. Zmiana: `templates/item/przedmiot.hbs`.
- **„Rzuć” przy preparatach**:
  - Kierunek odchylenia z 1k8: 1 to północ, dalej zgodnie z ruchem wskazówek zegara. Zmiana: `KIERUNKI_K8`
    w `module/rules/rzut.mjs`.
  - Przycisk „Rzuć” mają Oliwy, Pyły i Petardy, a Race nie. Bombardowanie liczy więc tylko Petardy, Race liczy MG.
    Inna możliwość: przycisk także przy Racach. Zmiana: `module/apps/arkusz-postaci.mjs`.
  - Punkt obrażeń Akademii Wojennej w Żagwi system dolicza tylko przy trafieniu we wskazanego przeciwnika; przy
    rzucie w miejsce czat tylko o nim przypomina (czeka na pytanie 26 do autora). Zmiana: `module/czat/karty.mjs`.
  - Rzut we wskazanego przeciwnika nie ostrzega o odległości ponad 10 m.
  - Bombardowanie i Krwawe Dziury liczą trafienie dopiero po kliknięciu „Zadaj obrażenia” na karcie ataku.
- **Ataki specjalne**:
  - Na Przestrzał: główny cel to pierwszy wskazany, a nie najdalszy. Postacie na linii strzału przed nim nie robią
    testu Obrony: na karcie mają tylko przycisk „Na linii strzału”, który działa jak „Bez obrony” i nie zabiera
    Reakcji. Zmiana: `module/rules/linia.mjs`.
  - Na Wylot: „połowa obrażeń” to połowa w dół obrażeń ataku przed Pancerzem, bez nadwyżki przebicia i bez kar
    z atutów głównego celu. Zasłonięcia system nie sprawdza. Zmiana: `obrazeniaAtakuNaWylot` i `obrazeniaNaLinii`
    w `module/rules/linia.mjs`.
  - Szpica i Przeszywające Pchnięcie podpowiadają wszystkie postacie na linii, także sojuszników; kogo zaatakować,
    decyduje gracz. Zmiana: `uwagiAtakuNaWielu` w `module/walka/atak.mjs`.
  - Nacięcie bronią dystansową: podpowiedź wymienia wszystkich niewskazanych przeciwników z twoim Celowaniem na
    scenie, bo broń dystansowa nie ma zasięgu broni białej. Zmiana: tamże.
- **Celowanie przy ataku jednym rzutem na kilka celów** (według odpowiedzi graczy, `docs/ODPOWIEDZI-GRACZY.md`, gracze 3):
  - Kości z Celowania to: Celowanie, Odsłonięcie celu, Celowanie innych postaci (Wspólny Cel, Sokolnik), kości Precyzji
    ponad limit Celowania, kości atutów przy Oznaczonym celu (Wyraźny Znak) i kości atutów, które wymagają Celowania
    na celu (Orle Oko, Perfekcyjna Celność Fechmistrza). Liczą się tylko pozycje zaznaczone w oknie. Inna możliwość:
    sam poziom Celowania bez atutów. Zmiana: pole `zCelowania` w `wierszeAtaku` (`module/walka/atak.mjs`),
    `wierszePuliZAtutow` i `wierszeCelowaniaZAtutow` (`module/rules/atuty.mjs`).
  - Premie Celowania inne niż kości (Przebicie z Precyzji, obrażenia i przebicie za zużyte Celowanie, Wyrwanie) zostają
    dla wszystkich celów, bo gracze mówili tylko o kościach. Inna możliwość: też tylko pierwszy cel. Zmiana:
    `przedRzutem` w `rzutAtaku` (`module/walka/atak.mjs`) i `wynikCelu` (`module/czat/karty.mjs`).
  - Zasada obejmuje każdą kartę ataku z kilkoma celami: Zamach, Młyn, Młyniec, Szpicę, Przeszywające Pchnięcie, Cięcie,
    Zamaszysty Atak, rzut preparatem w kilka celów i cel dodany Przekierowaniem (Celowanie było na pierwotnym celu).
    Postacie na linii strzału (Na Przestrzał, Na Wylot) nie bronią się, więc ich to nie dotyczy. Zmiana:
    `wynikCelu` i `kontekst` w `module/czat/karty.mjs`, `wynikiWobecCelu` w `module/rules/celowanie.mjs`.
  - Kości z Celowania to ostatnie kości rzutu, więc karta wobec celu 2+ pomija tyle ostatnich kości. Kość Heroizmu
    (sukces spoza kości) liczy się wobec każdego celu. Inna możliwość: osobny rzut kości Celowania na karcie.
- **Nacięcie: osobny test na każdy cel** (według odpowiedzi graczy, gracze 3):
  - Jedno kliknięcie i jedno okno ataku dla pierwszego celu. Kolejne cele rzucają bez okna, z tymi samymi pozycjami
    (flanka, modyfikatory, dodatkowe kości, Wsparcie), ale z Celowaniem, Odsłonięciem i Precyzją policzonymi dla
    swojego celu. Pozycję z Celowania odznaczoną w oknie system odznacza też dla pozostałych celów. Inna możliwość:
    osobne okno na każdy cel. Zmiana: `wierszeDlaCelu` w `module/rules/celowanie.mjs` i pętla w `atakuj`
    (`module/walka/atak.mjs`).
  - Jedna Akcja, amunicja −1 i zapis „atak” w pamięci walki raz na całe Nacięcie. Celowanie schodzi z każdego
    zaatakowanego celu. Inspiracja i Osłabienie liczą się w każdym rzucie: tyle kości, ile zostało znaczników, a każdy
    rzut zużywa jeden. Inna możliwość: tylko w pierwszym rzucie. Zmiana: `wierszeDlaCelu`.
  - Osobne testy ma tylko skrypt `naciecie`; pozostałe ataki na kilka celów to jeden test. Zmiana: `osobnyTestNaCel`
    w `module/rules/atuty.mjs`.
- **Krwią i Blizną** u Panorian: pozycja w oknie ataku i obrony nazywa się „Panorianie”, bo efekt siedzi na
  przedmiocie plemienia. Inna możliwość: osobna nazwa cechy, co wymaga kodu. Zmiana: `content/plemiona/panorianie.md`.
- **Najwierniejsi** (Smołycze i Rzeczniacy z tym pochodzeniem): karę do Hartu liczy liczba użyć, którą gracz
  wpisuje w oknie Hartu. Inna możliwość: licznik w pamięci walki, co wymaga kodu. Zmiana:
  `content/plemiona/smolycze.md` i `rzeczniacy.md`.
- **Milczący Słuchacze** (Smołycze): okno testu Blefu ma dwie pozycje do zaznaczenia przy Plotkowaniu: rzut
  Intuicją i Empatią albo Zręcznością i Ukrywaniem. Inna możliwość: sam dopisek. Zmiana: `content/plemiona/smolycze.md`.
- **Odskok i Kleszcze** (Pan Kotów): darmowy Skok gracz wybiera sam w oknie kosztu Komendy; tego, czy atak chybił
  albo czy obaj trafiliście, system nie sprawdza. Zmiana: `content/archetypy/wladca-bestii/pan-kotow.md`.
- **Zasadzka** (Łotr, poziom 5): +1 Akcja z przełącznikiem „w turze Zaskoczenia” na karcie; gracz zaznacza go
  w tej turze i odznacza po niej. Inna możliwość: gracz sam zmienia pole Akcje. Zmiana: efekt `limit: akcje`
  i `warunki` w `content/archetypy/lotr/_archetyp.md`.
- **Rozproszenie** (Zawadiaka, poziom 7): stan trwa do początku następnej tury tego, kto go nałożył, tak jak
  u Zwiadowcy. Inna możliwość: do końca tury celu. Zmiana: pole `koniec` w `czasowy` w
  `content/archetypy/lotr/zawadiaka.md`.
- **Prawdziwy Muzyk i Rozdwojony Język**: zamiana umiejętności jest pozycją do zaznaczenia, więc pokazuje się też
  w zwykłych testach Perswazji, Blefu i Zastraszania; dopisek każe zaznaczać ją tylko przy Okrzyku. Inna
  możliwość: kod, który pokaże zamianę tylko w oknie Okrzyku. Zmiana: `content/archetypy/herold/minstrel.md`
  i `wichrzyciel.md`.
- **Rozjuszenie** (Oprawca, poziom 6): liczą się tylko trafienia w tej turze, przy których obrażenia zadano przyciskiem
  z karty ataku. Trafienie bez kliknięcia „Zadaj” gracz dolicza sam. Zmiana: `trafieniaWTurze` i `wierszRozjuszenia` w
  `module/walka/magia.mjs`.
- **Darmowe Dobycie** (Zawsze przygotowany, Wymiana rynsztunku, Bieg Medyka): przycisk wśród darmowych działań,
  a broń gracz wyjmuje na karcie, klikając „Dobądź” z Shiftem. Inna możliwość: gracz klika Dobycie i oddaje sobie Reakcję. Zmiana:
  `content/archetypy/wojownik/_archetyp.md`, `kawalerzysta/turak.md`, `alchemik/medyk-bojowy.md`.
- **Darmowe przesunięcia** (Wycofanie, Zniknąć w Pyle, Cień, Krok w Bok, Szybowanie, Atak Żmii, Pełna Pomoc):
  przyciski darmowych działań, które piszą w czacie; żeton gracz przesuwa sam. Zmiana: pliki typów Alchemika.
- **Szybka Zasłona** (Zbrojny): darmowa Zasłona i ręczne odjęcie Reakcji. Inna możliwość: Zasłona z listy
  i ręczna zamiana Akcji na Reakcję. Zmiana: `content/archetypy/wojownik/zbrojny.md`.
- **Przyjęcie i Atak i Obrona**: „traktowany, jakbyś wykonał Zasłonę” to przycisk darmowej Zasłony. Zmiana:
  `content/archetypy/wojownik/gwardzista.md` i `fechmistrz.md`.
- **Premie zależne od sytuacji jako pozycje do zaznaczenia w oknie**: rodzaj broni wybrany przez gracza (Ulubiony
  Oręż), jazda konno (Przewaga, Lekka Jazda), cel z 3 znacznikami Celowania (Oszołomienie u Łowcy), Odrzucenie
  (Powalające strzały). Inna możliwość: przełącznik sytuacji na karcie, ale działa tylko dla stałych premii.
- **Oczyszczenie** (Harcownik): po pierwszej akcji Przeładowania gracz odznacza „Zacięta” na karcie broni, a dalej
  ładuje ją jak zwykle. Zmiana: `content/archetypy/kawalerzysta/harcownik.md`.
- **Wywołanie Furii** (Berserker): Szał do końca następnej tury jako efekt nakładany na siebie (2 tury, koniec na
  końcu tury używającego); kość za Przygotowanie w Szale to osobna pozycja do zaznaczenia. Zmiana:
  `content/archetypy/wojownik/berserker.md`.
- **Analiza** (Alchemik): pozycja w oknie obrony do zaznaczenia; wybranego przeciwnika system nie pamięta. Zmiana:
  `content/archetypy/alchemik/_archetyp.md`.
- **Pikujący Sokół i Mordercze Tempo** to atak za Reakcję, który nie jest Atakiem Okazyjnym, więc atuty działające przy Ataku Okazyjnym go nie wzmacniają. Warunku dwóch ataków w turze system nie sprawdza. Inna możliwość: liczyć je jak Atak Okazyjny, tak jak Oplucie. Zmiana: `atakOkazyjnyZdolnosci` w `module/rules/zdolnosci.mjs`.
- **Broń w ataku za Reakcję** (`atak: wrecz` albo `dystans`): przy `wrecz` okno pokazuje tylko broń do walki wręcz i atak bez broni, przy `dystans` tylko broń dystansową, a gdy postać jej nie ma, wszystkie. Inna możliwość: bez zawężania. Zmiana: `bronieZasiegu` w `module/rules/bron.mjs`.
- **Pogoń** (Turak): najpierw test Sterowania, potem system zużywa Reakcję i w oknie, które nie blokuje mapy, podaje, o ile metrów można przesunąć żeton; „Atak Okazyjny” otwiera okno ataku bez drugiej Reakcji, bo atak należy do Pogoni. Pytanie jest przed oknem ataku, bo okno czyta położenie żetonów przy otwarciu. Inne możliwości: okno ataku od razu po teście, przycisk na karcie testu w czacie albo Atak Okazyjny za osobną Reakcję. Zmiana: funkcja `pogon` w `module/walka/zdolnosci.mjs`.

## Czas wolny i podróż

- **Podróż**: okno liczy Zmęczenie dla jednej postaci z godzin w drodze wpisanych przez gracza albo MG; wierzchowiec
  i pojazd z pól przedmiotu (`podroz`, `podrozWoznica`). Szybsze tempo (Forsowny Marsz, Trucht, Bieg) to jeden test
  Krzepy na całą podróż, a jego brakujące sukcesy dochodzą do zwykłego Zmęczenia liczonego od rzeczywistych godzin;
  tempo wolno wybrać przy każdym sposobie podróży. Dystans to godziny × 5 km × szybkość tempa z tabeli. Zmęczenia po
  podróży system nie zdejmuje. Po podróży, przy więcej niż 2 punktach Zmęczenia, karta przypomina o teście Woli na
  warcie. Inna możliwość: dystans zamiast godzin, test na każdy odcinek, podróż drużyny naraz, Odpoczynek zdejmuje
  Zmęczenie, tempo tylko pieszo. Zmiana: `module/rules/podroz.mjs`, `module/walka/podroz.mjs` i `PODROZ`
  w `module/config.mjs`.
- **Czas wolny (Okno)**: ramka na zakładce Postać liczy akcje Okna w tygodniu (limit ustawia MG w ustawieniach świata,
  domyślnie 1) i tylko ostrzega po przekroczeniu; każda akcja ma pole „Licz jako akcję Okna” na wyjątki. Lista akcji
  zapisuje rodzaj, nie wariant (Poszukiwania to jedna akcja), a Opieka Medyczna liczy się jako Praca. „Nowy tydzień”
  odnawia też Kości Brawury. Inna możliwość: limit na karcie postaci, osobne warianty Poszukiwań. Zmiana:
  `module/walka/okno.mjs`, `module/rules/okno.mjs`, ustawienie `akcjeOkna` w `module/tales-of-eleora.mjs`.
- **Odpoczynek według strony**: każdy sukces leczy 1 obrażenie Fizyczne i 1 punkt Zatrucia; najpierw zmniejsza pole
  „Wyleczone magicznie”, a te sukcesy nie leczą już obrażeń Fizycznych; premia maści leczy tylko obrażenia. Odpoczynek
  nie zużywa akcji Okna, drugi w tygodniu tylko przypomina, że nie jest darmowy. Inna możliwość: pole magii tylko
  wskazuje kolejność, drugi Odpoczynek liczy akcję. Zmiana: `skutekOdpoczynku` w `module/rules/odpoczynek.mjs`
  i `odpoczynek()` w `module/walka/testy.mjs`.
- **Opieka Medyczna** leczy obrażenia Fizyczne pacjentów („punkt życia”), przyciskami „Wylecz 1” na karcie; to, że
  pacjent odpoczywa, system tylko przypomina. Zmiana: `opiekaZKarty` w `module/czat/karty.mjs`. Lista pacjentów to
  postacie z żetonem na oglądanej scenie i wskazane klawiszem T (`kandydaciOpieki` w `module/walka/okno.mjs`).
- **Cechy plemion w Oknie** (Współpraca, Niespokojna dusza, A co u ciebie?) to pozycje do zaznaczenia w oknie testu;
  Niespokojna dusza pokazuje się tylko, gdy żadna akcja w tym Oknie się nie powtarza. Zmiana: nagłówki YAML plemion
  i `celeOkna` w `module/rules/okno.mjs`. Pozycje cech pojawiają się w testach Poszukiwań, Pracy, Opieki Medycznej
  i Treningu, a Odpoczynek ma własny cel.
- **Test ciągły**: przedmiot postaci (ramka „Testy ciągłe” na zakładce Postać), a nie treść podręcznika: nie ma
  kompendium, a import go pomija. Czas próby to zwykły tekst. Pole „Dolicz do testu ciągłego” jest w teście
  umiejętności, atrybutu, statystyki, w Poszukiwaniach i w Treningu; dolicza wszystkie sukcesy, a Wsparcie i Kość Heroizmu po
  rzucie dopisują różnicę. Prawy klik na wierszu w czacie cofa i przywraca próbę. Po Krytycznej porażce MG ma przycisk
  „Zacznij od nowa” (zeruje sumę, liczba prób zostaje). Test po osiągnięciu celu nie znika sam. Inna możliwość:
  kompendium gotowych testów, czas jako liczba, doliczanie tylko sukcesów ponad Trudność. Zmiana:
  `module/rules/ciagly.mjs`, `przeprowadzTest` w `module/walka/testy.mjs`, `module/czat/karty.mjs`.
- **Praca w Oknie**: przycisk „Praca” w ramce Czas wolny (Praca Zarobkowa, Walki, Kradzież, Alchemia); zarobek trafia
  do sakiewki przyciskiem, liczony w chwili kliknięcia (Kość Heroizmu wydana później nie dopisuje różnicy), każde
  100 groszy zamienia się w 1 Gryfa. Rzemiosło (atut z tą umiejętnością startową) podwaja zarobek w Pracy Zarobkowej
  i Polowaniu. Walki ranią tylko za kości postaci, bez Pancerza i Odporności. Kradzież: nagroda za każdy sukces, Chłosta to połowa
  Zdrowia maksymalnego w dół. Alchemia tylko podaje łączny poziom substancji, nie tworzy preparatów; Zestaw
  i Pracownia liczą się także ze schowka. Inna możliwość: dopisywanie różnicy jak w teście ciągłym. Zmiana:
  `module/rules/okno.mjs`, `praca()` w `module/walka/okno.mjs`, `kontekstPracy` w `module/czat/karty.mjs`.
- **Cechy do Okna** (Tołhaj, Polowanie, Trochę boli…, Krąg Walki, Bagienna Alchemia, Arcyalchemia) działają przez
  efekt `okno` w nagłówku YAML. Polowanie: 5 groszy za sukces, bez akcji Okna, „raz w tygodniu poza miastem” system
  nie sprawdza. Trochę boli… i Krąg Walki działają przy każdym rodzaju Pracy z okna Pracy, ale nie przy Opiece
  Medycznej. Bagienna Alchemia tylko w Alchemii z okna Pracy. Zmiana: `EFEKTY_ATUTOW.okno` w `module/config.mjs`
  i `praca()` w `module/walka/okno.mjs`.
- **Trening**: zniżka PD trafia do flagi postaci (nie do ręcznych poprawek PD) i obniża koszt poziomu dopiero wtedy,
  gdy postać go ma; nie działa na poziomie startowym ani na poziomie podniesionym za darmo (Trening Bojowy, Wzrost
  Mocy), tam zostaje we fladze i wraca po cofnięciu darmowego poziomu. Limit to połowa kosztu razem ze zmianami
  z atutów, zaokrąglona tak, by koszt był co najmniej połową w górę (15 PD: zniżka najwyżej 7). Zniżka zawsze na
  następny poziom; zapisuje ją przycisk na karcie (liczy Kość Heroizmu po rzucie, prawy klik cofa). Nauka nowej
  zdolności to sama karta czatu. Inna możliwość: wpis w poprawkach PD, przeniesienie zniżki na następny poziom,
  zniżka na zapas. Zmiana: `module/rules/trening.mjs`, `rabatyTreningu` i `limitZnizki` w `module/rules/rozwoj.mjs`,
  `trening()` w `module/walka/okno.mjs`.
- **Oddanie inicjatywy**: flaga uczestnika walki zamiast zmiany liczby inicjatywy; postać staje zaraz za wybraną
  postacią, a w następnej rundzie wraca na swoje miejsce. Na liście celów są tylko postacie po niej w tej rundzie,
  przed drugą turą tego samego aktora (pierwsza tura bestii kończy się przed drugą), bez pokonanych. Kilku oddających
  za tym samym celem zachowuje zwykłą kolejność. Przycisk MG w trackerze też zużywa Reakcję i pisze w czacie. Koniec
  tury przy oddaniu i początek przy powrocie system pomija, więc Krwawienie i Akcje liczą się raz. Inna możliwość:
  dowolny cel po oddającym, przycisk MG tylko przestawia kolejkę. Zmiana: `module/rules/inicjatywa.mjs`,
  `module/walka/oddanie.mjs` i `EleoraCombat` w `module/walka/walka.mjs`.
- **Usunięty cel oddania**: oddający staje za ostatnią postacią, która stała przed wybraną i jest jeszcze w walce.
  Inna możliwość: oddanie przepada i postać wraca na swoje miejsce. Zmiana: `celOddania` w `module/rules/inicjatywa.mjs`.
- **Ciężar w podróży** (Zasada Alternatywna, włącza ją MG w ustawieniach świata): przy każdym naliczeniu (po 8
  godzinach, potem po każdych rozpoczętych 4) każdy rozpoczęty punkt Ciężaru ponad Udźwig daje 1 punkt Zmęczenia.
  Inna możliwość: zaokrąglać w dół, naliczać raz. Zmiana: `ciezarWPodrozy` i `PODROZ.ciezar`. Zwykłe przeciążenie
  poza podróżą nadal tylko podświetla Ciężar.
- **Gdzie tekst zasad**: czas wolny, podróż i test ciągły to trzy dzienniki w kompendium „Zasady” systemu, po jednej
  stronie na temat. „Magiczne Leczenie” stoi pod Odpoczynkiem, a zdania o Zestawie i Pracowni Alchemicznej są cytatem
  pod Alchemią, z dopiskiem, skąd pochodzą. Przykłady z części „Okna” są cytatem kursywą. Inna możliwość: kompendium
  w module `core/`, jeden dziennik z osobnymi stronami, Narzędzia tylko w opisach przedmiotów. Zmiana:
  `content/zasady/czas-wolny.md`, `podroz.md`, `test-ciagly.md`.
## Ekwipunek i zioła

- **Przyciski tarcz na liście akcji.** Kałkan i Pawęż mają w opisie ramki „Zawieszenie” i „Osadzenie”, więc na
  liście akcji jest przycisk, gdy tarcza jest na karcie, także niezałożona (lista bierze ramki z każdego przedmiotu).
  Inna możliwość: przyciski tylko przy tarczy w ręku. Zmiana w `module/rules/zdolnosci.mjs` (źródła zdolności
  z przedmiotów).
- **Czas działania receptur** (przycisk „Nałóż”): mikstury działają do usunięcia efektu (strona: „około 3 minut lub
  przez jedną potyczkę”), maści 3 tury, stany, które same znikają według zasad (Podpalenie, Unieruchomienie,
  Przerażenie, Szał, Powalenie, Zmęczenie, Inspiracja, Nieprzytomność), do usunięcia, pozostałe stany do końca
  następnej tury używającego, „do końca rundy” do początku następnej tury używającego. Oliwy, których drugi stan
  trwa, dopóki postać się pali (Bieluń, Dusiołek, Mrzechlina, Sennik), działają do usunięcia, a dopisek każe usunąć
  cały efekt po ugaszeniu. Inna możliwość: każda receptura z czasem wpisanym ręcznie. Zmiana w plikach
  `content/receptury/` (pole `czasowy`).
- **Receptury, które zmieniają poziom atrybutu** (Jarygwa, Wadesz, Różaniec, Mordowij i inne): zapisane jako kości do
  testów tym atrybutem, bo efekt nakładany nie przyjmuje zmiany poziomu; Zdrowie, Udźwig i obrażenia z atrybutu gracz
  poprawia sam. Inna możliwość: dopuścić `poziomAtrybutu` w efekcie nakładanym (zmiana w `tools/pola.mjs`
  i `module/walka/efekty-czasowe.mjs`), wtedy przeliczą się też wartości z atrybutu.
- **Reagenty** (27 pozycji ze Spisu Reagentów) nie są przedmiotami; receptura wymienia je w opisie. Inna możliwość:
  przedmioty z nazwą, ceną i pochodzeniem, z liczbą sztuk. Strona nie opisuje ziół, więc czekają na autora.
- **Wierzchowce i pojazdy** to zwykłe przedmioty w schowku, a chody, Wytrzymałość i liczba koni są w opisie. Inna
  możliwość: osobny rodzaj przedmiotu z polami chodów, który podróż liczy sama. Zmiana:
  `module/data/items.mjs`, `tools/pola.mjs` i pliki `content/przedmioty/wierzchowce/` i `pojazdy/`.
- **Dusiwo ze Stalowłosia** atakuje Walką Wręcz z Siłą („Wykonaj Atak Wręcz (Walka Wręcz)”). Inna możliwość: Broń
  Lekka ze Zręcznością jak Sztylet, a Walkę Wręcz gracz wybiera dzięki rodzajowi Krótka. Zmiana:
  `content/bron/niezwykla/dusiwo-ze-stalowlosia.md`.
- **Kaczątko** to tarcza w `content/pancerze/` (jak Puklerz); rzut nim gracz liczy sam. Inna możliwość: dodatkowo
  broń „Kaczątko” z 2 obrażeniami Ogłuszającymi. Zmiana: nowy plik w `content/bron/`.
- **Literówki ze strony.** Opisy broni są słowo w słowo, razem z literówkami (lista w `docs/PYTANIA-DO-AUTORA.md`,
  „Ekwipunek i alchemia”). Inna możliwość: poprawić je w kompendium od razu, nie czekając na autora. Zmiana w plikach
  `content/bron/`.

## Obszary na mapie

- **Rozmiary obszarów preparatów są ustalone** (podręcznik, Receptury alchemiczne): Oliwa 3 × 3 pola (promień 1 m),
  Pył 5 × 5 (promień 2 m), Petarda i Mina 5 × 5 w trzech strefach: strefa 1 to samo pole wybuchu, strefa 2 pola
  o 1 kratkę dalej, strefa 3 o 2 kratki dalej. Do wyboru zostaje tylko czas trwania obszarów (wpis niżej). Bez źródła
  zostają rozmiary Pieśni (1 m wokół postaci), stożka (3 m długości, 90°) i linii (2 m długości, jedno pole szerokości);
  inna możliwość: stożek węższy (60°). Gracz zmienia rozmiar i czas w okienku przed położeniem. Zmiana:
  `module/config.mjs`, `OBSZARY`.
- **Ile trwa obszar.** Czas liczą tury tego, kto położył obszar, na początku jego tury. Pył: 1 (do początku jego
  następnej tury), Oliwa: 3 (znika na początku trzeciej następnej tury, jak Tatuaż Mazari: Salamandra), Petarda,
  stożek i linia: 1 (zostają tylko po to, żeby było widać, kogo objęły), Pieśń: 1, Mina i Sztandar: bez czasu (usuwa
  je gracz). Inna możliwość: Oliwa 2, jeśli „do początku trzeciej tury” liczy turę rzutu jako pierwszą; Petarda
  usuwana od razu po wybuchu. Zmiana: `module/config.mjs`, pole `tury` w `OBSZARY`.
- **Sztandar na mapie.** Sztandar to zawsze jeden obszar postaci: trzymany jedzie z jej żetonem, wbity leży w miejscu
  wskazanym przy akcji „Wbij albo podnieś Sztandar”. Pierwszy Okrzyk na Sztandar kładzie obszar trzymany, gdy go nie
  ma. Okrzyk na Sztandar ma za cele wszystkich w obszarze (także wrogów); gracz klika „Nałóż” tylko przy tych, na
  których Okrzyk działa. Inna możliwość: same żetony przyjazne. Zmiana: `obszarOkrzyku` w
  `module/walka/obszary-okrzyki.mjs`.
- **Siła Symbolu** to dwie ramki „Nałóż” (Atak i Obrona) na karcie Okrzyku, gracz wybiera jedną. Inna możliwość:
  okienko wyboru przed rzutem. Zmiana: `nakladanieSilySymbolu` w `module/rules/okrzyki-obszar.mjs`.
- **Pieśń** zakłada na Minstrela efekt „Pieśń” (do początku jego następnej tury), a pozycja „Pieśń” w oknie Okrzyku
  jest zaznaczona sama. Okrzyk na Sztandar ma pierwszeństwo, gdy zaznaczone są obie pozycje. Zmiana: `piesn`
  i `wierszeObszaruOkrzyku` w `module/walka/obszary-okrzyki.mjs`.
- **Okrzyk przeciw Hartowi na obszar**: test sporny dotyczy celów wskazanych przed oknem, a obszar wskazuje je dopiero
  po oknie. Przy takim Okrzyku wskaż cele klawiszem T przed rzutem.
- **Kto widzi i kto zmienia obszar.** Każdy obszar widzą wszyscy (także Minę), a „+1 runda” i „Usuń” może kliknąć ten,
  kto położył obszar, właściciele postaci i MG. Inna możliwość: Mina widoczna tylko dla MG i Sapera. Zmiana:
  `module/walka/obszary.mjs`, `polozObszar` (pole `visibility` Regionu).
- **Potężny Wybuch** (Saper, poziom 8): ustalone +1 m do każdej strefy Petardy i Miny (strefy 0, 1, 2 m → 1, 2, 3 m,
  obszar 7 × 7 pól); Race bez zmian. Rozlanie i Pożar (Piroman) dają po +1 m obszaru Oliwy (odpowiedzi graczy,
  gracze 14, `docs/ODPOWIEDZI-GRACZY.md`). Zmiana: efekty `statystyka` w `content/archetypy/alchemik/`.
- **Akademia w Żagwi** daje „Zadaj 1 bez Pancerza” tylko wtedy, gdy obszar położono z karty rzutu preparatem albo
  wybuchła Mina, a nie po kliknięciu „+” w panelu „Obszary na mapie”. Istota, w którą celowano, może dostać ten punkt
  dwa razy (z karty ataku i z karty wybuchu); system tego nie pilnuje, mówi o tym dopisek atutu. Zmiana:
  `module/walka/obszary-petardy.mjs`.
- **Zostaw Minę** (Saper, poziom 2) nie zużywa akcji, bo dobycie Petardy liczy gracz; odejmuje 1 sztukę. „Rzuć jako
  Minę” (poziom 5) można wybrać także przy rzucie w cel. Zmiana: `module/walka/preparaty.mjs`, `wyborPetardy`.
- **Premia Miny +2 w strefie 1** ma typ obrażeń z receptury (bez obrażeń w recepturze: Fizyczne) i działa też przy
  petardach, które same obrażeń nie zadają. Zmiana: `module/rules/wybuch.mjs`, `obrazeniaWStrefie`.
- **Mina na polu postaci** jest najpierw przypięta do jej żetonu i od razu odpinana; odpina ją tylko ten, kto ma prawo
  zmieniać obszar (zwykle właściciel). Inaczej Mina zostaje przypięta i chodzi za żetonem, a MG odpina ją ręcznie.
- **Strefy z różnym działaniem**: Bomba Błyskowa i Petarda Ogłuszająca (poziom 5) mają osobne „Nałóż” dla każdej strefy
  z czasem 3, 2 i 1 tura; Bomba Jadowa zadaje Zatrucie jako obrażenia rosnące z siłą 5, 4 i 3 (pole „Ile razy”).
  Zmiana: pole `wybuch` w recepturze.
- **Rozlanie i Pożar** (Piroman) powiększają promień Oliwy o 1 m każde, a Niegasnące Płomienie wydłużają ją o 1 turę.
  Inna możliwość: Rozlanie o 1 pole w jedną stronę, Pożar o 2 m. Zmiana: `content/archetypy/alchemik/piroman.md`,
  efekty `obszarOliwy` i `czasOliwy`.
- **Tatuaż Motyla** (Mazari) wydłuża o 1 turę każdy Pył postaci. Inna możliwość: tylko Pył rzucony w tej turze.
  Zmiana: `content/archetypy/alchemik/mazari.md`, efekt `czasPylu`.
- **Zionięcie, Trujący Rzyg i Język Płomieni** to test (Alchemii albo Walki Wręcz) bez Obrony celów: długość stożka
  albo linii z sukcesów, efekt nakłada gracz na żetony w obszarze. Zionięcie zużywa jedną Oliwę, Trujący Rzyg nie
  zużywa trucizny, Język Płomieni bierze Oliwę z Tatuażu Salamandry. Inna możliwość: atak przeciw Obronie każdego
  celu. Zmiana: `module/rules/obszary-zdolnosci.mjs`, `ZDOLNOSCI_Z_OBSZAREM`.
- **Taniec Motyla** wskazuje jako cele żetony w każdym Pyle na mapie w zasięgu broni, bez sojuszników (plan mówił
  o Pyle postaci, strona o „wszystkich polach pokrytych Pyłem”). Inna możliwość: tylko Pył Mazari. Zmiana:
  `module/walka/obszary-zdolnosci.mjs`, `wskazCeleTanca`.
- **Bomba Dymna** (Cień): w reakcji Zawsze pod ręką Pył zastępuje preparat i reakcja to rzut Pyłem. Inna możliwość:
  Pył dodatkowo obok preparatu. Zmiana: `module/walka/preparaty.mjs`, `uzyjReceptury`.
- **Prószenie** nie liczy dawek Pyłu i nie zużywa receptury, a Pył kładzie się na jednym polu celu. Zmiana:
  `module/walka/obszary-zdolnosci.mjs`, `przedAtakiemZObszarem`.
- **Wybuch Salamandry** to podstawowa Oliwa (3 tury) na polu, które gracz wskaże po natarciu. Karta natarcia przy
  Tatuażu Salamandry ma też „Nałóż na zaznaczone” z efektem Oliwy (do Marszu Ognia). Zmiana:
  `module/walka/preparaty.mjs`, `uzyjPreparatu`.

## Obszary: karty w czacie

- **Karta zamiast samego nakładania**: gdy żeton wchodzi do obszaru, wychodzi z niego albo zaczyna lub kończy w nim
  turę w walce, czat pokazuje kartę z przyciskami „Nałóż”, testem, „Zdejmij” albo „Wybuch”. System nic nie nakłada
  sam. Inna możliwość: nakładać od razu, a przycisk tylko cofa. Zmiana: `module/walka/obszary-skutki.mjs`.
- **Kartę wysyła tylko aktywny MG** i tylko w walce (początek i koniec tury); poza walką liczy się tylko ruch żetonu.
  Druga tura bestii, powrót po oddaniu inicjatywy, tura przeskoczona (Foundry pomija pokonanych albo MG przeskakuje
  tury) i tura pokonanego karty nie dają. Ukryty żeton: karta tylko dla MG. Zmiana: `skutkiTury` w
  `module/walka/obszary-skutki.mjs` i `turaDajeKarte` w `module/rules/obszary-skutki.mjs`, wywołania w
  `module/walka/walka.mjs`.
- **Ruch liczy się tylko po przesunięciu żetonu.** Obszar położony albo przeciągnięty na stojący żeton nie daje karty
  wejścia ani wyjścia (efekt nakłada przycisk na karcie rzutu albo w panelu „Obszary na mapie”). Obszar przypięty do
  żetonu (aura, Sztandar) nie działa na jego właściciela. Cofnięcie ruchu (Ctrl+Z) karty nie daje. Zmiana: `poRuchu`
  i hook `moveToken` w `module/walka/obszary-skutki.mjs`.
- **Żeton większy niż jedno pole**: wejście do obszaru i wyjście z niego liczy Foundry ze środka żetonu, więc żeton
  2×2 wchodzi do obszaru dopiero wtedy, gdy jego środek przekroczy granicę. Inna możliwość: własne liczenie pól
  żetonu. Zmiana: `odcinki` w `module/walka/obszary-skutki.mjs`.
- **Wejście i ruch w obszarze to jedna karta**; przejście przez obszar daje kartę wejścia i kartę wyjścia. Inna
  możliwość: osobna karta na każdy obszar. Zmiana: `poRuchu`, `ruchWzgledemObszaru` w `module/rules/obszary-skutki.mjs`.
- **Pyły bez podanej chwili** (Pieprzowy, Alastrowy, z Bielunia, z Dusiołka, z Parzenicy, z Sennika, z Szałwii
  Wieszczej, Uśmiech Mory) nie mają skutków obszaru: działają przy rzucie przyciskiem „Nałóż”. Pył Śnieżny działa na
  początku tury, Lebiody i Bylicy, z Kleszcznika i z Szamury przy wejściu, z Rusałki i Miękinog przy wejściu i na
  początku tury. Inna możliwość: wejście dla każdego Pyłu. Zmiana: pole `skutkiObszaru` w `content/receptury/pyly/`
  (pytanie do autora).
- **Pyły z modyfikatorami okna** (Węgielny, Zasłona Dymna, Flakon Oddechu, z Czarnej Stali) nie mają karty: premię
  albo karę zaznacza gracz w oknie testu. Zmiana: pole `skutkiObszaru` (pozycja `opis` dałaby samo przypomnienie).
- **Wszystkie Oliwy oprócz Oleum** działają przy wejściu i na początku tury, jak Ognista Oliwa („analogicznie”).
  Oleum podpala tylko trafione pole. Zmiana: `content/receptury/oliwy/`.
- **Oślepienie z Szamury** (Pył i Oliwa) znika po wyjściu z obszaru: karta ma przycisk „Zdejmij”. Przy Pyle strona
  tego nie mówi wprost. Przycisk zdejmuje stan tylko z efektu tego obszaru (efekt bez innych stanów znika cały), a prawy
  klik na napisie „Zdjęto” przywraca dokładnie zdjęty stan. Gdy postać ma Oślepienie tylko z innego źródła, karta
  zamiast przycisku pisze, że stan zostaje, a MG zdejmuje go ręcznie. Inna możliwość: zdejmować stan ze wszystkich
  źródeł. Zmiana: `content/receptury/pyly/pyl-z-szamury.md`, `zdejmijStan` i `wyslijKarte` w
  `module/walka/obszary-skutki.mjs`, `zdejmowanie` w `module/rules/obszary-skutki.mjs`.
- **„Do momentu ugaszenia na początku każdej tury”** (Oliwa z Cykuty, z Kleszcznika, Szara Śmierć, Wodraczeń): karta
  przychodzi na początku tury postaci, która ma efekt tej Oliwy i choć jeden jego stan (Podpalenie), także poza
  obszarem. To osobna karta z nagłówkiem „… zaczyna turę z efektem: …”. Zmiana: lista `poczatekTuryEfektu`
  i `wpisyEfektow` w `module/walka/obszary-skutki.mjs`.
- **Pył z Rusałki**: test Woli o Trudności 3 przy wejściu i na początku tury; przy każdym kolejnym ruchu gracz klika
  przycisk testu jeszcze raz. Porażki system nie rozlicza. Zmiana: `content/receptury/pyly/pyl-z-rusalki.md`.
- **Żar**: karta raz na postać przy pierwszym ruchu w obszarze;
  kolejne ruchy rozlicza MG. Ruchy żetonów idą po kolei, więc kilka żetonów naraz dostaje po jednej karcie. Inna
  możliwość: karta przy każdym ruchu (usuń `raz: true`). Zmiana: `content/dzika-magia/wstret/zar.md`.
- **Dusząca Mieszanka** liczy dwa różne obszary Pyłu postaci, także z tej samej receptury. Inna możliwość: tylko
  dwa różne rodzaje Pyłu. Zmiana: `SKUTKI_ZDOLNOSCI` w `module/rules/obszary-skutki.mjs` i `skutkiZdolnosci`.
- **Przeciwnik** to żeton o innym nastawieniu niż żeton właściciela obszaru (bez żetonu: nastawienie z prototypu).
  Neutralny nie jest przeciwnikiem. Zmiana: `wpisyZdolnosci` w `module/walka/obszary-skutki.mjs`.
- **Topienie i Uchwyt Wody**: system nie wie, czy Projekcję wzmocnił Żywioł albo Słowo Woda, więc karta przychodzi
  przy każdym obszarze zaklęcia Błękitnej Czarodziejki z uwagą o warunku. Siłę Uchwytu Wody liczy gracz. Inna
  możliwość: pole na karcie zaklęcia „wzmocnione Wodą”. Zmiana: `SKUTKI_ZDOLNOSCI`.
- **Wysokie Stężenie**: żeton, który wyszedł z Pyłu Cienia, dostaje kartę z efektem tego Pyłu na początku swojej
  najbliższej tury w walce, raz. System zapamiętuje wyjście tylko u żetonu, który jest w walce, a po usunięciu walki
  zapis znika. Poza walką efekt nakłada się przyciskiem „Nałóż na zaznaczone” w panelu „Obszary na mapie”. Inna
  możliwość: zapis także poza walką do najbliższej tury. Zmiana: `poRuchu` i `pylPoWyjsciu` w
  `module/walka/obszary-skutki.mjs`.
- **Mina**: karta z przyciskiem „Wybuch” przychodzi, gdy żeton wchodzi na pole Miny (środek obszaru) albo przez nie
  przechodzi, nie przez pola wokół. Zejście z pola Miny, na którym żeton zaczął ruch (Saper po „Zostaw Minę na
  swoim polu”), i teleportacja karty nie dają. Zmiana: `wchodziNaMine` w `module/walka/obszary-skutki.mjs`,
  `wchodziNaPole` w `module/rules/obszary-skutki.mjs`.
- **Petarda i Mina** nie dają kart ruchu z pola `skutkiObszaru`: Petardę rozlicza karta wybuchu, Minę przycisk
  „Wybuch”. Zmiana: `poRuchu` w `module/walka/obszary-skutki.mjs`.
- **Panel „Obszary na mapie”** przy Pyle i Oliwie pyta o recepturę postaci tego rodzaju: obszar dostaje jej efekt
  i skutki jak z karty rzutu. „Bez receptury” kładzie pusty obszar. Petarda z panelu nie ma liczb wybuchu (kładzie
  się ją z karty rzutu). Zmiana: `polozZKarty` w `module/walka/obszary.mjs`.
- **Grzęzawisko Osłabienia i Trujące Błota**: karta przy wejściu raz na rundę walki na postać (`razWRundzie`), a na
  początku tury zawsze. Poza walką każde wejście daje kartę. Inna możliwość: wejście i początek tury liczone razem
  raz na rundę. Zmiana: `razWRundzie` w treści, `skutkiZFlagi` i `dotknieciRundaPo` w
  `module/rules/obszary-skutki.mjs`.
- **Miecz Gniewu**: karta przy każdym wejściu w aurę i ruchu w niej z przyciskiem 4 Obrażeń Fizycznych; czy ostrze
  trafiło, rozstrzyga MG. Aura jedzie z żetonem maga, więc gdy to mag podejdzie, karty nie ma. Zmiana:
  `content/dzika-magia/gniew/miecz-gniewu.md`.
- **Iluzje Zbrojny, Oddział i Bestia**: sąsiedztwo to koło wokół iluzji (1 m, 3 m dla pola 5 na 5 metrów, 2 m dla
  Bestii 2 na 2 metry). Karta przychodzi każdemu, kto zacznie turę w kole; czy to przeciwnik i czy użył reakcji
  obronnej, ocenia klikający. Oddział jako koło to przybliżenie. Bestia zadaje Obrażenia Fizyczne (strona nie podaje
  rodzaju). Inna możliwość: osobny obszar dla każdego Zbrojnego. Zmiana: pola `obszar` i `skutkiObszaru`
  w `content/arkana/projekcje-iluzji/`.
- **Znacznik zaklęcia na postaci** (Mdłości, Ukochani, Nosiciel, Przerażenie, Śluz Damokosza, Maść ze Śluzu
  Damokosza): „Nałóż” zostawia na postaci efekt bez skutków, gdy źródło ma listę `poczatekTuryEfektu` albo
  `poczatekTuryUzywajacego`; na początku tury karta go szuka. Taki efekt nie ma limitu tur i zdejmuje go gracz.
  Mdłości nie zadają już Zatrucia przy nałożeniu: pierwsze 3 punkty przychodzą kartą na początku tury. Zmiana:
  `daneNakladania` w `module/walka/efekty-czasowe.mjs`.
- **Leczenie z karty** (Śluz Damokosza: bestia, słowo i maść) liczy się jak Magiczne Leczenie: najpierw Obrażenia
  Fizyczne, potem Obuchowe, do limitu Magicznego Leczenia. Bestia też ma ten limit. Inna możliwość: leczenie bez
  limitu albo tylko Obrażeń Fizycznych. Zmiana: typ `leczenie` w `przyciskiSkutkow`
  (`module/rules/obszary-skutki.mjs`) i `zadajObrazeniaEfektu` w `module/walka/efekty-czasowe.mjs`.
- **Potężny Uchwyt** (Hiena, Warg) i **Oplątanie Damokosza**: karta na początku tury bestii dla każdej postaci, która
  ma od niej efekt Schwytania albo Oplątania i nadal jest Unieruchomiona. Obrażenia Hieny i Warga są Fizyczne (strona
  nie podaje rodzaju). Zmiana: lista `poczatekTuryUzywajacego` cechy w `content/bestiariusz/`,
  `kartyUzywajacego` w `module/walka/obszary-skutki.mjs`.
- **Wzmocnienia na kartach** (Nosiciel, Śluz Damokosza, Zbrojny, Przygniatający Presja): przycisk ma liczbę bez
  Wzmocnień, a dodatek z nich podaje opis na karcie i dolicza gracz. Zmiana: kod musiałby zapamiętać liczbę Wzmocnień
  w efekcie albo w obszarze.
- **Obdarowanie**: gdy postać wejdzie w obszar Sztandaru innego właściciela, karta ma przycisk reakcji, który klika MG
  albo właściciel Chorążego; przycisk wskazuje tę postać jako cel. Bez żetonu na otwartej scenie przycisk tylko
  ostrzega. Zmiana: `reakcjaObdarowania` i `uzyjReakcji` w `module/walka/obszary-skutki.mjs`.
- **Rozproszenie (słowo)**: kara 2 kości do Percepcji jest do zaznaczenia w oknie testu (poza walką), a w walce
  przychodzi karta ze znacznikiem Rozproszenia. Zmiana: `content/arkana/intencje-umyslu/rozproszenie.md`.
- **Deszcz**: każda projekcja to osobne pole 1 na 1 metr, które gracz kładzie z karty efektów formuły przyciskiem
  „Połóż pola” (10 i 10 więcej za Wzmocnienie). „Nałóż” Intencji z tej karty nakłada efekt na postać tyle razy, na ilu
  polach stoi jej żeton, z położenia zapisanego w scenie. Nałożenia, które już są (także samoczynne przed położeniem
  pól), się wlicza; gdy jest ich tyle co pól, każde kliknięcie dodaje jedno. Promienia zaczepienia (10 m i 5 m więcej
  za Wzmocnienie) system nie sprawdza, a pola mogą na siebie zachodzić. Kolejność rozliczania pól to kolejność
  nałożeń. Na siatce kwadratowej pole to dokładnie kliknięta kratka (`ksztaltObszaru` w `module/rules/obszary.mjs`).
  Inna możliwość: jedno kliknięcie zawsze jedno nałożenie (liczy gracz). Zmiana: pole `obszar.pola` w `content/arkana/projekcje-formy/deszcz.md`,
  `polozPola` w `module/walka/obszary.mjs`, `nalozeniaZPol` w `module/rules/obszary.mjs`.
- **Bez karty zostały**: Zionięcie i Trujący Rzyg (stożek bez skutków po położeniu), Ognista Ścieżka (podpalone pola
  nie są obszarem na mapie), Bomba Odłamkowa (strona nie mówi, gdzie są rogi zasięgu), Nić Zwątpienia (nie dotyczy
  obszaru), Litanie Pękniętej, Wypalonej Ziemi i Świętego Ognia (Doksologia ma cele, nie obszar), Konary i Efekt
  Motyla (Mazari; system nie powtarza efektu Pyłu, który już jest na postaci). Jady Czada, Turiańskiej Śmieszki
  i Złocienia Królewskiego też nie mają karty, bo trafienie cechą bestii nie zostawia efektu na ofierze, a Płonąca
  Skóra Ognistej Salamandry to przełącznik bez czasu trwania. Inna możliwość: pole `obszar` i `skutkiObszaru` w ich
  plikach, gdy autor opisze obszar, a dla jadów efekt nakładany z trafienia.

## Okrzyki

- **Przywołanie i Prowokacja** to test sporny przeciw Hartowi celu, a zasady mówią „o trudności podwójnej Woli
  przeciwnika”. Tak wpisano je w Foundry, a test sporny pokazuje przebicia przy celu. Inna możliwość: zwykły test
  z trudnością, którą gracz ustawia w oknie. Zmiana: pole `przeciw` w `content/okrzyki/przywolanie.md`
  i `content/okrzyki/prowokacja.md`.
- **Tam!** otwiera okno testu Charyzmy, choć zasady nie wymagają rzutu; „Nałóż” z Odsłonięciem pojawia się tylko po
  rzucie z co najmniej jednym sukcesem. Inna możliwość: wiadomość bez rzutu z samym „Nałóż”. Zmiana: atut
  `content/atuty/tam.md` bez pola `okrzyk` i z efektem `czasowy`.
- **Przewodzenie**: okrzyk wpisany w Foundry nie miał efektu, więc dostał z atutu Ruch +1 do końca tury towarzysza.
  Inna możliwość: bez efektu, ruch liczy gracz. Zmiana: `content/okrzyki/przewodzenie.md`.
- **Okrzyk z atutu** pojawia się na karcie, gdy atut trafia na postać, a znika razem z atutem. Postacie, które miały
  atut wcześniej, nie dostają okrzyku same: trzeba usunąć atut i dodać go jeszcze raz albo przeciągnąć okrzyk
  z kompendium. Inna możliwość: uzgadnianie okrzyków przy każdym otwarciu karty. Zmiana: `uzgodnijOkrzyki`
  w `module/postac/rozwoj.mjs`.
- **Okrzyk bestii bez premii tylko do ataku**: bestia rzuca tyloma kośćmi, ile ma Ataku, ale Celowanie, Pikowanie i inne
  kości „do ataku” się nie dodają. Dodają się modyfikatory z karty, stany działające na Atak (np. Szał) oraz
  premie i kary do każdego testu, do Siły i do Zręczności. Inna możliwość: liczyć wszystko, co liczy zwykły atak.
  Zmiana: `wierszeTestuOkrzykuBestii` w `module/walka/testy.mjs`.
- **Zasięg Rozpraszającego Krzyku Gryfa**: „Zaliczenia” na karcie mówią, o ile metrów rośnie zasięg, a MG sam sprawdza,
  kto się w nim mieści. Gdy wskazany cel stoi dalej niż 3 m, okno ostrzega, ale pozwala rzucić. Inna możliwość: system
  sam dobiera cele po rzucie. Zmiana: `OKRZYK_BESTII` w `module/rules/okrzyki.mjs` i `dodatkiOkrzyku`
  w `module/walka/testy.mjs`.

## Czat: napisy po kliknięciu i cofanie

- **Napis stanu** brzmi „Nałożono: Krwawienie”, a nie „Krwawienie nałożony”, bo nazwy stanów mają różne rodzaje
  (Krwawienie, Nieprzytomność, Paraliż). Efekt na celu: „Nałożono: Goblin”, na siebie: „Nałożono na siebie”. Inna
  możliwość: osobny napis dla każdego stanu. Zmiana: `EL.Karta.stanNalozony` i `EL.Efekt.nalozonoNa` w `lang/pl.json`.
- **Co cofa prawy klik**: tylko zmiany na postaci, która dostała obrażenia albo stan (pule, stany, Krwawienia, efekt
  czasowy, śmierć z tego kliknięcia, jej pamięć walki), a przy Celowaniu z karty tylko dodany poziom na tym celu.
  Zastąpiony efekt czasowy wraca tylko wtedy, gdy efekt z kliknięcia jeszcze trwał. Pamięć walki wraca tylko wtedy, gdy
  od kliknięcia nikt jej nie zmienił; inaczej wpis w czacie mówi, że została. Wiadomości wysłane przy kliknięciu (Więź,
  Rozpruwanie) zostają. Inna możliwość: cofać też pamięć atakującego. Zmiana: `odwrocenie` w `module/rules/cofanie.mjs`,
  `cofnijZmiany` w `module/documents/actor.mjs`.
- **Przytomność i umieranie po cofnięciu** zgadzają się ze Zdrowiem po cofnięciu, a nie z tym, co zaczęło kliknięcie.
  Zdrowie powyżej 0: Nieprzytomność z obrażeń (nie ze Zmęczenia ani z efektu czasowego), umieranie i jego Krwawienie
  znikają, także gdy zaczęło je inne kliknięcie. Zdrowie 0 i mniej: zostają. Cofanie samo nie zaczyna umierania: gdy
  cofnięte leczenie zbije Zdrowie do 0, wpis w czacie prosi MG o decyzję. Inna możliwość: przy Zdrowiu ≤ 0 system sam
  nakłada Nieprzytomność. Zmiana: `odwrocenie` w `module/rules/cofanie.mjs`.
- **Pamięć walki z trafienia liczy się raz na cel.** Po cofnięciu i ponownym „Zadaj obrażenia” trafienie nie liczy się
  drugi raz (pierwsze trafienie, Tysiąc Cięć, Rozpruwanie, trafienia atakującego). Dlatego cofnięcie nie zdejmuje też
  Krwawienia z Rozpruwania ani nie zmienia pamięci trafionego z tego trafienia. Inna możliwość: cofać pamięć i liczyć
  ją od nowa. Zmiana: `zadajZKarty` w `module/czat/karty.mjs` (znacznik `pamiecZapisana` na karcie).
- **Napis bez możliwości cofnięcia** zostaje na starych wiadomościach (sprzed tej zmiany), na zapisach starszych niż
  40 ostatnich na tej postaci i wtedy, gdy przycisk kliknął gracz bez MG w grze, a wiadomość nie była jego. Prawy klik
  na nim nic nie robi. Zmiana: `zapiszZastosowanie` w `module/czat/cofanie.mjs`, `LIMIT_ZAPISOW` w
  `module/rules/cofanie.mjs`.
- **Wpis o cofnięciu** jest jawny dla wszystkich, także przy rzucie ukrytym. Inna możliwość: tylko dla MG. Zmiana:
  `cofnij` w `module/czat/cofanie.mjs`.

## Atuty

- **Pięściarz** daje premię tylko przy ataku pięściami. Inna możliwość: tak jak Szpony, przy każdym ataku bez broni,
  także Kłami, Szczypcami i Łapą (pytanie 49 do autora). Zmiana: `atak: bezBroni` na `atak: bezBroniBialej`
  w `content/atuty/piesciarz.md`.

## Atuty z wariantami

- **Podfoldery grup w kompendium.** Pusty atut i jego warianty leżą w jednym folderze („Cechy negatywne › Kalectwo”).
  Inna możliwość: warianty w folderze rodzaju, jak inne atuty. Zmiana: `grupujWarianty` w `tools/build-packs.mjs`.
- **Zamknięcie okna wyboru** nic nie dodaje. Inna możliwość: pusty atut zostaje na karcie, a gracz wybiera wariant
  później. Zmiana: `pytajOWariant` w `module/postac/warianty.mjs`.
- **„Wpisz własny”** daje atut z opisem pustego atutu, bez efektów, z kosztem wariantów grupy, gdy wszystkie kosztują
  tyle samo; gdy nie, koszt wpisuje gracz (komunikat mu o tym mówi). Lista nie pokazuje wariantów, które postać już
  ma. Inna możliwość: pokazywać też posiadane (np. drugie takie samo Kalectwo). Zmiana: `wybierzWariant` w
  `module/postac/warianty.mjs`.
- **Bestia** nie dostaje pytania o wariant, więc na jej liście „+” są same warianty. Zmiana: `trzebaPytac` w
  `module/postac/warianty.mjs` i `wybierzPrzedmiot` w `module/postac/rozwoj.mjs`.

## Stany, Krwawienie i rany

- **„Zatamuj”** na karcie postaci usuwa naraz wszystkie Krwawienia i pisze o tym w czacie, bez pytania o test
  Medycyny (wynik testu ocenia gracz). Inna możliwość: przycisk sam rzuca test Medycyny z Trudnością tamowania.
  Zmiana: `#krwawienieZatamuj` w `module/apps/arkusz-postaci.mjs`.
- **Karta rany przy 0 Zdrowia** nie rzuca k6 na część ciała. Gdy MG przesunie wiersz strzałką w dół, k6 rzuca się
  dopiero wtedy. Strzałką w górę MG może zejść do „bez trwałej rany”. Zmiana: `module/czat/rana.mjs`.
- **Jak kończy się stan bez własnego czasu.** Wpis „do Wyzwolenia” mają Unieruchomienie, Przerażenie i Szał (Szał
  też kończy się Wyzwoleniem). Stany, których opis sam mówi, kiedy znikają (Inspiracja, Osłabienie, Odsłonięcie,
  Rozproszenie, Zmrożenie, Podpalenie, Powalenie, Krwawienie), nie dostają dopisku. Reszta dostaje „dopóki postać
  go nie usunie”, także Oszołomienie z broni obuchowej. Wpis jest przy napisie „Nałożono” na karcie ataku (i w
  podpowiedzi na przycisku) oraz w czacie po nałożeniu efektu bez limitu tur. Inna możliwość: dopisek tylko przy
  Unieruchomieniu i Przerażeniu. Zmiana: pole `koniec` w `STANY` (`module/config.mjs`).
- **Skąd Siła Unieruchomienia.** Nowe pole `silaUnieruchomienia` przy stanie Unieruchomienie: `przebicia`
  (Przyszpilenie, reakcja Unieruchomienie z broni, Owinięcia i Gryfa), `opis` (Chwyt, Bazyleum, Kryształowy Sen, Petarda Ukłejcowa, Trucizna z Jadu Bazyliszka),
  bez pola: Siła unieruchamiającego (Pętla, Oplątanie bestii, Psubrat, Żmijołap). Pozycja „Owinięcie” zaznaczona bez
  reakcji też daje Siłę unieruchamiającego. Inna możliwość: Przebicia (`silaUnieruchomienia: przebicia`
  w `content/atuty/owiniecie.md`). Siła to pula Siły postaci w chwili pokazania karty.

## Zmiany według odpowiedzi graczy

Źródło: `docs/ODPOWIEDZI-GRACZY.md`. Poniżej wybory, których odpowiedzi nie rozstrzygały.

- **„Wydaj Łzę Svara”** jest w menu prawego przycisku na karcie testu w czacie, obok Kości Heroizmu i Kości Brawury.
  Karta pokazuje wtedy napis „Łzy Svara: N”. Inna możliwość: osobny przycisk na karcie. Zmiana: `menu-sporu.mjs`
  i `uzyjHeroizmu` w `module/czat/karty.mjs`.
- **Łza Szczęścia** jest pozycją w oknie każdego testu, także ataku, obrony, magii i pomocy, gdy postać ma Łzę do
  wydania. Sukcesy dochodzą jak wyrzucone (liczą się do Przebić i progów). Inna możliwość: tylko testy umiejętności.
  Zmiana: `przeprowadzTest` w `module/walka/testy.mjs`, `wierszLzySzczescia` w `module/rules/heroizm.mjs`.
- **Trudność 0** daje tylko ulga do testu umiejętności (Cyrulik, Dorożkarz). Ulgi magii nadal schodzą najwyżej do 1.
  Okno tylko pisze, że test nie jest potrzebny; rzut dalej jest możliwy. Inna możliwość: każda ulga do 0 albo
  zamknięcie okna bez rzutu. Zmiana: `wierszeTrudnosciZAtutow` i `trudnoscPoAtutach` w `module/rules/atuty.mjs`.
- **Odsłonienie Tresera** sumuje się bez górnej granicy: każdy atak dodaje osobny efekt −1 Obrony z tym samym czasem
  trwania. Inna możliwość: górny limit. Zmiana: `dodajOdslonienie` w `module/walka/atak.mjs`.
- **Przygotowanie zbroi i broni** (Garbarz, Płatnerz, Miecznik) odznacza się po pierwszym „Zadaj obrażenia”, także
  przy 0 obrażeń po Pancerzu. Cofnięcie obrażeń prawym klikiem nie zaznacza pola z powrotem; gracz zaznacza je sam.
  Zmiana: `poTrafieniu` i `odznaczPrzygotowanie` w `module/walka/pamiec.mjs`.
- **Karacena z Garbarzem i Płatnerzem naraz**: obie premie się sumują (+2 Pancerza przy pierwszym trafieniu), bo
  zbroja liczy się jako skórzana i stalowa. Inna możliwość: tylko +1. Zmiana: tekst atutów i ich efekty
  `pierwszeTrafienie` w `content/atuty/rzemioslo-*.md`.
- **Powtórzona umiejętność startowa** (zasada domowa, ustawienie świata). Wybór zapisuje się w przedmiocie (plemię
  albo stan), który dawał niższy poziom, przy równych w stanie: jego lista umiejętności startowych dostaje nową
  umiejętność zamiast powtórzonej, a flaga `powtorzone` pamięta zamianę. Do wyboru są umiejętności tego samego
  atrybutu, których postać nie ma jako startowych. PD liczą się jako osobne źródło w budżecie kreatora. Wybór jest
  tylko w kreatorze; żeby go zmienić, trzeba usunąć i dodać plemię albo stan. Inna możliwość: pytanie zaraz po
  dodaniu drugiego przedmiotu. Zmiana: `rozstrzygnijPowtorzonaStartowa` w `module/postac/rozwoj.mjs`, funkcje
  `powtorzoneStartowe` i dalsze w `module/rules/rozwoj.mjs`.

## Uwagi testerów (Sowa)

- **Kolejna Zasłona**: pierwsza daje pełną wartość, każda następna 1 i premie z atutów, bonusy i mod, bez premii
  tarczy. Inne możliwości: kolejna daje samo 1 albo w ogóle się nie liczy. Zmiana: `lacznaZaslona`
  w `module/rules/pochodne.mjs`.
- **Bezpieczne Rozbicie** liczy się jak jedna Zasłona więcej. Inna możliwość: tylko gdy postać nie użyła jeszcze
  Zasłony. Zmiana: `module/walka/zdolnosci.mjs`.
- **Ponowne nałożenie stanu z poziomami** (Odsłonięcie, Inspiracja, Osłabienie, Zmrożenie, Podpalenie) z tego samego
  źródła: poziomy się sumują do limitu stanu, czas od nowa. Nie dotyczy to dwóch takich samych Okrzyków: z nich działa
  tylko silniejszy (oprócz „Tam!”). Inne możliwości: zostaje wyższy poziom albo każde
  nałożenie to osobny wpis. Zmiana: `stanyPoNalozeniu` w `module/rules/efekty-czasowe.mjs`.
- **Szermiercza przy innej broni albo tarczy w ręku**: pozycja odznaczona, gracz może ją zaznaczyć (szkoły
  fechtunku). Inna możliwość: zaznaczać samoczynnie przy atutach Szkoły Łabędzia i Żmii. Zmiana: `inneWRekach`
  w `module/rules/bron.mjs` i Szermiercza w `module/walka/atak.mjs`.
- **Wymagania atutów czytane z tekstu pola „Wymagania”**: nazwa, którą system zna dokładnie w tym brzmieniu, musi się
  zgadzać („Szpon” to nie „Szpieg”), a odmianę („Khar” i „Kharowie”) system rozpoznaje tylko wtedy, gdy takiej nazwy
  nie ma. Nieznana nazwa albo niejasny zapis nie daje ostrzeżenia. Nic nie blokuje (decyzja Ilinara). Gdy MG doda
  w świecie własne plemię „Khar”, postać z plemieniem „Kharowie” dostanie zbędną ikonę ostrzeżenia. Inna możliwość: osobne pola wymagań. Zmiana:
  `module/rules/wymagania.mjs`.
- **Ostrzeżenia poziomów na karcie tylko na postaci gracza**, nie na BN-ie. Zmiana: `module/apps/arkusz-postaci.mjs`.
- **Magiczna Księga i Modlitewnik** są w zwykłej grupie Przedmioty z ceną „2 G za poziom zaklęcia”; kwotę wpisuje
  gracz. Inna możliwość: pusta cena, wtedy trafią do grupy „Bez ceny”. Zmiana: pliki w `content/przedmioty/`.
- **Grupa „Bez ceny” w kreatorze** pomija broń naturalną z mutacji i Pięści. Zmiana: `GRUPY_EKWIPUNKU`
  w `module/apps/kreator-postaci.mjs`.

## Lista „Foundry do poprawy”

- **Pocisk wraca do Kołczanu po prawym kliku** na napisie „zostało pocisków” na karcie ataku. Cofnięcie obrażeń go nie oddaje.
  Podwójny strzał i atak na kilka celów zabierają jeden pocisk. Inna możliwość: osobny pocisk na każdy strzał albo cel.
  Zmiana: `module/walka/kolczan.mjs` i jego wywołanie w `module/walka/atak.mjs`.
- **Ulgi do Ciężaru nie zmniejszają kary za rzeczy ponad limit.** Inna możliwość: zmniejszają ją jak zwykły Ciężar.
  Zmiana: `module/rules/pochodne.mjs`.
- **Do pasa z niepasującą rzeczą**: broń, która nie pasuje do Pasa Stalomiota, i przedmiot, który nie pasuje do Pasa Alchemika,
  trafiają tam z ostrzeżeniem. Broni do Pasa Alchemika i przedmiotu do Pasa Stalomiota przełożyć się nie da. Inna możliwość:
  pas odrzuca wszystko, co nie pasuje. Zmiana: `miejscePoUpuszczeniu` w `module/rules/miejsca.mjs`.
- **Użyty preparat** schodzi najpierw spod ręki, potem z pasa, z plecaka i na końcu ze schowka. Inna możliwość: okno z pytaniem.
  Zmiana: `podzialSztuk` w `module/rules/miejsca.mjs`.
- **Przedmiot z kilkoma sztukami** zajmuje tyle miejsc, ile ma sztuk, ale przenosi się i usuwa w całości. Preparat przenosi się po
  jednej sztuce. Inna możliwość: przedmioty też po sztuce. Zmiana: `przenies` w `module/postac/ekwipunek.mjs`.
- **Shift+klik na „Dobądź” i „W ręku”** zmienia broń bez Reakcji i bez wpisu na czacie, żeby dało się poprawić pomyłkę.
  Tak samo działa Shift+klik na „Podnieś” przy rzuconej broni. Inna możliwość: zmiana zawsze zużywa Reakcję.
  Zmiana: `dobadz` w `module/postac/ekwipunek.mjs` i `podnies` w `module/walka/podnoszenie.mjs`.
- **„Zwróć” przy rzuconej broni nic nie kosztuje** i odkłada ją do Uzbrojenia, a nie do ręki. Służy do poprawek i do zebrania broni
  po walce. Inna możliwość: „Zwróć” działa tylko poza walką. Zmiana: `zwroc` w `module/postac/ekwipunek.mjs`.
- **Rzut jedną bronią w kilka celów (Nacięcie)**: broń utkwi w pierwszym trafionym, w kolejności celów. Inna możliwość: w ostatnim
  trafionym. Zmiana: `stanRzuconej` w `module/rules/rzucona.mjs`.
- **Broń miotana z liczbą w polu „Amunicja”** (np. 5 noży w jednym wpisie) po rzucie traci jedną sztukę i zostaje w ręku.
  Cios sztuk nie zabiera. Po rzucie ostatniej sztuki broń wychodzi z ręki. Rzuconych sztuk nie ma na liście „Rzucone”. Inna możliwość: każda rzucona sztuka to osobny wpis. Zmiana: `atakuj` w `module/walka/atak.mjs`.
- **Na Przestrzał i Na Wylot działają też przy rzucie bronią miotaną**, bo opis mówi o atakach na linii strzału, a rzut jest atakiem
  dystansowym. Inna możliwość: tylko strzał z broni dystansowej. Zmiana: `strzalPrzezLinie` w `module/rules/linia.mjs`.
- **„Odebranie” działa przy każdej rzuconej broni.** System nie sprawdza, czy postać kończy ruch obok niej, tylko przypomina o tym
  w dymku przycisku. Inna możliwość: przycisk tylko wtedy, gdy żeton stoi obok miejsca, w którym leży broń, ale tego miejsca
  system nie zapisuje. Zmiana: `podnies` w `module/walka/podnoszenie.mjs`.
- **Skrzydła a stany i trucizna:** karta ataku liczy je tylko z broni, którą postać atakuje. Trucizna na pozostałych rzuconych
  broniach zostaje na nich. Inna możliwość: każda broń daje swoje stany i swoją truciznę.
  Zmiana: `wynikCelu` w `module/czat/karty.mjs` i `rzutAtaku` w `module/walka/atak.mjs`.
- **Skrzydła a „Oburącz”:** premia do obrażeń za trzymanie broni oburącz liczy się tylko przy broni, którą postać atakuje.
  Pozostałe rzucone bronie zadają swoje zwykłe obrażenia. Inna możliwość: premia dla każdej broni. Zmiana: `wynikCelu` w `module/czat/karty.mjs`.
- **Białe ikony Foundry** (zaklęcia, część atutów) są na listach ciemne, żeby było je widać na jasnym tle. Inna możliwość: białe na
  ciemnym kwadracie. Zmiana: `icons/svg` w `styles/eleora.css`.
- **Nowa i przeniesiona rzecz staje na końcu**, więc to ona trafia ponad limit. Kolejność zmienia się, upuszczając rzecz na inną.
  Inna możliwość: ponad limit trafia najlżejsza. Zmiana: `naKoncu` w `module/postac/ekwipunek.mjs`.
- **Zdjęty pas** leży w „Na sobie”, a rzeczy z niego wracają na zwykłe miejsca. Pas odłożony do schowka zabiera je ze sobą.
  Inna możliwość: rzeczy ze schowanego pasa też wracają. Zmiana: `pojemniki` w `module/rules/miejsca.mjs`.
- **Pancerz jest zawsze w „Na sobie”**, także zdjęty, i do schowka się go nie odkłada. Inna możliwość: schowek także dla pancerzy.
  Zmiana: `gdzieLezy` w `module/rules/miejsca.mjs`.
- **„+” przy Uzbrojeniu, „Na sobie” i Schowku** pyta najpierw, co dodać. Inna możliwość: osobne przyciski dla każdego rodzaju.
  Zmiana: `rzeczDodaj` w `module/apps/arkusz-postaci.mjs`.
- **Dwie małe listy na zakładce Ekwipunek**: „Nie zajmuje miejsca” (Pięści i broń naturalna) i „Zużyte (ilość 0)”, żeby żadna
  rzecz nie zniknęła z karty. Inna możliwość: ukryć zużyte. Zmiana: `module/apps/ekwipunek.mjs`.
- **Zestaw Podróżny dodany „+” albo przeciągnięty z kompendium** zostaje w całości, z przyciskiem „Rozpakuj”. Sam rozkłada się tylko
  w kreatorze i przy wyborze stanu. Inna możliwość: rozkłada się zawsze. Zmiana: `module/postac/ekwipunek.mjs`.
- **„Rzut” w oknie ataku bronią miotaną zaznacza się sam tylko wtedy, gdy z mapy wynika, że pierwszy cel stoi za daleko
  na cios.** Obok celu i bez mapy atak jest ciosem, a gracz może to zmienić. Zdolności, które uderzają kilka celów wręcz
  (np. Młyniec), zaczynają od ciosu. Inna możliwość: okno zawsze zaczyna od rzutu.
  Zmiana: `domyslnyRzut` w `module/rules/bron.mjs`.
- **Broń miotana bez zasięgu rzutu w opisie leci na 10 m.** Inna możliwość: okno prosi o wpisanie zasięgu.
  Zmiana: `ZASIEG_MIOTANEJ` w `module/rules/bron.mjs`.
- **Osaczenie samo pojawia się tylko w trwającej walce**, u uczestników walki, bo poza nią ikony migałyby przy każdym
  przesunięciu żetonów. Poza walką karę w oknie obrony nadal liczy mapa. Stan nałożony przez system wraca przy
  następnym ruchu, gdy MG zdejmie go ręcznie, a żetony stoją tak samo. Inna możliwość: stan zawsze, także poza walką.
  Zmiana: `przelicz` w `module/walka/osaczenie.mjs`.
- **Kość Heroizmu wydana na nieudaną Inkantację, gdy trwa już inne zaklęcie**, jest pobierana i poprawia wynik na
  karcie, ale dawne zaklęcie nie wraca. Inna możliwość: nie pozwolić wydać kości. Zmiana: `przywrocZaklecie`
  w `module/walka/heroizm-magii.mjs`, `uzyjHeroizmu` w `module/czat/karty.mjs`.
- **Kość Heroizmu na udanym Wyładowaniu, Pieśni albo modlitwie** podnosi tylko wynik na karcie: Wzmocnień i Przesyceń
  nie dolicza, bo karta z „Nałóż” już powstała. Brakujące gracz wpisuje w polu „Liczba Wzmocnień”. Skupienie dolicza Moc zawsze.
  Inna możliwość: nowa karta z większą liczbą. Zmiana: funkcje `zarejestrujPorazke` w `module/walka/wiara.mjs` i `emocje.mjs`.
- **Wrogie żetony postaci graczy i ich towarzyszy raz zmieniają się na przyjazne** przy pierwszym uruchomieniu świata z tą wersją, bo
  Foundry tworzy każdy żeton jako wrogi i bez tego nikt nikogo nie osacza. Później MG może ustawić żeton dowolnie.
  Inna możliwość: sam komunikat, a żetony zmienia MG. Zmiana: `module/postac/nastawienie.mjs`.
- **„Ukryj niedostępne” w kreatorze jest na początku odznaczone** i pamięta wybór do zamknięcia okna, żeby nowy gracz
  widział wszystkie atuty. Inna możliwość: od razu zaznaczone. Zmiana: `#ukryjNiedostepne`
  w `module/apps/kreator-postaci.mjs`.
- **Atak Okazyjny, Przygotowanie i Zasłona są na karcie każdej bestii**, także przy Intelekcie, który ich nie daje;
  mówi o tym linijka „Dostępne działania”, a system nie blokuje. Inna możliwość: ukryć przyciski przy niskim
  Intelekcie. Zmiana: `templates/actor/bestia.hbs`.

- **Brudne Sztuczki po reakcji:** okno ataku pokazuje wszystkie cztery efekty, a wybrany jest zaznaczony, żeby gracz mógł jeszcze
  zmienić zdanie. Shift+klik wybiera Odepchnięcie bez pytania. Atak bronią nie zużywa przygotowanej sztuczki, bo dotyczy ona ataku bez
  broni. Inna możliwość: tylko wybrany efekt. Zmiana: `wierszeBrudnychSztuczek` w `module/rules/reakcje-bojowe.mjs`.
- **Unieruchomienie z broni działa na każdy następny atak**, nie tylko bronią, która je dała. Inna możliwość: tylko ta broń.
  Zmiana: `wierszeAtaku` w `module/walka/atak.mjs`.
- **Poza walką system nie liczy Reakcji Bojowych**, bo nie wie, kiedy zaczyna się tura: gracz wpisuje liczbę w oknie ataku. Każdy atak,
  także Okazyjny, zaczyna liczenie od nowa. Zmiana: `zapiszZdarzenia` w `module/rules/pamiec.mjs`.
- **Cechy negatywne przy „liczbie sztuk” i „bez limitu” dają wszystkie swoje PD.** Za dużo sztuk tylko świeci na czerwono. Inna
  możliwość: PD dają tylko cechy w limicie. Zmiana: `kosztPostaci` w `module/rules/rozwoj.mjs`.
- **Każdy limit ma jedną liczbę**, która znaczy PD albo sztuki, zależnie od wyboru obok. Po zmianie „PD” na „liczba sztuk” zostaje
  więc 50 i trzeba ją poprawić. Inna możliwość: osobna liczba dla PD i dla sztuk. Zmiana: `TWORZENIE_DOMYSLNE`
  w `module/rules/tworzenie.mjs`.
- **Darmowe zaklęcie na zbyt wysokim poziomie wolno wybrać**, a lista tylko ostrzega, bo atrybuty rozdaje się często później. Inna
  możliwość: ukryć takie zaklęcia. Zmiana: `listaZaklec` w `module/postac/rozwoj.mjs`.
- **Darmowy atut znika razem z tym, co go dało**, także u gotowej postaci; zaklęcia i Słowa Mocy znikają tylko w trakcie
  tworzenia. Atut kupiony wcześniej za PD staje się darmowy, a po usunięciu stanu znów kosztuje tyle co przedtem. Zmiana:
  `uzgodnijDarmowe` w `module/postac/rozwoj.mjs`.
- **Bliźniacze Szkoły i Bliźniacze Drogi** też same dodają swoje dwa atuty za 0 PD, tak jak Rzemiosło: Skryba. Zmiana: pole
  `poczatek` w `content/atuty/blizniacze-szkoly.md` i `blizniacze-drogi.md`.

**Odśwież z kompendium**

- **Miejsce przycisków**: na karcie postaci na górze zakładki „Ustawienia”, na karcie bestii na dole, a „Odśwież karty” dla MG
  na liście aktorów. Inna możliwość: przycisk w nagłówku karty. Zmiana: `templates/actor/ustawienia.hbs`,
  `templates/actor/bestia.hbs` i `module/postac/nowa-postac.mjs`.
- **Przycisk nie zmienia** atrybutów i innych liczb bestii (tylko jej cechy i broń) ani umiejętności startowych, premii i sakiewki
  od plemienia i stanu, bo karta ma je już rozliczone. Zmiana: `STAN_GRACZA` w `module/rules/odswiezanie.mjs`.
- **Koszt 0 PD na starej karcie** liczy się jako wpisany ręcznie, bo wydanie 0.16 kazało tak robić z atutami, które daje inny atut.
  „Tylko Włócznia” miała w tamtym wydaniu koszt 0, więc na starych kartach też jest odznaczona. Zmiana: `porownaj` w tym samym pliku.
- **Rzecz bez zapisanego pochodzenia**, która nazywa się jak wpis w kompendium, jest odznaczona z dopiskiem „ktoś mógł dodać to
  ręcznie”. Inna możliwość: zaznaczona. Zmiana: `znanePochodzenie`.
- **Żeton niepowiązany z kartą** odświeża się z jego własnej karty, otwartej z mapy. „Odśwież karty” go nie obejmuje.
- **Okrzyk przeniesiony w kompendium na wyższy poziom typu** zniknie po odświeżeniu z karty bez uprzedzenia na liście. Takiej
  zmiany w treści jeszcze nie ma. Zmiana: `module/postac/odswiezanie.mjs`.

## Liczenie: zdarzenia magii

- **Karta Ataku Okazyjnego po Inkantacji** powstaje tylko w walce i tylko wtedy, gdy na polu obok żetonu
  inkantującego stoi przeciwnik z dobytą bronią białą (bestia zawsze). Broń o dłuższym zasięgu się nie liczy, bo
  system nie zna zasięgu Ataku Wręcz poza polem obok. Karta ma przycisk „Atak Okazyjny” dla każdego takiego
  przeciwnika; widzi go MG i właściciel przeciwnika. Inkantacja nieudana też prowokuje. Inne możliwości: karta przy
  każdej Inkantacji w walce bez sprawdzania mapy albo sam wpis bez przycisków. Zmiana: `zapiszInkantacje`
  i `kartaOkazji` w `module/walka/zdarzenia-magii.mjs`.
- **Atak Okazyjny za Przeładowanie** działa na tych samych warunkach, a przyciski są na karcie Przeładowania. Prowokuje
  każda akcja ładowania osobno (muszkiet dwa razy), także w reakcji i darmowa ze zdolności. Stalomiot, który ładuje dwie
  bronie jedną akcją, klika Przeładowanie dwa razy, więc dostaje przyciski dwa razy; drugie trzeba pominąć. Przeładowanie
  w Biegu (Zwiadowca): „miejsce rozpoczęcia ruchu” to pole żetonu na początku tury, także po dwóch osobnych ruchach,
  a przeciwnik liczy się tam, gdzie stoi teraz. Okno ataku mierzy odległość do obecnego miejsca Zwiadowcy, więc może
  ostrzec o zasięgu. Licznik ładowania na karcie nie prowokuje, bo służy do poprawek; Harcownik ładuje nim w ramach
  Ładowania (poziomy 3 i 7), więc tam Atak Okazyjny rozstrzyga MG (pytanie 258). Inne możliwości: tylko ostatnia akcja ładowania albo tylko Przeładowanie
  za Akcję. Zmiana: `okazjaPrzeladowania` w `module/walka/atak.mjs` i `prowokacjaPrzeladowania`
  w `module/rules/zdarzenia-akcji.mjs`.
- **Atak Okazyjny za krytyczną porażkę** działa na tych samych warunkach (walka, uzbrojony przeciwnik na polu obok) przy
  każdym rzucie bez żadnego sukcesu, który karta oznacza jako „Krytyczna porażka”: także przy ataku, obronie, Okrzyku
  i Inkantacji (pytanie 259). Przyciski znikają, gdy Kość Heroizmu, Kość Brawury, Łza albo Wsparcie doda sukces. Nieudana Inkantacja bez sukcesu daje dwie podpowiedzi, za Inkantację i za porażkę; przeciwnik
  i tak ma jeden Atak Okazyjny każdą bronią. Inne możliwości: tylko testy z własnej tury albo bez obrony. Zmiana:
  `okazjePorazki` w `module/walka/testy.mjs`.
- **Czego karty Ataku Okazyjnego nie zdradzają**: gdy MG ukrył żeton tego, kto prowokuje, podpowiedzi nie ma, a MG
  rozstrzyga sam. Ukrytych przeciwników karta nie wymienia. Wymienia za to przeciwnika, którego gracz nie widzi z powodu
  ciemności albo ściany, bo system nie sprawdza, co widzi postać. Inna możliwość: zdanie bez nazw. Zmiana: `uzbrojeniObok`
  w `module/walka/polozenie.mjs`, zdania w `lang/pl.json` (`okazjaObok`, `okazjaPorazki`).
- **Broń do Ataku Okazyjnego z tych przycisków** (Inkantacja, Przeładowanie, krytyczna porażka): tylko broń biała i atak bez
  broni, bo zasada mówi o zasięgu „Ataku Wręcz”. Kto chce strzelić, bierze „Atak Okazyjny” z listy reakcji. Inna możliwość:
  każda broń. Zmiana: pole `zasieg` w `przyciskiOkazji` w `module/walka/zdarzenia-magii.mjs`.
- **Pierwsza Emocja**: premia +2 do Wyładowania zaznacza się sama tylko przy Emanacji wybranej emocji, także złożonej,
  w której ta emocja jest składnikiem; to samo wyklucza Atak Okazyjny przy Skupieniu i Wyładowaniu. Strona mówi
  o premii „do testów Wyładowania Mocy” bez zawężenia (pytanie 140). Zmiana: `warunkiZaklecia` i `prowokacjaInkantacji`
  w `module/rules/zdarzenia-magii.mjs`; premię dla każdego Wyładowania daje usunięcie `gdy: pierwszaEmocja`
  w `content/archetypy/czarownik/dziki-mag.md` (wtedy pozycja wraca do ręcznego zaznaczania).
- **Ukryta Inkantacja** działa na pierwszą Inkantację po akcji Ukrycie w tej samej turze. Inna możliwość: na wszystkie
  Inkantacje do końca tury. Zmiana: `WARUNEK_UKRYCIA` w `module/rules/zdarzenia-magii.mjs`.
- **Ciągłość Inkantacji** liczy każdą Inkantację w rundzie, także za Reakcję, nieudaną i taką, która nie zużywa
  Koncentracji (Magiczne Gesty); pozycja zaznacza się przy drugiej (pytanie 138). Zmiana: `drugaInkantacjaWRundzie`
  w `WARUNKI_GDY` w `module/config.mjs`.
- **Szkolenie Bojowe**: „w sąsiedztwie przeciwnika” to dowolny przeciwnik na polu obok, także bez broni. Przygotowanie
  dochodzi przy drugiej takiej Inkantacji w turze, od 7 poziomu Maga. Zmiana: `szkolenieBojowe` w `SKRYPTY_ATUTOW`.
- **Echo**: okno to czas od początku poprzedniej tury Lirnika do początku bieżącej; liczą się Gusła użyte z listy
  reakcji (reakcja „Gusła” i każda ramka z kosztem „reakcja Guseł” albo „akcja Guseł”), każda nazwa to inny rodzaj
  (pytanie 136). Ostatnie Wezwanie to ostatnie udane. Karta ma „Nałóż” bez celów: gracz wskazuje je sam. Zmiana:
  `poczatekTuryZdarzenMagii`, `zapiszGuslo` w `module/walka/zdarzenia-magii.mjs`, `jestGuslem` w rules.
- **Święty Ferwor** dostał kartę z przyciskiem przy drugim Wezwaniu w turze zamiast licznika `wezwaniaTura` z planu:
  przycisk od razu otwiera atak, a licznik i tak nic by nie zaznaczał. Liczą się też Wezwania nieudane. Zmiana:
  `zapiszInkantacje` w `module/walka/zdarzenia-magii.mjs`.
- **Siła Pływu i Formuła Bryzara**: trafieni to postacie w położonym obszarze, a przy Projekcji bez obszaru wskazane
  klawiszem T w chwili karty efektów formuły (Siła Pływu) albo okna Alokacji (Bryzar). Dopóki gracz nie położy obszaru,
  system nie wie, kogo trafiła formuła. Obszaru bez postaci system nie porównuje. Ostrzeżenie Bryzara działa przy każdej
  formule, w której Alokacja pada drugi raz w turze. Zmiana: `poKarcieEfektow`, `uwagiSlowa`, `ostatnieSlowa`.
- **Taktyka Magiczna**: „wyzwolenie zaklęcia” to karta efektów formuły (także przy „Zakończ”) i każde słowo poza
  formułą. Zmiana: `poKarcieEfektow` w `module/walka/zdarzenia-magii.mjs`.
- **Domknięcie**: liczy się koniec formuły słowem, przyciskiem „Zakończ” i każde Zerwanie formuły Arkanów (także przez
  nowe zaklęcie). Zmiana: `zapiszKoniecFormuly`.
- **Spokój Lasu**: „Inkantacja Wzrostu” to słowo z `rodzajZaklecia: wzrostu` (Słowa Wzrostu i Słowa Rozrostu). Zmiana:
  `spokojLasu` w `SKRYPTY_ATUTOW`.
- **Zaciskające się więzy**: „Łańcuch” to efekt ze słowa, którego nazwa zawiera „Łańcuch” (Łańcuch, Pole Łańcuchów,
  Żywe Łańcuchy, Żywy Łańcuch). Obrażenia równe poziomowi stanu Unieruchomienie (co najmniej 1), przy każdej próbie
  Wyzwolenia z listy reakcji. Zmiana: `poWyzwoleniu` i `SLOWO_LANCUCHA` w `module/config.mjs`.
- **Ostatni Rozkaz**: liczy się udany rzut Wyzwolenia z listy reakcji, gdy na postaci jest efekt ze słowa
  z `rodzajZaklecia: umyslu` nałożony przez maga. Okno Słowa Rozkazu za Reakcję sprawdza, czy stało się to w tej
  turze. Zmiana: `poWyzwoleniu`.
- **Swoboda Działania**: Akcja wraca tylko przy pierwszym Słowie Kontroli w turze inkantowanym za Akcję; gdy pierwsze
  szło za Reakcję, drugie Akcji nie oddaje. Zmiana: `zapiszInkantacje`.
- **Podtrzymanie Złudzeń**: Iluzje to słowa z kart efektów Pustej Formuły. Bez Podtrzymania w turze system o nich
  zapomina (pytanie 135). Zmiana: `poczatekTuryZdarzenMagii`, `ostatnieSlowa`, `FORMULA_ILUZJI`.
- **Błyskawiczne Inkantacje**: liczą się wszystkie Inkantacje w bieżącej turze walki, także za Reakcję (pytanie 139).
  Zmiana: `uwagiReakcjiInkantacji`.
- **Inwokacja Bojowa**: „działa tylko na inkantującego” dotyczy Wezwań w jej Litanii, więc ich „Nałóż” jest tylko na
  rzucającego; darmowe Wzmocnienia to liczba Wzmocnień Inwokacji (pytanie 137). Pola `wezwaniaNaSiebie`,
  `wezwaniaBezOkazji`, `wzmacniaWezwania` w pliku Inwokacji; zmiana w `inkantujModlitwe` w `module/walka/wiara.mjs`.
- **Nieugięta Wola** zostaje opisem: zasady nie opisują Zduszenia (pytanie 134).

## Liczenie: akcje i reakcje

- **Nadpobudliwość i Ruch**: przesunięcie żetonu we własnej turze zapisuje Ruch jako ostatnie działanie (tak jak przycisk
  „Ruch”), więc atak, ruch, atak nie daje kary. Zasada: „Gdy twoja postać wykonuje dwie takie same akcje bądź reakcje
  z rzędu, otrzymuje do drugiej z nich karę 2 kostek” (talesofeleora.com/postac/atuty/cechy/), a Ruch to akcja („W ramach
  jednej akcji Ruchu…”, talesofeleora.com/i-zasady/wyzwania/walka/). Przesunięcie w cudzej turze (Odrzucenie, ruch
  wymuszony) się nie liczy. Inne możliwości: liczyć tylko przycisk „Ruch”, liczyć każde przesunięcie. Zmiana:
  `ruchJakoDzialanie` w `module/rules/zdarzenia-akcji.mjs`, `ruchNadpobudliwosci` w `module/walka/zdarzenia-akcji.mjs`.
- **Pozycje listy akcji z warunkiem** (pole `gdy` przy `darmowe` i `reakcja`: Płynny Ruch, Morderczy Taniec, Postawa
  Sowy, Sowia Strategia) są podświetlone, gdy warunek jest spełniony, a użyte bez niego tylko ostrzegają. Pozycja
  darmowa po użyciu gaśnie do następnego zdarzenia. Inne możliwości: ukrywanie przycisku bez warunku (sprzeczne
  z zasadą „śledzi, nie blokuje”). Zmiana: `warunekPozycjiListy` w `module/walka/zdarzenia-akcji.mjs`.
- **Gra Cieni** (Rozmycie, Cień 9) nie ma opisu w zasadach (pytanie 142). Dodaliśmy ją jako reakcję z samym opisem,
  która liczy się jak Przygotowanie. Zmiana: efekt `reakcja: Gra Cieni` i skrypt `rozmycie` w `content/archetypy/alchemik/cien.md`.
- **Wojskowe Przygotowanie i Mam cię!**: liczy się Przygotowanie z ostatniej tury postaci (działa do jej następnej tury).
  Karta powstaje dla każdego ruchu żetonu w walce, także ruchu sojusznika przeciwnika, i nie sprawdza, czy strażnik ma
  jeszcze Reakcję. Zasięg to najdłuższa założona broń biała z premiami `zasiegWrecz`; bestia ma 1 m. Mapa z heksami nie
  daje kart. Inne możliwości: sprawdzać tylko pierwszy krok drogi albo pytać MG. Zmiana: `prowokacjeRuchu`
  w `module/walka/zdarzenia-akcji.mjs`.
- **Mocne uderzenia**: darmowa Reakcja Bojowa to tylko Brudne Sztuczki z listy reakcji (raz po „W drzazgi!” w tej
  turze). Reakcje broni (Precyzja, Potężny Atak, Zamach) nie są objęte, bo ulga „zdolnosc” działa tylko na zdolności
  archetypów (pytanie 145). Zmiana: efekt `ulga: akcja` w `content/archetypy/lotr/awanturnik.md`.
- **Przewaga**: broń „właśnie podniesiona” to broń dodana na kartę albo wzięta do ręki w Ekwipunku w turze ze Zgarnięciem.
  Bez takiego zapisu w tej turze pozycja działa jak dotąd przy każdej Broni Improwizowanej. Zmiana: `bronPrzewagi`
  w `module/walka/zdarzenia-akcji.mjs`.
- **Mignięcie** to przycisk wśród darmowych działań, który zapisuje Unik bez rzutu. System nie wie, kiedy trwa
  Wymuszenie, więc gracz klika sam (pytanie 146). Zmiana: `jakUnik` w `DARMOWE_DZIALANIA` i w `module/walka/zdarzenia-akcji.mjs`.
- **Brudna Sztuczka atakiem i Z Bara!**: Przebicia nie zadają obrażeń, a podstawowe zostają (pytanie 280). Z Bara! zawsze liczy się dla Kombinacji, także gdy
  gracz odznaczy Odepchnięcie. Zmiana: `wierszeWynikuAtaku` w `module/rules/skrypty.mjs` i `wierszeBrudnychSztuczek`
  w `module/rules/reakcje-bojowe.mjs`.
- **Zawsze w ruchu**: metry rundy to suma ruchów żetonu w walce zapisana po każdym ruchu, co najmniej droga z tej tury.
  Cofnięcie ruchu (Ctrl+Z) metrów nie odejmuje. Zmiana: `metryRundy` w `module/walka/zdarzenia-akcji.mjs`, licznik
  `metryRunda` w `module/config.mjs`.
- **Stado Hyżar**: „reakcja Ucieczki” to Odskok (pytanie 143). Okno Odskoku w turze postaci tylko o tym przypomina.
  Zmiana: `uwagaOdskoku` w `module/walka/zdolnosci.mjs`.
- **Komendy Bojowe**: akcja z nawiasu w nazwie atutu; Przeładowanie, Inkantacja, Celowanie, Zasłona albo Interakcja
  z karty. Inna nazwa zostawia pozycję do zaznaczenia. Zmiana: `WYBRANE_AKCJE` w `module/rules/zdarzenia-akcji.mjs`.
- **Postawa Róży**: +1 Pancerza przy drugim użyciu w turze, do następnej tury postaci; trzecie użycie nie dodaje
  kolejnego punktu (pytanie 147). Zmiana: efekt w `content/atuty/szkoly-fechtunku/postawa-rozy.md`.
- **Postawa Sowy**: lista typów akcji do wyboru to Ruch, Interakcja, Inkantacja, Okrzyk, Przeładowanie, Celowanie,
  Przygotowanie, Zasłona, Komenda, Bieg; postawa trwa do następnej tury postaci (pytanie 148). Zmiana:
  `TYPY_POSTAWY_SOWY` w `module/walka/zdarzenia-akcji.mjs`.
- **Sowia Strategia i Nadpobudliwość**: reakcje rozróżnia nazwa (Unik, Parowanie, Odskok, Atak Okazyjny, nazwa pozycji
  z listy). Nadpobudliwość porównuje atak, reakcję, Inkantację i Okrzyk; inne testy gracz zaznacza sam. Zmiana:
  `kluczDzialania` w `module/rules/zdarzenia-akcji.mjs`.
- **Dobycie** dotyczy broni i tarcz; preparaty i przedmioty gracz zmienia sam. Więcej rzeczy niż limit tylko ostrzega.
  Zmiana: `przedmiotyDobycia` w `module/rules/zdarzenia-akcji.mjs`.
- **Alfa** zostaje opisem w części o ruchu: zamiana miejsc to przesunięcie żetonów. Premię z Wystawienia opisuje część
  „Liczenie: powalenia i unieruchomienia”.
- **Bycza Szarża i Wzbicie** otwierają okno ataku z kosztem akcji (skrypty `atakZAkcji`, `atakObszarowyZAkcji`).
  Bycza Szarża jest atakiem za Reakcję, nie Atakiem Okazyjnym. Warunku 4 metrów w linii prostej system nie sprawdza.

## Liczenie: powalenia i unieruchomienia

- **Kto nałożył stan**: stan nałożony przyciskiem na karcie ataku zapisuje we fladze `zrodla`, kto ile poziomów nałożył
  (uuid świata atakującego) i z jaką Siłą, a stan z efektu ma `sprawca` we wpisie efektu. Stan nałożony ręcznie z HUD-u
  żetonu albo z okna stanu nie ma sprawcy. Inne
  możliwości: pytać przy nakładaniu ręcznym, kto nałożył. Zmiana: `#ustawOsobny` w `module/documents/actor.mjs`,
  `zadajZKarty` w `module/czat/karty.mjs`.
- **Łowy** liczą różnych przeciwników, którzy dostali Powalenie w tej rundzie, od kogokolwiek, także Powalenie nałożone
  ręcznie. „Przeciwnik” to żeton wrogi wobec Łowcy na tej samej scenie (`wrogieZetony`). Inne możliwości: tylko
  Powalenia z ataków Łowcy (zdarzenie `powalenie@cel` już jest). Zmiana: `poPowaleniu` w `module/walka/sprawcy.mjs`,
  licznik `powaleniPrzeciwnicyRunda` w `module/config.mjs` (pytanie 149).
- **Seria** trwa, póki każdy kolejny atak Snajpera ma na swojej karcie Powalenie z przycisku stanu; atak bez Powalenia
  ją przerywa. System nie sprawdza, czy atak był strzałem, i nie liczy Powalenia z HUD-u. Inne możliwości: przerywać
  Serię tylko atakiem dystansowym. Zmiana: `seriaPoAtaku`, `seriaPoPowaleniu` w `module/rules/sprawcy.mjs` (pytanie 150).
- **Wystawienie i Alfa** zaznaczają się same, gdy Unieruchomienie celu nałożył Zwierzęcy Towarzysz postaci, a w oknie
  towarzysza (Alfa) on sam albo inny towarzysz tego samego właściciela. Unieruchomienie nałożone przez samego
  Psubrata się nie liczy. Inne możliwości: przy Alfie liczyć też właściciela. Zmiana: `uuidySfory` w
  `module/walka/atak.mjs` (pytanie 151).
- **Uścisk Raka**: limit to suma poziomów Unieruchomienia nałożonych przez postać na wrogów na scenie, ale nie więcej,
  niż stan ma teraz. Przekroczenie tylko ostrzega. Inne możliwości: liczyć poziomy nałożone w tej turze. Zmiana:
  `limitUsciskuRaka` w `module/rules/sprawcy.mjs` (pytanie 152).
- **Szybkie Unieruchomienie** to ulga „pierwsza Reakcja Bojowa Unieruchomienie w turze bez Reakcji” (`ulga:
  reakcjaBojowa`). Działa przy kliknięciu reakcji broni na liście reakcji. Zmiana: efekt w
  `content/atuty/sprawnosc-bojowa-szybkie-unieruchomienie.md`.

## Liczenie: tatuaże i trucizny

- **Które tatuaże ma postać**: droga typu Mazari i atuty „Tatuaż Mazari: …” (oraz Tatuaż Skorpiona). Lista aktywacji
  jest w `TATUAZE_MAZARI` (`module/config.mjs`): maść i mikstura na siebie (Baran), każda receptura (Czapla), maść na
  siebie (Rak, Żółw, Tygrys), mikstura (Sokół), maść na innych (Wąż), preparat atutu (Salamandra, Ropucha), trucizna na
  dłoni (Skorpion), w ustach (Żaba) i gdziekolwiek (Żmija). Motyl nie ma aktywacji. Zmiana: `TATUAZE_MAZARI` (pytanie 153).
- **Nowy Tatuaż (poziom 4)**: Wytrzymałość +2 za każdy tatuaż na karcie, od poziomu 4. Dawne stałe +4 i +2 na poziomach
  4 i 8 zastąpił ten licznik, więc tatuaż z poziomu 4 i 8 trzeba dodać na kartę jako atut. Zmiana: efekt w
  `content/archetypy/alchemik/mazari.md`.
- **Nowy Tatuaż (poziom 8)**: o 1 mniej Zatrucia, gdy „Nałóż” preparatu, który aktywuje tatuaż, trafia na samą postać.
  Zdania o truciznach system nie liczy (pytanie 154). Zmiana: `statystyka: zatrucieTatuazu`, `obrazeniaPoTatuazu`
  w `module/rules/tatuaze.mjs`.
- **Alchemiczna Skóra**: tatuaż działa, póki na karcie trwa efekt preparatu, który go aktywował, albo trucizna leży
  w miejscu, które go aktywuje. Receptura z samym Zatruciem nie zostawia efektu, więc się nie liczy. Zmiana:
  `_tatuaze` w `module/data/actor.mjs`, `liczbaAktywnychTatuazy` w `module/rules/tatuaze.mjs`.
- **Szkolenie Mazari**: przycisk „Szkolenie Mazari: preparat” wśród darmowych działań, podświetlony po Dobyciu w tej
  turze. System nie sprawdza, co dobyto. Zmiana: `darmowe: preparat` w `content/archetypy/alchemik/mazari.md`.
- **Wyostrzone Zmysły**: aktywacja to zdarzenie `tatuaz`, pierwsze w turze liczy się jak Przygotowanie. Zmiana:
  `wyostrzoneZmysly` w `SKRYPTY_ATUTOW`.
- **Trucizna w ustach**: miejsce „Usta” w „Nałóż na broń” tylko z Tatuażem Żaby. Inna trucizna zastępuje starą. Atak
  Kłami (broń naturalna) albo Opluciem zużywa jedną dawkę przy ataku, także przy pudle, i sięga 10 m. Zmiana:
  `TRUCIZNA_W_USTACH` w `module/config.mjs`, `wezDoUst`, `zuzyjZUst` w `module/rules/tatuaze.mjs`.
- **Trujący Rzyg** bierze truciznę z ust i opróżnia je całe; z pustymi albo zaczętymi ustami tylko ostrzega. Inne
  możliwości: zużywać jedną dawkę (pytanie 155). Zmiana: `zdolnoscZObszarem` w `module/walka/obszary-zdolnosci.mjs`.
- **Ugryzienie Żmii** ma pozycję ostatnio nałożonej trucizny („Nałóż na broń”), jedna dawka na trafionym, bez
  zużycia dawek z broni. Zaznaczona sama po nałożeniu trucizny w tej turze albo z Gruczołami Jadowymi. Lista pozycji
  w planie mówiła o dawkach w ustach przy Ugryzieniu; zasady Żmii mówią o nakładanej truciźnie, więc przyjęliśmy to.
  Gdy pozycja Żmii jest zaznaczona, pozostałe trucizny (broń, dłonie, usta Żaby) zostają odznaczone, bo Ugryzienie
  „aktywuje nakładaną Truciznę”, a ataki z ust Żaby to osobne ataki trucizną. Bez zaznaczonej pozycji Żmii zaznaczona
  jest pierwsza z pozostałych. Inne możliwości: zaznaczać obie. Zmiana: `UGRYZIENIE_ZMII` w `module/config.mjs`,
  `wierszeTrucizny` w `module/walka/trucizny.mjs`.
- **Podpalona Broń**: oliwa starcza na 3 ataki z zaznaczoną pozycją, potem efekt znika. System liczy ataki, nie nałożone
  Podpalenia. Zmiana: `uzycia` w `PREPARATY_ATUTOW`, `poUzyciuPreparatu` w `module/rules/skrypty.mjs`.

## Liczenie: znaczniki i Moc

- **Jednorazowe znaczniki Litanii**: pole `jednorazowy` w `czasowy` (`uzycie`, `test`, `obrona`). Znacznik „uzycie”
  znika po użyciu przycisku z listy akcji; nieużyty znika z czasem efektu (do początku następnej tury rzucającego).
  Zmiana: `JEDNORAZOWE` w `module/rules/znaczniki.mjs`, `uzyjZdolnosci` w `module/walka/zdolnosci.mjs`.
- **Litania Uświęcenia, poziom 5** („automatycznie unikają następnego Ataku”): przy następnej obronie czat przypomina,
  że Atak chybia, a znacznik znika. Zamknięte okno obrony albo reakcja niedozwolona w Zaskoczeniu znacznika nie zabiera. Obrona i wynik ataku idą zwykłym trybem, obrażeń nie zadaje się ręcznie. Inne
  możliwości: wymusić chybienie w karcie ataku (pytanie 160). Zmiana: `znacznikObrony` w `module/walka/znaczniki.mjs`.
- **Litania Wiekuistej Obecności** („Następny test kończy się gwarantowanym sukcesem”): liczy się każdy rzut przez okno
  testu, także Atak i Obrona, bo strona walki pisze „Atak jest testem spornym umiejętności bojowej i Obrony
  przeciwnika” (talesofeleora.com/i-zasady/wyzwania/walka/). Okno ma pozycję „Zużyj: …”, zaznaczoną; gracz może ją
  odznaczyć i zostawić znacznik na później. Karta testu wymienia zużyty znacznik. System nie zmienia wyniku. Inne
  możliwości: liczyć tylko testy umiejętności i atrybutów (bez Ataku i Obrony), wymusić sukces w ocenie testu. Zmiana:
  `wierszZnacznikaTestu` w `module/rules/znaczniki.mjs`, `przeprowadzTest` w `module/walka/testy.mjs`.
- **Litania Natychmiastowej Odpowiedzi**: do końca bieżącej tury każdy Atak Okazyjny ma zaznaczoną pozycję „bez
  Reakcji”. System nie liczy, czy to pierwszy Atak Okazyjny przeciw danemu przeciwnikowi (pytanie 157). Zmiana: `ulga:
  akcja` w treści Litanii.
- **Litania Boskiej Mocy**: „darmowa akcja” to przycisk, który dodaje jedną Akcję (pytanie 158). Inne możliwości:
  pozycja „darmowa” przy każdym działaniu do końca tury. Zmiana: `darmowe: dodatkowaAkcja` w treści.
- **Litania Zagrzewającego do Boju**: reakcje bojowe broni bez Reakcji do początku następnej tury rzucającego. System
  nie sprawdza, czy reakcja jest przed atakiem. Zmiana: `ulga: reakcjaBojowa` w treści.
- **Litania Zrzucenia Kajdan**: Atak Okazyjny na liście reakcji z ostrzeżeniem, gdy w tej rundzie nie było Zasłony,
  i pozycja kosztu Reakcji przy Zasłonie; warunku Ataku system nie sprawdza, bo pozycja kosztu Reakcji jest zawsze do
  wyboru gracza. Pozycja na liście kontrolnej mówiła o dodatkowej Akcji; zasada mówi o Ataku Okazyjnym i Zasłonie, więc
  przyjęliśmy zasadę. Zmiana: `reakcja` i `ulga: akcja` w treści.
- **Powtórne „Nałóż”**: pole `wielokrotny: true` (Wybuch, Drzazga Wściekłości, Igły Zgorszenia, Odpady, Błyskawica).
  Przycisk zostaje, napis liczy nałożenia, prawy klik cofa ostatnie. Samoczynne nałożenie działa tylko raz na cel.
  Zmiana: `kluczPowtorzenia` w `module/rules/znaczniki.mjs`, `naloz` w `module/walka/efekty-czasowe.mjs`.
- **Empatyczne Skupienie**: liczą się tylko Ataki rozstrzygnięte w oknie obrony. „Obok” z mapy, a sojusznik
  i przeciwnik z nastawienia żetonów (neutralny się nie liczy). Wynik zmieniony Heroizmem po rzucie nie poprawia Mocy.
  Zmiana: `emocjeZAtaku` w `module/rules/znaczniki.mjs`, `mocPoAtaku` w `module/walka/znaczniki.mjs`.
- **Spokojne Skupienie i Wolność od Emocji**: system sam dopisuje 2 punkty Mocy emocji wybranej na karcie (pole
  „Emocja na koniec tury”); bez wyboru tylko przypomina w czacie. Wolność wyklucza Wyładowanie (strona mówi
  „Wyzwolenie”, w systemie to Wyładowanie). Inne możliwości: pytać o emocję na końcu każdej tury. Zmiana:
  `MOC_NA_KONIEC_TURY` w `module/rules/znaczniki.mjs`.
- **Nieustająca Radość** (Mnich 10): Moc wraca, gdy „Nałóż” z Emanacji trafi inną postać o tym samym nastawieniu żetonu.
  Przy Emanacji złożonej Moc wraca do pierwszej emocji składowej. Zmiana: `nieustajacaRadosc`
  w `module/walka/efekty-czasowe.mjs`, `emocjaOdzyskana` w `module/rules/znaczniki.mjs`.
- **Wyłączenie**: przycisk działa jak Rozładowanie (wybór emocji i punktów, Reakcja), a czat podaje liczbę postaci do
  wyłączenia zamiast skutku Rozładowania. System nie zdejmuje celów z karty Wyładowania: gracz nie klika „Nałóż” przy
  wyłączonych (pytanie 156). Zmiana: `rozladowanieMocy` w `module/walka/emocje.mjs`.

## Liczenie: zapamiętane wybory

- **Wybrany Okrzyk** (Chorąży 3): okno wyboru Okrzyku pamięta ostatni wybór dla każdej pozycji listy akcji osobno
  i podsuwa go, także przy Shift. Zmiana: `okrzykZPozycji` w `module/walka/magia.mjs`, pole `wybory.okrzyki` postaci.
- **Łaska** (Kapłan 2): przycisk „Nałóż” daje celowi efekt „Łaska” do początku następnej tury Kapłana. Efekt
  podnosi wybrany atrybut o 2 poziomy. Zmiana: `czasowy` w `content/archetypy/kaplan/_archetyp.md`.
- **Święty Pasterz i Podwójnie Błogosławiony**: pole „Liczba Wzmocnień” ma 1 więcej dla celu Wezwania z Łaską tego samego Kapłana. System nie
  sprawdza sojusznika (Kapelan) ani zasięgu Inwokacji i Poświęconej Ziemi (Żerca). Zmiana: `daneLaski` w
  `module/walka/efekty-czasowe.mjs`.
- **Szepty i Dodatkowy Głos** (Szeptun 2): Szepty to efekt-znacznik bez czasu; Dodatkowy Głos wymienia postacie na
  scenie z Szeptami tego Szeptuna i daje przycisk „Nałóż” Szeptów. Wyzwolenie i odległość 10 m pilnuje MG. Zmiana:
  `czasowy` w `content/wiara/inwokacje/szepty.md`, `dodatkowyGlos` w `module/walka/zdolnosci.mjs`.
- **Analiza** (Alchemik 4): pokazanie Analizy na czacie zapamiętuje przeciwnika wskazanego klawiszem T do końca walki.
  Okno obrony zaznacza pozycję przy ataku ostatniego wybranego. Powtórny wybór tylko ostrzega. System nie sprawdza,
  czy przed Analizą było Przygotowanie. Zmiana: `zapiszAnalize`, `zaznaczAnalize` w `module/walka/znaczniki.mjs`.
- **Krwiopijca**: premia Łaknienia Krwi zapisana na broni, +1 po trafieniu (do 10), 0 po chybieniu, przy chybieniu
  z premią od 5 czat ogłasza atak sztyletu na właściciela. System liczy każde trafienie, także takie, któremu Pancerz
  zabrał całe obrażenia (pytanie 159); atak na kilka celów liczy się przy każdym celu. Zmiana: pole `laknienie` broni,
  `laknieniePoAtaku` w `module/rules/znaczniki.mjs`.
- **Zostały opisem**: Harcownik, Zasłona za towarzyszem (system nie zna jeźdźca; zapis jeźdźca to osobna funkcja
  wierzchowców) oraz Trening Towarzysza i Wspólny Trening (atrybuty towarzysza wpisuje się raz przy awansie, a karta
  towarzysza jest zapisem wyboru). Inne możliwości: pole jeźdźca na karcie wierzchowca, lista podniesionych atrybutów.

## Liczenie: limity rozwoju

- **Limit z poziomu atrybutu przy „Podnieś”** (Trening Bojowy, Wzrost Mocy i inne darmowe poziomy): umiejętność może
  mieć najwyżej 2 × poziom swojego atrybutu. Gdy podniesienie przekroczy limit, przycisk ma znak ostrzeżenia, opcja
  w oknie wyboru ma dopisek „ponad limit z atrybutu”, a po kliknięciu karta ostrzega, ale poziom podnosi. Inne
  możliwości: wyłączony przycisk albo pytanie przed podniesieniem. Zmiana: `limitDarmowego` w `module/rules/rozwoj.mjs`,
  `#darmowePrzy` w `module/apps/arkusz-postaci.mjs`.
- **„Powtórz” na liście akcji Okna** liczy się do akcji Okna tak jak pierwowzór (pole „Licz jako akcję Okna” zostaje takie
  samo) i zawsze otwiera okno testu. Nauka i Plotkowanie dorzucone do Pracy nie mają przycisku. Gdy rzut
  jest ukryty przed graczem, lista pisze „wynik zna MG”. Limit trzech tygodni obejmuje
  całą listę, także poprzednie Okna. Inne możliwości: pytanie o liczenie za każdym razem, rzut bez okna, osobny limit dla
  trwającego Okna. Zmiana: `powtorzAkcje` w `module/walka/okno.mjs`, `module/rules/dziennik-okna.mjs`.
- **Wykup za PD** nie wymaga akcji Treningu (pytanie 86) i tylko ostrzega o braku PD i limicie 2 × atrybut. Po nieudanym Treningu
  i po pierwszym z dwóch Treningów Starego karta w czacie nie ma przycisku, ale na zakładce Doświadczenie poziom można
  kupić. Lista zakupów to zapis: wydane PD liczą się z poziomów, więc poziom wpisany ręcznie też kosztuje, ale nie ma go na liście.
  Cofnięcie zakupu zostawia zebraną zniżkę, a cofnięcie poziomu typu zabiera też darmowe poziomy umiejętności z jego zdolności.
  Inne możliwości: blokada bez PD, wykup tylko po Treningu. Zmiana:
  `module/rules/wykup.mjs`, `module/postac/wykup.mjs`.
- **Trening a wolne PD**: okno Treningu pisze przy poziomie, ile PD brakuje, a karta w czacie po teście porównuje wolne
  PD z ceną poziomu po zniżce z zebranych sukcesów (także tego treningu). Wolne PD system bierze z chwili otwarcia
  okna. Trening można zacząć bez PD. Karta sprzed tej zmiany pokazuje dawne przypomnienie. Inne możliwości: sprawdzać
  przy wydaniu PD, blokować trening bez PD. Zmiana: `pdNaPoziom`, `celeTreningu` w `module/rules/trening.mjs`,
  `kontekstTreningu` w `module/czat/karty.mjs`.

## Liczenie: formuły i emocje

- **Jedno Słowo Żywiołów w formule bez atutu**: strona nie mówi tego wprost, wynika to z opisu Mieszania Żywiołów („dwa
  słowa Żywiołów podczas jednej Formuły”). Okno ostrzega przy drugim słowie bez atutu i przy trzecim z atutem. Inna
  możliwość: bez limitu bez atutu. Zmiana: `MAGIA.arkana.slowaZywiolow` i `slowaZywiolowMieszanie` w `module/config.mjs`.
- **Intencja Żywiołu**: Słowo Żywiołu zajmuje miejsce Intencji tylko wtedy, gdy następne miejsce formuły to zwykła
  Intencja (bez stałego słowa, jak Przemiana). Inaczej zostaje Wolnym Słowem. Inna możliwość: pytać gracza
  przy każdym Słowie Żywiołu, czy ma być Intencją. Zmiana: `ocenSlowo` w
  `module/rules/arkana.mjs`.
- **Poza Granice**: liczy się dla każdego słowa osobno, z Wzmocnień tego słowa, i zmienia tylko Trudność w oknie (gdy
  Trudność słowa wynika z Poziomu, także podstawę). Słowa Na Kogoś nie mają Trudności, więc tam nic się nie zmienia.
  Inne możliwości: suma Wzmocnień całej formuły, niższy Poziom także dla zdolności zależnych od Poziomu. Zmiana:
  `poziomPozaGranicami` i `trudnoscZaklecia` w `module/rules/magia.mjs`, `MAGIA.arkana.pozaGranice`.
- **Pewny Chwyt**: cel Słowa Na Kogoś, który kliknie obronę na karcie, broni się jak Zaskoczony (bez Uniku i Parowania),
  ale nie dostaje stanu Zaskoczenie. Inna możliwość: nakładać stan na czas testu. Zmiana: `inkantujSlowo` w
  `module/walka/arkana.mjs` (`zZaskoczenia` na karcie), `bronSieWSporze` w `module/walka/spor.mjs`.
- **Kontrczarowanie**: kara trwa do końca bieżącej tury (tury inkantującego przeciwnika) i działa w każdym jego teście
  Magii w tej turze. Działa w oknie, które przeciwnik otworzy po „Nałóż”, więc kontrczarujący rzuca przed nim. Własny
  Język: 1 kość kary za 2 sukcesy; Trudność rozpoznania (+2) zostaje opisem. Inne możliwości: kara tylko na jeden
  test, odjęcie kości już po rzucie przeciwnika. Zmiana: `kontrczarowanie` w `module/walka/zdolnosci.mjs`, `czasowy`
  w `content/atuty/kontrczarowanie.md`, `MAGIA.arkana.wlasnyJezyk`.
- **Wolna Formuła, Alokacja w to samo miejsce**: okno ostrzega przy Alokacji na cel, który formuła trafiła w tej
  turze. Alokacji w puste miejsce bez celu i w różnych turach system nie porównuje. Inna możliwość: zapisywać pola
  Alokacji na mapie. Zmiana: `uwagiSlowa` w `module/walka/zdarzenia-magii.mjs`.
- **Formuła Mokoszy, ta sama Intencja na celu w turze**: każda Projekcja to nowe trafienie celów Intencją, więc okno
  ostrzega przy Projekcji, gdy wskazany cel formuła trafiła już w tej turze (pole `celRazNaTure: projekcja`). Zmiana:
  `uwagiSlowa`, `ostatnieSlowa` w `module/walka/zdarzenia-magii.mjs`.
- **Wykluczenie**: ostrzeżenie przy Skupieniu Mocy, gdy przeciwna emocja ma już Moc; system nie zdejmuje Mocy i nie
  sprawdza Emanacji złożonych. Zmiana: `przeciwnaSkupiona` w `module/rules/emocje.mjs`.
- **Żywa Woda**: kość za każde Przesycenie idzie przez nowe pole Emanacji `razyZ: przesycenia`; Wzmocnienia (dłuższy
  czas, Trudność Wyzwolenia) nadal pilnuje MG. Zmiana: `wyladowanieMocy` w `module/walka/emocje.mjs`.
- **Pięść Bryzara została opisem**: słowa Własna Dłoń nie ma w kompendium (strona oznacza je do usunięcia), więc nie
  wiadomo, z jakiego atrybutu liczyć pulę Uderzenia. Inna możliwość: pole z atrybutem do wyboru w oknie.

## Liczenie: położenie

- **Szarża liczona z metrów całej drogi w turze**: Z główki i Rogi (Baran) uznają Szarżę, gdy żeton przebył w tej turze
  co najmniej 5 m (strona zasad; `docs/ZASADY-NOTATKI.md` podaje jeszcze 4 m). Linii prostej, ostatniego odcinka
  i tego, czy cel stoi obok, system nie sprawdza. Inna możliwość: liczyć tylko ostatni prosty odcinek drogi. Zmiana:
  `SZARZA_METRY` i `poSzarzy` w `module/rules/polozenie.mjs`.
- **Szkoła Dzika liczy wszystkie metry tury**, nie tylko Szarży (licznik `metryTura`); gracz poprawia liczbę w oknie.
  Zmiana: `zaKazde` w `content/atuty/szkoly-fechtunku/szkola-dzika.md`.
- **„Przeszkoda” z mapy tylko od postaci i Pyłu Węgielnego**: okno ataku dystansowego zaznacza ją, gdy na linii strzału
  stoi żeton albo cel stoi w Pyle Węgielnym. Terenu (ściany, drzewa) system nie zna. Zmiana: `wierszeZaslony`
  w `module/walka/atak.mjs`.
- **Zasłona Dymna**: −3 kości zaznaczone, gdy cel stoi w obszarze; strzał przez dym do postaci za nim nie jest sprawdzany.
- **Stożek Kosy i Garłacza**: 90° od atakującego w stronę pierwszego celu; Kosa ma długość zasięgu broni, Garłacz 2 m
  (pole `metryKsztaltu`). Dłuższy stożek Garłacza z sukcesów ocenia gracz. Zmiana: `wStozku` w `module/rules/polozenie.mjs`.
- **Walnięcie Kolbą** rozpoznawane po nazwie pozycji listy akcji (`KOLBA` w `module/walka/atak.mjs`): okno ostrzega,
  gdy cel nie stoi obok, zamiast ostrzegać o ataku dystansowym na cel obok. Obrażenia Ogłuszające system liczy jako
  Obuchowe, bo nie ma osobnego typu; inne możliwości: dodać typ Ogłuszające albo zostawić typ broni. Zmiana: wiersz
  „dwaSztychy” w `wierszeWynikuAtaku` w `module/rules/skrypty.mjs`.
- **Lęk przed rodzajem broni i typem Bestii**: wybór z nawiasu w nazwie atutu porównywany z nazwą broni, rodzajem broni
  albo typem i nazwą Bestii po pierwszych literach słów („topory” pasuje do „Topór”). Zmiana: `pasujeWybor`
  w `module/rules/polozenie.mjs`.
- **Trening Towarzysza i Kontratak** mają osobne przyciski na karcie ataku, bo tylko przycisk Treningu sprawdza, czy
  klikający stoi obok towarzysza.
- **Garłacz: Unik i Parowanie tylko ostrzegają.** Karta ataku bronią z `obszarowy: true` pisze przy celach, że ataku nie
  da się Unikać ani Parować, a kliknięcie Uniku albo Parowania pokazuje ostrzeżenie i rzut idzie dalej (system śledzi,
  nie blokuje). Obrona połączona z gotowego rzutu w menu czatu nie ostrzega. Inna możliwość: ukryć oba przyciski jak
  Parowanie przy broni Rzemieniowej. Zmiana: `bronSie` w `module/walka/atak.mjs` i `templates/czat/karta.hbs`.
- **Błyskawica jak Na Przestrzał.** Postacie wskazane po głównym celu i stojące na linii strzału dostają przycisk
  „Na linii” z 4 obrażeniami przez Pancerz, bez testu Obrony. Z Na Przestrzał liczą się większe obrażenia (4), nie
  suma. Zmiana: `efektyLinii` w `module/rules/linia.mjs`.
- **Rogi (mutacja) liczą metry całej tury**, także drogę po ataku, jak Szkoła Dzika; Powalenie od 4 m. Pozycje są tylko
  przy broni o nazwie zawierającej „Rogi” (`nazwaBroni`). Zmiana: efekty w `content/atuty/dotkniety-mgla-rogi.md`.
- **Wyczulone Zmysły w obronie**: odległość od atakującego mierzona od środka do środka żetonu (jak kara za dystans);
  w jej zasięgu Oślepiony broni się zwykle. Zmiana: `zaznaczoneCele` w `module/walka/atak.mjs`.
- **Niespodziewany wypad**: Zaskoczenie przy każdym ataku wręcz na cel co najmniej 2 m dalej (pola siatki), bez
  sprawdzania, czy zasięg dał Wypad. Zmiana: `NIESPODZIEWANY_WYPAD_METRY` w `module/walka/atak.mjs`.
- **Lęk przed Magią i Alchemią.** Magię liczy każda Inkantacja: Słowo Mocy to Magia Arkaniczna, modlitwa i Litania
  Magia Święta, zaklęcia Dzikiej Magii Magia Dzika; zwykłe zaklęcie z karty pomija, bo nie ma rodzaju. Ta sama para
  postaci dostaje przypomnienie najwyżej raz na minutę (formuła Arkanów to kilka Słów). Preparat liczy się obok
  używającego z listy akcji albo obok celów rzutu; rzutu w miejsce i obszaru położonego później system nie sprawdza.
  „Obok” dotyczy każdej postaci, nie tylko przeciwnika. Zmiana: `przypomnijLek` w `module/walka/polozenie-tury.mjs`
  i `LEK_MAGII` w `module/walka/zdarzenia-magii.mjs`.
- **Daleki Zasięg bestii**: efekt `statystyka: zasiegWrecz` +1 m, czyli zasięg ataku bestii 2 m. Kolczeń ma w opisie
  „cechę Zasięg”, a w danych Daleki Zasięg; system liczy +1 m.
- **Pętla**: system sumuje pola obok przeciwnika ze wszystkich ruchów żetonu w tej samej turze (ruch klawiaturą to
  wiele ruchów po jednym polu) i przypomina raz na turę. Pola zbiera MG w pamięci przeglądarki, więc po odświeżeniu
  strony liczenie w tej turze zaczyna się od nowa. Inna możliwość: liczyć tylko jeden ruch żetonu. Zmiana: `petla`
  i `PETLA_POLA` w `module/walka/polozenie-ruchu.mjs`, `zbierzPolaObok` w `module/rules/polozenie.mjs`.
- **Karty po ruchu raz na turę**: Przyczajony w dymie, Postawa Strzelecka, Kontrola, Pogoń, Pętla i Znienacka przychodzą najwyżej raz na turę dla tej samej pary postaci, choćby żeton ruszył się kilka razy. Ruch cofnięty
  przez Ctrl+Z i powtórzony nie daje drugiej karty. Inna możliwość: karta po każdym ruchu (tak było, ale ruch
  klawiaturą dawał kilka kart). Zmiana: `straznikKart` w `module/rules/polozenie.mjs` i `polozeniePoRuchu` w
  `module/walka/polozenie-ruchu.mjs`.
- **Bezpieczeństwo**: gdy po ruchu dowolnego żetonu sojusznik nie stoi obok Obrońcy, system sam zdejmuje mu efekt
  i pisze o tym w czacie (zamiast tylko przypomnieć), bo zasady mówią „dopóki zajmują sąsiadujące pole”. Cofnięcie
  ruchu przez Ctrl+Z przywraca efekt (MG pamięta zdjęte efekty ostatnich ruchów w pamięci przeglądarki). Rozpoznaje
  po nazwie efektu i skrypcie `poZaslonie` nakładającego, bo poziom 8 Obrońcy ma już jeden skrypt. Zmiana:
  `odejsciaOdSasiada`, `cofnijRuch` i `EFEKTY_OBOK_NAKLADAJACEGO` w `module/walka/polozenie-ruchu.mjs`.
- **Taktyka Obronna: premia zostaje po odejściu.** Zasady mówią, że premię dostają członkowie Stada sąsiadujący
  z wybranym, ale nie, że tracą ją po odejściu (inaczej niż Bezpieczeństwo). System sprawdza sąsiedztwo tylko przy
  Komendzie. Inna możliwość: zdejmować premię po odejściu od wybranego (było tak wcześniej). Zmiana:
  `ZDEJMIJ_PO_ODEJSCIU_PRZY` w `module/walka/polozenie-ruchu.mjs` (flaga `przy` w `module/walka/towarzysze.mjs`).
- **Stożek Jadu bazyliszka**: przycisk „Zadaj obrażenia” liczy 2 obrażenia zamiast obrażeń bestii, z typem zwykłego ataku
  bestii (Fizyczne), a Przebicia dochodzą jak przy każdym ataku. Strona zasad nie podaje typu ani tego, czy Przebicia się
  liczą. Zmiana: `KSZTALTY_ZDOLNOSCI` w `module/config.mjs`.
- **Idealny Moment**: okno ostrzega, gdy na pierwszym celu leży mniej niż 3 znaczniki Celowania. Nie sprawdza, czy
  trzeci znacznik położono właśnie teraz. Zasięg i przeładowanie sprawdza jak przy każdym ataku. Zmiana:
  `IDEALNY_MOMENT` w `module/walka/atak.mjs`.
- **W Niebo**: ptak jest w powietrzu od użycia W Niebo do początku następnej tury właściciela albo do Komendy Pikuj.
  Strona zasad nie mówi, jak długo ptak zostaje w górze. Zmiana: `W_NIEBO` i `uwagiWNiebo` w `module/walka/atak.mjs`.
- **Przerażające Wizje i Koszmar**: obszar Iluzji to obszar postaci na mapie o nazwie Iluzji z pamięci walki (Pusta
  Formuła), zaklęcia z rodzajem „iluzji” albo Słowa z Projekcji Iluzji. Iluzji bez obszaru na mapie system nie widzi.
  Zmiana: `przeciwnicyWIluzjach` w `module/walka/polozenie.mjs`.
- **Znikające**: „w zasięgu Podstawowego Ruchu Kociego Towarzysza” system liczy jako metry między żetonem postaci
  a najbliższym jej towarzyszem, nie większe niż Ruch towarzysza. Zmiana: `zasiegKota` w `module/walka/nokaut.mjs`.
- **Zniknięcie Wargina**: „pole o 3 metry od najbliższego przeciwnika” system czyta jako „co najmniej 3 m”, licząc pełną
  odległość jak przy Niespodziewanym wypadzie (pole obok przeciwnika to 1 m, więc między nimi zostają 2 wolne pola).
  Inna możliwość: liczyć tylko wolne pola między żetonami (`metryMiedzy`), wtedy trzeba odskoczyć o pole dalej. Liczy pierwszy
  ruch żetonu po Skoku w tej turze. Zmiana: `ZNIKNIECIE_METRY` i funkcja `znikniecie` w `module/walka/polozenie-ruchu.mjs`.
- **Przeszkoda przy ataku w kształcie** (Błyskawica, Garłacz, Kosa): wskazane cele tego samego ataku nie zasłaniają się
  nawzajem, więc „Przeszkoda” nie zaznacza się sama, gdy na linii stoi tylko inny cel; Garłacz nie ostrzega o celu obok.
  Inna możliwość: liczyć każdy cel bliżej jako Zasłonięcie. Zmiana: `wierszeZaslony` i `polozenieAtaku` w `module/walka/atak.mjs`.
- **Drugie Rozładowanie tej samej emocji na tę samą postać zastępuje poprzednie**, a nie dodaje się do niego (Smutek:
  Siła Unieruchomienia, Strach: kości Obrony). Tak samo działa ponowne nałożenie innych efektów. Inna możliwość:
  sumować. Zmiana: `klucz` w `przyciskiRozladowania` (`module/walka/emocje.mjs`).
- **Które ataki są obszarowe**: Rozładowanie Gniewu, czary z obszarem, które od razu zadają obrażenia, wybuch Petardy
  i Miny, Zionięcie, Trujący Rzyg, Język Płomieni, rzut Pyłem i Oliwą, Wybuch z Tatuażu Salamandry, Garłacz i Wzbicie
  Gryfa. Bez przycisku: Pieśni, aury i czary bez obrażeń oraz Prószenie. Strona nazywa tak wprost tylko część z nich.
  Zmiana: `atakObszarowy` w `module/rules/odskok.mjs`.
- **Kość Heroizmu wydana na rzut Odskoku** nie zmienia liczby metrów na karcie ataku; nową liczbę pokazuje karta testu.
  Zmiana: `zapiszOdskok` w `module/walka/odskok.mjs`.
- **Rozładowanie Radości**: ostrzeżenie o zasięgu 3 m (z Duchowym wsparciem 10 m) dotyczy postaci wskazanych przed
  kliknięciem. Zmiana: `ZASIEG_RADOSCI` w `module/walka/emocje.mjs`.
- **Uderzenie Fali: ataki uderzają w stożku długim na 2 metry**, jak na obrazku na stronie, i o 1 metr dłuższym za każde
  Przesycenie z rzutu Wyładowania. Broń o większym zasięgu stożka nie wydłuża. Inna możliwość: długość równa zasięgowi broni.
  Zmiana: `wartosc` efektu `atakWKsztalcie` w pliku Emanacji (0 = zasięg broni).
- **Litania Świętej Włóczni: postacie między atakującym a celem to zwykłe cele tego samego ataku** (każda broni się
  sama), a nie obrażenia „Na linii” jak przy Błyskawicy. Okno ataku je wypisuje i nie ogranicza liczby celów, a gracz
  wskazuje je klawiszem T. Inna możliwość: wskazywać je samoczynnie. Zmiana: `ksztaltAtaku` w `module/walka/atak.mjs`.
- **Dźwięk Emocji liczy sąsiedztwo z mapy przy kliknięciu „Nałóż”**: bez mapy albo gdy MG ogląda inną scenę niż ta
  z żetonami, Wzmocnienia nie przybywa i gracz poprawia pole „Liczba Wzmocnień” sam. Dotyczy tylko efektów, które rosną ze
  Wzmocnieniami. Zmiana: `sasiadUzywajacego` w `module/walka/efekty-czasowe.mjs`, `premiaSasiadow`
  w `module/rules/efekty-rodzaje.mjs`.
- **Radosna Ofiara to pozycja okna Wyładowania**, którą zaznacza gracz; system nie sprawdza, czy było przed nią
  Ofiarowanie. „Sojusznik” to żeton z tym samym nastawieniem co żeton Mnicha; postać bez żetonu albo z nastawieniem
  neutralnym odpada. Inna możliwość: pytać przy każdym celu. Zmiana: `trafiaCelWyladowania`
  w `module/rules/efekty-rodzaje.mjs`, `naloz` w `module/walka/efekty-czasowe.mjs`.
- **Jad Bazylisza zostaje opisem**: Zionięcie dochodzi raz na turę do zwykłego Ataku Wręcz, a długość stożka zależy od
  sukcesów tego ataku. System nie łączy efektu słowa z testem ataku. Zmiana: dopisek w pliku słowa.

## Liczenie: atrybuty z efektu

- **Efekt podnosi poziom atrybutu, nie dodaje kości**: błogosławieństwa, maści i mikstury mają w polu „czasowy” rodzaj
  `poziomAtrybutu` zamiast `pula`, więc karta przelicza pule, Unik, Udźwig i resztę wartości z atrybutu, a po końcu
  efektu wszystko wraca. Zmiana: pliki w `content/` (pole `czasowy.efekty`).
- **Zdrowie i Zatrucie rosną z Krzepą z efektu**: Zdrowie maksymalne i tor Zatrucia liczą się z Krzepy razem
  z poziomami z atutów i efektów (bez Moda, jak dotąd). Pot Jaryły (+2 Krzepy) przy Krzepie 2 podnosi Zdrowie o 12;
  po końcu efektu maksimum spada, a otrzymane obrażenia zostają. Inna możliwość: Zdrowie tylko z wartości Krzepy, bez
  efektów. Zmiana: `krzepa` w `policzPochodne`, `module/rules/pochodne.mjs`.
- **Zdrowie 0 albo mniej po końcu takiego efektu: tylko przypomnienie dla MG.** Gdy zmiana albo koniec efektu zbije
  Zdrowie z dodatniego do 0 lub niżej, MG dostaje szeptem wiadomość i sam rozstrzyga Nieprzytomność albo umieranie.
  Inna możliwość: skutek jak przy obrażeniach (Nieprzytomność, umieranie z Krwawieniem). Zmiana: `poZmianieZdrowia`
  w `module/walka/efekty-czasowe.mjs`.
- **Atrybut wybiera klikający „Nałóż”**: cel `wybrany`, `wybranyFizyczny` i `fizyczneLiczby` (config.WYBORY_ATRYBUTU)
  otwierają okienko przed nałożeniem. Przy „Nałóż na zaznaczone” okienko pyta raz dla wszystkich celów. Samo nakładanie
  (ustawienie świata) i obszar takiego efektu nie nakładają, przycisk czeka na kliknięcie. Inna możliwość: wybór
  zapisany przy rzucie. Zmiana: `wyborPrzyNalozeniu` i `zWyborem` w `module/walka/efekty-czasowe.mjs`.
- **Kształt Bestii zastępuje wartość atrybutu** (`atrybutRowny`), a poziomy z atutów i innych efektów (Olbrzym,
  błogosławieństwa) dochodzą do liczby bestii. Zdrowie zostaje z własnej Krzepy („Życie nie ulega zmianie”). 0 w okienku
  zostawia własny atrybut. Inna możliwość: liczba bestii bez żadnych premii. Zmiana: `atrybutyRowne`
  w `module/rules/atuty.mjs`, `policzPochodne` w `module/rules/pochodne.mjs`.
- **„Do końca zaklęcia” trzyma się Inkantacji rzucającego** (pole `trwaDo: zaklecie`): efekt znika przy końcu albo
  zerwaniu zaklęcia tego, kto go nałożył. W Arkanach zaklęcie trwa tylko w formule bez zamknięcia po jednym słowie
  (Formuła Welesa do słowa Zamknięcia); gdy w chwili kliknięcia zaklęcie już się skończyło, efekt dostaje zwykłe tury
  z pola „tury” (u Gwałtownego Wzrostu i Kształtu Bestii 0, czyli bez limitu). Efekt zaklęcia liczy tylko to zaklęcie,
  z którego pochodzi (wiadomość jest jego krokiem albo przedmiot jest tym zaklęciem), a nie inne trwające zaklęcie
  rzucającego. Efekt zdolności (Wzmocniona Przemiana) liczy każde trwające zaklęcie używającego. Zmiana:
  `trwanieEfektu` i `trwaToZaklecie` w `module/rules/efekty-rodzaje.mjs`, `warunkiTrwania` i
  `koniecEfektowZaklecia` w `module/walka/efekty-czasowe.mjs`.
- **Pomazaniec Boży i Nieustająca Łaska to skrypty** (`pomazaniecBozy`, `nieustajacaLaska`): Łaska na sobie w walce
  trwa do usunięcia walki z trackera, a Łaska w czasie Litanii do jej końca. Poza walką i bez Litanii Łaska trwa zwykłą
  rundę. Zmiana: `przedluzenie` w `SKRYPTY_ATUTOW`, `module/config.mjs`.
- **Wzmocniona Przemiany i Zerwanie Barier rozdzielają poziomy w okienku**: przy Wzmocnionej Przemianie gracz wpisuje
  w „Ile razy” liczbę Wzmocnień Przemiany, a w okienku rozkłada je na Siłę, Zręczność i Krzepę; system nie sprawdza, czy
  suma się zgadza. Zerwanie Barier trwa do końca tury rzucającego. Zmiana: pliki treści.
- **Dominacja ciała bez czasu**: strona nie podaje czasu działania, więc efekt nie ma limitu tur; Przesycenia gracz
  dopisuje sam. Zmiana: `content/dzika-magia/entuzjazm/dominacja-ciala.md`.
- **Spadek Siły po Maści z Jarygwy** zostaje ręczny: system nie nakłada drugiego efektu po końcu pierwszego.

## Liczenie: leczenie i zdejmowanie stanu

- **Nowe rodzaje leczenia** w polu `czasowy.obrazenia` (config.LECZENIA): `leczenieOgluszajacych` (magiczne, tylko
  obrażenia Obuchowe), `leczenieZwykle` i `leczenieZwykleOgluszajacych` (alchemia, bez limitu Magicznego Leczenia),
  `odtrucie` (mniej Zatrucia). Zmiana: `LECZENIA` w `module/config.mjs`, `zastosujLeczenie`
  w `module/rules/efekty-rodzaje.mjs`.
- **Mikstura Lecząca i Ożywiająca to nie Magiczne Leczenie**: leczą bez limitu Zdrowia maksymalnego, bo alchemia nie
  jest magią. Inna możliwość: liczyć je do Magicznego Leczenia (wtedy typ `leczenie` i `leczenieOgluszajacych`).
  Zmiana: pole `czasowy.obrazenia` w plikach mikstur.
- **Zdejmowanie stanu z przycisku** (pole `czasowy.zdejmij`): poziom 0 zdejmuje cały stan ze wszystkich źródeł, liczba
  zdejmuje tyle poziomów (Krwawienie od tych, które skończą się najwcześniej). Prawy klik na napisie „Nałożono”
  przywraca zdjęte stany, Krwawienia i efekty. Zmiana: `planZdejmowania` w `module/rules/efekty-rodzaje.mjs`,
  `zdjeteStany` i `odwrocenie` w `module/rules/cofanie.mjs`.
- **„Negatywna Przypadłość” to każdy stan poza Inspiracją** (config.STANY_POZYTYWNE). Inna możliwość: krótsza lista
  stanów negatywnych od autora. Zmiana: `STANY_POZYTYWNE` w `module/config.mjs`.
- **Wybrana Przypadłość znika w całości**, nie o jeden poziom (Oczyszczający Płomieniu, Litania Niepokalanego Blasku).
  Inna możliwość: zdjąć jeden poziom. Zmiana: `planZdejmowania` w `module/rules/efekty-rodzaje.mjs`.
- **Napar ze Słonego Czystka zdejmuje efekty mikstur**, czyli efekty na karcie nałożone z receptury rodzaju „mikstura”;
  maści i oliwy zostają. Zmniejszenie o 3 poza walką (akcja Okna) gracz dolicza sam. Zmiana: `ZDEJMOWANIE`
  w `module/config.mjs`.
- **Nadzieja Żaka** zdejmuje Zmęczenie i daje odporność na nowe, bez limitu tur, bo strona nie podaje czasu działania.
  Inna możliwość: liczba tur od autora. Zmiana: pole `czasowy` w pliku mikstury.
- **Kara z Napoju z Zakrzypu bez czasu**: strona nie podaje, jak długo trwa, więc efekt nie ma limitu tur. Kara obejmuje
  dziesięć umiejętności z Siły, Zręczności i Krzepy, także ataki bronią. Zmiana: plik mikstury.
- **Oczyszczający Podmuch powtarza się kliknięciem**: „Nałóż” działa wiele razy, a powtórkę na początku tury
  rzucającego klika gracz. Pył i palące się pola usuwa z mapy sam. Inna możliwość: karta na początku tury, jak przy
  Wezwaniach Kapłana. Zmiana: `wielokrotny` w pliku Emanacji.
- **Oliwa znika razem z Podpaleniem** (pole `trwaZeStanem`): cały efekt Oliwy, także Rozproszenie, Rozkojarzenie,
  Osłabienie i kara z Sennika, znika, gdy Podpalenie z tego efektu spadnie do 0 (gaszenie, zdjęcie ikony, Woda).
  Zmiana: `konczySieZeStanem` w `module/rules/efekty-rodzaje.mjs`, `#zmienStanEfektu` w `module/documents/actor.mjs`.
- **Litania Przynoszącego Zmianę została opisem**: które obszary czarów i alchemii leżą w zasięgu Doksologii,
  rozstrzyga gracz i usuwa je z mapy sam. Inna możliwość: przycisk, który usuwa wszystkie obszary w zasięgu Inwokacji.

## Liczenie: odporność na stan

- **Odporność blokuje tylko nowe stany** (efekt `odpornoscNaStan`): stan, który postać już ma, zostaje. Blokuje stany
  z przycisków w czacie, z ataków, z Okrzyków i z zaklęć, Krwawienie i Zaskoczenie na początku walki. Stan dodany
  ręcznie (klik na karcie postaci, menu żetonu) wchodzi, bo to decyzja gracza albo MG. Inna możliwość: zdejmować przy
  nałożeniu odporności także stany, które postać już ma. Zmiana: `zmienStan` i `odpornyNa` w
  `module/documents/actor.mjs`, `nalozZmiany` w `module/walka/efekty-czasowe.mjs`.
- **Koszt własny postaci nie jest stanem „otrzymanym”**: Zmęczenie z szybszej podróży i z Zerwania przechodzi przez
  odporność. Inny stan ze skutku nieudanego zaklęcia (np. Podpalenie) odporność zatrzymuje. Zmiana: `zmeczenieZKarty`
  w `module/czat/karty.mjs`, `wykonajSkutek` w `module/walka/magia.mjs`.
- **Wybór „negatywnej” Przypadłości pomija Inspirację, Szał, Flankowanie i Osaczenie**: Szał postać zwykle wybiera
  sama i daje premię, a Flankowanie i Osaczenie wynikają z ustawienia na mapie. To samo przy podnoszeniu posiadanych
  stanów (Przeklinający Wrogów). Odporność „negatywne” (Lot Raroga) chroni dalej przed wszystkim poza Inspiracją.
  Inna możliwość: pomijać tylko Inspirację. Zmiana: `STANY_POZA_NEGATYWNYMI` w `module/config.mjs`.
- **Litania Lotu Raroga chroni przed stanami negatywnymi**, czyli każdym stanem poza Inspiracją (`negatywne`,
  config.STANY_POZYTYWNE). Kary z efektów, które nie są stanami (mniej kości, niższy atrybut), nadal działają. Inna
  możliwość: wyłączać też takie efekty. Zmiana: `odpornoscNaStan` w `module/rules/efekty-rodzaje.mjs`.
- **„Do końca rundy” to do początku następnej tury rzucającego** (Litanie Gładzącego Rany, Lotu Raroga, Światła
  w Mroku), jak w innych Litaniach. Zmiana: `koniec` w plikach Litanii.
- **Maść ze Śluzu Salamandry Ognistej i Nadzieja Żaka nie mają limitu tur**, bo strona nie podaje czasu działania.
  Efekt zdejmuje się ręcznie. Zmiana: pole `czasowy.tury` w plikach receptur.

## Liczenie: Siła Unieruchomienia

- **Każda trzymająca postać ma własną Siłę.** Gdy ta sama postać nałożyła kilka Unieruchomień, liczy się najwyższa Siła,
  a stan nałożony z menu żetonu to osobne, nieznane źródło. Inna możliwość: suma Sił. Zmiana: `grupyStanu`
  w `module/rules/wyzwolenie.mjs`.
- **Źródło bez liczby zapisuje Siłę unieruchamiającego** (jego pulę Siły w chwili nałożenia), a „przebicia” zapisuje
  Przebicia ataku. „Według opisu” nie zapisuje nic i Siły pilnuje MG. Zmiana: `silaStanu`
  w `module/walka/efekty-czasowe.mjs`.
- **Okno wyboru przed Wyzwoleniem**: gdy trzyma kilka postaci albo postać ma naraz Przerażenie i Szał, gracz wybiera, spod
  czego się wyrywa. Zamknięte okno nie zużywa Reakcji, a Shift wybiera najtrudniejsze bez pytania. Inna możliwość: zawsze
  najtrudniejsze. Zmiana: `wyzwolenie` w `module/walka/wyzwolenie.mjs`.
- **Trudność 0 wyzwala postać**: gdy nieudane Wyzwolenia zbiją Trudność do 0, stan znika. Inna możliwość: następny test ma
  Trudność 0. Zmiana: `zmienTrudnosc` w `module/documents/actor.mjs`.
- **Przerażenie i Szał mają jedną Trudność**, niezależnie od liczby źródeł, i udany test zdejmuje cały stan. Ponowne nałożenie
  ustawia Trudność od nowa. Inna możliwość: osobna Trudność dla każdego źródła. Zmiana: `wspolnaTrudnosc`
  w `module/rules/wyzwolenie.mjs`.
- **Iluzja jest na karcie wpisem „Iluzja (Trudność 2)”** wśród efektów czasowych. Powstaje dopiero po nieudanym Wyzwoleniu
  Percepcją, bo wcześniej system nie wie, że postać widzi Iluzję. Inna możliwość: nowy stan. Zmiana: `poTescieWyzwolenia`
  w `module/walka/efekty-czasowe.mjs`.
- **Podniesienie Unieruchomienia, Przerażenia albo Szału (Przeklinający Wrogów) nie zmienia Trudności** ani nie dodaje nowej
  trzymającej postaci: poziom rośnie u tej, która trzyma najmocniej. Inna możliwość: rzucający trzyma osobno. Zmiana:
  `podniesStany` w `module/walka/efekty-czasowe.mjs`.
- **Percepcja przy Wyzwoleniu wystarcza, żeby uwolnić się od Iluzji**, tak jak mówi rozdział „Walka”. Rozdział „Postać” każe
  potem zdać jeszcze Hart (pytanie 295 do autora). Zmiana: dopiski „W Foundry” w `content/arkana/projekcje-iluzji/`.
- **Upojenie**: dodatkowa Akcja znika razem z Szałem. Zmiana: `trwaZeStanem` w pliku Emanacji.
- **Zaciskające się więzy** działają tylko wtedy, gdy postać wyrywa się magowi z tą zdolnością, a **Ostatni Rozkaz** nie działa
  przy Percepcji. Zmiana: `poWyzwoleniu` w `module/walka/zdarzenia-magii.mjs`.
- **Trudność wpisana w oknie zastępuje zapisaną**: przycisk po porażce odejmuje sukcesy od liczby z okna, przed ulgami z atutów.
  Zmiana: `przedRzutem` w `module/walka/wyzwolenie.mjs`.
- **Pętanie, Poprawa Chwytu i Nić Zwątpienia** wzmacniają Unieruchomienie tej samej postaci, a gdy ona celu nie trzyma,
  najsilniejsze. Nowy efekt zapisuje całą Siłę (dotychczasową i dodaną), więc gdy starsze, krótsze źródło minie (Bazyleum),
  dodana Siła zostaje. Gdy Siła jest nieznana (stan z menu żetonu), nowy efekt wchodzi z własną. Zmiana: `dodanieSily`
  w `module/rules/efekty-rodzaje.mjs` i `nalozZmiany` w `module/walka/efekty-czasowe.mjs`.
- **Petarda Uklejcowa** zapisuje Siłę strefy przez pole `wybuch.razy` (6, 5, 4) i `silaRosnie: 1`. Zmiana: plik
  petardy.

## Liczenie: Koncentracja i inne efekty

- **Niepojęty Majestacie odbiera Koncentrację do końca zaklęcia postaci**: punkty spadają tak jak przy Inkantacji
  (`koncentracjaMod`) i wracają, gdy jej zaklęcie się skończy albo zostanie zerwane. Postać bez trwającego zaklęcia
  odzyska je dopiero po końcu następnego. Inna możliwość: punkty wracają po turze albo po walce. Zmiana: typ
  `utrataKoncentracji` w `LECZENIA` (`module/config.mjs`), `odbierzKoncentracje` w
  `module/walka/efekty-czasowe.mjs`.
- **Animusz dokłada obrażenia do ataków i do zaklęć z przyciskiem „Nałóż”**: efekt `bron: obrazenia` liczy się przy
  każdym ataku (także zaklęciem, które atakuje), a `obrazeniaZaklec` dokłada 2 do pierwszej pozycji obrażeń zaklęcia
  rzucanego przez postać z efektem. Efekt trwa do końca zaklęcia rzucającego. Wzmocnienie zostaje opisem (pytanie do
  autora). Zmiana: `daneNakladania` w `module/walka/efekty-czasowe.mjs`, plik Emanacji.
- **Lojalność: „Osłona” to Odporność**, bo karta nie ma statystyki o tej nazwie (Zasłona to obrona tarczą). Pancerz
  i Odporność celu rosną do wartości rzucającego z chwili nałożenia, wyższe zostają. Efekt trwa do końca zaklęcia
  rzucającego. Inna możliwość: Zasłona zamiast Odporności. Zmiana: plik Emanacji (efekt `statystykaCoNajmniej`).
- **Zemsta zeruje Pancerz i Odporność** (efekt `bezPremii`) bez limitu tur, bo strona nie podaje czasu; `bezPremii`
  wygrywa z `statystykaCoNajmniej`. Zmiana: `policzPochodne` w `module/rules/pochodne.mjs`.
- **Litania Pękniętej Ziemi** odbiera tylko premię do Obrony z noszonych pancerzy; Pancerz zostaje. Czas: do końca
  rundy (strona go nie podaje). Zmiana: plik Litanii.
- **Litania Niepowstrzymanego Gniewu** zeruje Pancerz i Odporność celu w obrażeniach Ataków dotkniętych (efekt
  `bron: nieuniknione`); ochrona z atutów celu działa dalej. Inna możliwość: także bez ochrony z atutów. Zmiana:
  `wynikCelu` w `module/czat/karty.mjs`.
- **Przeklinający Wrogów podnosi każdy stan z poziomami, który cel ma** (pole `podnies`, `posiadane`), poza
  Inspiracją, Szałem, Flankowaniem i Osaczeniem; Krwawienie dostaje nowe Krwawienie. Stany bez poziomów (np. Powalenie) się nie zmieniają. Zmiana:
  `planPodnoszenia` w `module/rules/efekty-rodzaje.mjs`.
- **Gładzicielu Nierównych: atrybut wybiera klikający „Nałóż”**, osobno przy każdym kliknięciu (przy „na zaznaczone”
  raz dla wszystkich). Kara do obrony przy Zręczności i Intuicji zostaje do wpisania w oknie obrony. Zmiana: plik
  Wezwania.
- **Stróżu Niebios i Niespodziewany działają na każdy test Sterowania w tym czasie**, bo system nie odróżnia testu
  w reakcji od innego. Inna możliwość: Sterowanie zostaje opisem. Zmiana: pliki Wezwań.

## Liczenie: stan celu

- **Sowia Pułapka działa od Zasłony do początku następnej tury postaci** i tylko na przeciwników, którzy w chwili ataku
  stoją obok (z mapy), a nie na tych, którzy stali obok w chwili Zasłony. Strona mówi „twoich następnych ataków” bez
  końca. Inna możliwość: do końca rundy albo tylko pierwszy atak. Zmiana: `sowiaPulapka` w `SKRYPTY_ATUTOW`
  (`module/config.mjs`).
- **Taniec Śmierci działa na pierwszy atak po tej akcji w całej walce**, także w następnej turze (jak Błyskawiczne
  Natarcie). Inna możliwość: tylko w tej samej turze. Zmiana: `taniecSmierci` w `SKRYPTY_ATUTOW`.
- **Srebrny Księżyc: „Zasłonięty przeciwnik” to postać, która użyła Zasłony** (do początku swojej następnej tury), a nie
  cel za przeszkodą (Zasłonięty w oknie ataku). Inna możliwość: także cel za przeszkodą. Zmiana: `srebrnyKsiezyc`
  w `SKRYPTY_ATUTOW` i `zaskoczenieZPrzebiegu` w `module/walka/atak.mjs`.
- **Płynne ładowanie i Atak i Obrona liczą Celowanie sprzed ataku**, a trafienie dopiero po kliknięciu „Zadaj obrażenia”
  na karcie ataku (wtedy system wie, że atak trafił). Każde takie trafienie daje jedno użycie przycisku. Zmiana:
  `poTrafieniu` w `module/walka/pamiec.mjs`, warunek `poTrafieniuZCelowaniem`.
- **Ruchome Cienie i Wyrok: warunek to „masz na którymś przeciwniku 3 znaczniki Celowania”**, a nie chwila położenia
  trzeciego znacznika; Wyrok nie sprawdza Przygotowania ani zasięgu. Ruchome Cienie dostały osobny przycisk reakcji
  „Wyjście z cienia (Ruchome Cienie)”, bo przycisk z ramki zdolności nie może mieć warunku. Inna możliwość: zapisywać
  w pamięci walki chwilę położenia trzeciego znacznika (to zmiana w `module/documents/actor.mjs`). Zmiana: warunek
  `przeciwnikZTrzemaCelowaniami` w `module/rules/wymagania-celu.mjs`.
- **Znak Śmierci: „wyczerpał wszystkie reakcje” to licznik Reakcji wskazanego celu równy 0**, a Rozproszony liczy się
  jak Zaskoczony. Zmiana: `warunkiCelowania` w `module/rules/wymagania-celu.mjs`.
- **Obrona (Obrońca): broniony sojusznik nie wykonał reakcji obronnej w tej turze** (Unik, Parowanie, Zasłona), bo
  atak, przed którym się broni, jest w tej turze. Inna możliwość: w całej rundzie. Zmiana: `REAKCJE_OBRONNE`
  i `spelniaWymaganie` w `module/rules/wymagania-celu.mjs`.
- **Schwytany (Rozszarpanie hieny i warga) to cel ze stanem Unieruchomienie**, bo Schwytanie nakłada Unieruchomienie.
  Zmiana: pole `wymagaCelu` w plikach bestii.
- **Gawędziarz: „pełny poziom Zatrucia” to punkty Zatrucia równe maksimum z karty.** Zmiana: `pelneZatrucie`
  w `module/rules/rany.mjs`.
- **Litania Palącego Wrogów działa na następny test dotkniętego**, z pozycją „Zużyj” zaznaczoną w oknie (jak Litania
  Wiekuistej Obecności), i trwa do końca walki, jeśli dotknięty nie zaatakuje. Gdy następnym testem nie jest Atak,
  gracz odznacza „Zużyj”. Inna możliwość: nowy rodzaj znacznika, który zużywa się tylko przy Ataku. Zmiana: plik Litanii.
- **Pognębienie: karta z Atakiem Okazyjnym przychodzi po kliknięciu „Nałóż”** i nie sprawdza, czy przeciwnik jest w zasięgu
  broni. Inna możliwość: karta tylko dla celu w zasięgu. Zmiana: `module/walka/okrzyki.mjs`.
- **Litania Świętego Ognia zadaje obrażenia Fizyczne nieuniknione**, jak samo Podpalenie, po jednym za każdy poziom
  Podpalenia dotkniętego sprzed nałożenia. Strona nie podaje typu. Inna możliwość: Obrażenia od ognia z Pancerzem.
  Zmiana: `czasowy.obrazenia` w pliku Litanii.
- **Krwawe Gusła zadają tyle obrażeń Fizycznych nieuniknionych, ile poziomów Krwawienia ma cel (najwyżej 3)**, a czas
  trwania Krwawienia się nie zmienia. Przycisk „Nałóż” dochodzi do karty każdych Guseł. Zmiana: `czasowy` poziomu 7
  w `content/archetypy/guslarz/szeptun.md` i skrypt `krwaweGusla`.
- **Rozszarpanie wilka i wilka alfy podnosi to Krwawienie celu, które ma najwięcej tur do końca** (z tych poniżej 3).
  Cel z 3 poziomami dostaje 3 Obrażenia Fizyczne, z Pancerzem (strona nie pisze o nieuniknionych). Karta w czacie dalej
  wymienia Krwawienie, nawet gdy nic się nie zmieniło. Zmiana: `podniesienieKrwawienia` w `module/rules/krwawienie.mjs`
  i `czasowy` w plikach wilków.
- **Rozerwanie (Mazari, droga Rak) bierze Siłę z puli atrybutu Mazari** i nie sprawdza „początku tury”; ostrzeżenie
  o celu bez 2 poziomów Unieruchomienia pojawia się tylko przy celu wskazanym klawiszem T. Zmiana: `czasowy` poziomu 10
  w `content/archetypy/alchemik/mazari.md`.
- **Analiza Bitewna: każda premia oddana sojusznikowi odznacza pozycję u Medyka**, dopóki efekt jest u sojusznika.
  Oddanie premii drugiemu sojusznikowi nie zdejmuje jej z pierwszego. Zmiana: `zapiszOddanie` w
  `module/walka/efekty-czasowe.mjs` i warunek `premiaNieOddana`.
- **Wybicie z rytmu sprawdza Oznaczenie w chwili kliknięcia** „Nałóż”, a „Ile razy” ma domyślnie 1. Zmiana: skrypt
  `nalozNaOznaczonym` i `dodajNakladaniePoTrafieniu` w `module/walka/atak.mjs`.
- **Widzę was: warunek to Zasłona w tej rundzie** (`zaslonaWRundzie`); użycie kończy warunek do następnej Zasłony.
  Przycisk sam wskazuje przytomnych przeciwników obok. Zmiana: `gdy` w pliku Strzelca Wyborowego i
  `wskazSasiednichPrzeciwnikow` w `module/walka/zdolnosci.mjs`.
- **Trofeum z Rysia: mniej niż 3 użycia w tej walce.** Przycisk nie znika po trzecim, tylko przestaje być podświetlony
  i ostrzega. System nie sprawdza, że użycie było na początku walki. Zmiana: `trofeumRysia` w `WARUNKI_GDY`.
- **Zaczepienie w Znaku ostrzega tylko w Inkantacji z Alokacją „Na Siebie”**, gdy na celu nie ma efektu „Świetlisty
  Znak” od tego maga. Nie blokuje. Zmiana: `zaczepienieBezZnaku` w `module/rules/efekty-rodzaje.mjs`.
- **Oplatanie (Bezpieczny Splot, Pomocne Przeczucie) to żeton postaci na tym samym polu co Towarzysz**, jak przy Wężowej
  Flance. System tylko ostrzega. Zmiana: `ostrzezenieOplatania` w `module/walka/towarzysze.mjs`.
- **Prowadzący do Celu: wszystkie znaczniki (1 i 1 za każde Wzmocnienie) trafiają naraz na jedną wybraną postać**,
  najwyżej do limitu Celowania tej, która je kładzie. Inna możliwość: rozdzielić znaczniki na kilka postaci (każde
  użycie przycisku po jednym). Zmiana: `rosnie` przy `darmowe: celowanie` w pliku modlitwy.
- **Trzecie Oko (Strzyga).** Wybrano: przycisk testu Hartu o Trudności 2 na karcie ataku, gdy atakujący przed atakiem
  nie miał Celowania na Strzydze; porażka odejmuje Akcję. Przycisk nie znika po użyciu. Gdzie zmienić: `okazjeAtaku`
  w `module/walka/atak.mjs`, `trzecieOkoZKarty` w `module/czat/karty.mjs`.

## Liczenie: zapisane zdarzenia

- **Warunek z pamięci walki tylko podświetla przycisk albo zaznacza pozycję; nie blokuje.** Przycisk bez spełnionego
  warunku dalej działa, a system tylko ostrzega. Pozycja „darmowe” kończy swój warunek po użyciu (Szybowanie, Tu jestem,
  Szermiercze Skupienie, Ślizg), więc drugie użycie po tym samym zdarzeniu ostrzega. Zmiana: `warunekPozycjiListy`
  w `module/walka/zdarzenia-akcji.mjs`.
- **Ramka reakcji z opisu dostaje warunek przez efekt `reakcja` o tej samej nazwie z polem `gdy`**, bez drugiego
  przycisku (Grad Ciosów, Mordercze Tempo). Inna możliwość: nowe pole w nagłówku z listą ramek i warunków. Zmiana:
  `zdolnosciPostaci` w `module/rules/zdolnosci.mjs`.
- **Kontratak (Mistrz Stada) działa po Przygotowaniu w ostatniej turze Mistrza, do początku jego następnej tury.**
  Poza walką przycisk jest zawsze. Inna możliwość: Przygotowanie w tej samej rundzie (`przygotowanieWRundzie`). Zmiana:
  `PRZYGOTOWANIE_KONTRATAKU` w `module/walka/atak.mjs`.
- **Mordercze Tempo liczy każdy Atak w turze, także Atak Okazyjny**, bo pamięć walki nie odróżnia akcji Ataku. Zmiana:
  `dwaAtakiWTurze` w `WARUNKI_GDY`.
- **Tu jestem: przycisk po każdych dwóch Okrzykach w turze**; po użyciu wraca już po następnym Okrzyku, a nie po dwóch.
  Zmiana: `dwaOkrzykiWTurze` w `WARUNKI_GDY`.
- **Żółwie Tępo i Bieg Medyka: „akcja Ruchu” to przycisk Ruchu z listy albo przesunięty żeton w tej turze.** Zmiana:
  `warunkiZMetrow` w `module/walka/zdarzenia-akcji.mjs`.
- **Atak Żmii: system pilnuje tylko „raz na turę”**; Ataku z Zaskoczenia nie sprawdza. Zmiana: `razNaTure`.
- **Szermiercze Skupienie: po Przygotowaniu do początku następnej tury, jedno podświetlenie na jedno Przygotowanie.**
  Tego, czy przeciwnik prowokuje Atak Okazyjny, system nie sprawdza. Zmiana: `przygotowanieDoNastepnejTury`.
- **Pchnięcie z atutów (Czekota: Wymach, Halabardnicze Pchnięcie) daje +1 m zasięgu do następnego Ataku w tej turze**,
  Długie Pchnięcie i Droga Łańcucha do końca tury. Kto ma Halabardnicze i Długie Pchnięcie naraz, dostaje +2 m przy
  pierwszym ataku (obie pozycje zaznaczone; jedną odznacz). Pchnięcie z samej broni (bez atutu) nic nie dodaje, jak dotąd.
  Zmiana: `poPchnieciu`, `pchniecieWTurze` i pola `efekty` atutów.
- **Kolczasta Ściana: każda Zasłona w tej turze, do następnego Ataku**; Pawęży i Włóczni system nie sprawdza. Zmiana:
  `poZaslonieDoAtaku` i plik atutu.
- **Magiczne Celowanie liczy znaczniki położone akcją albo darmowym Celowaniem w tej turze** (Rozpoznanie Gruntu z karty
  ataku się nie liczy). Zmiana: `celuj` w `module/documents/actor.mjs` (zdarzenie `znacznikCelowania`).
- **Świetlisty Znak: +3 kości zaznaczają się tylko przy Inkantacji w tej samej turze.** Strona mówi „następna akcja
  Inkantacji” bez ograniczenia. Inna możliwość: do końca walki. Zmiana: `poSwietlistymZnaku` (`okres`).
- **Nieustające Omamy: każda Inkantacja słowa Podtrzymanie liczy się jak Przygotowanie**, także bez trwających Iluzji.
  Zmiana: `zapiszInkantacje` w `module/walka/zdarzenia-magii.mjs`.
- **Zasiek: „poprzednia tura” to poprzednia własna tura postaci, a „akcja Ruchu” to tylko Ruch z listy akcji**, bez samego
  przesunięcia żetonu. Gdy w poprzedniej własnej turze postać nie zrobiła nic, co zapisuje pamięć walki, system patrzy na
  turę jeszcze wcześniejszą. Inna możliwość: liczyć też przesunięty żeton. Zmiana: `bezRuchuWPoprzedniejTurze`
  w `module/config.mjs`.
- **Krwawy Zew: przeciwnika rozpoznaje cel ataku (klawisz T)**, a pozycja kosztu „za Reakcję” zaznacza się sama po
  dwóch skokach na różne cele. Zamiana na Reakcję ze spełnionym warunkiem zaznacza się sama także w innych zdolnościach.
  Zmiana: `dwaKrwaweSkoki` w `module/config.mjs`, `warunkowa` w `module/rules/ulgi.mjs`.
- **Wycofanie: „po Preparacie” to każdy preparat w tej turze**: rzut, natarcie (Tatuaże Mazari), podanie z listy,
  trucizna na broń albo dłoń, Mina. Maści przy Odpoczynku się nie liczą. Inna możliwość: tylko rzut preparatem.
  Zmiana: miejsca z `ZDARZENIE_PREPARATU`.
- **Ofensywna Analiza: kości za Przygotowania liczą się od Analizy do końca rundy** i trafiają do pierwszego Ataku po
  Analizie w tej turze (osobna pozycja w oknie). Inna możliwość: Przygotowania zbierane do ataku w następnej turze.
  Zmiana: `ZDARZENIA_POCHODNE` i `przygotowaniaPoAnalizie` w `module/config.mjs`.
- **Wolność Artystyczna: „poprzedni Okrzyk” to ostatni Okrzyk postaci w tej walce**, a ten sam Okrzyk tylko ostrzega.
  Zmiana: `innyOkrzyk` w `module/config.mjs`.
- **Improwizacja: osobna pozycja w oknie Okrzyku** liczy Okrzyki z wcześniejszych tur od ostatniego powtórzenia, a te
  z tej tury liczy dalej Zaplatanie Melodii. Powtórzony Okrzyk zaczyna liczenie od nowa. Zmiana: `okrzykiDoPowtorzenia`.
- **Szybkie sterowanie liczy się jak Sterowanie** (Chwila namysłu, warunki „po Sterowaniu”). Zmiana:
  `ZDARZENIA_POCHODNE` w `module/config.mjs`.
- **Turacka Zasłona: zakaz ataku do końca tej tury**, także Ataku Okazyjnego w tej turze; po końcu tury ostrzeżenia nie
  ma. Zmiana: skrypt `turackaZaslona` (`zakazAtaku.okres`).
- **Pajęcze Odnóża: podświetlenie do pierwszego ataku w turze**; dodatkowe ataki z Wzmocnień system tylko ostrzega,
  bo nie zna liczby Wzmocnień na nałożonym efekcie. Zmiana: `gdy` w `content/arkana/projekcje-transformacji/pajecze-odnoza.md`.
- **Litania Świętej Krucjaty: premia za całą drogę żetonu**: Atak za metry w tej turze, Obrona za metry w tej rundzie
  (obrona jest zwykle w cudzej turze), 1 kość za każde 2 metry, do początku następnej tury rzucającego. Strona mówi
  „w następnym ruchu” i nie podaje, czy chodzi o kości. Zmiana: `czasowy` w treści Litanii.
- **Gniew Morza mija na początku własnej tury postaci, gdy od jej poprzedniej tury nie było Ataku z karty.** Strona mówi
  „przez całą rundę”; system porównuje liczbę Ataków w walce z zapisaną przy poprzedniej turze. Użycie poza pierwszą
  rundą walki tylko ostrzega. Inna możliwość: sprawdzać na końcu rundy. Zmiana: `poczatekTuryGniewuMorza`
  w `module/walka/zdarzenia-zapisane.mjs`, `gniewMorzaMija` w `module/rules/zdarzenia-zapisane.mjs`.
- **Gniew Morza użyty po własnej turze** (reakcja w cudzej turze, gdy postać miała już turę w tej rundzie): najbliższa
  tura postaci efektu nie zdejmuje, tylko od niej liczy się runda bez ataku, bo postać nie miała jeszcze okazji
  zaatakować. Inna możliwość: liczyć rundę od chwili użycia (efekt mógł zniknąć, zanim postać zaatakowała). Zmiana:
  `mialTure` w `module/walka/zdarzenia-zapisane.mjs`, `poTurze` w `efektGniewuMorza` i `gniewMorzaMija`
  (`module/rules/zdarzenia-zapisane.mjs`).
- **Pierwsza runda przy Turze Zaskoczenia** (warunek `pierwszaRunda`: Gniew Morza, Zawsze przygotowany): postać
  nieprzygotowana (znacznik MG w trackerze) ma pierwszą rundę w rundzie 2, bo dopiero wtedy ma pierwszą turę; pozostali
  w rundzie 1. Inna możliwość: zawsze runda 1. Zmiana: `pierwszaRundaPostaci` w `module/rules/inicjatywa.mjs`,
  `pierwszaRundaWalki` w `module/walka/druga-tura.mjs`.
- **Gniew Morza i Pchnięcie (Odrzucenie) system rozpoznaje po nazwie pozycji na liście akcji.** Inna możliwość: osobne
  pole `wywolanie` w treści. Zmiana: `module/walka/zdolnosci.mjs` (przed `uzyjAkcji`).
- **Redest: Rozkojarzenie trwa do końca następnej tury postaci**, bo system nie ma chwili „koniec rundy”. Strona mówi
  „do końca rundy”. Zmiana: `skutkiObszaru.koniecTuryEfektuBezRuchu` w `content/receptury/mikstury/redest.md`.
- **Odrzucenie (Granatowi Magowie) działa przy akcji Pchnięcie**: strona mówi „reakcja Pchnięcia”, a Pchnięcie to akcja
  Inkantacji. System tylko wskazuje postacie wokół. Zmiana: skrypt `odrzuceniePchnieciem`.
- **Miraż: przejście sojusznika przez pole postaci to Przemknięcie**, sojusznik to żeton o tym samym nastawieniu, raz na
  rundę na każdego sojusznika. Zmiana: `zdarzeniaPoRuchu` w `module/walka/zdarzenia-zapisane.mjs`.
- **Marsz Ognia: każdy ruch żetonu liczy się osobno**; przeciwnik obok drogi dostaje kartę przy każdym ruchu, który go
  minie. Zmiana: `marszOgnia` w `module/walka/zdarzenia-zapisane.mjs`.
- **Prószenie: jedna sztuka Pyłu starcza na 4 Prószenia; co czwarte zmniejsza Ilość tego Pyłu o 1.** Liczy każde
  Prószenie, także bez celu, osobno dla każdej receptury. Zmiana: `garscPylu` i `PROSZENIE_CO_ILE`.
- **Połączenie (Wichrzyciel): kopiuje cały efekt Okrzyku z jednego celu na pozostałych** i zastępuje u nich ten sam
  Okrzyk. Zmiana: `polaczenieOkrzyku` w `module/walka/okrzyki.mjs`.
- **Najwierniejsi: Rzeczniacy liczą każde użycie, Smołycze tylko udane**, jak mówi strona każdego plemienia. Zmiana:
  liczniki `unikPrzypadlosciWalka` i `udanyUnikPrzypadlosciWalka`.
- **Moment Słabości: liczy się tylko trucizna nałożona z karty ataku.** Zmiana: `poZatruciuCelu` w `module/config.mjs`.
- **Klucznik: darmowa Precyzja, gdy broń nie leży w schowku**; tego, czy postać trzyma ją w ręku, system nie sprawdza.
  Zmiana: `poteznyAtak` w `module/documents/actor.mjs`.
- **Rozegranie: atakujący to postać, której tura trwa**, gdy okno obrony nie zna atakującego. Zmiana: `atakujacyZWalki`
  w `module/walka/atak.mjs`.
- **Plemię z efektem `reakcja` i `gdy` daje warunek ramce o tej nazwie z cechy plemienia** (Gniew Morza u Beregów), bez
  drugiego przycisku. Zmiana: `warunkiRamek` w `module/rules/zdolnosci.mjs`.

## Liczenie: wynik ataku

- **Grzmot: próg 5 obrażeń.** Wybrano: przycisk Oszołomienia pojawia się, gdy trafienie Atakiem Okazyjnym zada co
  najmniej 5 obrażeń dowolnego typu, bo dodatkowe obrażenia Grzmotu system liczy w typie broni. Inna możliwość: tylko
  obrażenia Obuchowe (pole `typ: obuchowe` przy stanie). Gdzie zmienić: `content/dzika-magia/smutek/grzmot.md`.
- **Ogłuszenie to Oszołomienie** (Grzmot, Święty Młot, Z dwóch nóg). Zasady nie mają stanu Ogłuszenie. Gdzie zmienić:
  pole `stan` w tych plikach.
- **Trucizna Kikimory.** Wybrano: „zrani” znaczy co najmniej 1 Obrażenie Fizyczne po Pancerzu ze wszystkich części
  ataku, a 2 Obrażenia Fizyczne trucizny omijają Pancerz i Odporność (`nieuniknione: true`). Inna możliwość: trucizna
  przez Pancerz. Gdzie zmienić: `content/bestiariusz/robactwo/kikimora.md` i `dorosla-kikimora.md`.
- **Kietlicz.** Wybrano: najwyżej 3 dodatkowe bijaki (broń ma 4, jeden trafia zwykłym atakiem), 2 obrażenia każdy,
  w typie broni, bez Pancerza, przez Odporność. Inne możliwości: bez limitu albo każdy bijak przez Pancerz. Gdzie
  zmienić: `KIETLICZ` w `module/rules/skrypty.mjs`, pozycja w `module/czat/karty.mjs` (wynikCelu).
- **Wyczucie Momentu.** Wybrano: Odsłonięcie zostaje na atakującym, dopóki ktoś go nie zdejmie (`tury: 0`). Gdzie
  zmienić: `content/archetypy/lotr/zabojca.md`.
- **Litania Łamacza Światów: „do końca rundy”.** Wybrano jak w innych Litaniach: do początku następnej tury Kapłana.
  Gdzie zmienić: `czasowy` w `content/wiara/litanie-uswiecenia/litania-lamacza-swiatow.md`.
- **Szansa (Wichrzyciel).** Wybrano: sojusznik to żeton o tym samym nastawieniu; zasięgu Wichrzyciela system nie
  sprawdza. Gdzie zmienić: `okazjeZeSceny` w `module/rules/skrypty.mjs`.
- **Karniak (Prowokator).** Wybrano: „pod wpływem Okrzyku” znaczy, że na atakującym jest efekt Okrzyku Prowokatora
  nałożony przyciskiem „Nałóż”. Okrzyk bez efektu na postaci się nie liczy. Liczy się chybienie każdego ataku tego
  przeciwnika, nie tylko na Prowokatora. Gdzie zmienić: `okazjeZeScenyAtaku` w `module/walka/atak.mjs`.
- **Tam!** Wybrano: „Nałóż” jest także bez sukcesu, bo zasady nie każą rzucać. Dotyczy każdego okrzyku z
  `wymagane: 0`. Gdzie zmienić: `stanKarty` w `module/walka/efekty-czasowe.mjs`.
- **Bezpośrednie Trafienie.** Wybrano: każde trafienie rzutem preparatu w przeciwnika (nie w miejsce) to trafienie
  w cel, w który się celowało; 1 obrażenie Obuchowe przez Odporność. Gdzie zmienić:
  `content/atuty/bezposrednie-trafienie.md`.
- **Żabie Wycofanie (Mazari).** Wybrano: przycisk „Oplucie” pojawia się na karcie każdego ataku Żabim Skokiem
  i celuje w cel tego ataku; system nie sprawdza, czy Mazari stoi obok. Gdzie zmienić: `okazjeAtakujacego` w
  `module/rules/skrypty.mjs`.
- **Wyzwanie (Oprawca) i Natarcie (Pan Kotów, poziom 5).** Wybrano: przycisk pozycji z listy akcji po trafieniu, z jej
  kosztem z listy; Natarcie od poziomu 5 też, bo ma ten sam warunek. Gdzie zmienić: `atakiOkazyjne` i
  `POZYCJE_Z_KARTY` w `module/rules/skrypty.mjs`.
- **Przygotowane Natarcie.** Wybrano: Natarcie także po chybieniu, gdy postać użyła Przygotowania w tej turze (pamięć
  walki). Gdzie zmienić: `okazjeAtaku` w `module/walka/atak.mjs`.
- **Okazja (Rzezimieszek).** Wybrano: atakujący sojusznik (to samo nastawienie żetonu) flankuje cel razem z
  Rzezimieszkiem według mapy; przycisk Ataku Okazyjnego po trafieniu. Bez mapy przycisku nie ma. Gdzie zmienić:
  `okazjeZeSceny` w `module/rules/skrypty.mjs`.
- **Okazja! (Treser).** Wybrano: warunek to aktywny na Towarzyszu efekt Komendy „Broń się”; przycisk „Okazja!” po
  chybieniu ataku na Towarzysza. Gdzie zmienić: `okazjeObroncy` w `module/rules/skrypty.mjs`.
- **Drwina (Prowokator).** Wybrano: przycisk pozycji „Drwina” po każdym chybieniu ataku na Prowokatora. Gdzie zmienić:
  `okazjeObroncy` w `module/rules/skrypty.mjs`.
- **Duszenie i Ugryzienie (Żmijołap).** Wybrano: dwie pozycje w jednym efekcie Komendy (pole `pozycja` przy obrażeniach);
  Ugryzienie omija Pancerz (`nieuniknione`), Duszenie idzie przez Odporność. Gdzie zmienić:
  `content/archetypy/wladca-bestii/zmijolap.md`.
- **Litanie: „do końca rundy”** (Nieuniknionego Ognia, Walki z Olbrzymami, Nieudolnych, Wypalonej Ziemi). Wybrano jak
  w innych Litaniach: do początku następnej tury Kapłana. Gdzie zmienić: `czasowy` w plikach Litanii.
- **Litania Nieuniknionego Ognia.** Wybrano: 1 poziom Podpalenia przy każdym chybieniu dotkniętego; system nie sprawdza,
  czy to atak Ognistym Mieczem. Gdzie zmienić: `stanyPrzyPudle` w `module/rules/skrypty.mjs`.
- **Litania Nieudolnych.** Wybrano: przycisk Ataku Okazyjnego za Reakcję dla tego, kto go kliknie (zaznaczony żeton),
  bo strona nie mówi, który przeciwnik. **Litania Walki z Olbrzymami**: darmowy Atak Okazyjny dotkniętego. Gdzie
  zmienić: `atakiOkazyjne` w `module/rules/skrypty.mjs`.
- **Litania Wypalonej Ziemi.** Wybrano: punkty Zatrucia równe Obrażeniom Fizycznym po Pancerzu z karty ataku,
  zadawane przyciskiem „Zadaj” razem z obrażeniami. Obrażenia spoza karty ataku się nie liczą. Gdzie zmienić:
  `zatrucieZaFizyczne` w `module/rules/skrypty.mjs`.
- **Kopia i Kopiejnik.** Wybrano: rzut k6 przyciskiem po trafieniu; 1–3 łamie kopię (porażka kości), z Kopiejnikiem
  1–2. Kopiejnik też tylko po trafieniu. System nie usuwa kopii, robi to gracz. Gdzie zmienić: `PROG_KOPII` i
  `PROG_KOPIEJNIKA` w `module/rules/skrypty.mjs`.
- **Powrót do zdrowia (Brązowi Magowie).** Wybrano: zwykłe leczenie (nie Wyleczone Magią, bo zasada tego nie mówi),
  tylko na rzucającego, liczba to Przebicia testu Słowa Zamknięcia. Gdy Słowo Zamknięcia idzie w sporze (cel broni
  się), Trudność wynosi 0, więc Przebiciami są wszystkie sukcesy: leczenie idzie na rzucającego, a karta powstaje,
  zanim cel się obroni. Inne możliwości: `typ: leczenie` (Magiczne Leczenie); w sporze liczyć sukcesy ponad wynik
  Obrony celu (karta dopiero po obronie). Gdzie zmienić: `content/archetypy/mag/brazowi-magowie.md`,
  `kartaPowrotuDoZdrowia` w `module/walka/arkana.mjs`.
- **Nałożenie Dłoni (Kapelan).** Wybrano: test Magii o Trudności 0 jako Inkantacja Wiary (Koncentracja, Gesty,
  Świętokradztwo przy porażce, podtrzymanie trwającej Litanii); bez Litanii okno ostrzega. Gdzie zmienić:
  `nalozenieDloni` w `module/walka/wiara.mjs`, `NALOZENIE_DLONI_CO_ILE` w `module/rules/wiara.mjs`.

## Liczenie: ekwipunek i karta

- **Wymagana Siła artefaktów (Biała Harfa, Biały Łuk, Błyskawica, Klucznik, Srebrny Księżyc).** Wybrano: pole
  `wymaganaSila` broni porównane z pulą Siły; przy za małej okno ataku tą bronią ostrzega. Inna możliwość: ostrzeżenie
  już przy zakładaniu broni. Gdzie zmienić: `brakujacaSila` w `module/rules/bron.mjs`, `wymaganaSila` w plikach broni.
- **Skalpel i Karabela działają, dopóki są w Ekwipunku, a Wąsata tylko założona.** Skalpel daje 1 kość do każdego
  testu Medycyny (nie tylko przy użyciu Skalpela), Karabela 1 punkt Splendoru, Wąsata 1 kość do Parowania. Gdzie
  zmienić: pola `efekty` i `efektyWRece` w `content/bron/niezwykla/`.
- **Szabla to broń o nazwie z listy „Szabla”, „Wąsata”, „Karabela”** (Potężne Cięcie, Kołowrót), a Puklerz to broń
  o nazwie zawierającej „Puklerz” (Szkoła Młyna, Kołowrót). Zasady nie mają rodzaju broni „szabla”. Gdzie zmienić:
  `SZABLE` i `zdarzeniaMlyna` w `module/rules/bron.mjs`.
- **Walka wręcz (Pazury Mazari) to założona broń biała albo brak broni.** Gdzie zmienić: `warunkiBroni` w
  `module/rules/bron.mjs`.
- **Pozycje listy akcji z warunkiem broni, pierwszej rundy i tury sojusznika tylko się podświetlają, i tylko w walce**
  (Potężne Cięcie, Specjalizacja w Broni: Dwuręczna, Pazury, Zawsze przygotowany, Dowodzenie Polowe, Kołowrót). Kliknąć
  można je zawsze. Gdzie zmienić: `warunekPozycjiListy` w `module/walka/zdarzenia-akcji.mjs`.
- **Zawsze przygotowany: tylko pierwsza runda.** Akcji Zaskoczenia system nie rozpoznaje, więc pozycja nie podświetla
  się przy Zaskoczeniu w późniejszej rundzie. Gdzie zmienić: `pierwszaRunda` w `module/walka/zdarzenia-akcji.mjs`.
- **Tura sojusznika to tura walczącego, którego żeton ma to samo nastawienie** (przyjazny, neutralny, wrogi) co żeton
  postaci. Gdzie zmienić: `turaSojusznika` w `module/walka/zdarzenia-akcji.mjs`.
- **Inkantacja w reakcji przy Na Siebie, słowach Transformacji i Wolnym Słowie bez zdolności: ostrzeżenie, nie
  ukrycie** (Zaczepienie w sobie, Nieustająca Przemiana, Szybki Prefiks). Wolne Słowo rozpoznajemy po rodzaju „wolne”
  w ocenie formuły, słowa Transformacji po grupie `projekcje-transformacji`. Gdzie zmienić: `REAKCJE_SLOW` w
  `module/rules/zdarzenia-magii.mjs`.
- **Specjalizacja w Tarczy liczy używane tarcze, które mają Ciężar** (−1 Ciężaru za każdą). Tarcza tylko w Ekwipunku,
  nieużywana, się nie liczy, bo jej Ciężaru karta i tak nie dolicza. Gdzie zmienić: licznik `tarczeZCiezarem`
  w `module/data/actor.mjs`.
- **Żelazne Skrzydła: kategoria najcięższego założonego Pancerza** (Średni 2 kości, Ciężki 3). Pancerz bez kategorii
  nic nie daje. Gdzie zmienić: licznik `koscPancerza` w `module/data/actor.mjs`.
- **Tatuaż Raka działa sam, gdy na postaci trwa efekt maści nałożony przyciskiem „Nałóż” i postać nie używa tarczy.**
  Ręczny przełącznik „pod działaniem maści” zostaje dla maści bez przycisku. Gdzie zmienić: `mascBezTarczy`
  w `module/data/actor.mjs`.
- **Tylko Włócznia: +1 m zasięgu broni Drzewcowej po zaznaczeniu „włócznia w obu rękach” przy atucie.** System nie wie,
  czy postać trzyma broń oburącz, a zasady nie odróżniają włóczni od innej broni Drzewcowej. Gdzie zmienić:
  `content/atuty/szkoly-fechtunku/tylko-wlocznia.md`.
- **Więź Stada i Sfora: ostrzeżenie pod ramką towarzyszy, nie blokada.** Limit to pula Intuicji; Sfora dodatkowo
  ostrzega o Trudności wyższej niż 3. Gdzie zmienić: `limitTowarzyszy` i `TRUDNOSC_SFORY` w
  `module/rules/towarzysze.mjs`.
- **Kieł: dodatkowa dawka przy każdym nałożeniu trucizny na tę broń** (rozpoznanie po nazwie „Kieł”). Gdzie zmienić:
  `BRONIE_DODATKOWEJ_DAWKI` w `module/rules/trucizny.mjs`.
- **Więcej Prochu przy Broni Palnej: ta sama pozycja +2 obrażeń co przy Petardzie**, zaznaczona po reakcji w tej turze.
  Gdzie zmienić: `wierszeAtaku` w `module/walka/atak.mjs`, `PREMIA_WIECEJ_PROCHU` w `module/rules/rzut.mjs`.
- **Mnich (Radosna Pomoc, Oczyszczenie, Uzdrowienie): użycie pozycji z listy akcji zdejmuje Moc Radości.** Przy za
  małej Mocy okno ostrzega i pozwala użyć pozycji. Uzdrowienie pyta, ile Mocy zdjąć: najwyżej limit Rozładowania
  i skupiona Moc Radości; ta liczba trafia do „Ile razy” przy „Nałóż”. Oczyszczenie zdejmuje każdemu celowi jedną
  wybraną Przypadłość. Inna możliwość: blokada bez Mocy. Gdzie zmienić: `rozladowanie` przy skryptach `radosnaPomoc`,
  `radosneOczyszczenie`, `radosneUzdrowienie` w `module/config.mjs`, `rozladowanieZPozycji` w `module/walka/emocje.mjs`.
- **Okrzyk Obronny: liczba Okrzyków w tej turze, także nieudanych**, plus bieżący. Przycisk „Nałóż” na siebie
  pojawia się też przy nieudanym Okrzyku. Czas trwania z treści (`turaUzywajacego`) obejmuje Okrzyk w cudzej turze:
  efekt trwa do końca następnej tury Herolda. Inna możliwość: liczyć tylko udane Okrzyki. Gdzie zmienić:
  `razyOkrzykuObronnego` w `module/rules/okrzyki.mjs`, `nakladanieOkrzykuObronnego` w `module/walka/magia.mjs`.
- **Paraliż Bojowy: efekt Unieruchomienia z Siłą 3 bez limitu tur**, nakładany, gdy MG rozpocznie walkę. Postać
  zdejmuje go Wyzwoleniem albo ręcznie. Walka rozpoczęta bez MG albo dołączenie w trakcie walki efektu nie dają.
  Gdzie zmienić: `efektParalizu` w `module/rules/skrypty.mjs`, `#paralizBojowy` w `module/walka/walka.mjs`.
- **Litania Słusznej Odpowiedzi: „Atak” to atrybut i umiejętność ataku** (u bestii Siła, Zręczność i modyfikator),
  podniesione do Obrony z użytą Zasłoną; pozostałe premie okna ataku dochodzą ponad to. Działa do następnej tury
  użytkownika. Inna możliwość: wyrównać do Obrony całą pulę ze wszystkimi premiami. Gdzie zmienić: wiersz
  `slusznaOdpowiedz` w `wierszeAtaku` (`module/walka/atak.mjs`), `atakDoObrony` w `module/rules/skrypty.mjs`.
- **Dwugłos: wiersz „podwójny strzał” w oknie ataku, domyślnie niezaznaczony.** Po zaznaczeniu dodaje Obrażenia broni
  (drugi pocisk) i bierze o jedną Akcję więcej na drugie Przeładowanie. Dopisano `wymaganaSila: 4` jak u innych
  Białych Łuków. Gdzie zmienić: `wierszeAtaku` i `atakuj` w `module/walka/atak.mjs`, `content/bron/artefakty/dwuglos.md`.
- **Stróżyciel: Parowanie liczy się z bronią w ręku**, bo system nie wie, którą bronią postać parowała. Premia
  z Parowania trwa do początku następnej tury postaci; nowe Parowanie zastępuje poprzednie, nie sumuje się. Obrona
  sojusznika ostrzega, gdy cel stoi dalej niż zasięg Stróżyciela. Gdzie zmienić: `efektParowaniaStrozyciela`
  i `premiaParowaniaStrozyciela` w `module/rules/bron.mjs`, `parowanieStrozyciela` w `module/walka/atak.mjs`.
- **Pierwszy i Ostatni: „Nałóż” obniża wynik Inicjatywy w trackerze o 1 i o 1 za każde Wzmocnienie**, a tracker
  sam ustawia nową kolejność, także w bieżącej rundzie. „Cofnij” nałożenia Inicjatywy nie przywraca. Gdzie zmienić:
  `inicjatywaPoObnizeniu` w `module/rules/inicjatywa.mjs`, `obnizInicjatywe` w `module/walka/efekty-czasowe.mjs`.

## Zmiany zasad ze strony: okrzyki, znaczniki i Herold

- **Znaczniki Inspiracji i Osłabienia znikają na końcu najbliższej tury postaci**, także te, które dostała w tej samej turze.
  Zostają tylko znaczniki ze źródła, które samo mówi, że trwa dłużej (np. maść na 3 tury). Inna możliwość: znacznik
  dostany w swojej turze zostaje do następnej. Zmiana: `znacznikiZostaja` w `module/rules/efekty-czasowe.mjs`
  i `zdejmijZnacznikiPoTurze` w `module/documents/actor.mjs`.
- **Kości za znacznik na starych kartach system poprawia sam, raz**: gdy na karcie jest dawne 2 albo −2, wpisuje 1 albo −1
  i mówi MG, które postacie poprawił. Inną liczbę zostawia. Postaci wczytanej
  później ze starego pliku nie poprawi: trzeba wpisać 1 i −1 na zakładce „Ustawienia”. Zmiana:
  `module/postac/kosci-znacznikow.mjs`.
- **Kilka Uraz naraz**: atak na każde z ich źródeł jest bez kary, a na kogokolwiek innego kara liczy się raz. Urazy
  nałożonej ręcznie system nie umie przypisać, więc karę zaznacza gracz. Zmiana: `celPozaUraza` w `module/rules/sprawcy.mjs`.
- **Który z dwóch takich samych Okrzyków jest silniejszy**: ten z większą sumą liczb i poziomów. Przy równych zostaje nowy.
  Gdy na postaci jest już silniejszy, „Nałóż” tylko o tym pisze i jest zużyte. Inna możliwość: przy równych zostaje
  stary. Zmiana: `takiSamOkrzyk` w `module/rules/okrzyki.mjs`.
- **Wieczny Sztandar** liczy Przygotowanie z tej walki, przenosi najnowszy Okrzyk na Sztandar rzucony po nim i działa na tych,
  którzy stoją w obszarze na początku następnej tury Chorążego. Nowego testu nie ma. Inna możliwość: Okrzyk wraca do
  tych samych osób. Zmiana: `module/walka/obszary-okrzyki.mjs`.
- **„Trafna Obelga” zostaje osobnym wpisem** na karcie Prowokatora, używanym zamiast zwykłej Obelgi. Na jednej postaci liczy
  się jak ten sam Okrzyk co Obelga: działa silniejszy z nich. Inna możliwość: jedna Obelga,
  którą zdolność tylko wzmacnia. Zmiana: `content/okrzyki/trafna-obelga.md`.
- **Przerażenie**: na początku tury obok źródła i po ruchu, który kończy się obok niego, czat przypomina o zasadzie. System
  żetonu nie cofa. Na mapie z heksami przypomnienia po ruchu nie ma. Zmiana: `module/walka/polozenie-tury.mjs` i `polozenie-ruchu.mjs`.
- **Wyzwolenie Hartem** ma w oknie od razu Trudność stanu: 2 przy Przerażeniu, 3 przy Szale albo tę, którą podaje zaklęcie.
  Gracz może ją zmienić. Zmiana: `wyzwolenie` przy stanach w `module/config.mjs`, `sila` w pliku zaklęcia.

## Uwagi testera po wersji 0.17.0

- **„Liczba Wzmocnień” zamiast „Ile razy”** przy zaklęciach, a przy Emanacji „Liczba Przesyceń”. Tester proponował „ilość”,
  ale Wzmocnienia się liczy, więc poprawniej jest „liczba”. Broń, okrzyki i atuty zostają przy „Ile razy”.
  Zmiana: `EL.Efekt.licznik` w `lang/pl.json`.
- **Koszt wykupionego poziomu** można zmienić na dowolny. Karta zapisuje różnicę względem kosztu z zasad i dolicza ją do
  wydanych PD tylko wtedy, gdy postać nadal ma ten poziom. Inna możliwość: pole samego dopisku, bez zmiany PD.
  Zmiana: `module/rules/wykup.mjs`.
- **Akcje i reakcje na karcie bestii** są widoczne według Intelektu: 1 to Atak, Ruch i Atak Okazyjny, 2 także Zasłona i Unik,
  3 i więcej wszystkie. Pozostałe są w zwiniętej części „Ponad Intelekt tej bestii” i MG może ich użyć. Inna
  możliwość: nie pokazywać ich wcale. Zmiana: `AKCJE_BESTII` w `module/config.mjs`.
- **Notatki MG** ma w oknie każda rzecz, a gracz nie widzi ich w oknie, na karcie ani w czacie. Foundry wysyła jednak całą
  rzecz do przeglądarki jej właściciela, więc gracz, który umie używać narzędzi programisty albo eksportuje postać do pliku,
  może notatkę odczytać. Inna możliwość: trzymać notatki w osobnym dzienniku MG, ale wtedy nie idą razem z rzeczą.
  Przy zdolności z poziomu archetypu notatka znika, gdy postać straci ten poziom, bo znika cała zdolność.
  Zmiana: `opisRzeczy` w `module/data/items.mjs`, `notatkiMG` w `module/apps/arkusz-przedmiotu.mjs`.
- **Własny pakiet dostaje kopię rzeczy**, a oryginał zostaje na karcie albo na liście. Inna możliwość: rzecz przeciągnięta
  z karty z niej znika. Zmiana: `#doPakietu` w `module/apps/arkusz-przedmiotu.mjs`.
- **Ciężar i cena własnego pakietu** nie liczą się z zawartości: wpisuje się je ręcznie. Inna możliwość: suma rzeczy
  z pakietu. Zmiana: `module/apps/arkusz-przedmiotu.mjs`.
- **Broń, tarcza i pancerz z rozpakowanego pakietu** nie są w ręku ani założone, a preparat dolicza się do receptury, którą
  postać już ma. Zmiana: `kopiaDoPakietu` w `module/rules/miejsca.mjs`, `rozpakuj` w `module/postac/ekwipunek.mjs`.

## Zasady walki, których pilnuje system

- **Drugi atak tą samą bronią w turze:** okno ataku ostrzega, ale atakować można. Liczą się tylko ciosy za Akcję, także te ze
  zdolności. Bez ostrzeżenia są strzały i rzuty (strona ogranicza je liczbą pocisków), atak bez broni, części ciała z mutacji
  oznaczone jako naturalne (Rogi mają limit jak zwykła broń), ataki za Reakcję i darmowe oraz bestie. Kilka sztuk w jednym wpisie (pole „Amunicja”) to kilka broni. Inna możliwość:
  ostrzegać też bestie i przy rzutach. Zmiana: `limitAtakowBronia` w `module/rules/zdarzenia-akcji.mjs`.
- **Drugi Atak Okazyjny tą samą bronią w rundzie** (pytanie 144): okno ostrzega każdą postać poza bestiami. Nie ostrzega przy
  Mam cię!, Prawie Róży, drugim ataku ze Szkoły Sowy i darmowych atakach z Litanii Walki z Olbrzymami. Zmiana:
  `bezLimituOkazji` i `darmowaOkazjaPozaLimitem` w `module/rules/zdarzenia-akcji.mjs`.
- **Paraliż w środku rundy** nie zeruje liczników: użycie Akcji albo Reakcji tylko ostrzega, a dopiero początek tury daje 0 i 0.
  Po zdjęciu Paraliżu w trakcie tury postać czeka do następnej. Inna możliwość: zerować od razu, ale wtedy cofnięcie Paraliżu
  musi oddać Akcje. Zmiana: `pulaTury` w `module/rules/pochodne.mjs`, `_preUpdate` w `module/documents/actor.mjs`.
- **Wyzwolenie przy Paraliżu** jest dozwolone i nie zużywa Reakcji (pytanie 304), bo inaczej nikt nie uwolniłby się z Zaciśnięcia
  ani z ryku Bazyliszka. System nie liczy, ile razy postać próbowała w rundzie. Inna możliwość: jedna próba na rundę.
  Zmiana: `uzyjReakcji` w `module/documents/actor.mjs`.
- **Cofnięcie trafienia nie usuwa ataku z pamięci**, gdy trafiony zdążył już sam zaatakować. Ostrzeżenie o drugim ataku może się
  wtedy pokazać niesłusznie i można je pominąć.
- **Szybki atak (z klawiszem Shift)** nie otwiera okna, więc ostrzeżeń o limitach ataku nie pokazuje.
- **Szał zatrzymuje tylko nowe Przerażenie.** To, które postać miała wcześniej, zostaje, jak przy innych odpornościach. Ręcznie
  (karta, menu żetonu) Przerażenie nadal można dodać. Inna możliwość: Szał zdejmuje Przerażenie. Zmiana: `odpornosc` w `STANY`
  (`module/config.mjs`), `zrodlaOdpornosci` w `module/documents/actor.mjs`.
