---
typ: typ
nazwa: Biali Magowie
archetyp: Mag
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 4 – Zwijanie Zaklęć: +1 kość do Inkantacji Projekcji za każdy Rodzaj Intencji w zaklęciu (liczbę wpisuje gracz).
  - pula: magia
    wartosc: 1
    zaKazde: Rodzaj Intencji w tym zaklęciu
    forma: arkana
    grupa: projekcja
    odPoziomu: 4
  # Poziom 5 – Biała Magia: Wyłączenie liczy się jako słowo 1 poziomu (Trudność i koszt Wzmocnienia z poziomu 1).
  - inkantacja: poziom
    wartosc: 1
    forma: arkana
    zaklecie: Wyłączenie
    odPoziomu: 5
  # Poziom 6 – Świetlisty Znak: +3 kości do następnej Inkantacji po Świetlistym Znaku w tej turze (zaznacza się sama).
  - pula: magia
    wartosc: 3
    zawsze: false
    gdy: poSwietlistymZnaku
    odPoziomu: 6
  # Poziom 7 – Poprawna Składania: +1 kość do Intencji za każdą wcześniejszą Intencję niższego poziomu w tej Formule.
  - pula: magia
    wartosc: 1
    zaKazde: słowo Intencji niższego poziomu w tej Formule
    forma: arkana
    grupa: intencja
    odPoziomu: 7
  # Poziom 10 – Potęga Światła: 2 darmowe Wzmocnienia Projekcji po słowie Światła w tej turze (pozycja do zaznaczenia).
  - inkantacja: wzmocnienie
    wartosc: 2
    zawsze: false
    forma: arkana
    grupa: projekcja
    odPoziomu: 10
# Efekty nakładane przyciskiem „Nałóż” z karty zdolności w czacie (czasowy, odPoziomu: poziom zdolności).
czasowy:
  # Poziom 6 – Świetlisty Znak: oznaczony przeciwnik jest Zaskoczony do końca twojej tury.
  - odPoziomu: 6
    nazwa: Świetlisty Znak
    tury: 1
    koniec: turaUzywajacego
    stany:
      - stan: zaskoczenie
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 2 – Zaczepienie w sobie: Na Siebie w reakcji bez ostrzeżenia (inaczej okno Inkantacji ostrzega).
  - skrypt: zaczepienieWSobie
    odPoziomu: 2
  # Poziom 9 – Zaczepienie w Znaku: wiadomość, gdy zaklęcie z Alokacją Na Siebie trafia na kogoś bez twojego Świetlistego Znaku.
  - skrypt: zaczepienieWZnaku
    odPoziomu: 9
# Przedmioty z kompendium dodawane raz, gdy postać osiągnie poziom.
przedmioty:
  # Poziom 3 – Formuła Rarogona z kompendium Arkana.
  - przedmioty: [Formuła Rarogona]
    odPoziomu: 3
---
Biali Magowie, nazywani też Białymi bądź Jasnymi, to magowie specjalizujący się w magii ofensywnej. Ich siedzibą jest olbrzymia wieża z białego granitu, znajdująca się we wschodniej Panorii, u ujścia Modrej do Wesali. Powstałe wokół wieży miasteczko nazywane jest Białowieżą.

## Poziom 1 – Święta Intencja

> **Ofiarowanie **(akcja Interakcji)
> Ta akcja pozwala ci złożyć ofiarę Svarowi. Możesz jej użyć tylko przed rozpoczęciem inkantacji zaklęcia – twoja Koncentracja rośnie o 2.

*W Foundry: kliknij „Ofiarowanie” na liście akcji przed pierwszym słowem formuły. Przycisk zużywa Akcję i podnosi Koncentrację o 2.*

## Poziom 2 – Zaczepienie w sobie

Możesz Inkantować Alokację Na Siebie w ramach reakcji.

*W Foundry: przy słowie Na Siebie kliknij przycisk Inkantacji w reakcji (R). Postać bez tej zdolności dostaje w oknie Inkantacji ostrzeżenie.*

## Poziom 3 – Formuła Rarogona

