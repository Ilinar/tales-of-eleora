---
typ: typ
nazwa: Awanturnik
archetyp: Łotr
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 2 – Zgarnięcie: darmowe Dobycie podczas Ruchu (przycisk wśród darmowych działań, opis w czacie).
  - darmowe: inne
    opis: Podczas Ruchu podnieś broń albo przedmiot z pola, po którym przechodzisz.
    odPoziomu: 2
  # Poziom 3 – W drzazgi!: obrażenia i kości Obrony równe podstawowym obrażeniom założonej Broni Improwizowanej (liczbę wpisuje system), do zaznaczenia; po rzucie czat przypomina o zniszczeniu broni.
  - bron: obrazenia
    wartosc: 1
    zaKazde: obrazeniaImprowizowanej
    zawsze: false
    odPoziomu: 3
  - pula: obrona
    wartosc: 1
    zaKazde: obrazeniaImprowizowanej
    zawsze: false
    odPoziomu: 3
  # Poziom 9 – Szybka Wymiana: darmowe podniesienie albo wyciągnięcie broni (opis w czacie).
  - darmowe: inne
    opis: Gdy stracisz broń, podnieś albo wyciągnij inną broń.
    odPoziomu: 9
  # Poziom 10 – Płynny Ruch: darmowy Atak Okazyjny bronią, którą właśnie dobywasz albo podnosisz.
  - darmowe: atakOkazyjny
    opis: Gdy dobywasz albo podnosisz broń, także Improwizowaną; tą bronią, na przeciwnika w jej zasięgu.
    gdy: poDobyciu
    odPoziomu: 10
  # Poziom 6 – Mocne uderzenia: po ataku z „W drzazgi!” w tej turze Brudne Sztuczki bez Reakcji (raz).
  - ulga: akcja
    nazwa: Brudne Sztuczki
    koszt: darmowa
    zawsze: false
    gdy: poWDrzazgach
    opis: Po Ataku z zaznaczonym „W drzazgi!” w tej turze.
    odPoziomu: 6
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 1 – Przedłużenie Pięści: broń improwizowana bez kary, z pozycją testu Walki Wręcz w oknie ataku.
  - skrypt: przedluzeniePiesci
    odPoziomu: 1
  # Poziom 4 – Przekierowanie: po udanym Uniku przycisk przekierowania ataku na karcie ataku.
  - skrypt: przekierowanie
    odPoziomu: 4
  # Poziom 8 – Przewaga: atak Bronią Improwizowaną po Zgarnięciu w tej turze to atak z Zaskoczenia (pozycja zaznacza się sama).
  - skrypt: przewaga
    odPoziomu: 8
---
## Poziom 1 – Przedłużenie Pięści

Gdy korzystasz z Broni Improwizowanej, niezależnie od jej rodzaju możesz korzystać z umiejętności Walka Wręcz w testach Ataku. Korzystając z Broni Improwizowanej, nie otrzymujesz kar.

*W Foundry: przy ataku bronią improwizowaną okno ataku nie odejmuje kości kary. Ma też pozycję „Przedłużenie Pięści: test Walki Wręcz”, zaznaczoną od razu, gdy Walka Wręcz daje ci nie mniej kości niż umiejętność broni. Odznacz ją, jeśli wolisz umiejętność broni.*

## Poziom 2 – Zgarnięcie

Podczas Ruchu możesz w ramach darmowej reakcji Dobycia podnieść z pól, po których przechodzisz, broń bądź przedmioty, z których stworzysz Broń Improwizowaną. Gdy Przemykasz przez pole sojusznika, możesz podać mu jeden przedmiot lub wziąć go od niego (jeśli się na to zgadza).

*W Foundry: wśród darmowych działań jest przycisk „Zgarnięcie”, który ogłasza podniesienie w czacie. Swoją rzuconą broń podnieś przyciskiem „Podnieś” na liście „Rzucone”; z Shiftem nie zużywa Reakcji. Cudzą albo znalezioną broń dodaj na kartę sam, a przedmiot dla sojusznika przeciągnij na jego kartę.*

## Poziom 3 – W drzazgi!

Zawsze gdy używasz Ataku, Uniku bądź Parowania, w tej rundzie otrzymują one bonus do obrażeń lub Obrony równy podstawowym obrażeniom używanej Broni Improwizowanej. Jeśli to zrobisz, twoja Broń Improwizowana zostaje zniszczona.

