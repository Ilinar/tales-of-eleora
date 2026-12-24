---
typ: typ
nazwa: Cień
archetyp: Alchemik
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 6 – Zniknąć w Pyle: przycisk darmowej akcji Ruchu po rzucie Pyłem.
  - darmowe: inne
    opis: Po rzucie Pyłem darmowa akcja Ruchu.
    odPoziomu: 6
  # Poziom 10 – Cień: drugi przycisk darmowej akcji Ruchu po rzucie Pyłem.
  - darmowe: inne
    opis: Po rzucie Pyłem darmowa akcja Ruchu.
    odPoziomu: 10
  # Poziom 9 – Rozmycie: reakcja Gra Cieni na liście reakcji; liczy się jak Przygotowanie (skrypt rozmycie).
  - reakcja: Gra Cieni
    opis: Zasady nie opisują tej reakcji; jej skutek rozstrzyga MG.
    odPoziomu: 9
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 3 – Przyczajony w dymie: ruch przeciwnika po twoim Pyle daje kartę z Atakiem Okazyjnym.
  - skrypt: przyczajonyWDymie
    odPoziomu: 3
  # Poziom 9 – Rozmycie: Gra Cieni liczy się jak Przygotowanie.
  - skrypt: rozmycie
    odPoziomu: 9
  # Poziom 2 – Bomba Dymna: Pył do wyboru w reakcji Zawsze pod ręką, rzut Pyłem w ramach tej reakcji.
  - skrypt: bombaDymna
    odPoziomu: 2
  # Poziom 5 – Ostrze Pyłu: atak z obszaru Pyłu to atak z Zaskoczenia (pozycja okna ataku zaznaczona sama).
  - skrypt: ostrzePylu
    odPoziomu: 5
  # Poziom 7 – Dusząca Mieszanka: karta z 3 obrażeniami Obuchowymi dla przeciwnika, który zaczyna turę w dwóch twoich Pyłach.
  - skrypt: duszacaMieszanka
    odPoziomu: 7
  # Poziom 8 – Wysokie Stężenie: karta z efektem Pyłu na początku tury postaci, która z niego wyszła.
  - skrypt: wysokieStezenie
    odPoziomu: 8
# Efekty nakładane przyciskiem „Nałóż” z karty zdolności w czacie (czasowy, odPoziomu: poziom zdolności).
czasowy:
  # Poziom 7 – Dusząca Mieszanka: 3 obrażenia Obuchowe dla przeciwnika w obszarze dwóch różnych twoich Pyłów.
  - odPoziomu: 7
    nazwa: Dusząca Mieszanka
    obrazenia:
      - typ: obuchowe
        wartosc: 3
---
Rozpoczynasz grę z przedmiotem Maska Pylarza.

## Poziom 1 – Podtrzymanie

Gdy używasz akcji Przygotowania w obszarze Pyłu, Pył utrzymuje się o jedną Rundę dłużej.

*W Foundry: po Przygotowaniu w obszarze Pyłu kliknij „+1 runda” przy tym Pyle w panelu „Obszary na mapie” (zakładka Bitwa). Pył zostanie na mapie o jedną turę dłużej. Pył innej postaci przedłuża jej właściciel albo MG tym samym przyciskiem.*

## Poziom 2 – Bomba Dymna

Gdy używasz zdolności Zawsze pod ręką, możesz w ramach tej samej reakcji rzucić Pył.

*W Foundry: w reakcji „Zawsze pod ręką” możesz wybrać też Pył. Wtedy otwiera się rzut Pyłem (we wskazanego przeciwnika albo w miejsce) w ramach tej samej reakcji, a jego karta ma przycisk „Połóż obszar”. Sztuka Pyłu ubywa jak przy zwykłym rzucie.*

## Poziom 3 – Przyczajony w dymie

Przeciwnicy poruszający się po obszarze twojego Pyłu prowokują twój Atak Okazyjny.

*W Foundry: gdy przeciwnik przesunie żeton po obszarze twojego Pyłu na mapie, czat dostaje kartę z przyciskiem „Atak Okazyjny” dla ciebie. Przycisk otwiera okno ataku na tego przeciwnika i zużywa Reakcję. Działa z żetonami na mapie (siatka kwadratowa albo bez siatki; na heksach nie). Bez mapy kliknij „Atak Okazyjny” na liście reakcji.*

## Poziom 4 – Niosący Pył

