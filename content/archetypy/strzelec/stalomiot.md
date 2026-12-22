---
typ: typ
nazwa: Stalomiot
archetyp: Strzelec
# Efekty poziomów (odPoziomu) i nazwy sytuacji, które włącza przełącznik przy zdolności na karcie.
efekty:
  # Poziom 6 – Taniec Stalomiota: 1 punkt Obrony po ruchu.
  - statystyka: obrona
    wartosc: 1
    zawsze: false
    odPoziomu: 6
warunki:
  - warunek: po ruchu w tej turze
    odPoziomu: 6
---
## Poziom 1 – Żonglerka Żelazem

Po każdym wykonanym Ataku możesz Dobyć broń miotaną bądź Przeładować broń palną.

## Poziom 2 – Wybadany Grunt

Zawsze gdy trafiasz przeciwnika, możesz go Oznaczyć.

## Poziom 3 – Pozycjonowanie

Zawsze gdy używasz akcji Ataku Dystansowego, możesz wykonać Podstawowy Ruch.

## Poziom 4 – Krwawe Rany

Zawsze gdy trafiasz przeciwnika, którego już trafiłeś w tej rundzie, zadaj mu 1 poziom Krwawienia.

## Poziom 5 – Mordercze Tempo

**Mordercze Tempo** (reakcja)
Jeśli wykonałeś dwie akcje Ataku w tej turze, w ramach reakcji możesz wykonać kolejną Akcję Ataku.

## Poziom 6 – Taniec Stalomiota

Zawsze gdy wykonujesz ruch, otrzymujesz 1 punkt Obrony.

*W Foundry: przy zdolności w zakładce Archetyp zaznacz „po ruchu w tej turze”, gdy się poruszysz. Wtedy Obrona ma 1 punkt więcej. Odznacz pole, gdy premia przestaje działać; system nie śledzi ruchu i nie dodaje punktu za każdy ruch osobno.*

## Poziom 7 – Podwójne Ładowanie

W czasie jednej akcji Przeładowania możesz Przeładować jednocześnie dwie trzymane Bronie Dystansowe bądź Dobyć dwie Bronie Miotane znajdujące się w zasięgu twoich dłoni.

## Poziom 8 – Krwawe Dziury

Przeciwnicy trafieni umiejętnością Na Przestrzał dwa razy w ciągu tej samej tury zaczynają Krwawić.

## Poziom 9 – W Punkt

Gdy trafiasz przeciwnika trzeci raz w rundzie, zadaj mu tyle dodatkowych obrażeń, ile ma poziomów Krwawienia.

## Poziom 10 – Mordercze strzały

Wszystkich Krwawiących przeciwników traktuj tak, jakby byli Oznaczeni.