*W Foundry: okno ataku i okno obrony mają pozycję „W drzazgi!” do zaznaczenia. System wpisuje w niej podstawowe obrażenia założonej broni improwizowanej, a przy kilku takich broniach najwyższe z nich. Zaznacz pozycję, a atak zada tyle obrażeń więcej albo obrona dostanie tyle kości więcej. Po rzucie czat przypomni, że broń się rozpadła. Usuń ją wtedy z karty.*

## Poziom 4 – Przekierowanie

Po udanym Uniku możesz przekierować Atak na sąsiadującego z tobą przeciwnika.

*W Foundry: gdy po twoim Uniku atak chybi, karta ataku ma przycisk „Przekierowanie”. Najpierw wskaż sąsiadującego przeciwnika (klawisz T nad jego żetonem), potem kliknij przycisk. Przeciwnik pojawi się na karcie jako nowy cel i obroni się przed tym samym wynikiem ataku. Gdy żetony stoją na mapie, a wskazany przeciwnik nie stoi obok ciebie, system ostrzega, ale nie blokuje przekierowania.*

## Poziom 5 – Wszystko jest bronią!

Zawsze gdy podnosisz Broń Improwizowaną, możesz wybrać jedną z Reakcji Bojowych – korzystając z tej broni, możesz jej użyć.

*W Foundry: w oknie broni improwizowanej wpisz wybraną reakcję w polu „Reakcje broni”, w osobnej linii, w zapisie „Nazwa: opis” (np. „Precyzja: …”). Gdy trzymasz tę broń, reakcja jest na liście reakcji.*

## Poziom 6 – Mocne uderzenia

Gdy używasz W Drzazgi w czasie Ataku, możesz wykonać darmową Reakcję Bojową.

*W Foundry: gdy w oknie ataku zaznaczysz „W drzazgi!”, do końca tury przycisk „Brudne Sztuczki” na liście reakcji raz nie zużywa Reakcji (koszt „Mocne uderzenia: Darmowa”). Bez tego okno pyta o koszt, a ty wybierasz. Inną Reakcję Bojową wykonaj przyciskiem z listy reakcji i oddaj Reakcję na karcie (pole Reakcje).*

## Poziom 7 – Tym też potrafię!

Gdy podczas Zgarnięcia podniesiesz zwykłą broń, możesz potraktować ją jako Broń Improwizowaną – zachowując wynikające z jej rodzaju efekty i podstawowe obrażenia.

*W Foundry: w oknie podniesionej broni zaznacz pole „Broń improwizowana”. Broń zachowuje swoje rodzaje i obrażenia.*

## Poziom 8 – Przewaga

Wszystkie twoje ataki właśnie podniesioną Bronią Improwizowaną są Atakami z Zaskoczenia.

*W Foundry: gdy w tej turze użyjesz przycisku „Zgarnięcie”, okno ataku Bronią Improwizowaną ma zaznaczoną pozycję „Atak z Zaskoczenia”: cel broni się jak Zaskoczony, a premie do ataków z Zaskoczenia zaznaczają się same. Gdy po Zgarnięciu dodasz broń na kartę albo weźmiesz ją do ręki w Ekwipunku, system ją zapamięta i zaznaczy pozycję tylko przy ataku tą bronią. Gdy postaci nie ma na liście walki, zaznacz tę pozycję sam.*

## Poziom 9 – Szybka Wymiana

Zawsze gdy stracisz broń, możesz natychmiast podnieść lub wyciągnąć inną broń.

*W Foundry: wśród darmowych działań jest przycisk „Szybka Wymiana”, który ogłasza to w czacie. Nową broń załóż sam w zakładce Ekwipunek.*

## Poziom 10 – Płynny Ruch

Zawsze gdy dobywasz lub podnosisz broń (również Improwizowaną), możesz natychmiast wykonać nią darmowy Atak Okazyjny na przeciwnika w jej zasięgu.

*W Foundry: wśród darmowych działań jest przycisk „Płynny Ruch”: otwiera okno Ataku Okazyjnego, które nie zużywa Reakcji. Po Dobyciu, Zgarnięciu albo Szybkiej Wymianie w tej turze przycisk jest podświetlony, a po ataku gaśnie do następnego Dobycia. Użyty bez tego tylko ostrzega. Wybierz w oknie broń, którą właśnie dobyłeś albo podniosłeś.*
