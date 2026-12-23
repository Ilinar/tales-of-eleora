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
---
## Poziom 1 – Wymiana rynsztunku

Od tej pory, zawsze gdy użyjesz reakcji Sterowania, możesz dobyć lub schować jedną z posiadanych broni.

## Poziom 2 – Wojna Podjazdowa

Gdy Atakujesz przeciwnika, z którym nie sąsiadowałeś na początku swojej tury, dodaj 2 kostki do testu Ataku.

*W Foundry: okno ataku ma pozycję „Wojna Podjazdowa” (+2 kości). Gdy żetony stoją na mapie, a twój żeton zaczął turę (początek jego drogi w tej turze) z dala od celu, pozycja jest zaznaczona sama. System bierze obecne pole celu, więc jeśli to cel podszedł do ciebie, popraw to w oknie. Bez żetonów na mapie zaznacz ją sam.*

## Poziom 3 – W ruchu

**W ruchu** (akcja Ruchu)
Gdy używasz tej akcji Ruchu, możesz za darmo wykonać reakcję Pchnięcia bądź Szybkiego Przeładowania.

## Poziom 4 – Turacka Zasłona

> **Turacka Zasłona** (akcja Zasłony)
> Tej akcji Zasłony możesz użyć, aby schować się za wierzchowcem. Dodaj 4 kostki do Obrony – do końca tury nie możesz wykonywać Ataków ani Ataków Okazyjnych.
> Tej akcji nie można wykonać w ciężkiej zbroi.

*W Foundry: Turacka Zasłona jest na liście akcji w zakładce Bitwa i zużywa Akcję. Na karcie w czacie kliknij „Nałóż na siebie”: 4 kości do Obrony do początku twojej następnej tury, tak długo jak działa zwykła Zasłona. System nie liczy premii Zasłony z tarczy, nie zabrania Ataków do końca tury i nie sprawdza ciężkiej zbroi: pilnujesz tego sam.*

## Poziom 5 – Błyskawiczne Natarcie

> **Błyskawiczne Natarcie** (akcja Ruchu)
> Po wykonaniu tej akcji ruchu twój następny Atak będzie atakiem z Zaskoczenia.

## Poziom 6 – Luźny Szyk

Gdy dosiadasz Wierzchowca, możesz dodać jego Zręczność do swojej Obrony w czasie wykonywania Uników.

## Poziom 7 – Na Odlew

Zawsze gdy chowasz broń w czasie Sterowania, możesz wykonać nią darmowy Atak.

## Poziom 8 – Pogoń

> **Pogoń **(reakcja)
> Tej reakcji możesz użyć zawsze, gdy przeciwnik opuści zasięg twojej broni. W ramach tej reakcji wykonaj test Sterowania – możesz najpierw poruszyć się o liczbę metrów równą liczbie sukcesów, a następnie wykonać Atak Okazyjny przeciwko temu przeciwnikowi, jeśli jest w zasięgu twojej broni.

## Poziom 9 – Raz za razem

Za każdy Atak wykonany w tej turze twoje bronie zyskują 2 punkty przebicia Pancerza.

*W Foundry: okno ataku ma pozycję „Raz za razem”: przebicie Pancerza rośnie o 2 za każdy Atak wykonany wcześniej w tej turze. Liczbę możesz poprawić w oknie.*

## Poziom 10 – Lekka Jazda

Gdy dosiadasz Wierzchowca, broń lekka w twoich rękach zadaje 1 dodatkowy punkt obrażeń.
