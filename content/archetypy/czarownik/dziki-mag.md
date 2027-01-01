---
typ: typ
nazwa: Dziki Mag
archetyp: Czarownik
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 2 – Przeładowanie Mocą: Ruch +1 m za każdą emocję ze skupioną Mocą.
  - statystyka: ruch
    wartosc: 1
    zaKazde: skupioneEmocje
    odPoziomu: 2
  # Poziom 1 – Pierwsza Emocja: +2 kości do Wyładowania wybranej emocji (pozycja w oknie Wyładowania zaznacza się sama
  # przy Emanacji emocji wybranej w sekcji Dzika Magia).
  - pula: magia
    wartosc: 2
    zawsze: false
    gdy: pierwszaEmocja
    forma: emocje
    grupa: wyladowanie
    odPoziomu: 1
  # Poziom 6 – Sublimacja: +1 kość do Wyładowania za każdy punkt Mocy oczyszczony w tej turze (liczbę wpisuje gracz).
  - pula: magia
    wartosc: 1
    zaKazde: punkt Mocy oczyszczony w tej turze
    forma: emocje
    grupa: wyladowanie
    odPoziomu: 6
  # Poziom 10 – Wulkan Emocji: +2 kości za każdą wyładowywaną emocję, gdy jest ich więcej niż jedna (liczbę wpisuje gracz).
  - pula: magia
    wartosc: 2
    zaKazde: Wyładowywana Emocja (gdy więcej niż jedna)
    forma: emocje
    grupa: wyladowanie
    odPoziomu: 10
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 1 – Pierwsza Emocja: wybór emocji w sekcji Dzika Magia; Skupienie i Wyładowanie tej emocji nie prowokują Ataku Okazyjnego.
  - skrypt: pierwszaEmocja
    odPoziomu: 1
---
## Poziom 1 – Pierwsza Emocja

Każdy Dziki Mag pierwszy raz wyzwala Moc przy pomocy jednej z Emocji. To właśnie na niej buduje dalej zrozumienie swojej mocy. Wybierz jedną z Emocji – otrzymujesz premię 2 kostek do testów Wyładowania Mocy. Skupienia i Wyładowania tej Emocji przychodzą ci naturalnie – nie prowokują Ataków Okazyjnych.

*W Foundry: wybierz emocję w polu „Pierwsza Emocja” w sekcji Dzika Magia panelu Magia. Okno Wyładowania Emanacji tej emocji (także złożonej, w której ta emocja jest składnikiem) ma już zaznaczoną pozycję „Pierwsza Emocja” (+2 kości); przy innej Emanacji zaznacz ją sam, jeśli MG uzna premię za ogólną. Gdy w walce skupiasz albo wyładowujesz tę emocję obok uzbrojonego przeciwnika, karta w czacie pisze, że ta zdolność wyklucza Atak Okazyjny.*

## Poziom 2 – Przeładowanie Mocą

Za każdą Skupioną emocję twój Podstawowy Ruch wydłuża się o 1 metr.

*W Foundry: Ruch na karcie rośnie sam o 1 m za każdą emocję, która ma Moc w sekcji Dzika Magia.*

## Poziom 3 – Dzika Emanacja

Możesz poświęcić 3 Przesycenia, aby raz Wzmocnić wyzwalaną Emanację. Możesz to zrobić wielokrotnie dla jednego Wyzwolenia.

*W Foundry: gdy Wyładowanie da co najmniej 3 Przesycenia, karta w czacie podpowiada, ile razy możesz Wzmocnić Emanację. Zwiększ wtedy pole „Liczba Wzmocnień” przy przycisku „Nałóż” o tyle Wzmocnień, ile chcesz kupić. Wymienione Przesycenia nie powiększają już obszaru, a system liczy go ze wszystkich, więc zmniejsz rozmiar w okienku, które otwiera przycisk „Połóż obszar”.*

## Poziom 4 – Erupcja Mocy

Gdy wykonujesz Rozładowanie, możesz zdecydować się wykonać Erupcję Mocy – gdy Rozładowujesz Moc w ten sposób, efekt Rozładowania dotyka wszystkich postaci w odległości metra od ciebie.

