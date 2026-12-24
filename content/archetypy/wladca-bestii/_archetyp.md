---
typ: archetyp
nazwa: Władca Bestii
# Komendy Zwierzęcego Towarzysza: przyciski na liście akcji właściciela, gdy ma towarzysza (ramka „Towarzysze”
# na zakładce Archetyp). Opis każdej Komendy to ramka o tej samej nazwie w treści.
efekty:
  # Poziom 1 – Komendy: Atakuj (atak towarzysza, jeden na turę), Ruszaj (ruch), Broń się (Obrona + Intuicja towarzysza).
  - komenda: atak
    nazwa: Atakuj
    odPoziomu: 1
  - komenda: opis
    nazwa: Ruszaj
    odPoziomu: 1
  - komenda: obrona
    nazwa: Broń się
    odPoziomu: 1
  # Poziom 2 – Szybkie Komendy (Reakcja właściciela): Przeczucie, Teraz (Atak Okazyjny towarzysza), Znikaj.
  - komenda: przeczucie
    nazwa: Przeczucie
    koszt: reakcja
    odPoziomu: 2
  - komenda: atakOkazyjny
    nazwa: Teraz
    koszt: reakcja
    odPoziomu: 2
  - komenda: opis
    nazwa: Znikaj
    koszt: reakcja
    odPoziomu: 2
  # Poziom 5 – Kleszcze: ramka „Kleszcze” to twój Atak; Atak towarzysza na tego samego przeciwnika to osobna pozycja.
  - komenda: atakBezLimitu
    nazwa: "Kleszcze: atak towarzysza"
    koszt: darmowa
    opis: "Atak Zwierzęcego Towarzysza w ramach Kleszczy: na tego samego przeciwnika, w tym samym momencie co twój Atak."
    odPoziomu: 5
  # Poziom 4 – Trening Obronny: pierwsza Szybka Komenda (za Reakcję) danemu towarzyszowi w turze darmowa.
  - ulga: szybkaKomenda
    koszt: darmowa
    okres: tura
    odPoziomu: 4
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
### Zwierzęcy Towarzysz

Po wykupieniu Archetypu Władca Bestii jesteś w stanie połączyć się Więzią Empatyczną z jednym zwierzęciem bądź bestią.

Aby wejść w Więź Empatyczną ze Zwierzęciem, wybierz Zwierzę z Księgi Bestii. Przy każdym zwierzęciu podana jest statystyka Trudność – aby wejść w Więź Empatyczną, musisz mieć umiejętność Zwierzęta na poziomie równym Trudności zwierzęcia lub wyższym.

Kosztem wejścia w Więź Empatyczną jest Trudność Zwierzęcia x5 punktów doświadczenia.

Zwierzę, z którym wejdziesz w Więź Empatyczną to twój Zwierzęcy Towarzysz.

> Więź empatyczna to na poły magiczne zespolenie dusz i umysłów dwóch istot. Istoty połączone więzią empatyczną nawzajem odczuwają swoje emocje, dzięki czemu mogą się niemal porozumiewać bez słów. Dzielą swoje radości i smutki, wspólnie odczuwają strach i ból.

Za każdym razem, gdy jedna ze stron więzi empatycznej otrzyma obrażenia, druga również odczuwa psychiczny ból – otrzymuje 1 punkt nieuniknionych obrażeń Ogłuszających. Śmierć jednej ze stron więzi empatycznej jest dla drugiej strony utratą części samego siebie, często trauma jest tak silna, że może zabić przeżywającą ją istotę. Po śmierci jednej ze stron druga otrzymuje 5 obrażeń, a ponadto musi zdać test Woli o trudności 3 lub traci 1 punkt Intuicji.

*W Foundry: gdy jedna strona więzi dostanie obrażenia, wiadomość w czacie ma dla drugiej strony przycisk, który zadaje jej 1 nieuniknione obrażenie Ogłuszające. Gdy jedna strona zginie, przycisk zadaje drugiej 5 nieuniknionych obrażeń Ogłuszających, a drugi przycisk otwiera test Woli o Trudności 3. Intuicję po nieudanym teście obniż sam na karcie.*

## Poziom 1 – Komendy

Na pierwszym poziomie Władca Bestii uczy się dwóch podstawowych Komend: Atakuj i Ruszaj. Kolejnych Komend możesz nauczyć się, zdobywając kolejne poziomy w tym Archetypie lub wykupując specjalne zdolności. Część Komend może być użyta tylko przez konkretny gatunek zwierząt.

> **Atakuj **(akcja Komendy)
> W ramach tej akcji możesz wykonać Atak Zwierzęcym Towarzyszem. Jeden Zwierzęcy Towarzysz może w ciągu jednej tury wykonać jeden Atak w wyniku użycia tej Komendy.

> **Ruszaj **(akcja Komendy)
> W ramach tej akcji możesz wykonać ruch Zwierzęcym Towarzyszem.

> **Broń się **(akcja Komendy)
> Gdy wydasz tę Komendę, twój zwierzęcy towarzysz przygotuje się do obrony – do początku twojej następnej tury dodaj jego Intuicję do jego Obrony.

## Poziom 2 – Szybkie Komendy

> **Przeczucie **(reakcja Uniku)
> Tej reakcji możesz użyć tylko w momencie, gdy twój Zwierzęcy Towarzysz jest atakowany. Dodaj swoją Intuicję do Obrony swojego Zwierzęcego Towarzysza na czas tego jednego ataku.

> **Teraz **(reakcja Ataku Okazyjnego)
> Możesz wykonać Atak Okazyjny za pomocą swojego Zwierzęcego Towarzysza

> **Znikaj **(reakcja Ucieczki)
> Możesz natychmiast poruszyć swojego Zwierzęcego Towarzysza o połowę jego Podstawowego Ruchu (zaokrąglając w górę).

## Poziom 3 – Trening Towarzysza

Trenujesz swojego towarzysza. Możesz podnieść dwa wybrane przez siebie jego atrybuty.

*W Foundry: wpisz wyższe atrybuty na karcie towarzysza. System nie pilnuje, które atrybuty już podniosłeś.*

## Poziom 4 – Trening Obronny

Pierwsza Szybka Komenda wydana danemu Zwierzęcemu Towarzyszowi w każdej turze jest darmowa.

*W Foundry: pierwsza Szybka Komenda (Przeczucie, Teraz, Znikaj i inne Komendy za Reakcję) wydana danemu towarzyszowi w turze nie zużywa Reakcji. System liczy to osobno dla każdego towarzysza, a karta w czacie pokazuje „Trening Obronny: Darmowa”.*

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
