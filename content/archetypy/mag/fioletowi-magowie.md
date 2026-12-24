---
typ: typ
nazwa: Fioletowi Magowie
archetyp: Mag
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 10 – Mag Bojowy: +2 kości do Inkantacji za każdy Atak z twojej poprzedniej tury (liczbę wpisuje gracz).
  - pula: magia
    wartosc: 2
    zaKazde: Atak w twojej poprzedniej turze
    odPoziomu: 10
# Przedmioty z kompendium dodawane raz, gdy postać osiągnie poziom.
przedmioty:
  # Poziom 1 – Formuła Zaklinająca z kompendium Arkana.
  - przedmioty: [Formuła Zaklinająca]
    odPoziomu: 1
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 7 – Taktyka Magiczna: drugie wyzwolenie zaklęcia w turze to Przygotowanie (wpis w czacie).
  - skrypt: taktykaMagiczna
    odPoziomu: 7
---
Fioletowi Magowie, zwani też zaklinaczami.

## Poziom 1 – Formuła Zaklinająca

Formuła Zaklinająca została stworzona z myślą o maksymalnie skutecznym wykorzystaniu alokacji na broń lub na dotyk. Magowie z niej korzystający porzucają Projekcję, używając zamiast niej własnej dłoni lub broni. Efektem używania tej formuły jest punktowe wyzwolenie zaklęcia w miejscu trafienia bronią lub gołą dłonią. W ramach tej Formuły możesz dodać Wolne Słowa w odpowiednich dla nich miejscach i słowa Żywiołu przed alokacją.

> **Intencja** > **Alokacja Na Dłoń**

*W Foundry: postać dostaje Formułę Zaklinającą z kompendium, gdy osiągnie ten poziom. Słowo Na Dłoń dodaj na kartę sam z kompendium „Arkana”, jeśli go nie masz.*

## Poziom 2 – Inkantacja w Ruchu

Gdy Inkantujesz Słowo Alokacji, możesz wykonać darmową akcję Ruchu – rozlicz ją przed inkantacją.

*W Foundry: przesuń żeton przed kliknięciem Inkantacji Słowa Alokacji. Ten ruch nie zużywa Akcji; system go nie sprawdza.*

## Poziom 3 – Magia i Miecz

Zawsze po Inkantacji Słowa Alokacji możesz wykonać Atak Okazyjny na jednego z sąsiadujących przeciwników.

*W Foundry: po Inkantacji Słowa Alokacji kliknij Atak Okazyjny na liście reakcji. Czy ten atak zużywa Reakcję, strona nie mówi; jeśli MG uzna, że nie, oddaj sobie Reakcję na karcie.*

## Poziom 4 – Magiczna Zasłona

Gdy używasz Zasłony, w jej ramach możesz błyskawicznie inkantować na siebie słowo Bariery.

*W Foundry: system nie łączy Zasłony z Inkantacją. Barierę na sobie rozlicz z MG; jeśli inkantujesz ją z karty, oddaj sobie potem Reakcję albo Akcję, którą zużył przycisk, bo słowo idzie w ramach Zasłony.*

## Poziom 5 – Zaklęta Broń

Wolne Słowa inkantowane podczas Formuły Zaklinającej natychmiast wpływają na twoją broń – ich efekt działa aż do momentu zamknięcia zaklęcia.

*W Foundry: system tego nie liczy. Efekt Wolnego Słowa na broni rozliczasz z MG do końca zaklęcia.*

## Poziom 6 – Skupienie na Broni

Możesz użyć Magicznych Gestów, gdy wykonujesz reakcję bojową swojej broni (Precyzja, Potężny Atak, etc.).

*W Foundry: kliknij „Magiczne Gesty” i reakcję broni na liście reakcji. Każdy przycisk zużywa Reakcję; czy gesty kosztują wtedy osobną Reakcję, strona nie mówi. Jeśli MG uzna, że nie, oddaj sobie Reakcję na karcie.*

## Poziom 7 – Taktyka Magiczna

Gdy twoje zaklęcie zostanie wyzwolone dwukrotnie w ciągu jednej tury, jesteś traktowany tak, jakbyś wykonał akcję Przygotowania.

*W Foundry: w walce system liczy karty efektów twoich formuł i słowa poza formułą. Po drugim wyzwoleniu w tej samej turze zapisuje Przygotowanie i pisze o tym w czacie, więc zdolności „po Przygotowaniu” zaznaczą się same.*

## Poziom 8 – Fala Uderzeniowa

Możesz inkantować Projekcję Stożka podczas inkantacji Formuły Zaklinającej. Możesz inkantować ją w ramach reakcji.

*W Foundry: system tego nie obsługuje. Formuła Zaklinająca nie ma miejsca na Projekcję, więc Stożek inkantowany w niej zerwie zaklęcie (okno ostrzega przed rzutem). Stożek rozliczcie z MG poza systemem.*

## Poziom 9 – Szybkie Kroki

Gdy poruszasz się w ramach Inkantacji w Ruchu, możesz poruszyć się o dodatkowe 3 metry.

*W Foundry: przesuń żeton o 3 metry dalej. System nie mierzy tego ruchu.*

## Poziom 10 – Mag Bojowy

Za każdy Atak w poprzedniej turze otrzymujesz premię 2 kostek do testów Inkantacji w tej rundzie.

*W Foundry: okno Inkantacji ma pozycję „Mag Bojowy” z polem na liczbę. Wpisz, ile Ataków wykonałeś w poprzedniej turze, a system doda 2 kości za każdy.*
