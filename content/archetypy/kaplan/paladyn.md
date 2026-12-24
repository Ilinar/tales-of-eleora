---
typ: typ
nazwa: Paladyn
archetyp: Kapłan
# Przedmioty z poziomem (z kompendium Wiara).
przedmioty:
  # Poziom 1 – Inwokacja Bojowa: typ daje tę Inwokację.
  - przedmioty: [Inwokacja Bojowa]
    odPoziomu: 1
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 7 – Święty Ferwor: przycisk Ataku Okazyjnego na liście reakcji (okno ataku, zużywa Reakcję).
  - reakcja: Święty Ferwor
    atak: okazyjny
    opis: Po dwóch Wezwaniach w tej turze, Atak Okazyjny na przeciwnika w zasięgu twojej broni.
    odPoziomu: 7
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 4 – Pomazaniec Boży: Łaska nałożona na siebie trwa do końca walki.
  - skrypt: pomazaniecBozy
    odPoziomu: 4
  # Poziom 7 – Święty Ferwor: po drugim Wezwaniu w turze karta z przyciskiem Ataku Okazyjnego.
  - skrypt: swietyFerwor
    odPoziomu: 7
---
## Poziom 1 – Inwokacja Bojowa

### Inwokacja Bojowa

**Poziom: 2**

Trudność: 2

Ta inwokacja w swojej podstawowej wersji działa tylko na inkantującego ją Kapłana. Wezwania w czasie jej trwania nie prowokują Ataków Okazyjnych.

**Wzmocnienie: **Każde wzmocnienie tej Inwokacji daje darmowe Wzmocnienie wszystkim wypowiedzianym po niej Wezwaniom.

*W Foundry: postać dostaje Inwokację Bojową z kompendium Wiara, gdy osiągnie pierwszy poziom Paladyna. Inkantuj ją w sekcji Wiara w panelu Magia. Jak doliczać jej Wzmocnienia do Wezwań, mówi opis Inwokacji na karcie.*

## Poziom 2 – Tarcza Wiary

Możesz Inkantować Wezwanie w ramach akcji Zasłona.

*W Foundry: wykonaj Zasłonę, a potem inkantuj Wezwanie przyciskiem R w sekcji Wiara. System policzy Wezwanie osobno, więc licznik w nagłówku karty pokaże o jedną Reakcję za mało. To tylko śledzenie kosztów: nic cię nie blokuje.*

## Poziom 3 – Anatema

W czasie Inwokacji Bojowej możesz w ramach reakcji wykonać Wezwanie Przeklinające na jednego przeciwnika, którego trafiłeś swoim atakiem w tej turze; to wezwanie nie wlicza się do Litanii i nie przerywa jej.

*W Foundry: inkantuj Przekleństwo przyciskiem R w sekcji Wiara i nałóż je na trafionego przeciwnika. System dopisze to Wezwanie do trwającej Litanii. Gdy przez to okno Doksologii ostrzeże, że Wezwania nie pasują, i tak rzucaj: rzut działa mimo ostrzeżenia.*

## Poziom 4 – Pomazaniec Boży

Gdy używasz Łaski na sobie, trwa ona do końca walki.

*W Foundry: gdy w walce klikasz „Nałóż na siebie” przy Łasce, efekt nie liczy tur i znika, gdy MG zakończy walkę. Poza walką Łaska trwa zwykłą rundę.*

## Poziom 5 – Uświęcony Atak

> **Uświęcony Atak** (reakcja)
> Tej reakcji możesz użyć tylko po trafieniu przeciwnika swoim atakiem. Gdy użyjesz tej reakcji, twoi sojusznicy w odległości 1 metra od ciebie zostają objęci twoim ostatnim użytym w tej turze Wezwaniem. Wykonaj test Magii – za każde dwa sukcesy w tym teście zasięg tej zdolności zwiększa się o 1 metr.

*W Foundry: kliknij „Uświęcony Atak” na liście reakcji. System zużyje Reakcję i pokaże opis w czacie. Test Magii wykonaj sam, a ostatnie Wezwanie nałóż na sojuszników w zasięgu przyciskiem „Nałóż na zaznaczone” na jego karcie w czacie.*

## Poziom 6 – Ukaranie

Zawsze gdy możesz wykonać Atak Okazyjny, zamiast niego możesz wykonać Anatemę.

*W Foundry: zamiast Ataku Okazyjnego inkantuj Przekleństwo przyciskiem R w sekcji Wiara, tak jak przy Anatemie.*

## Poziom 7 – Święty Ferwor

Gdy wykonasz dwa Wezwania w ciągu jednej tury, możesz wykonać Atak Okazyjny na przeciwnika w zasięgu twojej broni.

*W Foundry: w walce po drugim Wezwaniu w tej samej turze czat pokazuje kartę „Święty Ferwor” z przyciskiem „Atak Okazyjny”: wskaż przeciwnika i kliknij, a okno ataku zużyje Reakcję. Przycisk „Święty Ferwor” na liście reakcji działa tak samo, gdy liczenie się pomyli.*

## Poziom 8 – Krucjata

**Karcący Atak** (reakcja)
Tej reakcji możesz użyć tylko po trafieniu przeciwnika swoim atakiem, jeśli użyłeś w tej turze Anatemy. Gdy użyjesz tej reakcji, wszyscy przeciwnicy w odległości 1 metra od ciebie zostają objęci jej działaniem. Wykonaj test Magii – za każde dwa sukcesy w tym teście zasięg tej zdolności zwiększa się o 1 metr.

*W Foundry: kliknij „Karcący Atak” na liście reakcji. System zużyje Reakcję i pokaże opis w czacie. Test Magii wykonaj sam, a Przekleństwo z Anatemy nałóż na przeciwników w zasięgu przyciskiem „Nałóż na zaznaczone” na jego karcie w czacie.*

## Poziom 9 – Z bogiem na ustach

Zawsze gdy rozpoczynasz walkę, możesz wykonać darmową Inwokację Bojową.

*W Foundry: na początku walki inkantuj Inwokację Bojową jak zwykle. System policzy przy tym Akcję, więc licznik w nagłówku karty pokaże o jedną Akcję za mało. To tylko śledzenie kosztów: nic cię nie blokuje.*

## Poziom 10 – Święty Rycerz

Od tej pory efekt twoich Błogosławieństw w czasie Inwokacji Bojowej wpływa też na sąsiadujących z tobą sojuszników.

*W Foundry: w czasie Inwokacji Bojowej nałóż Błogosławieństwo także na sąsiadujących sojuszników: zaznacz ich i kliknij „Nałóż na zaznaczone” na karcie Wezwania.*
