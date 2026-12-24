---
typ: typ
nazwa: Stalomiot
archetyp: Strzelec
# Efekty poziomów (odPoziomu) i nazwy sytuacji, które włącza przełącznik przy zdolności na karcie.
efekty:
  # Poziom 5 – Mordercze Tempo: ramka reakcji podświetlona po dwóch Atakach w tej turze (warunek dla ramki).
  - reakcja: Mordercze Tempo
    gdy: dwaAtakiWTurze
    odPoziomu: 5
  # Poziom 6 – Taniec Stalomiota: 1 punkt Obrony za każdy ruch w twojej ostatniej turze.
  - statystyka: obrona
    wartosc: 1
    zaKazde: ruchWlasnaTura
    odPoziomu: 6
  # Poziom 1 – Żonglerka Żelazem: po Ataku darmowe Przeładowanie broni palnej (Dobycie broni miotanej gracz robi sam).
  - darmowe: przeladowanie
    opis: Po wykonanym Ataku. Przeładowanie broni palnej albo Dobycie broni miotanej.
    odPoziomu: 1
  # Poziom 2 – Wybadany Grunt: darmowe Oznaczenie trafionego przeciwnika.
  - darmowe: oznaczenie
    opis: Gdy trafisz przeciwnika, na tego przeciwnika.
    odPoziomu: 2
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 8 – Krwawe Dziury: drugie trafienie Na Przestrzał w turze daje Krwawienie.
  - skrypt: krwaweDziury
    odPoziomu: 8
  # Poziom 4 – Krwawe Rany: kolejne trafienie tego samego przeciwnika w rundzie daje mu 1 poziom Krwawienia.
  - skrypt: krwaweRany
    odPoziomu: 4
  # Poziom 9 – W Punkt: trzecie trafienie przeciwnika w rundzie zadaje tyle obrażeń więcej, ile ma on poziomów Krwawienia.
  - skrypt: wPunkt
    odPoziomu: 9
  # Poziom 10 – Mordercze strzały: Krwawiący przeciwnik liczy się jako Oznaczony (premie przy Oznaczonym celu, 1 Celowanie zostaje po ataku).
  - skrypt: morderczeStrzaly
    odPoziomu: 10
---
## Poziom 1 – Żonglerka Żelazem

Po każdym wykonanym Ataku możesz Dobyć broń miotaną bądź Przeładować broń palną.

*W Foundry: wśród darmowych działań jest przycisk „Żonglerka Żelazem”: po Ataku przeładowuje broń palną bez zużycia Akcji. Gdy zamiast tego dobywasz broń miotaną, wyjmij ją na karcie bez kosztu.*

## Poziom 2 – Wybadany Grunt

Zawsze gdy trafiasz przeciwnika, możesz go Oznaczyć.

*W Foundry: wśród darmowych działań jest przycisk „Wybadany Grunt”. Po trafieniu zaznacz przeciwnika klawiszem T i kliknij go: Oznaczenie bez zużycia Akcji.*

## Poziom 3 – Pozycjonowanie

Zawsze gdy używasz akcji Ataku Dystansowego, możesz wykonać Podstawowy Ruch.

*W Foundry: przy Ataku Dystansowym przesuń żeton sam o swój Podstawowy Ruch. Ten ruch nie zużywa Akcji.*

## Poziom 4 – Krwawe Rany

Zawsze gdy trafiasz przeciwnika, którego już trafiłeś w tej rundzie, zadaj mu 1 poziom Krwawienia.

*W Foundry: gdy trafisz przeciwnika, którego trafiłeś już w tej rundzie, karta ataku pokazuje przycisk „Nałóż: Krwawienie” (1 poziom). Trafienie liczy się po kliknięciu „Zadaj obrażenia” na karcie ataku.*

## Poziom 5 – Mordercze Tempo

**Mordercze Tempo** (reakcja)
Jeśli wykonałeś dwie akcje Ataku w tej turze, w ramach reakcji możesz wykonać kolejną Akcję Ataku.

*W Foundry: kliknij „Mordercze Tempo” na liście reakcji: otwiera okno ataku i zużywa Reakcję, a nie Akcję. To nie jest Atak Okazyjny, więc atuty działające przy Ataku Okazyjnym go nie wzmacniają. W walce przycisk jest podświetlony po dwóch Atakach w tej turze, a bez nich użycie tylko ostrzega. System liczy każdy Atak, także Atak Okazyjny.*

## Poziom 6 – Taniec Stalomiota

Zawsze gdy wykonujesz ruch, otrzymujesz 1 punkt Obrony.

*W Foundry: Obrona na karcie rośnie o 1 za każdą akcję Ruchu z listy akcji w twojej ostatniej turze. Gdy w swojej turze przesuniesz żeton bez akcji Ruchu, liczy się jeden ruch. Premia znika na początku twojej następnej tury.*

## Poziom 7 – Podwójne Ładowanie

W czasie jednej akcji Przeładowania możesz Przeładować jednocześnie dwie trzymane Bronie Dystansowe bądź Dobyć dwie Bronie Miotane znajdujące się w zasięgu twoich dłoni.

*W Foundry: przeładuj pierwszą broń jak zwykle, a potem kliknij Przeładowanie jeszcze raz dla drugiej broni i oddaj Akcję na karcie (pole Akcje). Dwie bronie miotane wyjmij na karcie przy jednym Dobyciu.*

## Poziom 8 – Krwawe Dziury

Przeciwnicy trafieni umiejętnością Na Przestrzał dwa razy w ciągu tej samej tury zaczynają Krwawić.

*W Foundry: liczą się trafienia Na Przestrzał, po których kliknięto na karcie „Zadaj obrażenia”. Przy drugim takim trafieniu tego samego przeciwnika w tej turze karta ataku ma przycisk Krwawienia.*

## Poziom 9 – W Punkt

Gdy trafiasz przeciwnika trzeci raz w rundzie, zadaj mu tyle dodatkowych obrażeń, ile ma poziomów Krwawienia.

*W Foundry: gdy trzeci raz w rundzie trafisz Krwawiącego przeciwnika, karta ataku dolicza osobne obrażenia „W Punkt (Krwawienie)” równe jego poziomowi Krwawienia; Pancerz ich nie zmniejsza. Trafienie liczy się po kliknięciu „Zadaj obrażenia” na karcie ataku.*

## Poziom 10 – Mordercze strzały

Wszystkich Krwawiących przeciwników traktuj tak, jakby byli Oznaczeni.

*W Foundry: gdy cel ataku Krwawi, okno ataku traktuje go jak Oznaczonego, więc premie za atak na Oznaczony cel zaznaczają się same. Po ataku zostaje mu 1 znacznik Celowania, jeśli jakiś miał. Kolumny Oznaczenie na liście Celowania nie musisz zaznaczać.*
