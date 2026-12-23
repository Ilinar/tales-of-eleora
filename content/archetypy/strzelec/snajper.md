---
typ: typ
nazwa: Snajper
archetyp: Strzelec
# Efekty zdolności (odPoziomu: poziom zdolności).
efekty:
  # Poziom 3 – Seria: 2 kości do Ataku za każdego przeciwnika powalonego w Serii (liczbę wpisuje gracz).
  - pula: atak
    wartosc: 2
    zaKazde: przeciwnicy powaleni w Serii
    odPoziomu: 3
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 8 – Na Wylot: połowa obrażeń dla postaci za głównym celem (do 2 m).
  - skrypt: naWylot
    odPoziomu: 8
---
## Poziom 1 – Snajperskie Przeładowanie

Zawsze gdy Przeładowujesz, możesz położyć jeden znacznik Celowania na wybranym przeciwniku.

## Poziom 2 – Znak Śmierci

Gdy Oznaczasz przeciwnika, który jest Zaskoczony (bądź wyczerpał wszystkie reakcje w tej rundzie), możesz położyć na nim dwa znaczniki Celowania.

## Poziom 3 – Seria

Jeśli twój strzał powalił przeciwnika, otrzymujesz 2 kostki do następnego Ataku. Bonus do Ataku rośnie za każdego powalonego przeciwnika w Serii.

*W Foundry: okno ataku ma pozycję „Seria”: wpisz, ilu przeciwników powaliłeś w Serii, a system doda 2 kości za każdego. Powaleń system nie liczy.*

## Poziom 4 – Zmiana Pozycji

Gdy trafiasz przeciwnika z co najmniej 3 znacznikami Celowania, możesz natychmiast wykonać akcję Ruchu.

## Poziom 5 – Idealny Moment

Zawsze gdy położysz na przeciwniku trzeci znacznik Celowania, możesz natychmiast wykonać przeciw niemu darmowy Atak, jeśli jest w zasięgu twojej broni, a ona jest przeładowana.

## Poziom 6 – Punkt Witalny

Twoje ataki, które zadają co najmniej 4 punkty Obrażeń Fizycznych wywołują Krwawienie.

## Poziom 7 – Odruch

Gdy twój atak Powala przeciwnika, możesz natychmiast wykonać akcję Przeładowania.

## Poziom 8 – Na Wylot

Gdy twój Atak Dystansowy nie jest w żaden sposób Zasłonięty, możesz zadać połowę obrażeń następnej postaci na linii strzału – jeśli znajduje się nie dalej niż 2 metry od pierwszego trafionego.

*W Foundry: najpierw wskaż główny cel, potem postać za nim na linii strzału. Ta postać się nie broni: kliknij przy niej „Bez obrony”, a gdy główny cel odpowie na atak i zostanie trafiony, karta pokaże połowę (w dół) jego obrażeń przed Pancerzem, zmniejszoną przez Pancerz tej postaci. Działa tylko z mapą: system sprawdza, czy postać stoi na linii za głównym celem i nie dalej niż 2 metry od niego. Tego, czy atak nie jest Zasłonięty, system nie sprawdza.*

## Poziom 9 – Snajperska Precyzja

Za każdy punkt Redukcji Pancerza powyżej Pancerza przeciwnika zadajesz dodatkowy punkt obrażeń.

## Poziom 10 – Niespodziewany Strzał

Zawsze gdy wykonujesz pierwszy atak na nowego przeciwnika, potraktuj go jako Zaskoczonego.
