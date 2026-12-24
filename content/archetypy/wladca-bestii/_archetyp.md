---
typ: archetyp
nazwa: Władca Bestii
# Komendy Zwierzęcego Towarzysza: przyciski na liście akcji właściciela, gdy ma towarzysza (ramka „Towarzysze”
# na zakładce Archetyp). Opis każdej Komendy to ramka o tej samej nazwie w treści.
efekty:
  # Poziom 1 – Zwierzęcy Towarzysz, Komendy: Atakuj (atak towarzysza, jeden na turę), Ruszaj (ruch), Broń się (Obrona + Intuicja towarzysza).
  - komenda: atak
    nazwa: Atakuj
    odPoziomu: 1
  - komenda: opis
    nazwa: Ruszaj
    odPoziomu: 1
  - komenda: obrona
    nazwa: Broń się
    odPoziomu: 1
  # Poziom 1 – Zwierzęcy Towarzysz, Szybkie Komendy (Reakcja właściciela): Przeczucie, Teraz (Atak Okazyjny
  # towarzysza), Znikaj.
  - komenda: przeczucie
    nazwa: Przeczucie
    koszt: reakcja
    odPoziomu: 1
  - komenda: atakOkazyjny
    nazwa: Teraz
    koszt: reakcja
    odPoziomu: 1
  - komenda: opis
    nazwa: Znikaj
    koszt: reakcja
    odPoziomu: 1
  # Poziom 2 – Trening Obronny: pierwsza Szybka Komenda (za Reakcję) danemu towarzyszowi w turze darmowa.
  - ulga: szybkaKomenda
    koszt: darmowa
    okres: tura
    odPoziomu: 2
  # Poziom 4 – Wyraźna Komenda: +1 kość do ataków i testów towarzysza, do zaznaczenia w jego oknie po Komendzie.
  - pula: atak
    wartosc: 1
    zawsze: false
    towarzysz: rzut
    odPoziomu: 4
  - pula: test
    wartosc: 1
    zawsze: false
    towarzysz: rzut
    odPoziomu: 4
  # Poziom 5 – Kleszcze: ramka „Kleszcze” to twój Atak; Atak towarzysza na tego samego przeciwnika to osobna pozycja.
  - komenda: atakBezLimitu
    nazwa: "Kleszcze: atak towarzysza"
    koszt: darmowa
    opis: "Atak Zwierzęcego Towarzysza w ramach Kleszczy: na tego samego przeciwnika, w tym samym momencie co twój Atak."
    odPoziomu: 5
  # Poziom 8 – Wyostrzone Zmysły: po Przygotowaniu pierwsze Przeczucie w rundzie bez Reakcji (samo).
  - ulga: komenda
    nazwa: Przeczucie
    koszt: bezReakcji
    okres: runda
    zawsze: false
    gdy: przygotowanieWRundzie
    opis: Po użyciu akcji Przygotowania.
    odPoziomu: 8
  # Poziom 10 – Bez Słów: jedna darmowa Komenda w turze.
  - ulga: komenda
    koszt: darmowa
    okres: tura
    odPoziomu: 10
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 7 – Zwierzęca Flanka: gdy towarzysz stoi obok celu, twój atak wręcz jest jak z Pełnej Flanki (z mapy).
  - skrypt: zwierzecaFlanka
    odPoziomu: 7
---
## Poziom 1 – Zwierzęcy Towarzysz

Po wykupieniu 1 poziomu Władcy Bestii gracz otrzymuje możliwość wykupienia Zwierzęcego Towarzysza a dokładniej połączenia się z nim Więzią Empatyczną. Aby wejść w Więź Empatyczną ze Zwierzęciem, wybierz Zwierzę z Księgi Bestii. Przy każdym zwierzęciu podana jest statystyka Trudność – aby wejść w Więź Empatyczną, musisz mieć umiejętność Zwierzęta na poziomie równym Trudności zwierzęcia lub wyższym. Kosztem wejścia w Więź Empatyczną jest Trudność Zwierzęcia x5 punktów doświadczenia.

Więź empatyczna to na poły magiczne zespolenie dusz i umysłów dwóch istot. Istoty połączone więzią empatyczną nawzajem odczuwają swoje emocje, dzięki czemu mogą się niemal porozumiewać bez słów. Dzielą swoje radości i smutki, wspólnie odczuwają strach i ból. Za każdym razem, gdy jedna ze stron więzi empatycznej otrzyma obrażenia, druga również odczuwa psychiczny ból – otrzymuje 1 punkt nieuniknionych obrażeń Ogłuszających.

Po śmierci Zwierzęcego Towarzysza – postać otrzymuje Cechę Osowiały – która obniża Intuicje o 1 poziom i uniemożliwia połączenia się z nowym Zwierzęcym Towarzyszem na 2 tygodnie.

*W Foundry: gdy jedna strona więzi dostanie obrażenia, kliknij w czacie przycisk dla drugiej strony. Zadaje on jej 1 nieuniknione obrażenie Ogłuszające. Gdy zginie Zwierzęcy Towarzysz, kliknij w wiadomości o jego śmierci „Dodaj cechę Osowiały”. Postać dostaje wtedy cechę Osowiały z Intuicją niższą o 1 poziom. Śmierć postaci nie zmienia niczego u towarzysza. Przez 2 tygodnie nie łącz postaci z nowym towarzyszem, bo system tego nie blokuje.*

Gdy posiadasz co najmniej jednego Zwierzęcego Towarzysza, otrzymujesz możliwość wykonania następujących Komend i Szybkich Komend (reakcji obronnych towarzysza).

