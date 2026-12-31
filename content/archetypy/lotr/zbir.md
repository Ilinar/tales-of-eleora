---
typ: typ
nazwa: Zbir
archetyp: Łotr
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 3 – Brudne Sztuczki: przycisk „Brudne Sztuczki” z listy reakcji bez Reakcji (sam).
  - ulga: akcja
    nazwa: Brudne Sztuczki
    koszt: bezReakcji
    odPoziomu: 3
  # Poziom 5 – Grad Ciosów: ramka reakcji podświetlona po Brudnych Sztuczkach w tej rundzie (warunek dla ramki).
  - reakcja: Grad Ciosów
    gdy: brudneSztuczkiWRundzie
    odPoziomu: 5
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
  # Poziom 2 – Z Bara!: darmowy Atak przy akcji Ruchu (Brudna Sztuczka – Odepchnięcie, skrypt `zBara`).
  - darmowe: atak
    opis: Przy akcji Ruchu; Atak traktowany jako Brudna Sztuczka – Odepchnięcie.
    odPoziomu: 2
  # Poziom 4 – Garda: do końca rundy Unik dodaje Siłę zamiast Zręczności (pozycja do zaznaczenia w oknie Uniku).
  - zamiana: unik
    atrybut: sila
    zawsze: false
    odPoziomu: 4
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 2 – Z Bara!: okno ataku z tej pozycji ma zaznaczone Odepchnięcie zamiast obrażeń z Przebić.
  - skrypt: zBara
    odPoziomu: 2
  # Poziom 3 – Brudne Sztuczki: w ataku bez broni cztery pozycje „Brudna Sztuczka” do wyboru.
  - skrypt: brudnaSztuczkaAtakiem
    odPoziomu: 3
  # Poziom 7 – Błyskawiczne ciosy: drugi Atak w rundzie liczy się jak Przygotowanie.
  - skrypt: blyskawiczneCiosy
    odPoziomu: 7
  # Poziom 8 – Zaskakujący Cios: atak z Gradu Ciosów to atak z Zaskoczenia (pozycja zaznacza się sama).
  - skrypt: zaskakujacyCios
    odPoziomu: 8
---
## Poziom 1 – Kombinacja

Po użyciu Brudnych Sztuczek twoje Ataki do końca rundy zadają o 1 punkt obrażeń więcej.

*W Foundry: po Brudnych Sztuczkach okno ataku do końca rundy ma zaznaczoną pozycję „Kombinacja” (1 obrażenie więcej). Liczą się Brudne Sztuczki z listy reakcji, atak bez broni z zaznaczoną „Brudną Sztuczką” i atak z przycisku „Z Bara!”.*

## Poziom 2 – Z Bara!

Zawsze gdy wykonujesz akcję Ruchu, możesz wykonać darmowy Atak traktowany jako Brudna Sztuczka – Odepchnięcie; jeśli trafisz i odepchniesz przeciwnika, możesz zakończyć ruch na zajmowanym dotąd przez niego polu.

*W Foundry: wśród darmowych działań jest przycisk „Z Bara!”: otwiera okno ataku, które nie zużywa Akcji. Pozycja „Z Bara!” jest w nim zaznaczona: atak zadaje tylko obrażenia podstawowe, a karta pokazuje, o ile metrów odpychasz cel (1 metr za każde Przebicie). Żetony przesuwasz sam. Odznacz pozycję, jeśli wolisz zwykłe obrażenia.*

## Poziom 3 – Brudne Sztuczki

Nie musisz wykonywać reakcji, aby wykonać Brudne Sztuczki – zawsze gdy wykonujesz atak bez broni, możesz zdecydować, że będzie Brudną Sztuczką.

*W Foundry: okno ataku bez broni ma cztery pozycje „Brudna Sztuczka”: Odepchnięcie, Schwytanie, Powalenie i Oślepienie. Zaznacz jedną, a Przebicia nie zadadzą obrażeń (podstawowe zostają). Karta ataku pokaże metry Odepchnięcia albo przycisk „Nałóż”. Kombinacja zaznaczy się sama. Możesz też kliknąć „Brudne Sztuczki” na liście reakcji: przycisk nie zużyje Reakcji.*

## Poziom 4 – Garda

> **Garda** (akcja Przygotowania)
> Do końca rundy twoje Uniki dodają twoją Siłę zamiast Zręczności do Obrony.

*W Foundry: przycisk „Garda” na liście akcji zużywa Akcję i ogłasza Gardę w czacie. Do końca rundy zaznaczaj w oknie Uniku pozycję „Garda”: Siła zamiast Zręczności. Czy Garda daje też to, co zwykłe Przygotowanie, strona nie mówi (pytanie do autora); system liczy ją tylko jako Gardę.*

## Poziom 5 – Grad Ciosów

**Grad Ciosów **(reakcja Ataku Okazyjnego)
Wykonaj Atak Okazyjny. Tej reakcji możesz użyć zawsze, gdy użyjesz Brudnych Sztuczek.

*W Foundry: przycisk „Grad Ciosów” na liście reakcji otwiera okno Ataku Okazyjnego i zużywa Reakcję. W walce jest podświetlony po Brudnych Sztuczkach (także z okna ataku albo Z Bara!) w tej rundzie, a bez nich użycie tylko ostrzega.*

## Poziom 6 – Przepychanie

> Gdy używasz Szarży, możesz użyć Z Bara na każdym polu, przez które przejdziesz.

*W Foundry: na każdym polu Szarży użyj przycisku „Z Bara!” wśród darmowych działań. System nie liczy pól.*

## Poziom 7 – Błyskawiczne ciosy

Gdy wykonasz co najmniej dwa Ataki w jednej rundzie, jesteś traktowany tak, jakbyś wykonał akcję Przygotowania.

*W Foundry: po drugim Ataku w rundzie czat pisze, że jesteś traktowany tak, jakbyś wykonał Przygotowanie, a zdolności „po Przygotowaniu” działają same.*

## Poziom 8 – Zaskakujący Cios

Twoje ataki w ramach Gradu Ciosów są Atakami z Zaskoczenia.

*W Foundry: okno ataku z przycisku „Grad Ciosów” ma zaznaczoną pozycję „Atak z Zaskoczenia”: cel broni się jak Zaskoczony, a premie do ataków z Zaskoczenia zaznaczają się same.*

## Poziom 9 – Rozgromienie

Za każdego trafionego w tej turze przeciwnika otrzymujesz jedną kostkę do wszystkich następnych ataków do końca tury.

*W Foundry: okno ataku ma pozycję „Rozgromienie” z liczbą przeciwników trafionych w tej turze i dodaje 1 kość za każdego. Trafienie liczy się po kliknięciu „Zadaj obrażenia” na karcie ataku. Liczbę możesz poprawić w oknie.*

## Poziom 10 – Wir Pięści

Pierwszy Grad Ciosów w turze nie zużywa reakcji.

*W Foundry: okno ataku Gradu Ciosów (przycisk na liście reakcji) ma pozycję „Wir Pięści: Darmowa”. Przy pierwszym Gradzie Ciosów w turze jest zaznaczona sama i atak nie zużywa Reakcji.*
