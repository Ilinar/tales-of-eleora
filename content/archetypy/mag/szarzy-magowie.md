---
typ: typ
nazwa: Szarzy Magowie
archetyp: Mag
efekty:
  # Poziom 4 – Szkoła Iluzji: Zaklęcia Iluzji mają Poziom niższy o 1 (najniżej 1).
  - inkantacja: poziom
    wartosc: 1
    rodzajZaklecia: iluzji
    odPoziomu: 4
  # Poziom 8 – Potężne Widmo: +3 kości do Inkantacji Projekcji Iluzji.
  - pula: magia
    wartosc: 3
    forma: arkana
    grupa: projekcje-iluzji
    odPoziomu: 8
# Poziom 5 – Iluzoryczny Cios: przycisk „Nałóż” zadaje tyle obrażeń Ogłuszających (w systemie Obuchowe), ile przebić
# wpisze gracz.
czasowy:
  - odPoziomu: 5
    nazwa: Iluzoryczny Cios
    obrazenia:
      - typ: obuchowe
        wartosc: 1
        rosnie: true
przedmioty:
  # Poziom 1 – Pusta Formuła.
  - przedmioty: [Pusta Formuła]
    odPoziomu: 1
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 2 – Podtrzymanie Złudzeń: lista Iluzji z Pustej Formuły i przypomnienie na początku tury.
  - skrypt: podtrzymanieZludzen
    odPoziomu: 2
  # Poziom 10 – Nieustające Omamy: po słowie Podtrzymanie pamięć walki dostaje Przygotowanie.
  - skrypt: nieustajaceOmamy
    odPoziomu: 10
  # Poziom 6 – Namacalne Iluzje: okno Słowa Żywiołu za Reakcję pisze, czy trwa Pusta Formuła.
  - skrypt: namacalneIluzje
    odPoziomu: 6
  # Poziom 3 – Przerażające Wizje: karta reakcji wypisuje przeciwników w obszarach twoich Iluzji.
  - skrypt: przerazajaceWizje
    odPoziomu: 3
  # Poziom 9 – Koszmar: Przerażające Wizje wskazują wszystkich przeciwników w obszarach Iluzji.
  - skrypt: koszmar
    odPoziomu: 9
---
Magowie Mgły, zwani też Szalonymi, to niewielkie bractwo magów specjalizujących się w magii Iluzji; swoją siedzibę mają wysoko w górach Kharmoru.

## Poziom 1 – Pusta Formuła

Wśród Magów Mgły wciąż trwa debata, czy Pustą Formułę można nazwać Formułą, jako że nie ma kompletnej budowy – brakuje jej Intencji. Co za tym idzie, sama w sobie nie działa jak typowa formuła – jej inkantację można przerwać w dowolnym miejscu. Ta formuła pozwala tworzyć iluzoryczne Projekcje, które nie wywołują żadnego efektu, lecz mogą zmylić zmysły postaci, które się z nimi zetkną.

> **Projekcja > Alokacja**

*W Foundry: postać dostaje Pustą Formułę z kompendium „Arkana”, gdy osiągnie ten poziom.*

## Poziom 2 – Podtrzymanie Złudzeń

Możesz użyć Wolnego Słowa – Podtrzymanie w ramach reakcji na początku swojej tury, aby podtrzymać wszystkie swoje aktywne Iluzje rzucone w ramach Pustej Formuły.

*W Foundry: w walce system zapamiętuje słowa z kart efektów Pustej Formuły jako twoje Iluzje. Na początku tury czat je wypisuje i przypomina o Podtrzymaniu: inkantuj je przyciskiem R w sekcji Arkana, a okno potwierdzi, że trwają Iluzje. Bez Podtrzymania w tej turze system przestaje je pamiętać. Kiedy Iluzja kończy się inaczej, mówi MG.*

## Poziom 3 – Przerażające Wizje

> **Przerażające Wizje** (reakcja)
> Tej reakcji możesz użyć na końcu swojej tury, gdy co najmniej jeden przeciwnik znajduje się w obszarze twojego Zaklęcia Iluzji. Wybrany przeciwnik musi natychmiast wykonać reakcję Ucieczki.

