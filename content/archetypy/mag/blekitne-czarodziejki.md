---
typ: typ
nazwa: Błękitne Czarodziejki
archetyp: Mag
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 6 – Nieuchwytny Kształt: +1 kość do Projekcji za każde inne słowo Projekcji w tej Formule (liczbę wpisuje gracz).
  - pula: magia
    wartosc: 1
    zaKazde: inne słowo Projekcji w tej Formule
    forma: arkana
    grupa: projekcja
    odPoziomu: 6
  # Poziom 10 – Potęga Wody: +2 kości do Inkantacji za każde sąsiadujące pole z wodą albo Trudnym Terenem (liczbę wpisuje gracz).
  - pula: magia
    wartosc: 2
    zaKazde: sąsiadujące pole z wodą albo Trudnym Terenem ze Słowa Żywiołów
    odPoziomu: 10
# Przedmioty z kompendium dodawane raz, gdy postać osiągnie poziom.
przedmioty:
  # Poziom 3 – Formuła Mokoszy z kompendium Arkana.
  - przedmioty: [Formuła Mokoszy]
    odPoziomu: 3
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 4 – Topienie: karta z 2 obrażeniami Obuchowymi dla przeciwnika, który kończy turę w obszarze twojego zaklęcia.
  - skrypt: topienie
    odPoziomu: 4
  # Poziom 9 – Uchwyt Wody: karta z Unieruchomieniem dla przeciwnika, który zaczyna turę w obszarze twojego zaklęcia.
  - skrypt: uchwytWody
    odPoziomu: 9
  # Poziom 7 – Nowa Forma: druga Projekcja w turze to Przygotowanie (wpis w czacie).
  - skrypt: nowaForma
    odPoziomu: 7
  # Poziom 8 – Siła Pływu: cel trafiony drugą Projekcją w turze dostaje kartę z „Nałóż: Powalenie”.
  - skrypt: silaPlywu
    odPoziomu: 8
---
## Poziom 1 – Kształt Wody

Możesz inkantować Słowo Żywiołu – Woda w ramach reakcji. Możesz zdecydować, czy chcesz, żeby działało na wszystkie wypowiedziane Projekcje.

*W Foundry: przy słowie Woda kliknij przycisk Inkantacji w reakcji (R). To, czy Woda działa na wszystkie Projekcje, rozliczasz sama przy „Nałóż” i na mapie.*

## Poziom 2 – Fala

Gdy Twoje zaklęcie wzmocnione Słowem Żywiołu – Woda trafia przeciwnika, możesz poruszyć nim o 1 metr za każde wzmocnienie Projekcji.

*W Foundry: przesuń żeton przeciwnika na mapie sama, o tyle metrów, ile Wzmocnień miała Projekcja.*

## Poziom 3 – Formuła Mokoszy

Ta przekazywana od pokoleń między Błękitnymi Czarodziejkami formuła miała zostać im objawiona przez samą Mokosz – Wodną Matkę. Formuła ta opiera się na potencjale zmiany projekcji – nadawaniu już alokowanym zaklęciom kolejnych projekcji.

Cele nie mogą zostać dotknięte efektem tej samej Intencji dwa razy w jednej turze. Wszystkie następujące po sobie projekcje mają ten sam punkt zaczepienia. Nie możesz użyć dwóch jednakowych Projekcji w jednej Formule.

Ta Formuła wymaga zamknięcia.

> **Intencja **> Alokacja >** **Projekcja** (+) > Zamknięcie**

*W Foundry: postać dostaje Formułę Mokoszy z kompendium, gdy osiągnie ten poziom.*

## Poziom 4 – Topienie

Jeśli przeciwnik kończy swoją turę na obszarze twojej Projekcji wzmocnionej przez Żywioł Wody, otrzymuje 2 punkty obrażeń Ogłuszających.

*W Foundry: gdy przeciwnik w walce kończy turę w obszarze twojego zaklęcia na mapie, czat pokazuje kartę z przyciskiem „Nałóż”, który zadaje mu 2 obrażenia Obuchowe (w systemie tak nazywają się obrażenia Ogłuszające). System nie wie, czy Projekcję wzmocnił Żywioł Wody, więc karta przychodzi przy każdym twoim obszarze zaklęcia. Kliknij tylko wtedy, gdy wzmocnił.*

## Poziom 5 – Wszystko Płynie

Zawsze gdy inkantujesz Słowo Projekcji w Formule Mokoszy, możesz przesunąć punkt zaczepienia zaklęcia o 2 metry.

*W Foundry: obszar Projekcji połóż na mapie do 2 metrów od poprzedniego punktu zaczepienia. System tego nie mierzy.*

## Poziom 6 – Nieuchwytny Kształt

Jeśli inkantujesz słowo Projekcji, dodaj 1 kostkę do testu Inkantacji za każde inne słowo Projekcji wypowiedziane w tej Formule.

*W Foundry: okno Inkantacji Projekcji ma pozycję „Nieuchwytny Kształt” z polem na liczbę. Wpisz, ile innych słów Projekcji padło już w tej Formule, a system doda tyle kości.*

## Poziom 7 – Nowa Forma

Jeśli w jednej turze inkantujesz 2 Słowa Projekcji, jesteś traktowana tak, jakbyś wykonała akcję Przygotowania.

*W Foundry: w walce po drugim Słowie Projekcji w tej samej turze system zapisuje Przygotowanie i pisze o tym w czacie, więc zdolności „po Przygotowaniu” zaznaczą się same.*

## Poziom 8 – Siła Pływu

Przeciwnicy trafieni dwoma projekcjami w jednej turze zostają Powaleni.

*W Foundry: w walce system liczy, kogo trafiły twoje Projekcje w tej turze: trafieni to postacie w położonym obszarze, a przy Projekcji bez obszaru wskazane klawiszem T, gdy czat pokazuje kartę efektów formuły. Przy drugim trafieniu tej samej postaci czat pokazuje kartę z przyciskiem „Nałóż” stanu Powalenie. Gdy wskazałeś inne cele, nałóż Powalenie sam w HUD żetonu.*

## Poziom 9 – Uchwyt Wody

Przeciwnik znajdujący się na początku swojej tury na obszarze twojej Projekcji wzmocnionej Słowem Żywiołu – Woda zostaje Unieruchomiony z Siłą 1 – każde wzmocnienie Słowa Wody zwiększa Siłę Unieruchomienia o 1.

*W Foundry: gdy przeciwnik w walce zaczyna turę w obszarze twojego zaklęcia na mapie, czat pokazuje kartę z przyciskiem „Nałóż”, który nakłada mu Unieruchomienie. Karta przypomina, że Siła Unieruchomienia to 1 i 1 więcej za każde Wzmocnienie Słowa Woda. System nie wie, czy Projekcję wzmocniło Słowo Woda, więc karta przychodzi przy każdym twoim obszarze zaklęcia. Kliknij tylko wtedy, gdy wzmocniło.*

## Poziom 10 – Potęga Wody

Za każde sąsiadujące pole, na którym znajduje się woda bądź stworzony przez twoje Słowo Żywiołów Trudny Teren otrzymujesz premię 2 kostek do Inkantacji.

*W Foundry: okno Inkantacji ma pozycję „Potęga Wody” z polem na liczbę. Wpisz, ile sąsiadujących pól ma wodę albo Trudny Teren z twojego Słowa Żywiołów, a system doda 2 kości za każde.*
