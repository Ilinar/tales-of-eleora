---
typ: typ
nazwa: Zabójca
archetyp: Łotr
# Efekty zdolności (odPoziomu: poziom zdolności).
efekty:
  # Poziom 1 – Wybrana Ofiara: atak na Zaskoczonego zużywa tylko ostatni znacznik Celowania (pozycja okna ataku,
  # zaznaczona sama przy Zaskoczonym celu).
  - celowanie: jedenZnacznik
    zawsze: false
    gdy: celZaskoczony
    odPoziomu: 1
  # Poziom 3 – Zabójstwo: +1 obrażenie za każdy poziom Celowania na celu.
  - celowanie: obrazenia
    wartosc: 1
    odPoziomu: 3
  # Poziom 5 – Ruchome Cienie: darmowy Atak po Wyjściu z cienia (przycisk wśród darmowych działań).
  - darmowe: atak
    opis: Po Wyjściu z cienia, na przeciwnika w zasięgu twojej broni.
    odPoziomu: 5
  # Poziom 5 – Ruchome Cienie: reakcja Wyjścia z cienia po położeniu trzeciego znacznika Celowania (przycisk podświetlony,
  # gdy masz na którymś przeciwniku 3 znaczniki).
  - reakcja: Wyjście z cienia (Ruchome Cienie)
    opis: Gdy położysz trzeci znacznik Celowania na przeciwniku. Przesuń żeton sam.
    gdy: przeciwnikZTrzemaCelowaniami
    odPoziomu: 5
  # Poziom 6 – Głębokie Rany: Krwawienie po trafieniu atakiem z Zaskoczenia (zaznacza się samo przy Zaskoczonym celu).
  - stan: krwawienie
    zawsze: false
    gdy: celZaskoczony
    odPoziomu: 6
  # Poziom 8 – Mordercza Celność: przebicie Pancerza +1 i Odporność celu −1 za każdy poziom Celowania (jedna pozycja okna ataku).
  - celowanie: penetracja
    wartosc: 1
    odPoziomu: 8
  - celowanie: odpornosc
    wartosc: 1
    odPoziomu: 8
# Efekty nakładane poziomów.
czasowy:
  # Poziom 4 – Wyczucie Momentu: znacznik Odsłonięcia na przeciwniku, który cię nie trafił.
  - odPoziomu: 4
    nazwa: Wyczucie Momentu
    tury: 0
    stany:
      - stan: odsloniecie
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 4 – Wyczucie Momentu: atak, który cię chybił, daje w czacie przycisk „Nałóż” na atakującego.
  - skrypt: poChybieniu
    odPoziomu: 4
  # Poziom 10 – Niewyczuwalna obecność: przeciwnik bez Intuicji w Obronie przed twoim atakiem z Zaskoczenia.
  - skrypt: niewyczuwalnaObecnosc
    odPoziomu: 10
  # Poziom 7 – Cieniste przygotowanie: przeciwnik traci przytomność od twojego ataku, to liczy się jak Przygotowanie.
  - skrypt: cienistePrzygotowanie
    odPoziomu: 7
  # Poziom 9 – Zmysł Zabójcy: po nokaucie od twojego ataku czat ma przycisk „Celowanie na wszystkich” (wrogie żetony sceny).
  - skrypt: zmyslZabojcy
    odPoziomu: 9
---
## Poziom 1 – Wybrana Ofiara

Twoje ataki na Zaskoczonych przeciwników konsumują tylko jeden (ostatni nałożony) znacznik Celowania, otrzymując premię za wszystkie, które na nich są.

*W Foundry: gdy atakujesz przeciwnika, na którym masz co najmniej 2 znaczniki Celowania, okno ataku ma pozycję „Wybrana Ofiara”. Premia liczy się za wszystkie znaczniki, a po ataku z zaznaczoną pozycją znika tylko jeden. Przy przeciwniku Zaskoczonym albo Rozproszonym pozycja jest zaznaczona sama; gdy system nie wie, że cel jest Zaskoczony, zaznacz ją sam.*

## Poziom 2 – Wyjście z cienia

> **Wyjście z cienia **(reakcja)
> W reakcji na rozpoczęcie walki lub gdy twój przeciwnik straci przytomność w wyniku twojego Ataku, możesz wykonać akcję Ruchu w ramach reakcji.

*W Foundry: przycisk „Wyjście z cienia” na liście reakcji zużywa Reakcję i ogłasza ruch w czacie. Przesuń żeton sam.*

