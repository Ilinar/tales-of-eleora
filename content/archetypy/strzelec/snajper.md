---
typ: typ
nazwa: Snajper
archetyp: Strzelec
# Efekty zdolności (odPoziomu: poziom zdolności).
efekty:
  # Poziom 3 – Seria: 2 kości do Ataku za każdego przeciwnika powalonego w Serii (system liczy Serię sam).
  - pula: atak
    wartosc: 2
    zaKazde: powaleniaSeria
    odPoziomu: 3
  # Poziom 1 – Snajperskie Przeładowanie: darmowe Celowanie po Przeładowaniu.
  - darmowe: celowanie
    opis: Po Przeładowaniu, na wybranego przeciwnika.
    odPoziomu: 1
  # Poziom 2 – Znak Śmierci: drugi znacznik Celowania przy Oznaczeniu Zaskoczonego przeciwnika albo bez reakcji.
  - darmowe: celowanie
    opis: Gdy Oznaczasz przeciwnika, który jest Zaskoczony albo wyczerpał reakcje w tej rundzie. Drugi znacznik Celowania.
    gdy: wskazanyZaskoczonyLubBezReakcji
    odPoziomu: 2
  # Poziom 5 – Idealny Moment: darmowy Atak po położeniu trzeciego znacznika Celowania.
  - darmowe: atak
    opis: Gdy położysz na przeciwniku trzeci znacznik Celowania, a jest w zasięgu i broń jest przeładowana. Na tego przeciwnika.
    odPoziomu: 5
  # Poziom 6 – Punkt Witalny: Krwawienie od 4 Obrażeń Fizycznych.
  - stan: krwawienie
    wartosc: 1
    prog: 4
    typ: fizyczne
    odPoziomu: 6
  # Poziom 7 – Odruch: darmowe Przeładowanie, gdy twój atak Powala przeciwnika.
  - darmowe: przeladowanie
    opis: Gdy twój atak Powala przeciwnika.
    odPoziomu: 7
  # Poziom 9 – Snajperska Precyzja: +1 obrażeń za każdy punkt przebicia Pancerza ponad Pancerz przeciwnika.
  - bron: nadwyzka
    wartosc: 1
    odPoziomu: 9
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 8 – Na Wylot: połowa obrażeń dla postaci za głównym celem (do 2 m).
  - skrypt: naWylot
    odPoziomu: 8
  # Poziom 10 – Niespodziewany Strzał: atak na przeciwnika, którego w tej walce jeszcze nie atakowałeś, to atak z Zaskoczenia.
  - skrypt: niespodziewanyStrzal
    odPoziomu: 10
---
## Poziom 1 – Snajperskie Przeładowanie

Zawsze gdy Przeładowujesz, możesz położyć jeden znacznik Celowania na wybranym przeciwniku.

*W Foundry: wśród darmowych działań jest przycisk „Snajperskie Przeładowanie”. Po Przeładowaniu zaznacz przeciwnika klawiszem T i kliknij go: Celowanie bez zużycia Akcji.*

## Poziom 2 – Znak Śmierci

Gdy Oznaczasz przeciwnika, który jest Zaskoczony (bądź wyczerpał wszystkie reakcje w tej rundzie), możesz położyć na nim dwa znaczniki Celowania.

*W Foundry: wśród darmowych działań jest przycisk „Znak Śmierci”. Po takim Oznaczeniu kliknij go przy tym samym przeciwniku: drugi znacznik Celowania bez zużycia Akcji. W walce, gdy wskazujesz przeciwnika (klawisz T), przycisk jest podświetlony, jeśli ten przeciwnik jest Zaskoczony albo Rozproszony albo nie ma już Reakcji; inaczej użycie tylko ostrzega.*

## Poziom 3 – Seria

Jeśli twój strzał powalił przeciwnika, otrzymujesz 2 kostki do następnego Ataku. Bonus do Ataku rośnie za każdego powalonego przeciwnika w Serii.

