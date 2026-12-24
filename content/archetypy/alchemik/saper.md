---
typ: typ
nazwa: Saper
archetyp: Alchemik
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 2 – Mina: przy „Rzuć” Petardą wybór „Zostaw Minę na swoim polu”.
  - skrypt: mina
    odPoziomu: 2
  # Poziom 3 – Więcej Prochu: okno rzutu Petardą ma pozycję +2 obrażeń, zaznaczoną po tej reakcji w tej turze.
  - skrypt: wiecejProchu
    odPoziomu: 3
  # Poziom 4 – Pełna Moc: Petardy przebijają 1 punkt Pancerza.
  - skrypt: pelnaMoc
    odPoziomu: 4
  # Poziom 5 – Opóźniony zapłon: przy „Rzuć” Petardą wybór „Rzuć jako Minę”; Miny zadają +2 obrażenia w strefie 1.
  - skrypt: opoznionyZaplon
    odPoziomu: 5
  # Poziom 7 – Zmyłka: pozycja listy akcji to rzut Petardą; trafieni są Zaskoczeni do końca twojej tury.
  - skrypt: zmylka
    odPoziomu: 7
  # Poziom 9 – Bombardowanie: drugie trafienie Petardą w rundzie daje przycisk Powalenia.
  - skrypt: bombardowanie
    odPoziomu: 9
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 8 – Potężny Wybuch: każda strefa Petardy i Miny o 1 m większa (ustalone: docs/DO-DECYZJI.md).
  - statystyka: strefyPetardy
    wartosc: 1
    odPoziomu: 8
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

*W Foundry: gdy przygotowujesz Hukówkę, odejmij połowę jej ceny z sakiewki i zwiększ jej Ilość w panelu Alchemii (zakładka Bitwa). Akcji Pracy ani reagentów nie potrzebujesz.*

## Poziom 2 – Mina

Zawsze gdy dobywasz Petardy, możesz pozostawić ją na polu, na którym się znajdujesz. Każdy kto wejdzie na to pole aktywuje Petardę.

*W Foundry: kliknij „Rzuć” przy Petardzie w panelu Alchemii i wybierz „Zostaw Minę na swoim polu”. Mina zostaje na mapie na polu twojego żetonu, widzą ją wszyscy i nie znika sama. Ubywa jedna sztuka Petardy; dobycie Petardy liczysz sam. Gdy ktoś przesunie żeton na to pole albo przez nie, czat pokazuje kartę z przyciskiem „Wybuch” (widzą go MG i ty). Karty nie ma, gdy żeton schodzi z pola Miny, na którym stał (także twój zaraz po zostawieniu Miny), ani gdy żeton przeniesiono od razu na miejsce, bez drogi (teleportacja). Ten sam przycisk jest przy Minie w panelu „Obszary na mapie” (zakładka Bitwa). Po kliknięciu karta w czacie wypisze, kto stoi w której strefie, z przyciskami „Zadaj” i „Nałóż”, a Mina zniknie. System sam Miny nie odpala.*

## Poziom 3 – Więcej Prochu

> **Więcej Prochu** (reakcja Bojowa)
> W ramach tej reakcji możesz dosypać dodatkową porcję prochu do Petardy bądź do Broni Palnej – do końca tury trafienie tą Petardą bądź bronią zada dodatkowe dwa punkty Obrażeń Fizycznych.

*W Foundry: Więcej Prochu jest na liście reakcji. Gdy potem w tej turze rzucasz Petardą we wskazanego przeciwnika („Rzuć” w panelu Alchemii albo Zmyłka), okno ataku ma zaznaczoną pozycję „Więcej Prochu” (+2 obrażenia). Okno ataku Bronią Palną ma tę samą pozycję, zaznaczoną po Więcej Prochu w tej turze.*

## Poziom 4 – Pełna Moc

Wszystkie twoje petardy przebijają się przez 1 punkt Pancerza przeciwnika.

*W Foundry: karta ataku przy rzucie Petardą we wskazanego przeciwnika liczy przebicie 1 punktu Pancerza. Przyciski „Zadaj” na karcie wybuchu Petardy i Miny też liczą Pancerz celu mniejszy o 1.*

## Poziom 5 – Opóźniony zapłon

Zawsze gdy rzucasz Petardę, możesz zdecydować, czy ma wybuchnąć od razu, czy stać się Miną. Twoje miny zadają dodatkowe 2 punkty obrażeń w 1 zasięgu.

> **Boom!** (reakcja)
> W ramach tej reakcji możesz odpalić jedną z upuszczonych Min.

*W Foundry: po kliknięciu „Rzuć” przy Petardzie okno pyta, czy rzucasz z wybuchem od razu, czy jako Minę. Mina zostaje na mapie tam, gdzie położysz obszar, i nie znika sama. Boom! jest na liście reakcji: wybierasz Minę (gdy masz kilka na scenie), Reakcja ubywa, karta wybuchu pokazuje żetony w strefach z przyciskami „Zadaj” i „Nałóż”, a Mina znika z mapy. Przycisk „Zadaj” w strefie 1 Miny ma już 2 obrażenia więcej.*

## Poziom 6 – Szybkie dosypywanie

Możesz użyć akcji Więcej Prochu w ramach reakcji

*W Foundry: Więcej Prochu jest już na liście reakcji i zużywa Reakcję, bo system nie odróżnia Reakcji Bojowej od innych Reakcji.*

## Poziom 7 – Zmyłka

> **Zmyłka** (akcja Ataku)
> W ramach tej akcji Ataku rzucasz Petardą – wszyscy trafieni nią przeciwnicy są do końca twojej tury traktowani jako Zaskoczeni.

*W Foundry: wskaż przeciwników i kliknij „Zmyłka” na liście akcji. Gdy masz kilka Petard, okno pyta, której użyć. Po trafieniu karta ataku ma przycisk „Nałóż: Zmyłka” z Zaskoczeniem do końca twojej tury. Akcja i jedna sztuka Petardy ubywają same.*

## Poziom 8 – Potężny Wybuch

Twoje petardy i rakiety mają większe pole rażenia.

*W Foundry: każda strefa Petardy i Miny sięga o 1 kratkę dalej. Strefa 1 to pole wybuchu i pola wokół niego, strefa 2 sięga 2 kratki, a strefa 3 sięga 3 kratki od pola wybuchu, więc cały obszar ma 7 × 7 pól zamiast 5 × 5. Okno przed położeniem obszaru pokazuje już większe strefy. Pole rażenia Rac zmieniaj sam.*

## Poziom 9 – Bombardowanie

Przeciwnik zostaje Powalony, jeśli w ciągu rundy dwukrotnie trafisz go Petardami bądź Racami.

*W Foundry: liczą się trafienia Petardą rzuconą we wskazanego przeciwnika, po których kliknięto na karcie „Zadaj obrażenia” (także gdy obrażeń jest 0). Przy drugim takim trafieniu w rundzie karta ma przycisk „Nałóż: Powalenie”. Trafienia Racami i wybuchem w obszarze liczy MG.*

## Poziom 10 – Mistrz Ognia

W każdej turze, gdy dobywasz pierwszej petardy, możesz wykonać jedną darmową akcję Więcej Prochu.

*W Foundry: po kliknięciu Więcej Prochu na liście reakcji okno pyta o koszt. Wybierz „Mistrz Ognia: Darmowa”, gdy właśnie dobyłeś pierwszej petardy w turze; wtedy Więcej Prochu nie zużywa Reakcji. Po pierwszym Więcej Prochu w turze pozycja ma dopisek, że już była.*
