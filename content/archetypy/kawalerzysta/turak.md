---
typ: typ
nazwa: Turak
archetyp: Kawalerzysta
# Efekty nakładane przyciskiem „Nałóż” z karty zdolności w czacie (czasowy, odPoziomu: poziom zdolności).
czasowy:
  # Poziom 4 – Turacka Zasłona: +4 kości do Obrony do początku twojej następnej tury (jak zwykła Zasłona).
  - odPoziomu: 4
    nazwa: Turacka Zasłona
    tury: 1
    koniec: nastepnaTuraUzywajacego
    efekty:
      - pula: obrona
        wartosc: 4
# Efekty zdolności (odPoziomu: poziom zdolności).
efekty:
  # Poziom 2 – Wojna Podjazdowa: +2 kości do Ataku na cel, który nie stał obok na początku twojej tury (z mapy).
  - pula: atak
    wartosc: 2
    zawsze: false
    gdy: celNieObokNaPoczatku
    odPoziomu: 2
  # Poziom 9 – Raz za razem: +2 przebicia Pancerza za każdy Atak wcześniej w tej turze.
  - bron: penetracja
    wartosc: 2
    zaKazde: atakTura
    odPoziomu: 9
  # Poziom 1 – Wymiana rynsztunku: przy Sterowaniu darmowe Dobycie albo schowanie broni.
  - darmowe: inne
    opis: Gdy używasz Sterowania, dobądź albo schowaj jedną broń.
    odPoziomu: 1
  # Poziom 6 – Luźny Szyk: na Wierzchowcu jego Zręczność w kościach do Uniku (liczbę wpisuje gracz).
  - pula: unik
    wartosc: 1
    zaKazde: poziom Zręczności Wierzchowca
    odPoziomu: 6
  # Poziom 7 – Na Odlew: darmowy Atak bronią chowaną w czasie Sterowania.
  - darmowe: atak
    opis: Gdy chowasz broń w czasie Sterowania, tą bronią.
    odPoziomu: 7
  # Poziom 10 – Lekka Jazda: na Wierzchowcu broń lekka zadaje 1 obrażenie więcej (pozycja do zaznaczenia).
  - bron: obrazenia
    wartosc: 1
    zawsze: false
    odPoziomu: 10
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 4 – Turacka Zasłona: po jej użyciu okno ataku do końca tury ostrzega, że atakować nie wolno.
  - skrypt: turackaZaslona
    odPoziomu: 4
  # Poziom 8 – Pogoń: przeciwnik wychodzi z zasięgu twojej broni białej, czat przypomina o reakcji.
  - skrypt: pogon
    odPoziomu: 8
  # Poziom 5 – Błyskawiczne Natarcie: pierwszy atak po tej akcji Ruchu to atak z Zaskoczenia (pozycja zaznacza się sama).
  - skrypt: blyskawiczneNatarcie
    odPoziomu: 5
---
## Poziom 1 – Wymiana rynsztunku

Od tej pory, zawsze gdy użyjesz reakcji Sterowania, możesz dobyć lub schować jedną z posiadanych broni.

*W Foundry: wśród darmowych działań jest przycisk „Wymiana rynsztunku”. Kliknij go zamiast Dobycia, gdy używasz Sterowania: nie zużywa Reakcji. Broń wyjmij albo schowaj na karcie jak zwykle.*

## Poziom 2 – Wojna Podjazdowa

Gdy Atakujesz przeciwnika, z którym nie sąsiadowałeś na początku swojej tury, dodaj 2 kostki do testu Ataku.

*W Foundry: okno ataku ma pozycję „Wojna Podjazdowa” (+2 kości). Gdy żetony stoją na mapie, a twój żeton zaczął turę (początek jego drogi w tej turze) z dala od celu, pozycja jest zaznaczona sama. System bierze obecne pole celu, więc jeśli to cel podszedł do ciebie, popraw to w oknie. Bez żetonów na mapie zaznacz ją sam.*

## Poziom 3 – W ruchu

**W ruchu** (akcja Ruchu)
Gdy używasz tej akcji Ruchu, możesz za darmo wykonać reakcję Pchnięcia bądź Szybkiego Przeładowania.

*W Foundry: kliknij „W ruchu” na liście akcji: zużywa to Akcję. Ruch wykonaj na mapie. Potem kliknij Pchnięcie albo Szybkie Przeładowanie na liście reakcji i oddaj Reakcję na karcie (pole Reakcje).*