> **Niosący Pył** (akcja Ruchu)
> Tej akcji Ruchu możesz użyć tylko wtedy, gdy znajdujesz się w obszarze Pyłu. Ta akcja Ruchu pozwala ci przesunąć cały obszar Pyłu o 3 metry w kierunku twojego ruchu.

*W Foundry: „Niosący Pył” jest na liście akcji: zużywa Akcję i pisze w czacie. Potem przesuń swój żeton, a obszar Pyłu przeciągnij o 3 m w tę samą stronę narzędziem Regionów na pasku po lewej. Gdy go tam nie ma, obszar przesuwa MG. Tego, czy stoisz w Pyle, system nie sprawdza.*

## Poziom 5 – Ostrze Pyłu

Gdy znajdujesz się w obszarze Pyłu, twoje ataki są atakami z Zaskoczenia.

*W Foundry: gdy twój żeton stoi w obszarze Pyłu na mapie, okno ataku samo zaznacza pozycję „Atak z Zaskoczenia”. Możesz ją odznaczyć, a gdy Pyłu nie ma na mapie, zaznaczyć ręcznie. Cel broni się wtedy jak Zaskoczony.*

## Poziom 6 – Zniknąć w Pyle

Zawsze gdy rzucasz Pyłem, możesz wykonać darmową akcję Ruchu.

*W Foundry: wśród darmowych działań w zakładce Bitwa jest przycisk „Zniknąć w Pyle”: nie zużywa Akcji i pisze w czacie. Użyj go po rzucie Pyłem i przesuń żeton sam.*

## Poziom 7 – Dusząca Mieszanka

Od tej pory wiesz, jak mieszać ze sobą różne rodzaje pyłów – gdy dwa twoje pyły zajmują ten sam obszar, nie wykluczają się; każdy przeciwnik, który na początku swojej tury znajduje się w obszarze dwóch różnych rzuconych przez ciebie pyłów, otrzymuje 3 punkty obrażeń Ogłuszających.

*W Foundry: dwa twoje obszary Pyłu mogą leżeć na mapie jeden na drugim. Gdy przeciwnik w walce zaczyna turę w obu, czat pokazuje kartę z przyciskiem „Nałóż”, który zadaje mu 3 obrażenia Obuchowe (w systemie tak nazywają się obrażenia Ogłuszające). Pył, który działa na początku tury (Pył Śnieżny, z Rusałki, Miękinog), ma swoje przyciski na tej samej karcie; efekty innych Pyłów nałożysz przyciskiem „Nałóż” przy rzucie albo w panelu „Obszary na mapie”. System liczy dwa różne obszary Pyłu, nie sprawdza, czy to różne rodzaje Pyłu. Poza walką zaznacz żeton przeciwnika i kliknij przy Duszącej Mieszance w zakładce Archetyp ikonę „Pokaż na czacie”.*

## Poziom 8 – Wysokie Stężenie

Po opuszczeniu obszaru Pyłu postać wyzwala na sobie efekt jego działania na początku swojej tury.

*W Foundry: gdy żeton postaci, która jest w walce, wyjdzie z obszaru twojego Pyłu, system to zapamiętuje. Na początku jej tury w walce czat pokazuje kartę z przyciskiem „Nałóż” z efektem tego Pyłu, także gdy Pyłu nie ma już na mapie. Działa to tylko dla żetonów, które przesunięto po mapie. Gdy obszar przeciągnięto spod żetonu, nałóż efekt przyciskiem „Nałóż na zaznaczone” przy Pyle w panelu „Obszary na mapie”.*

## Poziom 9 – Rozmycie

Zawsze gdy używasz reakcji Gra Cieni, jesteś traktowany tak, jakbyś wykonał akcję Przygotowania.

*W Foundry: od 9 poziomu na liście reakcji jest przycisk „Gra Cieni”. Zużywa Reakcję i pokazuje opis w czacie. System liczy ją jak Przygotowanie: czat to pisze, a zdolności „po Przygotowaniu” działają same. Zasady nie opisują samej Gry Cieni, więc jej skutek rozstrzyga MG.*

## Poziom 10 – Cień

Po rzuceniu Pyłem możesz natychmiast wykonać darmową Akcję Ruchu.

*W Foundry: wśród darmowych działań jest przycisk „Cień”, który działa tak jak „Zniknąć w Pyle”. Po rzucie Pyłem możesz więc użyć obu i przesunąć żeton dwa razy.*
