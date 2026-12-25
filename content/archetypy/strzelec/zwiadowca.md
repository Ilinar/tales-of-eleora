---
typ: typ
nazwa: Zwiadowca
archetyp: Strzelec
# Efekty nakładane przyciskiem „Nałóż” z karty zdolności w czacie (czasowy, odPoziomu: poziom zdolności).
czasowy:
  # Poziom 10 – Strzał Otwierający: −1 Pancerza i −1 Odporności trafionego za każde trafienie (liczba w polu „Ile razy”),
  # do usunięcia ręcznie (strona nie podaje, jak długo).
  - odPoziomu: 10
    nazwa: Strzał Otwierający
    tury: 0
    efekty:
      - statystyka: pancerz
        wartosc: -1
        rosnie: true
      - statystyka: odpornosc
        wartosc: -1
        rosnie: true
  # Poziom 6 – Rozproszenie: trafiony jest Rozproszony (znacznik znika, gdy odpowie na następny atak).
  - odPoziomu: 6
    nazwa: Rozproszenie
    tury: 1
    koniec: nastepnaTuraUzywajacego
    stany:
      - stan: rozproszenie
  # Poziom 9 – Pełne Rozproszenie: Rozproszony przez ciebie przeciwnik jest też Zaskoczony do początku twojej następnej tury.
  - odPoziomu: 9
    nazwa: Pełne Rozproszenie
    tury: 1
    koniec: nastepnaTuraUzywajacego
    stany:
      - stan: zaskoczenie
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 8 – Strzały z bliska: Na Przestrzał zadaje 2 obrażenia, gdy główny cel stoi do 10 m.
  - skrypt: strzalyZBliska
    odPoziomu: 8
  # Poziom 6 – Rozproszenie: bez Podstawowych Obrażeń, obrażenia z samych Przebić.
  - skrypt: dwaSztychy
    odPoziomu: 6
  # Poziom 2 – Wspólny Cel: kto atakuje Oznaczony przez ciebie cel bez własnego Celowania, liczy 1 Celowanie.
  - skrypt: wspolneOznaczenie
    odPoziomu: 2
  # Poziom 3 – Dobijający strzał: trafienie przeciwnika do 10 m od ciebie przez kogoś innego daje na karcie ataku przycisk twojego Ataku Okazyjnego (z przeładowaną bronią, z mapy).
  - skrypt: dobijajacyStrzal
    odPoziomu: 3
  # Poziom 5 – Przeładowanie w Biegu: Ataki Okazyjne za to Przeładowanie z pola, na którym zaczął się ruch.
  - skrypt: przeladowanieWBiegu
    odPoziomu: 5
# Efekty zdolności (odPoziomu: poziom zdolności).
efekty:
  # Poziom 1 – Zawsze w ruchu: 1 kość do ataku Dystansowego za każde 3 metry przebyte w tej rundzie.
  - pula: atak
    wartosc: 1
    atak: dystans
    zaKazde: metryRunda
    coIle: 3
    odPoziomu: 1
  # Poziom 5 – Przeładowanie w Biegu: darmowe Przeładowanie raz za każde 3 metry ruchu.
  - darmowe: przeladowanie
    opis: Raz za każde 3 metry, które przebędziesz.
    odPoziomu: 5
---
## Poziom 1 – Zawsze w ruchu

Za każde przebyte 3 metry otrzymujesz 1 kostkę do puli wszystkich następnych ataków Dystansowych w tej rundzie.

*W Foundry: okno ataku dystansowego ma pozycję „Zawsze w ruchu” z metrami, które żeton przebył w tej rundzie, i dodaje 1 kość za każde pełne 3 metry. System dodaje metry po każdym ruchu żetonu w walce, także w cudzych turach. Ruchu cofniętego klawiszami Ctrl+Z nie odejmuje, więc wtedy popraw liczbę w oknie.*

## Poziom 2 – Wspólny Cel

Twoje Oznaczenie działa również na twoich sojuszników – każdy z nich jest traktowany tak, jakby miał jedno Celowanie na wybranym celu.

*W Foundry: gdy ktoś inny atakuje przeciwnika, którego Oznaczyłeś, a sam nie ma na nim Celowania, jego okno ataku ma pozycję „Wspólny Cel (twoje imię)” za jedno Celowanie. Jego atak nie zdejmuje twojego Oznaczenia. System nie sprawdza, czy atakujący jest twoim sojusznikiem.*

## Poziom 3 – Dobijający strzał

Gdy przeciwnik w odległości 10 metrów od ciebie zostanie trafiony przez inną postać, możesz wykonać Atak Okazyjny. Tej reakcji możesz użyć tylko wtedy, gdy twoja broń jest przeładowana, a przeciwnik znajduje się w twoim zasięgu.