## Poziom 3 – Zabójstwo

Zadajesz dodatkowy punkt obrażeń za każdy poziom Celowania na przeciwniku.

*W Foundry: gdy masz znaczniki Celowania na celu, okno ataku ma pozycję „Zabójstwo”: 1 obrażenie więcej za każdy z nich.*

## Poziom 4 – Wyczucie Momentu

Zawsze gdy przeciwnik cię nie trafi, możesz położyć na nim znacznik Odsłonięcia.

*W Foundry: gdy atak z karty w czacie cię chybi, czat pokazuje wiadomość z przyciskiem „Nałóż”: atakujący dostaje stan Odsłonięcie, który zostaje, dopóki ktoś go nie zdejmie. Gdy Kość Heroizmu odwróci wynik na trafienie, przycisk znika.*

## Poziom 5 – Ruchome Cienie

Możesz wykonać darmowy Atak na przeciwnika w zasięgu twojej broni, zawsze po wykonaniu Wyjścia z Cienia.

Zawsze gdy położysz trzeci znacznik Celowania na przeciwniku, możesz wykonać reakcję Wyjścia z Cienia.

*W Foundry: po Wyjściu z cienia użyj przycisku „Ruchome Cienie” wśród darmowych działań: otwiera okno ataku, które nie zużywa Akcji. Po trzecim znaczniku Celowania na przeciwniku użyj przycisku „Wyjście z cienia (Ruchome Cienie)” na liście reakcji: w walce jest podświetlony, gdy masz na którymś przeciwniku 3 znaczniki Celowania, a bez nich użycie tylko ostrzega. Tego, czy darmowy Atak idzie po Wyjściu z cienia, system nie sprawdza.*

## Poziom 6 – Głębokie Rany

Twoje Ataki z Zaskoczenia wywołują Krwawienie.

*W Foundry: okno ataku ma pozycję „Głębokie Rany”. Zaznacza się sama, gdy cel jest Zaskoczony albo Rozproszony albo gdy na mapie atakujesz wręcz z flanki (Cios w Plecy); w innym ataku z Zaskoczenia zaznacz ją sam. Po trafieniu karta ataku ma przycisk „Nałóż: Krwawienie”.*

## Poziom 7 – Cieniste przygotowanie

Zawsze gdy przeciwnik traci przytomność w wyniku twojego ataku, jesteś traktowany tak, jakbyś wykonał Przygotowanie.

*W Foundry: gdy przeciwnik straci przytomność od obrażeń zadanych przyciskiem z karty twojego ataku, czat pisze, że jesteś traktowany tak, jakbyś wykonał Przygotowanie, a zdolności „po Przygotowaniu” działają same.*

## Poziom 8 – Mordercza Celność

Twoje znaczniki Celowania pozwalają ci zredukować 1 punkt Pancerza i Odporności. Jeśli używasz Precyzji, wynikające z niej bonusy sumują się z tą zdolnością.

*W Foundry: gdy masz znaczniki Celowania na celu, okno ataku ma pozycję „Mordercza Celność”: za każdy z nich przebicie Pancerza jest większe o 1, a Odporność celu mniejsza o 1. Karta ataku sama liczy obrażenia z tymi zmianami.*

## Poziom 9 – Zmysł Zabójcy

Gdy po twoim ataku przeciwnik straci przytomność, możesz natychmiast położyć znacznik Celowania na wszystkich przeciwnikach w zasięgu wzroku.

*W Foundry: gdy przeciwnik straci przytomność od obrażeń zadanych z karty twojego ataku, czat pokazuje przycisk „Celowanie na wszystkich”. Przycisk kładzie jeden znacznik Celowania na każdym wrogim żetonie sceny, bez zużycia Akcji. Zasięgu wzroku system nie sprawdza, więc znaczniki na przeciwnikach, których nie widzisz, zdejmij na karcie postaci.*

## Poziom 10 – Niewyczuwalna obecność

Gdy atakujesz z Zaskoczenia, przeciwnik traci bonus do Obrony wynikający z Intuicji.

*W Foundry: gdy przeciwnik broni się przyciskiem z twojej karty ataku, jego okno obrony ma pozycję „Niewyczuwalna obecność (twoje imię)”, która odejmuje jego Intuicję. Jest zaznaczona, gdy przeciwnik jest Zaskoczony; gdy system o tym nie wie, przeciwnik zaznacza ją sam.*