**Komendy:**

> **Atakuj **(akcja Komendy)
> W ramach tej akcji możesz wykonać Atak Zwierzęcym Towarzyszem. Jeden Zwierzęcy Towarzysz może w ciągu jednej tury wykonać jeden Atak w wyniku użycia tej Komendy.

> **Ruszaj **(akcja Komendy)
> W ramach tej akcji możesz wykonać ruch Zwierzęcym Towarzyszem.

> **Broń się **(akcja Komendy)
> Gdy wydasz tę Komendę, twój zwierzęcy towarzysz przygotuje się do obrony – do początku twojej następnej tury dodaj jego Intuicję do jego Obrony.

**Szybkie Komendy**

> **Przeczucie **(reakcja Uniku)
> Tej reakcji możesz użyć tylko w momencie, gdy twój Zwierzęcy Towarzysz jest atakowany. Dodaj swoją Intuicję do Obrony swojego Zwierzęcego Towarzysza na czas tego jednego ataku.

> **Teraz **(reakcja Ataku Okazyjnego)
> Możesz wykonać Atak Okazyjny za pomocą swojego Zwierzęcego Towarzysza

> **Znikaj **(reakcja Ucieczki)
> Możesz natychmiast poruszyć swojego Zwierzęcego Towarzysza o połowę jego Podstawowego Ruchu (zaokrąglając w górę).

*W Foundry: przeciągnij bestię do ramki „Zwierzęcy Towarzysze” w zakładce Archetyp. Komendy i Szybkie Komendy pojawią się wtedy jako przyciski na liście akcji.*

## Poziom 2 – Trening Obronny

Pierwsza Szybka Komenda wydana danemu Zwierzęcemu Towarzyszowi w każdej turze jest darmowa.

*W Foundry: pierwsza Szybka Komenda (Przeczucie, Teraz, Znikaj i inne Komendy za Reakcję) wydana danemu towarzyszowi w turze nie zużywa Reakcji. System liczy to osobno dla każdego towarzysza, a karta w czacie pokazuje „Trening Obronny: Darmowa”.*

## Poziom 3 – Trening Towarzysza

Trenujesz swojego towarzysza. Możesz podnieść dwa wybrane przez siebie jego atrybuty.

*W Foundry: wpisz wyższe atrybuty na karcie towarzysza. System nie pilnuje, które atrybuty już podniosłeś.*

## Poziom 4 – Wyraźna Komenda

Gdy używasz komend dodaj 1 kostkę do testów wykonywanych przez Zwierzęcego Towarzysza.

*W Foundry: okna ataku i testu twojego towarzysza mają pozycję „Wyraźna Komenda” (+1 kość). Zaznacz ją, gdy towarzysz rzuca po twojej Komendzie.*

## Poziom 5 – Kleszcze

> **Kleszcze **(akcja Ataku)
> W ramach tej akcji Ataku ty i twój zwierzęcy towarzysz możecie zaatakować jednego przeciwnika w tym samym momencie. Atakowany przeciwnik musi znajdować się w zasięgu twoim i twojego zwierzęcego towarzysza.

*W Foundry: przycisk „Kleszcze” na liście akcji otwiera okno twojego Ataku i zabiera Akcję. Atak towarzysza na tego samego przeciwnika wykonaj przyciskiem „Kleszcze: atak towarzysza” (Komenda darmowa, bez limitu jednego Ataku na turę).*

## Poziom 6 – Trening Towarzysza

Trenujesz swojego towarzysza. Możesz podnieść dwa wybrane przez siebie jego atrybuty.

*W Foundry: wpisz wyższe atrybuty na karcie towarzysza. System nie pilnuje, które atrybuty już podniosłeś.*

## Poziom 7 – Zwierzęca Flanka

Gdy twój towarzysz sąsiaduje z przeciwnikiem, twoje ataki traktowane są tak, jakbyś atakował z Pełnej Flanki.

*W Foundry: gdy na mapie żeton twojego Zwierzęcego Towarzysza stoi obok celu, okno twojego ataku wręcz zaznacza samo pozycję „Flanka”. Towarzysz musi być połączony z tobą w ramce „Towarzysze” na zakładce Archetyp. Przy ataku dystansowym albo bez żetonów na mapie zaznacz „Flanka” sam.*

## Poziom 8 – Wyostrzone Zmysły

Po użyciu akcji Przygotowania pierwsze użycie Przeczucia w tej rundzie nie zużywa reakcji.

*W Foundry: po Przygotowaniu w tej rundzie pierwsze Przeczucie samo nie zużywa Reakcji. W innej sytuacji okno pyta o koszt i możesz wybrać „Wyostrzone Zmysły: Darmowa” sam. Po pierwszym Przeczuciu w rundzie pozycja ma dopisek, że już była.*

## Poziom 9 – Trening Towarzysza

Trenujesz swojego towarzysza. Możesz podnieść dwa wybrane przez siebie jego atrybuty.

*W Foundry: wpisz wyższe atrybuty na karcie towarzysza. System nie pilnuje, które atrybuty już podniosłeś.*

## Poziom 10 – Bez Słów

W każdej turze możesz wykonać jedną darmową Komendę.

*W Foundry: pierwsza Komenda w turze nie zużywa Akcji ani Reakcji, a karta w czacie pokazuje „Bez Słów: Darmowa”. Komendy darmowe z natury (atak towarzysza w Kleszczach) się nie liczą.*
