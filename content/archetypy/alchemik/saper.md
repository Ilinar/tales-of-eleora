---
typ: typ
nazwa: Saper
archetyp: Alchemik
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 3 – Więcej Prochu: okno rzutu Petardą ma pozycję +2 obrażeń, zaznaczoną po tej reakcji w tej turze.
  - skrypt: wiecejProchu
    odPoziomu: 3
  # Poziom 4 – Pełna Moc: Petardy przebijają 1 punkt Pancerza.
  - skrypt: pelnaMoc
    odPoziomu: 4
  # Poziom 7 – Zmyłka: pozycja listy akcji to rzut Petardą; trafieni są Zaskoczeni do końca twojej tury.
  - skrypt: zmylka
    odPoziomu: 7
  # Poziom 9 – Bombardowanie: drugie trafienie Petardą w rundzie daje przycisk Powalenia.
  - skrypt: bombardowanie
    odPoziomu: 9
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 10 – Mistrz Ognia: darmowe Więcej Prochu, gdy dobywasz pierwszej petardy w turze (do wyboru przy użyciu).
  - ulga: zdolnosc
    nazwa: Więcej Prochu
    koszt: darmowa
    okres: tura
    zawsze: false
    opis: Gdy dobywasz pierwszej petardy w turze.
    odPoziomu: 10
---
## Poziom 1 – Hukówka

Nie musisz poświęcać akcji Pracy, aby wykonać Hukówkę – nie potrzebujesz odpowiednich reagentów, za to musisz zapłacić połowę jej wartości.

*W Foundry: okien czasu wolnego system jeszcze nie prowadzi. Gdy przygotowujesz Hukówkę, odejmij połowę jej ceny z sakiewki i zwiększ jej Ilość w panelu Alchemii (zakładka Bitwa). Akcji Pracy ani reagentów nie potrzebujesz.*

## Poziom 2 – Mina

Zawsze gdy dobywasz Petardy, możesz pozostawić ją na polu, na którym się znajdujesz. Każdy kto wejdzie na to pole aktywuje Petardę.

## Poziom 3 – Więcej Prochu

> **Więcej Prochu** (reakcja Bojowa)
> W ramach tej reakcji możesz dosypać dodatkową porcję prochu do Petardy bądź do Broni Palnej – do końca tury trafienie tą Petardą bądź bronią zada dodatkowe dwa punkty Obrażeń Fizycznych.

*W Foundry: Więcej Prochu jest na liście reakcji. Gdy potem w tej turze rzucasz Petardą we wskazanego przeciwnika („Rzuć” w panelu Alchemii albo Zmyłka), okno ataku ma zaznaczoną pozycję „Więcej Prochu” (+2 obrażenia). Przy Broni Palnej dolicz te 2 obrażenia sam, np. pozycją w oknie ataku.*

## Poziom 4 – Pełna Moc

Wszystkie twoje petardy przebijają się przez 1 punkt Pancerza przeciwnika.

*W Foundry: karta ataku przy rzucie Petardą we wskazanego przeciwnika liczy przebicie 1 punktu Pancerza. Obrażenia ze stref wybuchu zadaj ręcznie i odejmij od nich Pancerz mniejszy o 1.*

## Poziom 5 – Opóźniony zapłon

Zawsze gdy rzucasz Petardę, możesz zdecydować, czy ma wybuchnąć od razu, czy stać się Miną. Twoje miny zadają dodatkowe 2 punkty obrażeń w 1 zasięgu.

> **Boom! (reakcja)**
> W ramach tej reakcji możesz odpalić jedną z upuszczonych Min.

## Poziom 6 – Szybkie dosypywanie

Możesz użyć akcji Więcej Prochu w ramach reakcji

*W Foundry: Więcej Prochu jest już na liście reakcji i zużywa Reakcję, bo system nie odróżnia Reakcji Bojowej od innych Reakcji.*

## Poziom 7 – Zmyłka

> **Zmyłka (akcja Ataku)**
> W ramach tej akcji Ataku rzucasz Petardą – wszyscy trafieni nią przeciwnicy są do końca twojej tury traktowani jako Zaskoczeni.

*W Foundry: wskaż przeciwników i kliknij „Zmyłka” na liście akcji. Gdy masz kilka Petard, okno pyta, której użyć. Po trafieniu karta ataku ma przycisk „Nałóż: Zmyłka” z Zaskoczeniem do końca twojej tury. Akcja i jedna sztuka Petardy ubywają same.*

## Poziom 8 – Potężny Wybuch

Twoje petardy i rakiety mają większe pole rażenia.

## Poziom 9 – Bombardowanie

Przeciwnik zostaje Powalony, jeśli w ciągu rundy dwukrotnie trafisz go Petardami bądź Racami.

*W Foundry: liczą się trafienia Petardą rzuconą we wskazanego przeciwnika, po których kliknięto na karcie „Zadaj obrażenia” (także gdy obrażeń jest 0). Przy drugim takim trafieniu w rundzie karta ma przycisk „Nałóż: Powalenie”. Trafienia Racami i wybuchem w obszarze liczy MG.*

## Poziom 10 – Mistrz Ognia

W każdej turze, gdy dobywasz pierwszej petardy, możesz wykonać jedną darmową akcję Więcej Prochu.

*W Foundry: po kliknięciu Więcej Prochu na liście reakcji okno pyta o koszt. Wybierz „Mistrz Ognia: Darmowa”, gdy właśnie dobyłeś pierwszej petardy w turze; wtedy Więcej Prochu nie zużywa Reakcji. Po pierwszym Więcej Prochu w turze pozycja ma dopisek, że już była.*