*W Foundry: okno ataku ma pozycję „Seria” z liczbą przeciwników powalonych w Serii i dodaje 2 kości za każdego. Seria trwa, póki każdy twój kolejny atak kończy się Powaleniem nałożonym przyciskiem stanu na jego karcie ataku; atak bez Powalenia ją przerywa. Powalenia nałożonego ręcznie z HUD-u i tego, czy atak był strzałem, system nie sprawdza. Gdy liczba się nie zgadza, popraw ją w oknie.*

## Poziom 4 – Zmiana Pozycji

Gdy trafiasz przeciwnika z co najmniej 3 znacznikami Celowania, możesz natychmiast wykonać akcję Ruchu.

*W Foundry: po takim trafieniu przesuń żeton sam o swój Podstawowy Ruch. Ten ruch nie zużywa Akcji.*

## Poziom 5 – Idealny Moment

Zawsze gdy położysz na przeciwniku trzeci znacznik Celowania, możesz natychmiast wykonać przeciw niemu darmowy Atak, jeśli jest w zasięgu twojej broni, a ona jest przeładowana.

*W Foundry: wśród darmowych działań jest przycisk „Idealny Moment”, który otwiera okno ataku i nie zużywa Akcji. Okno ostrzega, gdy na celu leży mniej niż 3 twoje znaczniki Celowania albo cel stoi poza zasięgiem broni (żetony na mapie), a karta ataku pisze, gdy broń nie była naładowana.*

## Poziom 6 – Punkt Witalny

Twoje ataki, które zadają co najmniej 4 punkty Obrażeń Fizycznych wywołują Krwawienie.

*W Foundry: gdy atak zada co najmniej 4 Obrażenia Fizyczne, karta ataku ma przycisk „Nałóż: Krwawienie”.*

## Poziom 7 – Odruch

Gdy twój atak Powala przeciwnika, możesz natychmiast wykonać akcję Przeładowania.

*W Foundry: wśród darmowych działań jest przycisk „Odruch”. Kliknij go, gdy twój atak Powali przeciwnika: Przeładowanie bez zużycia Akcji.*

## Poziom 8 – Na Wylot

Gdy twój Atak Dystansowy nie jest w żaden sposób Zasłonięty, możesz zadać połowę obrażeń następnej postaci na linii strzału – jeśli znajduje się nie dalej niż 2 metry od pierwszego trafionego.

*W Foundry: najpierw wskaż główny cel, potem postać za nim na linii strzału. Ta postać się nie broni: kliknij przy niej „Na linii strzału”, a gdy główny cel odpowie na atak i zostanie trafiony, karta pokaże połowę (w dół) jego obrażeń przed Pancerzem, zmniejszoną przez Pancerz tej postaci. Działa tylko z mapą: system sprawdza, czy postać stoi na linii za głównym celem i nie dalej niż 2 metry od niego, a okno ataku ostrzega, gdy na linii strzału stoi ktoś albo cel stoi w Pyle Węgielnym (atak Zasłonięty).*

## Poziom 9 – Snajperska Precyzja

Za każdy punkt Redukcji Pancerza powyżej Pancerza przeciwnika zadajesz dodatkowy punkt obrażeń.

*W Foundry: karta ataku sama dolicza 1 obrażenie za każdy punkt przebicia Pancerza ponad Pancerz celu.*

## Poziom 10 – Niespodziewany Strzał

Zawsze gdy wykonujesz pierwszy atak na nowego przeciwnika, potraktuj go jako Zaskoczonego.

*W Foundry: w walce okno ataku na przeciwnika, którego jeszcze nie atakowałeś, ma zaznaczoną pozycję „Atak z Zaskoczenia”: cel broni się jak Zaskoczony, a premie do ataków z Zaskoczenia zaznaczają się same. Przy ataku na kilku przeciwników jak Zaskoczeni bronią się tylko ci, których atakujesz pierwszy raz. Gdy postaci nie ma na liście walki, zaznacz tę pozycję sam.*
