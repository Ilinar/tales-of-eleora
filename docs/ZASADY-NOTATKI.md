# Notatki z zasad (wyciąg do implementacji)

Źródło: https://talesofeleora.com (rozdz. I „Zasady”, rozdz. II „Postać”). Wyciąg z 2026-12-16.
Rozstrzyga zawsze aktualny tekst na stronie. Ten plik służy tylko jako ściąga dla implementacji.

## Kości i testy
- Wszystkie rzuty to k6. Sukces to wynik 4–6. Pula to liczba kości.
- **Pula testu umiejętności** = poziom atrybutu + poziom umiejętności. Test samego atrybutu: 2 × atrybut.
- **Trudność** to liczba wymaganych sukcesów. **Przebicie** to sukcesy ponad Trudność.
- Krytyczna porażka: żadnego sukcesu. Opcjonalny krytyczny sukces: sukces na wszystkich kościach.
- Tabela wyniku (przy Trudności): 0 kryt. porażka, 1 porażka, 2 niepełny sukces (kara), 3 o włos, 4 pełny sukces,
  5+ bonus. *(Do sprawdzenia: tabela wygląda na liczoną dla konkretnej Trudności. Ustalić jej ogólną postać.)*
- **Rodzaje testów**:
  - Test Trudności.
  - Test Sporny: przy remisie wygrywa inicjator.
  - Test Ciągły: sukcesy z kolejnych prób sumują się.
- **Wspieranie** (zweryfikowane): najpierw testują wspierający; każdy sukces daje testującemu +1 kość. Krytyczna
  porażka któregoś wspierającego oznacza porażkę całego testu. Zwykle pomaga najwyżej jedna osoba (MG może pozwolić
  na więcej). W Foundry pomocnik rzuca po teście głównym (decyzja użytkownika), rachunek ten sam.
- **Test Sporny** (zweryfikowane): inicjatorowi wystarczy tyle samo sukcesów co przeciwnikowi.
- **Kości Heroizmu**: można mieć maksymalnie tyle, ile wynosi Wola. Każda daje darmowe sukcesy równe Woli.

## Atrybuty, umiejętności, PD
- Siła, Zręczność, Krzepa, Wola, Charyzma, Intelekt, Intuicja. Zakres 1–6, przy tworzeniu postaci maksymalnie 3.
- **Umiejętności** (24):

  | Atrybut | Umiejętności |
  |---|---|
  | Siła | Atletyka, Broń ciężka, Walka wręcz |
  | Zręczność | Akrobatyka, Kradzież, Ukrywanie, Broń lekka |
  | Krzepa | Bieganie, Pływanie, Sterowanie |
  | Charyzma | Perswazja, Blef, Zastraszanie, Handel |
  | Intelekt | Alchemia, Arkana, Etykieta, Wiedza, Medycyna, Natura |
  | Intuicja | Percepcja, Występy, Empatia, Zwierzęta |
  | Wola | brak umiejętności |

- **Koszty PD**:
  - atrybut: nowy poziom × 10 (Wola: × 20);
  - umiejętność: nowy poziom × 5;
  - umiejętność może mieć najwyżej 2 × atrybut;
  - atrybut można podnieść dopiero, gdy któraś powiązana umiejętność jest na maksimum.
- **Tworzenie postaci**:
  - 200 PD, na atuty maksymalnie 50 PD;
  - Typ: poziom 2 kosztuje 20 PD, poziom 3 kosztuje 30 PD (ogólnie 10 × nowy poziom);
  - każdy kolejny Archetyp kosztuje o 50 PD więcej niż poprzedni.
- **Stan**: Kmieć 0, Mieszczanin 30, Szlachta 60. Jest 9 plemion: każde daje umiejętności startowe i cechę plemienną.

## Statystyki wyprowadzone
- Zdrowie = 9 + Krzepa² (zweryfikowane: Krzepa 2 daje 13, Krzepa 3 daje 18).
- Obrona = Zręczność + Intuicja + premia z Pancerza. Atak chybia, jeśli atakujący nie ma więcej sukcesów niż kości Obrony.
  **Decyzja użytkownika (16.12.2026, do potwierdzenia z autorem):** remis wygrywa atakujący, jak w teście spornym
  (w obu trybach Obrony), ale 0 : 0 to chybienie. Pula Obrony przytomnej postaci to zawsze co najmniej 2 kości,
  niezależnie od modyfikatorów i stanów; nieprzytomny się nie broni (atak trafia automatycznie).
