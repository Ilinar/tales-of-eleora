---
typ: typ
nazwa: Wolni Magowie
archetyp: Mag
efekty:
  # Poziom 2 – Wolne Słowa: Wolne Słowa nie zmniejszają Koncentracji.
  - inkantacja: bezKoncentracji
    forma: arkana
    grupa: wolne
    odPoziomu: 2
  # Poziom 3 – Magia Eksperymentalna: +1 kość za każde Wzmocnienie Słowa Mocy (liczbę wpisuje gracz).
  - pula: magia
    wartosc: 1
    zaKazde: Wzmocnienie tego Słowa Mocy
    forma: arkana
    odPoziomu: 3
  # Poziom 8 – Mieszanie Zaklęć: +1 kość za każdy Rodzaj Zaklęcia inkantowany w tej Formule (liczbę wpisuje gracz).
  - pula: magia
    wartosc: 1
    zaKazde: Rodzaj Zaklęcia w tej Formule
    forma: arkana
    odPoziomu: 8
przedmioty:
  # Poziom 5 – Wolna Formuła.
  - przedmioty: [Wolna Formuła]
    odPoziomu: 5
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 7 – Domknięcie: koniec albo Zerwanie formuły to Przygotowanie (wpis w czacie).
  - skrypt: domkniecie
    odPoziomu: 7
  # Poziom 9 – Błyskawiczne Inkantacje: okno Inkantacji za Reakcję pisze, ile Inkantacji było w tej turze.
  - skrypt: blyskawiczneInkantacje
    odPoziomu: 9
  # Poziom 10 – Poza Granice: co 4 Wzmocnienia Poziom słowa niższy o 1 (najniżej 1), od niego Trudność.
  - skrypt: pozaGranice
    odPoziomu: 10
---
## Poziom 1 – Własna Droga

Wybierz jeden rodzaj zaklęć – zawsze gdy inkantujesz Słowo tego rodzaju, możesz wykonać Podstawowy Ruch.

*W Foundry: system tego nie liczy. Wybrany rodzaj zaklęć zapisz w opisie zdolności, a żeton przesuń sam, bez odejmowania akcji.*

## Poziom 2 – Wolne Słowa

Rzucając Wolne Słowa, nie tracisz Koncentracji.

*W Foundry: przy Inkantacji Wolnego Słowa okno zaznacza pozycję „Wolne Słowa”: zaklęcie trwa, a Koncentracja nie spada.*

## Poziom 3 – Magia Eksperymentalna

Za każde Wzmocnienie Słowa Mocy otrzymujesz premię 1 kostki do testu Inkantacji.

*W Foundry: okno Inkantacji Słowa Mocy ma pozycję „Magia Eksperymentalna” z polem na liczbę. Wpisz w nim, ile Wzmocnień ma to słowo, a okno doda tyle kości.*

## Poziom 4 – Nowe Słowo

Na początku każdej sesji możesz wybrać jedno nieznane słowo – z poziomu, który możesz poznać. Możesz używać go tak, jakbyś je znał. Na końcu sesji możesz zdecydować się go nauczyć – nie musisz używać akcji treningu.

*W Foundry: system tego nie śledzi. Na początku sesji przeciągnij wybrane słowo na kartę z kompendium „Arkana”, a na końcu sesji usuń je, jeśli nie chcesz się go nauczyć.*

## Poziom 5 – Wolna Formuła

Na tym poziomie wtajemniczenia Wolni Magowie zaczynają intuicyjnie budować zaklęcia i uzyskują dostęp do Wolnej Formuły – pozwalającej wielokrotnie nadać Intencję i wielokrotnie Alokować zaklęcie.

Wolna Formuła ma 3 ograniczenia:
– Jedna Intencja może być użyta tylko raz w jednym zaklęciu.
– Jedno zaklęcie może mieć tylko jedną projekcję.
– Zaklęcie alokowane kilka razy w jedno miejsce nie powoduje efektu

Ta formuła ma otwartą budowę – aby ją zakończyć, musisz użyć Słowa Zamknięcia.

> **Intencja (+) > Projekcja > Alokacja (+)**

*W Foundry: postać dostaje Wolną Formułę z kompendium „Arkana”, gdy osiągnie ten poziom. Trzech ograniczeń system nie sprawdza.*

## Poziom 6 – Wyzwolona Magia

Na tym poziomie Wolny Mag może w swych badaniach odkryć jedną z tajemnic wielkich Bractw Magicznych. Wybierz jeden z pozostałych typów Maga – otrzymujesz zdolność z pierwszego poziomu tego typu. Pamiętaj, że używanie tajemnych zdolności, zaklęć bądź formuł innych bractw magicznych będzie traktowane jako kradzież i najczęściej spotka się z ich wrogością.

*W Foundry: system nie dodaje zdolności innego typu. Słowo albo formułę z wybranej zdolności przeciągnij na kartę z kompendium „Arkana”, a resztę stosuj według opisu tego typu.*

## Poziom 7 – Domknięcie

Zawsze gdy kończysz Formułę (czy to przez alokację, słowo zamknięcia, czy po prostu zrywając zaklęcie), jesteś traktowany tak, jakbyś wykonał akcję Przygotowania.

*W Foundry: w walce, gdy formuła kończy się słowem, przyciskiem „Zakończ” albo Zerwaniem, system zapisuje Przygotowanie i pisze o tym w czacie, więc zdolności „po Przygotowaniu” zaznaczą się same.*

## Poziom 8 – Mieszanie Zaklęć

Za każdy inkantowany Rodzaj Zaklęcia otrzymujesz premię jednej kostki do wszystkich Słów Mocy w czasie tej Formuły.

*W Foundry: okno Inkantacji Słowa Mocy ma pozycję „Mieszanie Zaklęć” z polem na liczbę. Wpisz w nim, ile różnych Rodzajów Zaklęć inkantowałeś w tej Formule, a okno doda tyle kości.*

## Poziom 9 – Błyskawiczne Inkantacje

Jeśli wykonałeś dwie akcje inkantacji w ciągu tury, do jej końca możesz inkantować w ramach reakcji.

*W Foundry: inkantuj słowo przyciskiem R w sekcji Arkana. W walce okno Inkantacji pisze, ile Inkantacji było już w tej turze i czy to wystarcza na Inkantację w reakcji.*

## Poziom 10 – Poza Granice

Za każde 4 Wzmocnienia zmniejsz Poziom zaklęcia o 1 (Poziom zaklęcia nie może być mniejszy niż 1).

*W Foundry: w oknie Inkantacji Słowa Mocy pole Wzmocnień liczy Trudność od Poziomu niższego o 1 za każde 4 Wzmocnienia (najniżej Poziom 1). Liczy każde słowo osobno, z Wzmocnień tego słowa. Słowa Na Kogoś nie mają Trudności, więc tam nic się nie zmienia.*
