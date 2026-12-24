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
  # Poziom 7 – Przestudiowany efekt: znacznik Celowania bez Akcji za każdą zaaplikowaną dawkę trucizny.
  - darmowe: celowanie
    opis: Za każdą dawkę trucizny, którą zaaplikował twój atak.
    odPoziomu: 7
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 5 – Nacięcie: atak na sąsiadujących przeciwników w zasięgu, na których masz Celowanie.
  - skrypt: naciecie
    odPoziomu: 5
  # Poziom 1 – Ukłucie: trafienie aktywuje 1 dawkę trucizny więcej za każde 2 znaczniki Celowania na celu.
  - skrypt: uklucie
    odPoziomu: 1
  # Poziom 3 – Do Krwiobiegu: pierwszy atak z trucizną po tej reakcji w turze zadaje 2 Zatrucia więcej (pozycja okna ataku).
  - skrypt: doKrwiobiegu
    odPoziomu: 3
  # Poziom 8 – Wstrząs: druga inna trucizna na tym samym celu w turze daje przycisk 3 obrażeń Obuchowych.
  - skrypt: wstrzas
    odPoziomu: 8
  # Poziom 10 – Mistrz Trucia: aktywacja trucizny zużywa o 1 dawkę mniej.
  - skrypt: mistrzTrucia
    odPoziomu: 10
---
## Poziom 1 – Ukłucie

Za każde dwa znaczniki Celowania na przeciwniku możesz zaaplikować dodatkową dawkę trucizny, gdy go trafiasz.

*W Foundry: okno ataku bronią z trucizną ma pozycję tej trucizny. Za każde 2 twoje znaczniki Celowania na przeciwniku pozycja aktywuje jedną dawkę więcej, a „Nałóż” trucizny na karcie ataku zużywa tyle dawek z broni.*

## Poziom 2 – Szybkie Trucie

Gdy używasz reakcji Zawsze pod ręką, możesz nałożyć Truciznę na dobytą broń.

*W Foundry: kliknij „Zawsze pod ręką” na liście reakcji i wybierz truciznę. Okno zapyta, na którą broń ją nałożyć i ile dawek. Postać zużywa Reakcję, a Ilość trucizny spada o 1.*

## Poziom 3 – Do Krwiobiegu

> **Do Krwiobiegu** (reakcja)
> W ramach tej reakcji możesz przygotować atak, który wprowadzi truciznę wprost do krwiobiegu przeciwnika. Następny atak w tej turze, który aktywuje Truciznę zada 2 dodatkowe punkty Zatrucia.

*W Foundry: przycisk „Do Krwiobiegu” na liście reakcji zużywa Reakcję i pisze w czacie. Następny atak w tej turze bronią z trucizną ma pozycję „Do Krwiobiegu” zaznaczoną od razu, a „Nałóż” trucizny na karcie ataku dolicza celowi 2 punkty Zatrucia. System liczy to tylko w walce, z przebiegu tury.*

## Poziom 4 – Ostrożne Zatruwanie

Zawsze gdy nakładasz Truciznę na swoją broń, jesteś traktowany tak, jakbyś wykonał Analizę.

*W Foundry: po nałożeniu Trucizny na broń pokaż na czacie zdolność Analiza (ikona przy niej w zakładce Archetyp). System liczy to jako Analizę, więc działają też zdolności po Analizie, np. Ofensywna Analiza.*

## Poziom 5 – Nacięcie

> **Nacięcie** (akcja Ataku)
> W ramach tego ataku możesz zaatakować wszystkich przeciwników w zasięgu twojej broni, na których masz znacznik Celowania; przeciwnicy ci muszą ze sobą sąsiadować. Wykonaj test Ataku na każdego z przeciwników. Każdy trafiony otrzymuje obrażenia od broni, Przebicia w tym teście traktuj jako dodatkowe obrażenia.

*W Foundry: wskaż przeciwników w zasięgu broni, na których masz znacznik Celowania, i kliknij „Nacięcie” na liście akcji. Pozycje okna ataku wybierasz raz, a system wykonuje osobny test Ataku na każdego przeciwnika i daje każdemu osobną kartę ataku. Każdy test liczy Celowanie na tym przeciwniku, a Celowanie schodzi ze wszystkich zaatakowanych. Nacięcie zużywa jedną Akcję. Okno ataku ostrzega o celu bez twojego Celowania, o celu, który nie stoi obok innego celu, i o celu poza zasięgiem. Gdy żetony stoją na mapie, wymienia też przeciwników z twoim Celowaniem w zasięgu, których nie wskazałeś.*

## Poziom 6 – Szybkie

Zawsze gdy używasz Reakcji Bojowej, możesz wykonać darmowe Do Krwiobiegu.

*W Foundry: po kliknięciu Do Krwiobiegu na liście reakcji okno pyta o koszt. Wybierz „Szybkie: Darmowa”, gdy właśnie użyłeś Reakcji Bojowej; wtedy Do Krwiobiegu nie zużywa Reakcji.*

## Poziom 7 – Przestudiowany efekt

Doskonale wiesz, jak wykorzystać efekt, który wywoła twoja trucizna – zawsze gdy twój atak aplikuje truciznę, możesz położyć jeden znacznik Celowania na celu za każdą zaaplikowaną dawkę.

*W Foundry: wśród darmowych działań w zakładce Bitwa jest przycisk „Przestudiowany efekt”. Wskaż cel (klawisz T nad jego żetonem) i kliknij przycisk raz za każdą dawkę trucizny, którą zaaplikował atak: każde kliknięcie kładzie znacznik Celowania bez zużycia Akcji.*

## Poziom 8 – Wstrząs

Gdy w jednej turze przeciwnik zostanie dotknięty dwiema różnymi użytymi przez ciebie Truciznami, natychmiast otrzymuje 3 punkty obrażeń Ogłuszających.

*W Foundry: gdy przeciwnik dostał już w tej turze jedną twoją Truciznę, a trafiasz go bronią z inną, karta ataku ma drugi przycisk „Nałóż” z 3 obrażeniami Obuchowymi, czyli Ogłuszającymi. Odporność celu je zmniejsza. System liczy to tylko w walce, z przebiegu tury.*

## Poziom 9 – Odruch

Pierwsza reakcja Do Krwiobiegu w każdej turze jest darmowa.

*W Foundry: pierwsze Do Krwiobiegu w turze nie zużywa Reakcji. Gdy masz też Szybkie, okno kosztu ma „Odruch: Darmowa” zaznaczone przy pierwszym użyciu w turze.*

## Poziom 10 – Mistrz Trucia

Zawsze gdy aktywujesz truciznę, zużywasz o jedną dawkę mniej, niż powinieneś.

*W Foundry: „Nałóż” trucizny na karcie ataku zdejmuje z broni o jedną dawkę mniej, niż aktywował atak. Gdy atak aktywuje jedną dawkę, broń jej nie traci.*