Formuła Rarogdara – legendarnego Białego Arcymaga – pozwala nadać zaklęciu kilka intencji. Specyficzna dla Białych Magów forma inkantacji Słów Intencji pozwala im nakładać na siebie wiele efektów w jednym zaklęciu. Ograniczeniem tej formuły jest aksjomat, który nie pozwala w jednym zaklęciu użyć dwa razy tego samego słowa Intencji.

Alokacja zamyka formułę.

> **Intencja (+) > Projekcja > Alokacja**

*W Foundry: postać dostaje Formułę Rarogona z kompendium, gdy osiągnie ten poziom.*

## Poziom 4 – Zwijanie Zaklęć

Za każdy Rodzaj Intencji, jaki ma zaklęcie, dodaj 1 kostkę do Inkantacji Projekcji.

*W Foundry: okno Inkantacji Projekcji ma pozycję „Zwijanie Zaklęć” z polem na liczbę. Wpisz, ile różnych Rodzajów Intencji ma zaklęcie, a system doda tyle kości.*

## Poziom 5 – Biała Magia

Dla ciebie słowo Wyłączenia jest słowem 1 poziomu.

*W Foundry: okno Inkantacji Wyłączenia pokazuje poziom 1 i od niego liczy Trudność oraz koszt Wzmocnienia.*

## Poziom 6 – Świetlisty Znak

> **Świetlisty Znak **(akcja Inkantacji)
> Ta akcja pozwala ci złożyć ofiarę Svarowi, aby oznaczyć przeciwnika – do końca tury jest on traktowany tak, jakby był Zaskoczony. Po użyciu tej akcji otrzymujesz premię 3 kostek do następnej akcji Inkantacji.

*W Foundry: kliknij „Świetlisty Znak” na liście akcji, wskaż przeciwnika i kliknij w czacie „Nałóż”: przeciwnik dostaje stan Zaskoczenie do końca twojej tury. W walce okno następnej Inkantacji w tej turze ma zaznaczoną pozycję „Świetlisty Znak” (+3 kości). Gdy Inkantacja przypada w późniejszej turze, zaznacz ją sam.*

## Poziom 7 – Poprawna Składania

Otrzymujesz premię jednej kostki do testu Inkantacji słowa Intencji za każde wypowiedziane w tej Formule słowo Intencji o niższym poziomie od aktualnie wypowiadanego.

*W Foundry: okno Inkantacji Intencji ma pozycję „Poprawna Składania” z polem na liczbę. Wpisz, ile słów Intencji niższego poziomu padło już w tej Formule, a system doda tyle kości.*

## Poziom 8 – Błysk

Możesz Inkantować słowo Światła w ramach reakcji.

*W Foundry: strona nie opisuje słowa Światła, więc nie ma go w kompendium. Ustal z MG, które słowo nim jest, i inkantuj je przyciskiem reakcji (R).*

## Poziom 9 – Zaczepienie w Znaku

Używając alokacji Na Siebie, możesz zaczepić zaklęcie w przeciwniku, którego oznaczyłeś Świetlistym Znakiem.

*W Foundry: zaklęcie z Alokacją Na Siebie nałóż przyciskiem „Nałóż” na oznaczonego przeciwnika zamiast na siebie. Gdy ten przeciwnik nie ma twojego efektu „Świetlisty Znak” (z przycisku „Nałóż” przy Świetlistym Znaku), ty i MG dostajecie wiadomość, ale efekt i tak wchodzi. System sprawdza to tylko wtedy, gdy Inkantacja jeszcze trwa i padło w niej słowo Na Siebie.*

## Poziom 10 – Potęga Światła

Jeśli inkantowałeś słowo Światła w tej turze, twoja Projekcja otrzyma dwa darmowe wzmocnienia.

*W Foundry: okno Inkantacji Projekcji ma pozycję „Potęga Światła” (2 darmowe Wzmocnienia). Zaznacz ją, gdy w tej turze inkantowałeś słowo Światła; darmowe Wzmocnienia nie podnoszą Trudności.*
