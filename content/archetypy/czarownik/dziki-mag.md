---
typ: typ
nazwa: Dziki Mag
archetyp: Czarownik
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 1 – Pierwsza Emocja: +2 kości do Wyładowania wybranej emocji (pozycja do zaznaczenia w oknie Wyładowania).
  - pula: magia
    wartosc: 2
    zawsze: false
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
---
## Poziom 1 – Pierwsza Emocja

Każdy Dziki Mag pierwszy raz wyzwala Moc przy pomocy jednej z Emocji. To właśnie na niej buduje dalej zrozumienie swojej mocy. Wybierz jedną z Emocji – otrzymujesz premię 2 kostek do testów Wyładowania Mocy. Skupienia i Wyładowania tej Emocji przychodzą ci naturalnie – nie prowokują Ataków Okazyjnych.

*W Foundry: wybraną emocję zapisz w opisie zdolności. W oknie Wyładowania jest pozycja „Pierwsza Emocja” (+2 kości): zaznacz ją, gdy wyładowujesz Emanację tej emocji. System nie liczy Ataków Okazyjnych za Inkantację, więc przypomnij o tej zdolności MG.*

## Poziom 2 – Przeładowanie Mocą

Za każdą Skupioną emocję twój Podstawowy Ruch wydłuża się o 1 metr.

*W Foundry: system tego nie liczy. Policz sam emocje, które mają Moc w sekcji Dzika Magia, i przesuń żeton o tyle metrów dalej.*

## Poziom 3 – Dzika Emanacja

Możesz poświęcić 3 Przesycenia, aby raz Wzmocnić wyzwalaną Emanację. Możesz to zrobić wielokrotnie dla jednego Wyzwolenia.

*W Foundry: gdy Wyładowanie da co najmniej 3 Przesycenia, karta w czacie podpowiada, ile razy możesz Wzmocnić Emanację. Zwiększ wtedy pole „Ile razy” przy przycisku „Nałóż” o tyle Wzmocnień, ile chcesz kupić.*

## Poziom 4 – Erupcja Mocy

Gdy wykonujesz Rozładowanie, możesz zdecydować się wykonać Erupcję Mocy – gdy Rozładowujesz Moc w ten sposób, efekt Rozładowania dotyka wszystkich postaci w odległości metra od ciebie.

*W Foundry: kliknij „Rozładowanie” jak zwykle. Karta w czacie poda skutek dla jednej postaci, a ty zastosuj go do każdej postaci w odległości metra od ciebie.*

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

*W Foundry: kliknij „Rozładowanie” jak zwykle. Karta w czacie poda skutek dla jednej postaci, a ty zastosuj go do każdej postaci w odległości 2 metrów od ciebie.*

## Poziom 9 – Szybkie Oczyszczenie

Przed rozpoczęciem Skupiania Mocy możesz wykonać Oczyszczenie w ramach reakcji.

*W Foundry: kliknij „Oczyszczenie” w sekcji Dzika Magia albo na liście reakcji przed Skupieniem. System zużyje Reakcję.*

## Poziom 10 – Wulkan Emocji

Zawsze gdy Wyładowujesz więcej niż jedną Emocję, dodaj 2 kostki do testu Inkantacji za każdą Wyładowywaną Emocję.

*W Foundry: w oknie Wyładowania jest pozycja „Wulkan Emocji” z polem liczby. Gdy wyładowujesz więcej niż jedną emocję, wpisz ich liczbę, a system doda 2 kości za każdą.*
