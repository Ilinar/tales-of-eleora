---
typ: typ
nazwa: Żerca
archetyp: Kapłan
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 5 – Egzorta: przy drugim z pary Błogosławieństwo i Przekleństwo w turze Koncentracja nie spada (do zaznaczenia).
  - inkantacja: bezKoncentracji
    zawsze: false
    forma: wiara
    grupa: wezwanie
    odPoziomu: 5
  # Poziom 8 – Pełne Oddanie: 2 darmowe Wzmocnienia drugiego Wezwania w turze (do zaznaczenia).
  - inkantacja: wzmocnienie
    wartosc: 2
    zawsze: false
    forma: wiara
    grupa: wezwanie
    odPoziomu: 8
  # Poziom 10 – Siła Wspólnoty: +1 kość do Inkantacji za każdego sojusznika dotkniętego twoim Wezwaniem w tej turze
  # (liczbę wpisuje gracz w oknie).
  - pula: magia
    wartosc: 1
    zaKazde: sojusznik dotknięty twoim Wezwaniem w tej turze
    odPoziomu: 10
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 4 – Nieustająca Łaska: Łaska nałożona w czasie Litanii trwa do jej końca.
  - skrypt: nieustajacaLaska
    odPoziomu: 4
---
## Poziom 1 – Poświęcona Ziemia

> **Poświęcona Ziemia** (reakcja)
> Tej reakcji możesz użyć, aby poświęcić wybrany punkt w odległości 10 metrów od postaci. Od tej pory to miejsce jest punktem zaczepienia zaklęcia. Możesz też użyć tej zdolności, aby punkt zaczepienia wrócił do ciebie.

*W Foundry: kliknij „Poświęcona Ziemia” na liście reakcji. System zużyje Reakcję i pokaże opis w czacie. Punkt i obszar Inwokacji wokół niego zaznacz na mapie sam: przycisk „Połóż obszar” kładzie aurę Inwokacji przy twoim żetonie.*

## Poziom 2 – Święte Namaszczenie

Postać objęta przez ciebie Łaską jest dotykana twoimi Błogosławieństwami, nawet jeśli jest poza zasięgiem twoich Litanii.

*W Foundry: Błogosławieństwa nakładaj też na postać z Łaską poza obszarem: zaznacz ją i kliknij „Nałóż na zaznaczone” na karcie Wezwania.*

## Poziom 3 – Potępienie

Podczas inkantacji Litanii Uświęcającej rzucane Przekleństwa nie zakłócają jej – ich działanie jest natychmiastowe.

*W Foundry: system i tak pozwala inkantować Przekleństwo w czasie Litanii Uświęcenia i niczego wtedy nie zrywa. Przekleństwo dopisze się do Litanii, więc okno Doksologii może ostrzec, że Wezwania nie pasują: rzut i tak działa.*

## Poziom 4 – Nieustająca Łaska

Łaska użyta w czasie trwania Litanii utrzymuje się na swoim celu do końca jej trwania.

*W Foundry: gdy klikasz „Nałóż” przy Łasce w czasie Litanii, efekt nie liczy tur i znika po Doksologii albo zerwaniu zaklęcia. Bez trwającej Litanii Łaska trwa zwykłą rundę.*

## Poziom 5 – Egzorta

Gdy użyjesz w jednej turze zarówno Błogosławieństwa, jak i Przekleństwa, przy drugim z nich nie tracisz Koncentracji.

*W Foundry: okno Inkantacji Wezwania ma pozycję „Egzorta”. Zaznacz ją przy drugim Wezwaniu z tej pary w turze: Koncentracja nie spadnie.*

## Poziom 6 – Podwójnie Błogosławiony

Jeśli postać obdarzona Łaską znajduje się w zasięgu Inwokacji (bądź na Poświęconej Ziemi), podczas Wezwań otrzymuje jedno darmowe Wzmocnienie.

*W Foundry: gdy klikasz „Nałóż” przy twoim Wezwaniu, postać z efektem „Łaska” nałożonym przez ciebie dostaje efekt z liczbą Wzmocnień większą o 1. Łaskę daje przycisk „Nałóż” przy zdolności Łaska (Kapłan, poziom 2). Czy postać jest w zasięgu Inwokacji albo na Poświęconej Ziemi, sprawdzasz sam.*

## Poziom 7 – Krzewiciel

Od tej pory gdy używasz Poświęconej Ziemi, efekty twoich Litanii działają – jeśli tego chcesz – zarówno w wyznaczonym przez nią punkcie, jak i wokół ciebie.

*W Foundry: obszar wokół punktu zaznacz na mapie sam, obok aury przy twoim żetonie, i nakładaj Wezwania na postacie w obu obszarach.*

## Poziom 8 – Pełne Oddanie

Gdy w czasie jednej tury Inkantujesz dwa Wezwania, otrzymujesz dwa darmowe Wzmocnienia do drugiego z nich.

*W Foundry: okno Inkantacji Wezwania ma pozycję „Pełne Oddanie” (2 darmowe Wzmocnienia). Zaznacz ją przy drugim Wezwaniu w turze: Wzmocnienia dojdą do pola „Liczba Wzmocnień”.*

## Poziom 9 – Potęga Jedności

Gdy dwie bądź więcej postaci obdarzonych przez ciebie Łaską sąsiaduje ze sobą, podwój efekt Łaski.

*W Foundry: efekt Łaski podnosi atrybut o 2. Tym postaciom podnieś ten sam atrybut o kolejne 2 sam. Sąsiedztwo sprawdza MG.*

## Poziom 10 – Siła Wspólnoty

Gdy podejmujesz akcję Inkantacji, otrzymujesz premię jednej kostki za każdego sojusznika dotkniętego efektami twojego Wezwania w tej turze.

*W Foundry: okno Inkantacji ma pozycję „Siła Wspólnoty” z polem liczby. Wpisz, ilu sojuszników dotknęło twoje Wezwanie w tej turze: system doda tyle kości.*
