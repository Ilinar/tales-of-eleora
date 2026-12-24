# Wątpliwości z pracy nocnej (24.12.2026)

Sprawy, przy których wybrałem rozsądne rozwiązanie i poszedłem dalej. Każda ma: co wybrałem, co innego jest możliwe
i czego potrzebuję od Ciebie. Wybory łatwe do zmiany są też w `docs/DO-DECYZJI.md`, pytania o zasady
w `docs/PYTANIA-DO-AUTORA.md`.

## Po przeglądzie poprawek Sowy

- **Odczyt wymagań jest za luźny przy krótkich nazwach**: wymaganie „Szpon” (atut Wyrwanie) uznaje za spełnione też
  przez atut Szpieg albo Szpetny, bo porównanie znosi odmianę („Mazar” i „Mazowie”). Skutek: czasem brak ikony, nigdy
  fałszywa ikona. Zaostrzenie psuje rozpoznawanie odmian, więc zostawiłem. Poprawić można w `podobneSlowa`
  (`module/rules/wymagania.mjs`) listą wyjątków.
- **Mocniejszy wynik ze starej wiadomości** („Tam!” z wiadomości A po zsumowaniu z B) zastępuje zsumowany stan wynikiem
  samego A. Tak było też przed zmianą; zostawiłem.
- **Przyciski A/R przy okrzyku** zawsze biorą koszt z przycisku, także przy okrzykach, które według zasad są reakcją
  (3 okrzyki). Śledzi, nie blokuje; tylko lista akcji bierze koszt z okrzyku.

## Wiara

- **Kapłan ponawia Przekleństwa ze stanem co turę**, a ponowne nałożenie stanu z poziomami dodaje poziom (poprawka po
  uwagach Sowy). Zmrożenie albo Osłabienie z Przekleństwa urośnie więc o poziom w każdej turze Kapłana, do limitu
  stanu. Tak wynika z obu zasad naraz, ale może być za mocne. Prostsza możliwość: karta „Wezwania trwają” odnawia
  czas, a poziomu nie dodaje. Zmiana: `poczatekTuryWiary` w `module/walka/wiara.mjs` albo `stanyPoNalozeniu`.

## Testy w Foundry: plan odpowiedzi graczy

- Automat przeszedł wszystkie 25 punktów `docs/PLAN-TESTOW-ODPOWIEDZI-GRACZY.md`. Poprawiłem dwa błędy spoza planu
  (drugi Władca Bestii zabierał towarzysza pierwszemu; błąd na początku tury przy żetonie niepowiązanym z aktorem).
- **Śmierć towarzysza**: same obrażenia go nie zabijają. Przy −10 Zdrowia pies „krwawi i umiera”, a ginie dopiero po
  karcie rany z wierszem 6 (po zatamowaniu albo końcu krwawienia). Dopiero wtedy przychodzi wiadomość o Więzi. Czy
  tak ma być według odpowiedzi graczy („kto ma −6, umiera”)? Jeśli nie, zmiana jest w obsłudze ran.
- W planie testów punkt 4.1 mówił „test dostaje kość”, a Łza daje sukcesy równe Woli; poprawiłem zdanie w planie.

## Dzika Magia

- **Emanacje z wymaganiami większymi niż poziom** (Igły Zgorszenia: poziom 2, wymagania razem 5; Wulkan 2 i 6; Wróg,
  Zemsta, Ruchome Piaski, Bezradność, Grzęzawisko, Senność, Lojalność, Trans). Karta podpowiada Emanację dopiero po
  przypisaniu do poziomu równego sumie wymagań, a różnica liczy się jako darmowe Wzmocnienia (Igły od razu +12
  obrażeń). Zmieniłem to: najniższy poziom przypisania i darmowe Wzmocnienia liczą się od większej z dwóch liczb,
  poziomu albo sumy wymagań (`poziomBazowy` w `module/rules/emocje.mjs`).
  Pytanie 69 do autora mówi, który poziom obowiązuje.

## Zdolności magiczne (kod 5.5)

- Na liście zawężenia efektu w oknie przedmiotu grupy słów są pokazane kluczami (np. `intencje-kinetyczne`), bez
  polskich nazw. To wygoda autora treści; poprawię przy okazji, jeśli zostanie czas.

## Zdolności Maga (5.5a)

- **Fala Uderzeniowa** (Fioletowi Magowie, poziom 8): Stożek w Formule Zaklinającej to dla systemu słowo spoza budowy,
  więc system zrywa zaklęcie. Dopisek uprzedza gracza. Naprawa wymaga kodu, który pozwoli zdolności wpuścić jedną
  Projekcję do formuły (`ocenSlowo` w `module/rules/arkana.mjs`); zostawiłem na później, bo pytanie 74 do autora
  pyta, gdzie Stożek staje w budowie.
