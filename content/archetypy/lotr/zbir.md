---
typ: typ
nazwa: Zbir
archetyp: Łotr
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 10 – Wir Pięści: pierwszy Grad Ciosów w turze bez Reakcji (pozycja kosztu w oknie ataku).
  - ulga: zdolnosc
    nazwa: Grad Ciosów
    koszt: bezReakcji
    okres: tura
    odPoziomu: 10
  # Poziom 1 – Kombinacja: po Brudnych Sztuczkach +1 obrażenie do końca rundy.
  - bron: obrazenia
    wartosc: 1
    zawsze: false
    gdy: brudneSztuczkiWRundzie
    odPoziomu: 1
  # Poziom 9 – Rozgromienie: 1 kość do Ataku za każdego przeciwnika trafionego w tej turze.
  - pula: atak
    wartosc: 1
    zaKazde: trafieniPrzeciwnicyTura
    odPoziomu: 9
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 7 – Błyskawiczne ciosy: drugi Atak w rundzie liczy się jak Przygotowanie.
  - skrypt: blyskawiczneCiosy
    odPoziomu: 7
---
## Poziom 1 – Kombinacja

Po użyciu Brudnych Sztuczek twoje Ataki do końca rundy zadają o 1 punkt obrażeń więcej.

*W Foundry: po Brudnych Sztuczkach z listy reakcji okno ataku do końca rundy ma zaznaczoną pozycję „Kombinacja” (1 obrażenie więcej). Brudnej Sztuczki wykonanej atakiem bez broni (poziom 3) system nie widzi: wtedy zaznacz pozycję sam.*

## Poziom 2 – Z Bara!

Zawsze gdy wykonujesz akcję Ruchu, możesz wykonać darmowy Atak traktowany jako Brudna Sztuczka – Odepchnięcie; jeśli trafisz i odepchniesz przeciwnika, możesz zakończyć ruch na zajmowanym dotąd przez niego polu.

## Poziom 3 – Brudne Sztuczki

Nie musisz wykonywać reakcji, aby wykonać Brudne Sztuczki – zawsze gdy wykonujesz atak bez broni, możesz zdecydować, że będzie Brudną Sztuczką.

## Poziom 4 – Garda

> **Garda** (akcja Przygotowania)
> Do końca rundy twoje Uniki dodają twoją Siłę zamiast Zręczności do Obrony.

## Poziom 5 – Grad Ciosów

**Grad Ciosów **(reakcja Ataku Okazyjnego)
Wykonaj Atak Okazyjny. Tej reakcji możesz użyć zawsze, gdy użyjesz Brudnych Sztuczek.

## Poziom 6 – Przepychanie

> Gdy używasz Szarży, możesz użyć Z Bara na każdym polu, przez które przejdziesz.

## Poziom 7 – Błyskawiczne ciosy

Gdy wykonasz co najmniej dwa Ataki w jednej rundzie, jesteś traktowany tak, jakbyś wykonał akcję Przygotowania.

*W Foundry: po drugim Ataku w rundzie czat pisze, że jesteś traktowany tak, jakbyś wykonał Przygotowanie, a zdolności „po Przygotowaniu” działają same.*

## Poziom 8 – Zaskakujący Cios

Twoje ataki w ramach Gradu Ciosów są Atakami z Zaskoczenia.

## Poziom 9 – Rozgromienie

Za każdego trafionego w tej turze przeciwnika otrzymujesz jedną kostkę do wszystkich następnych ataków do końca tury.

*W Foundry: okno ataku ma pozycję „Rozgromienie” z liczbą przeciwników trafionych w tej turze i dodaje 1 kość za każdego. Trafienie liczy się po kliknięciu „Zadaj obrażenia” na karcie ataku. Liczbę możesz poprawić w oknie.*

## Poziom 10 – Wir Pięści

Pierwszy Grad Ciosów w turze nie zużywa reakcji.

*W Foundry: okno ataku Gradu Ciosów (przycisk na liście reakcji) ma pozycję „Wir Pięści: Darmowa”. Przy pierwszym Gradzie Ciosów w turze jest zaznaczona sama i atak nie zużywa Reakcji.*