- Koncentracja = Wola (zweryfikowane).
- *Niezweryfikowane dosłownie*: Hart = Wola + Intelekt, Wytrzymałość = 2 × Krzepa, Unik = Zręczność,
  Parowanie/Zasłona = 1 + premia tarczy.
- Inicjatywa (zweryfikowane, /postac/#statystyki i /i-zasady/#walka): „rzuć tyloma kostkami k6, ile wynosi twój
  poziom Intuicji i dodaj do siebie ich wyniki” (suma, nie sukcesy). W rozdziale Walka: „tyloma kośćmi, ile wynosi
  poziom Inicjatywy (z uwzględnieniem modyfikatorów)”. Remis: porównaj Intuicję, potem Zręczność, potem losowo.
  Podręcznik nie mówi o ponownym rzucie co rundę (rzucamy raz na walkę).
- Tura Zaskoczenia: „Gdy obie strony są przygotowane, po prostu wykonaj pierwszą turę, w przeciwnym razie wykonaj
  Turę Zaskoczenia, w której każda przygotowana postać może wykonać jedną akcję i jedną reakcję.”
- „Jeśli postać nie wykonała jeszcze w tej walce żadnej Tury, jest traktowana, jakby była Zaskoczona.”
- *Niezweryfikowane dosłownie*: reakcja Oddanie inicjatywy (obniża Inicjatywę do końca rundy).
- Podstawowy Ruch: 3 m.
- Splendor: dodaje się do obrony przed Wpływem. Poniżej 0 postać jest traktowana jak zwierzę, poniżej −3 jak bestia.

## Obrażenia
- **Fizyczne** są trwałe i leczą się przy Odpoczynku. **Ogłuszające** znikają po pierwszym Odpoczynku.
- Ogłuszające zadane Oszołomionej postaci zamieniają się w Fizyczne.
- Pancerz zmniejsza Fizyczne o 1 za punkt. Odporność zmniejsza Ogłuszające o 1 za punkt. Niektóre bronie mają Redukcję Pancerza.
- Atak wręcz (bez broni) zadaje Ogłuszające równe Przebiciu. Atak bronią: obrażenia broni + Przebicie.
- Magiczne leczenie zapisuje się osobno i leczy się w pierwszej kolejności.
- Przy Zdrowiu ≤ 0 postać traci przytomność. Po obrażeniach Fizycznych krwawi i umiera.
- Trafiona część ciała (k6): 1 głowa, 2 tułów, 3 prawa ręka, 4 lewa ręka, 5 prawa noga, 6 lewa noga.
- Zweryfikowane (/i-zasady/, „Utrata Przytomności, Okaleczenie i Śmierć”): przy 0 Zdrowia od Ogłuszających „nic więcej
  się nie dzieje”. Od Fizycznych postać krwawi i umiera; „Umierająca postać powinna rzucić kostką, aby ustalić, gdzie
  trafił ją atak” i „sprawdzić, ile ujemnych punktów życia ma postać”. Tabele (nogi, ręce, tułów, głowa) mają wiersze
  1–6, a 6 to Śmierć. Wiersze 2/3–5 dają Kalectwo. Dla początkujących: bez rzutu, postać umiera.
  **Decyzja użytkownika (16.12.2026):** krwawi do zatamowania albo uleczenia, dopiero wtedy tabela ran; wiersz =
  ujemne Zdrowie (0 i −1 → 1, ≤ −6 → 6).

## Walka
- Tura: 2 Akcje + 1 Reakcja. W Turze Zaskoczenia: 1 Akcja + 1 Reakcja.
- Atak to test sporny umiejętności bojowej (Walka wręcz / Broń lekka / Broń ciężka) przeciw Obronie.
- **Modyfikatory ataku**:
  - dystans: −1 kość za każde pełne 20 m;
  - przeszkoda: −3 kości;
  - płaz: −3 kości, obrażenia Ogłuszające;
  - celowanie: +1 kość za każde użycie, maksymalnie +3;
  - szarża: zasady ruchu bez zmian (min. 4 m), ale bez premii za metry; po Szarży można wykonać Atak Okazyjny na
    postać w zasięgu broni białej (lista zmian, grudzień 2026);
  - flanka: pełna +2, półflanka +1;
  - trudny teren: 1 m kosztuje 2 m;
  - ciemność: −2 kości.
- **Dwie bronie**: druga broń −3 kości (ciężka), −2 (lekka), −1 (cecha Krótka).
- **Broń improwizowana**: −2 kości, rozpada się po 3 atakach. Obrażenia: 1 (wręcz), 2 (lekka), 3 (ciężka).
- **Reakcje obronne**:
  - Unik: +Zręczność kości do Obrony;
  - Parowanie: +1 lub premia tarczy;
  - Zasłona (Akcja): +1 lub premia tarczy.
- **Nazwy akcji spotykane w tekście**: Ruch, Atak, Atak Okazyjny, Interakcja, Inkantacja, Przygotowanie, Zasłona,
  Sterowanie, Okrzyk, Wyzwolenie, Odskok, Komenda, Przeładowanie, Dobycie, Praca.

## Rodzaje broni (talesofeleora.com/postac/, „Rodzaje broni”; sprawdzone 2026-12-17)
- **Kolna**: „penetruje 1 punkt Pancerza”. **Palna**: penetruje 2 punkty; mniej niż 3 sukcesy w ataku = Zacięcie Broni
  (dodatkowe przeładowanie).
- **Sieczna**: co najmniej 4 obrażenia wywołują Krwawienie. **Obuchowa**: co najmniej 4 obrażenia wywołują Oszołomienie.
- **Drzewcowa**: −2 kości przy ataku na sąsiednie pole. **Kawaleryjska**: −5 kości bez wierzchowca. **Szermiercza**: +2 kości,
  gdy nie używasz innej broni ani tarczy. **Półtoraręczna**: oburącz +1 obrażenie. **Rzemieniowa**: przeciwnik nie może
  Parować. **Uniwersalna**: może być używana jako broń Ciężka albo Lekka. **Krótka**: atak może być testem Walki Wręcz.
  **Miotana**: zasięg 10 m. **Dystansowa**: zużywa naboje; nie wolno sąsiadować z celem.
- Broń improwizowana (strona Walka): −2 kości, rozpada się po 3 atakach; obrażenia 1/2/3 według rodzaju.
- Reakcje broni: **Precyzja** („wybierz przeciwnika – następny atak prócz bonusu z Celowania ominie 1 punkt Pancerza”),
  **Potężny Atak** („następny atak w tej turze zada dodatkowe obrażenia równe połowie poziomu twojej Siły (zaokrąglając w górę)”).
- W systemie liczba poziomów stanu z broni, dodatkowe przebicie i obrażenia za przebicie ponad Pancerz są
  edytowalne (pola broni i efekt atutu `bron`), bo cechy postaci mogą to zmieniać (np. 3 poziomy Krwawienia).

## Stany

| Stan | Działanie | Limit |
|---|---|---|
| Krwawienie | 1 obrażenie na koniec każdej z 3 tur. Tamowanie: Medycyna, Trudność 2, +1 za każde kolejne nałożenie | 3 |
| Osłabienie | −2 kości do następnego testu | 3 |
| Osaczenie | 4 sąsiadujących przeciwników: −2 do Obrony | |
| Oślepienie | Wyczuwa tylko sąsiednie pola; nie atakuje niesąsiadujących na początku rundy; ataki na nią z niesąsiednich pól jak z Zaskoczenia. Bez kar do kości (lista zmian, grudzień 2026). W systemie: sąsiedztwo z pozycji żetonów w chwili ataku, nie na początku rundy | |
| Powalenie | −2 do Obrony i testów fizycznych, ruch 1 m. Wstanie kosztuje akcję Ruchu | |
| Unieruchomienie | −1 do testów fizycznych i Obrony, +1 kary za każde kolejne nałożenie | 3 |
| Zmrożenie | −1 do Obrony, −1 m ruchu | 3 |
| Szał | +2 kości do Ataku, odporność na Przerażenie, musi atakować najbliższą postać | |
| Podpalenie | 1 obrażenie Fiz. za poziom na koniec tury. Każda akcja Interakcji zmniejsza poziom o 3 | |
| Zaskoczenie | brak reakcji obronnej | |
| Inspiracja | +2 kości | 3 |
| Oszołomienie | 1 akcja zamiast 2 | |
| Zmęczenie | −1 kość do testów (także Obrony). Po 5. punkcie utrata przytomności | 5 |

Bez opisu w tym wyciągu: Wyczerpanie (działa jak Zmęczenie), Paraliż, Nieprzytomność, Przerażenie, Uraza.

## Czas wolny (Okna)
- Co tydzień przysługuje 1 Odpoczynek i 1 akcja Okna.
- **Akcje Okna**:
  - Trening: każdy sukces −1 PD kosztu rozwoju, najwyżej do połowy kosztu;
  - Relacje: 1 Kość Heroizmu;
  - Praca: 5 groszy za sukces (Rzemiosło ×2);
  - Alchemia: 1 substancja za sukces;
  - Walki: 10 groszy za sukces, 1 obrażenie Fiz. za każdą kość bez sukcesu;
  - Kradzież: Trudność 1–4.
- **Podróż**: 1 Zmęczenie za każde rozpoczęte 4 godziny. Wierzchowiec: pierwsze 4 godziny bez Zmęczenia. Pojazd: pierwsze 8 godzin.

## Magia (formy)
> **Przebudowa w toku (informacja od użytkownika, 2026-12-17):** autor zmienia magię. Zasady mają w większości
> zostać, ale Wzmocnienie ma podnosić Trudność o 2, liczby w zaklęciach się zmienią, a Koncentracja ma wpływać
> na Moc tylko wtedy, gdy jest ujemna. Liczby poniżej pochodzą ze strony sprzed przebudowy.

- **Wspólne dla wszystkich form** (strona: https://talesofeleora.com/postac/#vi-magia):
  - Koncentracja = Wola (plus zdolności i archetyp); określa, ile akcji postać może skupić się na zaklęciu;
  - −1 Koncentracji za każdą akcję lub reakcję Inkantacji, −1 za turę bez Inkantacji;
  - po rzuceniu albo zerwaniu zaklęcia Koncentracja wraca do wartości wyjściowej;
  - Koncentracja poniżej 0 i brak Inkantacji w turze: zaklęcie zrywa się na końcu tury;
  - każdy ujemny punkt Koncentracji zmniejsza Moc o 1;
  - nieudana Inkantacja (za mało sukcesów) i błędna formuła zrywają zaklęcie, poza Magią Arkanów.
- **Arkana (Słowa Mocy)**:
  - formuła = Intencja > Projekcja > Alokacja, zamykana Zamknięciem; kolejność zależy od zakonu, np.
    Karmazynowi: Projekcja > Alokacja > Intencja (+) > Zamknięcie;
  - każde słowo to osobna Inkantacja, test Zdolności Magicznych o Trudności = poziom słowa;
  - każde Wzmocnienie zwiększa Trudność o poziom słowa;
  - nauka słowa kosztuje 5 PD i wymaga Intelektu ≥ poziom słowa;
  - Zerwanie: 3 nieuniknione obrażenia Fiz.;
  - wyjątek: Wolne Słowa Kontroli Karmazynowego Maga (poziom 5) nie zmniejszają Koncentracji;
  - około 130 słów w grupach: Formy, Iluzji, Pętające, Transformacji, Wzrostu, Destrukcji, Kinetyczne, Umysłu,
    Wolne, Żywiołów, Kontroli, Alokacje, Rozkazu.
- **Wiara**:
  - Modlitwy (Błogosławieństwa, Przekleństwa);
  - Litania = Inwokacja > Wezwania > Doksologia; Kapłan musi trzymać kolejność, Guślarz nie
    (Trudność Wywołania = liczba Wezwań);
  - Inwokacja jest akcją Inkantacji; Doksologia ma zawsze Trudność 3;
  - Świętokradztwo (nieudana Inkantacja Wiary): zaklęcie zostaje Zerwane, a postać dostaje 1 Zmęczenia.
- **Dzika Magia / Emanacje**:
  - emocje: Gniew, Wstręt, Smutek, Zwątpienie, Strach, Oddanie, Radość, Entuzjazm;
  - zasoby: Skupiona Moc dla każdej emocji, Przesycenie (3 Przesycenia dają 1 Wzmocnienie);
  - akcje: Skupienie, Wyzwolenie, Wyładowanie; reakcje: Rozładowanie, Oczyszczenie;
  - porażka wywołuje Wybuch Mocy z losowymi szkodami; Zerwanie Magii Emocji też wywołuje Wybuch Mocy;
  - u Czarownika umiejętnością magiczną jest Empatia, a Intuicja ogranicza poziom Emanacji.
- **Bard**: pieśni oparte na Występach, każde Przebicie daje Wzmocnienie.

## Niejasności (do wyjaśnienia z autorem)
1. **Nieudana inkantacja Arkanów**: jeden fragment mówi, że mag otrzymuje obrażenia równe brakującym sukcesom,
   a słowo i tak działa. Inny mówi, że brak sukcesów zrywa zaklęcie, „za wyjątkiem zaklęć magii Arkanicznej”.
   Do ujednolicenia.
2. **Tabela wyników testu**: ogólny wzór względem Trudności (różnica sukcesów od Trudności?).
3. **Przebicie w Arkanach**: co dają sukcesy ponad Trudność słowa?
4. **Atak a Obrona**: Obrona jest liczbą kości rzucanych przez obrońcę czy stałym progiem? Na stronie:
   „atak chybia, gdy atakujący nie ma więcej sukcesów niż liczba kostek Obrony”. Przyjęte na razie: remis trafia
   (decyzja użytkownika), co przy stałym progu odbiega od brzmienia strony — zapytać autora.
5. **Modyfikatory Inicjatywy**: zwiększają liczbę kości („z uwzględnieniem modyfikatorów”) czy wynik? Karta Roll20
   i system dodają je do wyniku (np. Mikstura z Szałwii Bojowej: „Zwiększa Inicjatywę o 5”).
6. **Tabela ran**: jak liczba ujemnych punktów Zdrowia wyznacza wiersz tabeli? Przyjęte: 0 i −1 → 1, −2 → 2 … ≤ −6 → 6.
   Czy Krwawienie umierającego trwa do zatamowania (przyjęte), czy 3 tury jak zwykle? Skutki dla nóg 3–5.
7. **Test sporny 0 : 0**: przyjęte, że inicjator nie wygrywa bez żadnego sukcesu (jak przy ataku).
8. **Bronie, niespójności na stronie**: Obuchowa ma próg 4, ale Nahajka i Bola 5 (w systemie próg z broni).
   Rzemieniowa: „nie może użyć reakcji Parowania” kontra Bat: „nie otrzymuje bonusów do obrony wynikających z Parowania”
   (przyjęte: bez Parowania). Precyzja: w większości broni reakcja Celowania, przy Koncerzu „akcja Celowania”
   (przyjęte: reakcja). Kolna: „penetruje”, „omija 1 punkt Pancerza”, a przy Koncerzu „omija 1 punkty redukcji
   obrażeń” (przyjęte: tylko Pancerz, nie Odporność). Precyzja dotyczy tylko wybranego przeciwnika (przyjęte od 17.12.2026: lista celów Celowania,
   przebicie przy ataku na ten cel).
9. **Celowanie przy ataku na kilka celów**: pula ataku jest jedna, więc w systemie premię Celowania i Odsłonięcia
   liczy pierwszy cel. Czy tak? Odsłonięcie zużywa „pierwszy atak dowolnej postaci”: w systemie znika, gdy cel
   obroni się przed atakiem, który z niego skorzystał.

## Do sprawdzenia przez autora: archetypy i typy na stronie (import 2026-12-16)
- **Brązowi Magowie:** po poziomie 5 stoi „Poziom 8 – Wzmocniona Przemiany”, a dalej znowu „Poziom 8 – Znajomość
  Kształtów”. Przyjęto, że pierwszy to poziom 6.
- **Harcownik:** pierwszy poziom „Nabij i jedź!” nie ma numeru. Przyjęto poziom 1.
- **Chorąży:** poziomy 8 i 9 są puste (sam nagłówek).
- **Herold / Minstrel:** strona pisze „Minstrel”, karta Roll20 „Ministrel”. Przyjęto nazwę ze strony.
- Nagłówki poziomów mają na stronie kilka zapisów (z pogrubieniem i bez, jako akapit zamiast nagłówka). Treść w repo
  jest już ujednolicona.
- Plemiona: część premii nie mówi, której umiejętności dotyczy („testy w czasie długich marszów”, „odnajdywanie
  drogi”, „testy przeciwko zwierzętom”). W Foundry są tylko w opisie.

## Do sprawdzenia przez autora: receptury i okrzyki ze starej karty (import 2026-12-17)
- **Napar z Morskiej Rosy** nie ma opisu działania.
- **Petarda Ogłuszająca** występuje dwa razy: na poziomie 2 i na poziomie 5 (w kompendium jako „Petarda Ogłuszająca
  (poz. 5)”). Czy to dwie różne receptury?
- Receptury i okrzyki pochodzą z karty Roll20, nie ze strony zasad. Warto porównać ze stroną (ceny, Zatrucie, opisy).

## Jeszcze nieprzeczytane dosłownie
- Statystyki (wzory wyprowadzone): część stoi na streszczeniach.
- Ekwipunek: cechy broni, pancerze, ceny, przelicznik Gryf/grosz.
- Koniec rozdziału magii: reguły Wiary, Alokacje, Dzika Magia, pełne Emanacje.
- Szkoły Fechtunku, Zdolności (pełna lista; atuty w kompendium to
  8 przykładów, pełne teksty Oburęczności i Szczęściarza do uzupełnienia).