*W Foundry: kliknij „Rozładowanie” jak zwykle. Przed kliknięciem wskaż klawiszem T wszystkie postacie w odległości metra od ciebie: karta w czacie będzie miała przycisk „Nałóż” dla każdej z nich. Przy Gniewie „Połóż obszar” zaznacza jedno pole, więc do Erupcji wpisz w okienku promień 1 m i połóż obszar na swoim polu. Przy Radości przesuńcie żetony sami.*

## Poziom 5 – Pełne Wyładowanie

Od tej pory możesz w ramach jednej akcji Wyładowania wyzwolić wszystkie zebrane Emocje. Aby poznać trudność akcji Pełnego Wyładowania zsumuj poziomy wszystkich wyzwalanych Emanacji. Jeśli się powiedzie, wyzwalasz wszystkie zaplanowane Emanacje w wybranej przez siebie kolejności; jeśli nie, następuje Wybuch Mocy dla każdej z zaplanowanych Emocji. Przesycenia dotyczą wszystkich Emanacji.

Za pomocą tej zdolności możesz wyzwolić tylko Podstawowe Emocje (Gniew, Smutek, Strach i Radość).

*W Foundry: system tego nie liczy, bo Wyładowanie wyzwala jedną Emanację. Rzuć raz przyciskiem „Wyładowanie” i w oknie wpisz Trudność równą sumie poziomów wszystkich Emanacji. Po udanym rzucie pozostałe Emanacje nałóż z MG ręcznie i wyzeruj Moc ich emocji w sekcji Dzika Magia. Przy porażce system zrywa zaklęcie, a karta Zerwania ma przycisk Wybuchu Mocy dla każdej skupionej emocji.*

## Poziom 6 – Sublimacja

Jeśli użyłeś Oczyszczenia, za każdy punkt oczyszczonej Mocy dostajesz premię jednej kostki do następnej akcji Wyzwolenia w tej turze.

*W Foundry: w oknie Wyładowania jest pozycja „Sublimacja” z polem liczby. Wpisz, ile punktów Mocy oczyściłeś w tej turze, a system doda tyle kości.*

## Poziom 7 – Płynne Przeniesienie

Doskonale panujesz nad swoimi emocjami. Gdy Wyładowujesz tylko jedną Podstawową Emocję, możesz w trakcie akcji Wyładowania zmienić Moc Skupionej Emocji na dowolną inną Podstawową Emocję.

*W Foundry: system tego nie liczy. Przed kliknięciem „Wyładowanie” przenieś Moc w sekcji Dzika Magia: wyzeruj pole tej emocji i wpisz tę samą liczbę przy nowej emocji. Wtedy okno podpowie Emanacje nowej emocji.*

## Poziom 8 – Potężna Erupcja

Od tej pory możesz wykonać Potężną Erupcję emocji, która wyzwala efekt wyładowanej Emocji na wszystkich polach w odległości 2 metrów od Ciebie.

*W Foundry: kliknij „Rozładowanie” jak zwykle. Przed kliknięciem wskaż klawiszem T wszystkie postacie w odległości 2 metrów od ciebie: karta w czacie będzie miała przycisk „Nałóż” dla każdej z nich. Przy Gniewie „Połóż obszar” zaznacza jedno pole, więc do Potężnej Erupcji wpisz w okienku promień 2 m i połóż obszar na swoim polu. Przy Radości przesuńcie żetony sami.*

## Poziom 9 – Szybkie Oczyszczenie

Przed rozpoczęciem Skupiania Mocy możesz wykonać Oczyszczenie w ramach reakcji.

*W Foundry: kliknij „Oczyszczenie” w sekcji Dzika Magia albo na liście reakcji przed Skupieniem. System zużyje Reakcję.*

## Poziom 10 – Wulkan Emocji

Zawsze gdy Wyładowujesz więcej niż jedną Emocję, dodaj 2 kostki do testu Inkantacji za każdą Wyładowywaną Emocję.

*W Foundry: w oknie Wyładowania jest pozycja „Wulkan Emocji” z polem liczby. Gdy wyładowujesz więcej niż jedną emocję, wpisz ich liczbę, a system doda 2 kości za każdą.*