*W Foundry: gdy inna postać trafi przeciwnika, który na mapie stoi do 10 metrów od ciebie i w zasięgu twojej broni, a twoja założona broń dystansowa jest naładowana albo nie wymaga Przeładowania, karta jej ataku ma przy trafionym przycisk twojego Ataku Okazyjnego. Zużywa on Reakcję. Bez żetonów na mapie zaznacz go i kliknij „Atak Okazyjny” na liście reakcji.*

## Poziom 4 – Szybki Odskok

Możesz wykonać Odskok zawsze, gdy przeciwnik wchodzi na sąsiadujące z tobą pole.

*W Foundry: gdy przeciwnik wejdzie na pole obok ciebie, kliknij „Odskok” na liście reakcji. Zużywa to Reakcję jak zwykły Odskok.*

## Poziom 5 – Przeładowanie w Biegu

Za każde 3 metry, które przebędziesz, możesz raz Przeładować broń. Ataki Okazyjne wynikające z Przeładowania rozlicz w miejscu rozpoczęcia ruchu.

*W Foundry: wśród darmowych działań jest przycisk „Przeładowanie w Biegu”. Podczas ruchu kliknij go raz za każde przebyte 3 metry: Przeładowanie bez zużycia Akcji. W walce karta w czacie ma przycisk Ataku Okazyjnego dla każdego uzbrojonego przeciwnika, który stoi obok pola, na którym zacząłeś ruch w tej turze. Okno tego ataku liczy odległość i flankę od twojego obecnego miejsca, więc ostrzeżenie o zasięgu pomińcie. Gdy przeciwnik już stamtąd odszedł albo żetonów nie ma na mapie, rozstrzygnij to z MG.*

## Poziom 6 – Rozproszenie

**Rozproszenie **(akcja Ataku bądź Ataku Okazyjnego)
Ten atak nie zadaje Podstawowych Obrażeń, za to trafiony nim przeciwnik zostaje Rozproszony. Przebicia w tym Ataku traktuj jako Obrażenia.

*W Foundry: „Rozproszenie” na liście akcji i reakcji otwiera okno ataku. Okno ma pozycję „Rozproszenie”: obrażenia broni spadają do 0, więc karta ataku liczy obrażenia z samych Przebić. Karta ataku ma przy każdym trafionym przycisk „Nałóż”, który nakłada Rozproszenie. Rozproszony przy następnym ataku na niego broni się jak Zaskoczony, a znacznik znika, gdy odpowie na ten atak. Jak stan z okrzyku Rozproszenie znika też najpóźniej na początku twojej następnej tury.*

## Poziom 7 – Przemieszczenie

Zawsze gdy ty bądź twoi sojusznicy traficie Oznaczoną postać, możesz wykonać Podstawowy Ruch.

*W Foundry: gdy ty albo sojusznik traficie Oznaczoną postać, przesuń żeton sam o swój Podstawowy Ruch. Ten ruch nie zużywa Akcji.*

## Poziom 8 – Strzały z bliska

Jeśli przeciwnik, którego Atakujesz, jest nie dalej niż dziesięć metrów od ciebie, obrażenia zadawane przez umiejętność Na Przestrzał rosną do 2.

*W Foundry: przy ataku Na Przestrzał okno ataku ma pozycję „Strzały z bliska”. Gdy żetony stoją na mapie, jest zaznaczona, jeśli główny cel stoi nie dalej niż 10 m od ciebie; bez mapy zaznacz ją sam. Wtedy karta liczy 2 obrażenia dla przeciwników na linii strzału.*

## Poziom 9 – Pełne Rozproszenie

Rozproszeni przez ciebie przeciwnicy zostają Zaskoczeni do początku twojej następnej tury.

*W Foundry: gdy nałożysz Rozproszenie, zostaw przeciwnika zaznaczonego i kliknij przy Pełnym Rozproszeniu w zakładce Archetyp ikonę „Pokaż na czacie”, a potem „Nałóż”: Zaskoczenie do początku twojej następnej tury.*

## Poziom 10 – Strzał Otwierający

Każde twoje trafienie obniża Pancerz i Odporność o 1.

*W Foundry: po trafieniu zaznacz przeciwnika i kliknij przy Strzale Otwierającym w zakładce Archetyp ikonę „Pokaż na czacie”. W polu „Ile razy” wpisz, ile razy trafiłeś tego przeciwnika, i kliknij „Nałóż”: Pancerz i Odporność spadają o tyle. Nowy efekt zastępuje poprzedni, więc zawsze wpisuj sumę trafień. Efekt nie mija sam; MG usuwa go z karty przeciwnika po walce. Strona nie mówi, jak długo trwa obniżenie: pytanie do autora.*