- **Ulubiony Kształt i Intuicyjna Przemiana** obniżają Trudność, a nie poziom słowa (koszt Wzmocnienia bez zmian),
  bo strona mówi o Trudności.

## Czarownik (5.5c)

- Zdolność Mnicha z poziomu 4 nazywa się „Oczyszczenie”, więc system pokazuje Mnichowi przycisk Oczyszczenia
  Czarownika już od poziomu 4. Nie wiem, czy to ta sama akcja (pytanie 77). Jeśli nie, trzeba zmienić rozpoznawanie
  zdolności po nazwie w `module/walka/emocje.mjs`.
- Ramka „Brzmienie Magii” (akcja Wyzwolenia) daje osobny przycisk, który zużywa Akcję; dopisek ostrzega, żeby nie
  klikać go razem z Wyładowaniem.

## Obszary zaklęć (5.5e)

- 33 zaklęcia mają przycisk „Połóż obszar”. Kwadrat zapisany jako linia o długości równej szerokości (rośnie tylko na
  długość), więc Budowla i Sceneria zostały bez obszaru. Obszar Emanacji rośnie na stronie za Przesycenia, a system
  liczy wzrost tylko za Wzmocnienia; dalszy zasięg zaznacza gracz. Do dopisania w kodzie, jeśli zechcesz: pole
  `zaPrzesycenie`, kształt kwadratu i aura bez rzucającego (`module/walka/obszary.mjs`).
- Najmniej pewny rozmiar: Rzeka Ognia („5 sąsiadujących pól”) zapisana jako pas 5 pól na 6 m.

## Atuty magiczne (5.5d)

- **Bezpieczna Opoka** ma w oknie Inwokacji Obronnej cztery jednakowe pozycje (po jednym darmowym Wzmocnieniu za
  każdych dwóch sojuszników obok), bo efekt darmowych Wzmocnień nie przyjmuje liczby. Działa, ale wygląda niezgrabnie.
  Lepiej: `zaKazde` przy `inkantacja: wzmocnienie` w kodzie (`module/rules/magia-zdolnosci.mjs`).
- **Słowo Żywiołu jako Intencja** (Intencja Żywiołu): system uznaje Słowo Żywiołu zawsze za Wolne Słowo, więc w formule
  zamiast Intencji zerwie zaklęcie. Wymaga kodu w `ocenSlowo` (`module/rules/arkana.mjs`).


## Przegląd kodu etapu 5

Poprawione: przedmioty z poziomów (formuły i Inwokacje) nie powstawały, gdy zdolność poziomu miała tę samą nazwę,
np. „Formuła Bryzara”; postacie, którym przez to przepadły, dostaną je przy następnym uzgodnieniu archetypu.
Koncentracja nie spada już na stałe po Słowie spoza formuły, Skupieniu bez sukcesu i nieudanej Pieśni, gdy nic nie
trwa. Karta pokazuje te same Wzmocnienia Emanacji złożonej co rzut. Słowo, które zrywa inne zaklęcie, daje jedną
kartę Zerwania, a nie dwie.

Zostało do decyzji:
- **Pierwsze słowo nie na swoim miejscu.** Gdy nic nie trwa, a gracz zaczyna formułę słowem z innego miejsca, system
  daje kartę Zerwania z obrażeniami. Inna możliwość: samo ostrzeżenie. Zmiana: koniec `inkantujSlowo`,
  `module/walka/arkana.mjs`.
- **Okno testu otwarte długo.** Gdy w tym czasie MG skończy turę i zaklęcie się zerwie, rzut dopisze krok do starego
  stanu. Zdarza się rzadko, więc zostawiłem.
- **Wybuch Mocy dwa razy.** Rzucony Wybuch zamienia się w napis, ale gdy MG i gracz klikną w tej samej chwili, powstaną
  dwa rzuty. Zostawiłem, bo to rzadkie, a usunięcie drugiego rzutu z czatu jest łatwe.

## Testy magii w Foundry

Około 190 sprawdzeń na kontach MG i Gracza: Arkana, Wiara, Dzika Magia, Bard, zdolności i atuty magiczne, stare
światy bez modułu, ciemny motyw. Działa wszystko poza dwoma błędami (formuły i Inwokacje z poziomów typu, Wzmocnienia
Emanacji złożonej na liście); oba poprawione i sprawdzone w Foundry po poprawce. Konsola bez błędów.

Nie sprawdzone w Foundry: przeciąganie myszą z kompendium, Kontrolowany Wybuch, Mistrzostwo Pieśni, wysokie poziomy
Kapłana.

Do rozważenia: słowo „Cięcie” jest w kompendium Arkana w dwóch grupach. Kto doda je po samej nazwie, może wziąć nie
to, które chciał (system wtedy ostrzega, że słowo nie pasuje). Inna możliwość: nazwy z dopiskiem grupy.

