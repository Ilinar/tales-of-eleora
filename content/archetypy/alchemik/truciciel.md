---
typ: typ
nazwa: Truciciel
archetyp: Alchemik
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 6 – Szybkie: darmowe Do Krwiobiegu przy Reakcji Bojowej (do wyboru przy użyciu).
  - ulga: zdolnosc
    nazwa: Do Krwiobiegu
    koszt: darmowa
    zawsze: false
    opis: Gdy używasz Reakcji Bojowej.
    odPoziomu: 6
  # Poziom 9 – Odruch: pierwsze Do Krwiobiegu w turze darmowe.
  - ulga: zdolnosc
    nazwa: Do Krwiobiegu
    koszt: darmowa
    okres: tura
    odPoziomu: 9
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 5 – Nacięcie: atak na sąsiadujących przeciwników w zasięgu, na których masz Celowanie.
  - skrypt: naciecie
    odPoziomu: 5
---
## Poziom 1 – Ukłucie

Za każde dwa znaczniki Celowania na przeciwniku możesz zaaplikować dodatkową dawkę trucizny, gdy go trafiasz.

## Poziom 2 – Szybkie Trucie

Gdy używasz reakcji Zawsze pod ręką, możesz nałożyć Truciznę na dobytą broń.

## Poziom 3 – Do Krwiobiegu

> **Do Krwiobiegu** (reakcja)
> W ramach tej reakcji możesz przygotować atak, który wprowadzi truciznę wprost do krwiobiegu przeciwnika. Następny atak w tej turze, który aktywuje Truciznę zada 2 dodatkowe punkty Zatrucia.

## Poziom 4 – Ostrożne Zatruwanie

Zawsze gdy nakładasz Truciznę na swoją broń, jesteś traktowany tak, jakbyś wykonał Analizę.

## Poziom 5 – Nacięcie

> **Nacięcie** (akcja Ataku)
> W ramach tego ataku możesz zaatakować wszystkich przeciwników w zasięgu twojej broni, na których masz znacznik Celowania; przeciwnicy ci muszą ze sobą sąsiadować. Wykonaj test Ataku na każdego z przeciwników. Każdy trafiony otrzymuje obrażenia od broni, Przebicia w tym teście traktuj jako dodatkowe obrażenia.

*W Foundry: wskaż przeciwników w zasięgu broni, na których masz znacznik Celowania, i kliknij „Nacięcie” na liście akcji. System wykonuje jeden test Ataku i porównuje go z Obroną każdego celu, a Przebicia zwiększają obrażenia. Gdy MG chce osobnych testów, wykonaj Nacięcie osobno na każdego przeciwnika i oddaj nadmiarowe Akcje na karcie postaci. Okno ataku ostrzega o celu bez twojego Celowania, o celu, który nie stoi obok innego celu, i o celu poza zasięgiem. Gdy żetony stoją na mapie, wymienia też przeciwników z twoim Celowaniem w zasięgu, których nie wskazałeś.*

## Poziom 6 – Szybkie

Zawsze gdy używasz Reakcji Bojowej, możesz wykonać darmowe Do Krwiobiegu.

*W Foundry: po kliknięciu Do Krwiobiegu na liście reakcji okno pyta o koszt. Wybierz „Szybkie: Darmowa”, gdy właśnie użyłeś Reakcji Bojowej; wtedy Do Krwiobiegu nie zużywa Reakcji.*

## Poziom 7 – Przestudiowany efekt

Doskonale wiesz, jak wykorzystać efekt, który wywoła twoja trucizna – zawsze gdy twój atak aplikuje truciznę, możesz położyć jeden znacznik Celowania na celu za każdą zaaplikowaną dawkę.

## Poziom 8 – Wstrząs

Gdy w jednej turze przeciwnik zostanie dotknięty dwiema różnymi użytymi przez ciebie Truciznami, natychmiast otrzymuje 3 punkty obrażeń Ogłuszających.

## Poziom 9 – Odruch

Pierwsza reakcja Do Krwiobiegu w każdej turze jest darmowa.

*W Foundry: pierwsze Do Krwiobiegu w turze nie zużywa Reakcji. Gdy masz też Szybkie, okno kosztu ma „Odruch: Darmowa” zaznaczone przy pierwszym użyciu w turze.*

## Poziom 10 – Mistrz Trucia

Zawsze gdy aktywujesz truciznę, zużywasz o jedną dawkę mniej, niż powinieneś.