## Poziom 4 – Turacka Zasłona

> **Turacka Zasłona** (akcja Zasłony)
> Tej akcji Zasłony możesz użyć, aby schować się za wierzchowcem. Dodaj 4 kostki do Obrony – do końca tury nie możesz wykonywać Ataków ani Ataków Okazyjnych.
> Tej akcji nie można wykonać w ciężkiej zbroi.

*W Foundry: Turacka Zasłona jest na liście akcji w zakładce Bitwa i zużywa Akcję. Na karcie w czacie kliknij „Nałóż na siebie”: 4 kości do Obrony do początku twojej następnej tury, tak długo jak działa zwykła Zasłona. Gdy po niej zaatakujesz w tej samej turze (także Atakiem Okazyjnym), okno ataku ostrzega, ale pozwala rzucić. System nie liczy premii Zasłony z tarczy i nie sprawdza ciężkiej zbroi: pilnujesz tego sam.*

## Poziom 5 – Błyskawiczne Natarcie

> **Błyskawiczne Natarcie** (akcja Ruchu)
> Po wykonaniu tej akcji ruchu twój następny Atak będzie atakiem z Zaskoczenia.

*W Foundry: kliknij „Błyskawiczne Natarcie” na liście akcji: zużywa to Akcję. W walce okno twojego następnego ataku ma zaznaczoną pozycję „Atak z Zaskoczenia”: cel broni się jak Zaskoczony, a premie do ataków z Zaskoczenia zaznaczają się same. Gdy postaci nie ma na liście walki, zaznacz tę pozycję sam.*

## Poziom 6 – Luźny Szyk

Gdy dosiadasz Wierzchowca, możesz dodać jego Zręczność do swojej Obrony w czasie wykonywania Uników.

*W Foundry: okno Uniku ma pozycję „Luźny Szyk”. Gdy dosiadasz Wierzchowca, wpisz w niej poziom jego Zręczności: tyle kości dostajesz.*

## Poziom 7 – Na Odlew

Zawsze gdy chowasz broń w czasie Sterowania, możesz wykonać nią darmowy Atak.

*W Foundry: wśród darmowych działań jest przycisk „Na Odlew”, który otwiera okno ataku i nie zużywa Akcji. Wybierz w nim chowaną broń, a potem schowaj ją na karcie.*

## Poziom 8 – Pogoń

> **Pogoń **(reakcja)
> Tej reakcji możesz użyć zawsze, gdy przeciwnik opuści zasięg twojej broni. W ramach tej reakcji wykonaj test Sterowania – możesz najpierw poruszyć się o liczbę metrów równą liczbie sukcesów, a następnie wykonać Atak Okazyjny przeciwko temu przeciwnikowi, jeśli jest w zasięgu twojej broni.

*W Foundry: gdy przeciwnik przesunie żeton poza zasięg twojej broni białej, czat przypomina, że możesz użyć Pogoni. Kliknij „Pogoń” na liście reakcji. Najpierw rzucasz test Sterowania, a po rzucie system zużywa Reakcję i pyta o Atak Okazyjny. Zanim odpowiesz, przesuń żeton najwyżej o tyle metrów, ile masz sukcesów. Okno Ataku Okazyjnego ostrzega, gdy przeciwnik jest poza zasięgiem broni; atak nie zużywa drugiej Reakcji. Gdy przeciwnik jest za daleko, kliknij „Bez ataku”. Działa z żetonami na mapie (siatka kwadratowa albo bez siatki; na heksach nie).*

## Poziom 9 – Raz za razem

Za każdy Atak wykonany w tej turze twoje bronie zyskują 2 punkty przebicia Pancerza.

*W Foundry: okno ataku ma pozycję „Raz za razem”: przebicie Pancerza rośnie o 2 za każdy Atak wykonany wcześniej w tej turze. Liczbę możesz poprawić w oknie.*

## Poziom 10 – Lekka Jazda

Gdy dosiadasz Wierzchowca, broń lekka w twoich rękach zadaje 1 dodatkowy punkt obrażeń.

*W Foundry: okno ataku ma pozycję „Lekka Jazda” (+1 obrażeń). Zaznacz ją, gdy dosiadasz Wierzchowca i atakujesz bronią lekką.*
