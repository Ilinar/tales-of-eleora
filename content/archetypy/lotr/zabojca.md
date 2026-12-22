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
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 10 – Niewyczuwalna obecność: przeciwnik bez Intuicji w Obronie przed twoim atakiem z Zaskoczenia.
  - skrypt: niewyczuwalnaObecnosc
    odPoziomu: 10
  # Poziom 7 – Cieniste przygotowanie: przeciwnik traci przytomność od twojego ataku, to liczy się jak Przygotowanie.
  - skrypt: cienistePrzygotowanie
    odPoziomu: 7
---
## Poziom 1 – Wybrana Ofiara

Twoje ataki na Zaskoczonych przeciwników konsumują tylko jeden (ostatni nałożony) znacznik Celowania, otrzymując premię za wszystkie, które na nich są.

*W Foundry: gdy atakujesz przeciwnika, na którym masz co najmniej 2 znaczniki Celowania, okno ataku ma pozycję „Wybrana Ofiara”. Premia liczy się za wszystkie znaczniki, a po ataku z zaznaczoną pozycją znika tylko jeden. Przy przeciwniku Zaskoczonym albo Rozproszonym pozycja jest zaznaczona sama; gdy system nie wie, że cel jest Zaskoczony, zaznacz ją sam.*

## Poziom 2 – Wyjście z cienia

> **Wyjście z cienia **(reakcja)
> W reakcji na rozpoczęcie walki lub gdy twój przeciwnik straci przytomność w wyniku twojego Ataku, możesz wykonać akcję Ruchu w ramach reakcji.

## Poziom 3 – Zabójstwo

Zadajesz dodatkowy punkt obrażeń za każdy poziom Celowania na przeciwniku.

## Poziom 4 – Wyczucie Momentu

Zawsze gdy przeciwnik cię nie trafi, możesz położyć na nim znacznik Odsłonięcia.

## Poziom 5 – Ruchome Cienie

Możesz wykonać darmowy Atak na przeciwnika w zasięgu twojej broni, zawsze po wykonaniu Wyjścia z Cienia.

Zawsze gdy położysz trzeci znacznik Celowania na przeciwniku, możesz wykonać reakcję Wyjścia z Cienia.

## Poziom 6 – Głębokie Rany

Twoje Ataki z Zaskoczenia wywołują Krwawienie.

## Poziom 7 – Cieniste przygotowanie

Zawsze gdy przeciwnik traci przytomność w wyniku twojego ataku, jesteś traktowany tak, jakbyś wykonał Przygotowanie.

*W Foundry: gdy przeciwnik straci przytomność od obrażeń zadanych przyciskiem z karty twojego ataku, czat pisze, że jesteś traktowany tak, jakbyś wykonał Przygotowanie, a zdolności „po Przygotowaniu” działają same.*

## Poziom 8 – Mordercza Celność

Twoje znaczniki Celowania pozwalają ci zredukować 1 punkt Pancerza i Odporności. Jeśli używasz Precyzji, wynikające z niej bonusy sumują się z tą zdolnością.

## Poziom 9 – Zmysł Zabójcy

Gdy po twoim ataku przeciwnik straci przytomność, możesz natychmiast położyć znacznik Celowania na wszystkich przeciwnikach w zasięgu wzroku.

## Poziom 10 – Niewyczuwalna obecność

Gdy atakujesz z Zaskoczenia, przeciwnik traci bonus do Obrony wynikający z Intuicji.

*W Foundry: gdy przeciwnik broni się przyciskiem z twojej karty ataku, jego okno obrony ma pozycję „Niewyczuwalna obecność (twoje imię)”, która odejmuje jego Intuicję. Jest zaznaczona, gdy przeciwnik jest Zaskoczony; gdy system o tym nie wie, przeciwnik zaznacza ją sam.*