*W Foundry: „Przerażające Wizje” są na liście reakcji: zużywają Reakcję i piszą w czacie. Karta wypisuje przeciwników, którzy stoją w obszarach twoich Iluzji na mapie (obszar Słowa z Pustej Formuły albo zaklęcia Iluzji), a jedynego z nich wskazuje jako cel. Gdy nikt tam nie stoi, system ostrzega, ale reakcji nie przerywa. Reakcję Ucieczki wykonuje przeciwnik, a pilnuje tego MG.*

## Poziom 4 – Szkoła Iluzji

Zaklęcia Iluzji mają dla ciebie o 1 niższy Poziom.

*W Foundry: okno Inkantacji Słowa Iluzji pokazuje poziom niższy o 1 (najniżej 1) i od niego liczy Trudność oraz koszt Wzmocnienia.*

## Poziom 5 – Iluzoryczny Cios

> **Iluzoryczny Cios** (reakcja)
> Tej reakcji możesz użyć na początku swojej tury, gdy co najmniej jeden przeciwnik znajduje się w obszarze twojego Zaklęcia Iluzji (bądź w przypadku iluzji Żywej Postaci z nią sąsiaduje). Wykonaj test Magii przeciw podwójnej Intuicji wszystkich przeciwników – twoje przebicia to zadane w ten sposób obrażenia Ogłuszające.

*W Foundry: „Iluzoryczny Cios” jest na liście reakcji: zużywa Reakcję i pisze w czacie. Test Magii rzuć pulą Mocy przy stole i porównaj go z podwójną Intuicją każdego przeciwnika. Potem zaznacz żeton przeciwnika, wpisz przy przycisku „Nałóż” liczbę przebić na nim i kliknij. Przeciwnik dostaje tyle obrażeń Obuchowych (w systemie tak nazywają się obrażenia Ogłuszające).*

## Poziom 6 – Namacalne Iluzje

Gdy używasz Pustej Formuły, możesz Inkantować Słowo Żywiołu w ramach reakcji.

*W Foundry: inkantuj Słowo Żywiołu przyciskiem R w sekcji Arkana. Okno Inkantacji pisze, czy trwa Pusta Formuła, więc wiesz, czy wolno ci to zrobić w reakcji.*

## Poziom 7 – Natarcie Iluzji

Zawsze gdy używasz Przygotowania, możesz natychmiast wykonać Iluzoryczny Cios.

*W Foundry: system nie łączy tego z Przygotowaniem. Po Przygotowaniu kliknij „Iluzoryczny Cios” na liście reakcji. Jeśli MG uzna, że ten Cios nie kosztuje Reakcji, oddaj ją sobie na karcie (pole Reakcje w zakładce Bitwa).*

## Poziom 8 – Potężne Widmo

Gdy używasz Zaklęć Iluzji, dodaj 3 kostki do testów inkantacji Projekcji.

*W Foundry: okno Inkantacji Projekcji Iluzji samo dolicza 3 kości (pozycja „Potężne Widmo”).*

## Poziom 9 – Koszmar

Gdy używasz Przerażających Wizji, ich efekt wpływa na wszystkich przeciwników w obszarze zaklęcia.

*W Foundry: karta Przerażających Wizji pisze, że Ucieczkę wykonują wszyscy przeciwnicy w obszarach twoich Iluzji, i wskazuje ich jako cele (żetony na mapie). Reakcje Ucieczki wykonują oni, a pilnuje tego MG.*

## Poziom 10 – Nieustające Omamy

Po użyciu Podtrzymania Złudzeń jesteś traktowany tak, jakbyś wykonał akcję Przygotowania.

*W Foundry: w walce po Inkantacji słowa Podtrzymanie system liczy to tak, jakbyś wykonał Przygotowanie: zdolności „po Przygotowaniu” działają same. Akcji ani Reakcji to nie zmienia.*