## Testy partii 4.10b–j w Foundry

94 z 94 sprawdzeń przeszło, konsola bez błędów, kontrast w ciemnym motywie co najmniej 5,7. Nie sprawdzone: warianty
Rzeczniaków, Barania Szarża, Trofeum z Jelenia, Trzecia Komenda, Rozdwojony Język, Przewaga, Błyskawiczne Natarcie,
Lot śmierci, Skrycie i widok gracza (wszystko klikało konto MG).

Do rozważenia: **Flanka przy ataku z daleka.** Okno ataku zaznacza Flankę, gdy sojusznik stoi po drugiej stronie celu,
nawet jeśli atakujący stoi 7 pól dalej (okno wtedy ostrzega, że cel jest poza zasięgiem). Funkcja nie zna zasięgu
broni (Długa sięga dalej), więc zostawiłem. Inna możliwość: Flanka tylko, gdy atakujący stoi obok celu albo w zasięgu
broni. Zmiana: `polozenieWobecCelu` w `module/walka/polozenie.mjs`.

## Przegląd etapu 4

Kod partii 4.10: bez poważnych błędów. Poprawiane: wielokrotne „Celowanie na wszystkich” po nokaucie, Celowanie
Mistrzowskiej Szermierki na nieprzytomnych, podwójne kliknięcie „Podnieś”, trucizny bez efektu, które nie traciły
dawek. Treść: wszystkie zdolności porównane ze stroną skryptem; tekst się zgadza poza Władcą Bestii i dwiema cechami
plemion.

**Władca Bestii według obecnej strony.** Kopia strony z 23.12 ma inny tekst niż plik zrobiony wcześniej: Szybkie
Komendy na poziomie 1, Trening Obronny na 2, nowa Wyraźna Komenda na 4, a po śmierci towarzysza postać dostaje cechę
Osowiały (Intuicja −1, 2 tygodnie bez nowego towarzysza) zamiast 5 obrażeń i testu Woli. Przepisane według strony,
razem z kodem więzi. Wygląda na to, że autor odpowiedział na pytanie o śmierć drugiej strony więzi zmianą strony.
Sprawdź, czy tak to rozumiesz.

## Testy partii 4.10k–r, Władcy Bestii i podróży w Foundry

108 ze 110 sprawdzeń. Jedyny błąd (Zawiązanie Walką i Dobijający strzał dawały Atak Okazyjny także przeciw
sojusznikowi) jest poprawiony: postać o tym samym nastawieniu żetonu co atakujący albo trafiony nie dostaje przycisku.
Nie sprawdzone w Foundry: Żądło, Jad, Nacięcie, Ciężar w podróży, woźnica, Trafna Obelga z poziomu, klikanie trucizn
kontem gracza, zasięg Okrzyków. Godziny na kartach czatu są po angielsku („21 s ago”), bo tak pisze samo Foundry.

## Etap 6: czas wolny, podróż, test ciągły, Oddanie inicjatywy

Zrobione wszystkie partie 6.1–6.7 i przegląd kodu i treści. Testy w Foundry: czas wolny, test ciągły, Praca i Trening
128 ze 128 sprawdzeń, Oddanie inicjatywy po poprawkach 102 ze 102; konsola bez błędów, okna czytelne w ciemnym
motywie. Wybory, które warto przejrzeć, są w `docs/DO-DECYZJI.md`, część „Czas wolny i podróż”.

Do rozważenia:
- **Okno Opieki Medycznej** pokazuje jako możliwych pacjentów wszystkie postacie graczy w świecie. Przy kilku
  drużynach w jednym świecie lista robi się długa. Inna możliwość: tylko postacie z żetonem na bieżącej scenie.
- **Cofnięcie oddania inicjatywy przez MG** (prawy klik na klepsydrze) nie cofa początku tury, który przy oddaniu
  dostał następny uczestnik. Gdy ten uczestnik ma efekty „na początek tury”, policzą się dwa razy. Dlatego cofać
  trzeba zaraz po pomyłce.
- **Gracz z wyłączoną mapą** (ustawienie Foundry „wyłącz płótno”) nie widzi bieżącej walki, bo Foundry wiąże walkę
  ze sceną. Oddanie inicjatywy i inne akcje, które sprawdzają turę, tylko ostrzegają. To działanie Foundry; można
  dopisać uwagę dla testerów.
- „Następna runda” kliknięta przez drugiego MG (nie aktywnego) przy oddanej inicjatywie może pomieszać kolejność
  zdarzeń tur. Przy jednym MG to nie występuje.

Nie sprawdzone w Foundry: oddanie bez aktywnego MG, Podpalenie i Koncentracja magii przy oddaniu, Ciężar w podróży
i woźnica.
