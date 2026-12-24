---
typ: typ
nazwa: Karmazynowi Magowie
archetyp: Mag
efekty:
  # Poziom 2 – Chwytanie: +3 kości do Inkantacji Alokacji Na Kogoś.
  - pula: magia
    wartosc: 3
    forma: arkana
    zaklecie: Na Kogoś
    odPoziomu: 2
  # Poziom 4 – Uczucie Siły: +1 kość do Inkantacji za każdego Unieruchomionego przez postać przeciwnika (liczbę wpisuje gracz).
  - pula: magia
    wartosc: 1
    zaKazde: Unieruchomiony przez ciebie przeciwnik
    forma: arkana
    odPoziomu: 4
  # Poziom 5 – Pełna Kontrola: Wolne Słowa Kontroli nie zmniejszają Koncentracji.
  - inkantacja: bezKoncentracji
    forma: arkana
    grupa: slowa-kontroli
    odPoziomu: 5
  # Poziom 7 – Napięcie: +3 kości do Wolnych Słów Kontroli po Przygotowaniu (pozycja do zaznaczenia).
  - pula: magia
    wartosc: 3
    zawsze: false
    forma: arkana
    grupa: slowa-kontroli
    odPoziomu: 7
  # Poziom 10 – Arcypętanie: Projekcje Pętające i Słowa Kontroli mają Poziom niższy o 1 (najniżej 1).
  - inkantacja: poziom
    wartosc: 1
    forma: arkana
    grupa: projekcje-petajace
    odPoziomu: 10
  - inkantacja: poziom
    wartosc: 1
    forma: arkana
    grupa: slowa-kontroli
    odPoziomu: 10
przedmioty:
  # Poziom 3 – Formuła Pętająca.
  - przedmioty: [Formuła Pętająca]
    odPoziomu: 3
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 6 – Zaciskające się więzy: Wyzwolenie spod twojego Łańcucha daje kartę z obrażeniami.
  - skrypt: zaciskajaceWiezy
    odPoziomu: 6
  # Poziom 9 – Swoboda Działania: pierwsze Słowo Kontroli w turze za Akcję oddaje ją od razu.
  - skrypt: swobodaDzialania
    odPoziomu: 9
  # Poziom 8 – Pewny Chwyt: cel Inkantacji Na Kogoś broni się jak przy ataku z Zaskoczenia.
  - skrypt: pewnyChwyt
    odPoziomu: 8
---
Należący do prywatnej służby Casmira magowie ci specjalizują się w zaklęciach pętających.

## Poziom 1 – Projekcje Pętające

Adepci Karmazynowego Bractwa otrzymują dostęp do tylko im znanych projekcji opracowanych z myślą o pętaniu przeciwników. Masz dostęp do Projekcji Pętających i Wolnych Słów Kontroli.

*W Foundry: słowa, których postać się uczy, przeciągnij na kartę z kompendium „Arkana” (foldery „Projekcje Pętające” i „Słowa Kontroli”). System nie sprawdza, kto może się ich uczyć.*

## Poziom 2 – Chwytanie

Karmazynowi Magowie otrzymują premię 3 kości do testów Alokacji – Na Kogoś.

*W Foundry: okno Inkantacji Słowa Na Kogoś samo dolicza 3 kości (pozycja „Chwytanie”).*

## Poziom 3 – Formuła Pętająca

Najpilniej strzeżonym sekretem Karmazynowego Bractwa jest jego wyjątkowa formuła o otwartej budowie, która pozwala wytworzyć Projekcję, następnie alokować ją na cel, by potem dodawać kolejne Intencje. Rzucone w ten sposób zaklęcie przykleja się do celu, a mag może stopniowo dodawać kolejne efekty.

Należy pamiętać, że ta formuła zachowuje tę budowę tylko w przypadku użycia projekcji Łańcucha lub Pola Łańcuchów.

Nie da się użyć 2 jednakowych Intencji w jednej formule.

Formułę kończy utrata przytomności lub Wyzwolenie się ostatniego Unieruchomionego zaklęciem, słowo Zamknięcia bądź Zerwanie zaklęcia.

> **Projekcja > Alokacja > Intencja (+) > Zamknięcie**

*W Foundry: postać dostaje Formułę Pętającą z kompendium „Arkana”, gdy osiągnie ten poziom. Okno Inkantacji ostrzega, gdy Projekcją nie jest Łańcuch ani Pole Łańcuchów i gdy Intencja padła już w tej formule (słowo możesz inkantować). Gdy ostatni Unieruchomiony się wyzwoli albo stracisz przytomność, kliknij „Zerwij” przy formule.*

## Poziom 4 – Uczucie Siły

Otrzymujesz jedną kostkę do Inkantacji za każdego Unieruchomionego przez ciebie przeciwnika.

*W Foundry: okno Inkantacji Słowa Mocy ma pozycję „Uczucie Siły” z polem na liczbę. Wpisz w nim, ilu przeciwników Unieruchomiłeś, a okno doda tyle kości.*

## Poziom 5 – Pełna Kontrola

Twoje Wolne Słowa Kontroli nie zmniejszają twojej Koncentracji.

*W Foundry: przy Inkantacji Słowa Kontroli okno zaznacza pozycję „Pełna Kontrola”: zaklęcie trwa, a Koncentracja nie spada.*

## Poziom 6 – Zaciskające się więzy

Każdy przeciwnik Unieruchomiony twoim Łańcuchem otrzymuje 1 punkt nieuniknionych obrażeń Ogłuszających za każdy poziom Unieruchomienia za każdym razem, gdy używa reakcji Wyzwolenia.

*W Foundry: gdy przeciwnik spróbuje się wyzwolić (Hart albo Zwinność przy Wyzwoleniu na liście reakcji) i ma na sobie efekt twojego Łańcucha, czat pokazuje kartę z przyciskiem „Nałóż”, który zadaje mu tyle nieuniknionych obrażeń Obuchowych (tak system nazywa Ogłuszające), ile poziomów Unieruchomienia ma. Próbę rozliczoną bez tego przycisku system przeoczy.*

## Poziom 7 – Napięcie

Gdy używasz akcji Przygotowania, otrzymujesz premię 3 kostek do inkantacji Wolnych Słów Kontroli.

*W Foundry: okno Inkantacji Słowa Kontroli ma pozycję „Napięcie” (+3 kości). Zaznacz ją po Przygotowaniu.*

## Poziom 8 – Pewny Chwyt

Twoje inkantacje Na Kogoś są traktowane jako ataki z Zaskoczenia.

*W Foundry: okno Inkantacji Słowa Na Kogoś pisze o Pewnym Chwycie, a cel, który kliknie obronę na karcie, broni się jak Zaskoczony (bez Uniku i Parowania). Stanu Zaskoczenie system mu nie nakłada.*

## Poziom 9 – Swoboda Działania

Pierwsze Wolne Słowo Kontroli w turze możesz inkantować bez wykorzystywania akcji.

*W Foundry: w walce pierwsze Słowo Kontroli w turze inkantowane za Akcję oddaje ją od razu, a czat o tym pisze.*

## Poziom 10 – Arcypętanie

Poziom twoich słów Pętających i słów Kontroli spada o 1 – nie może spać poniżej 1.

*W Foundry: okno Inkantacji Projekcji Pętającej i Słowa Kontroli pokazuje poziom niższy o 1 (najniżej 1) i od niego liczy Trudność oraz koszt Wzmocnienia.*
