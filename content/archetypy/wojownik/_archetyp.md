---
typ: archetyp
nazwa: Wojownik
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 4 i 8 – Pewne Parowanie: Parowanie i Zasłona dodają o 1 Obrony więcej.
  - statystyka: parowanie
    wartosc: 1
    odPoziomu: 4
  - statystyka: zaslona
    wartosc: 1
    odPoziomu: 4
  # Poziom 7 – Pancerny: każdy założony pancerz waży o 1 mniej (nie mniej niż 0).
  - statystyka: ciezarPancerza
    wartosc: -1
    odPoziomu: 7
  # Poziom 8 – Pewne Parowanie: drugi raz to samo.
  - statystyka: parowanie
    wartosc: 1
    odPoziomu: 8
  - statystyka: zaslona
    wartosc: 1
    odPoziomu: 8
  # Poziom 1 – Zawsze przygotowany: darmowe Dobycie w pierwszej turze walki albo w akcji Zaskoczenia (przycisk wśród darmowych działań).
  - darmowe: inne
    opis: Dobycie bez kosztu, w pierwszej turze walki albo w akcji Zaskoczenia.
    gdy: pierwszaRunda
    odPoziomu: 1
  # Poziom 5 – Ulubiony Oręż: +1 obrażeń bronią wybranego rodzaju (pozycja do zaznaczenia w oknie ataku).
  - bron: obrazenia
    wartosc: 1
    zawsze: false
    odPoziomu: 5
  # Poziom 3 – Trening Bojowy: jedna umiejętność bojowa do wyboru o 1 poziom bez PD (przycisk „Podnieś” przy zdolności).
  - kosztRozwoju: darmowyPoziom
    umiejetnosc: bojowa
    odPoziomu: 3
  # Poziom 6 – Trening Bojowy: jedna umiejętność bojowa do wyboru o 1 poziom bez PD (przycisk „Podnieś” przy zdolności).
  - kosztRozwoju: darmowyPoziom
    umiejetnosc: bojowa
    odPoziomu: 6
  # Poziom 9 – Trening Bojowy: jedna umiejętność bojowa do wyboru o 1 poziom bez PD (przycisk „Podnieś” przy zdolności).
  - kosztRozwoju: darmowyPoziom
    umiejetnosc: bojowa
    odPoziomu: 9
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 2 – Wojskowe Przygotowanie: ruch przeciwnika w zasięgu broni białej po Przygotowaniu daje kartę z Atakiem Okazyjnym.
  - skrypt: wojskowePrzygotowanie
    odPoziomu: 2
  # Poziom 10 – Mistrz Wojny: trafienie akcją Ataku daje na karcie przycisk Ataku Okazyjnego na wskazanego przeciwnika.
  - skrypt: mistrzWojny
    odPoziomu: 10
---
## Poziom 1 – Zawsze przygotowany

> W pierwszej turze walki, bądź w akcji Zaskoczenia, możesz wykonać darmową reakcję Dobycia.

*W Foundry: wśród darmowych działań jest przycisk „Zawsze przygotowany”. Kliknij go zamiast Dobycia: nie zużywa Reakcji. Broń wyjmij na karcie jak zwykle. W pierwszej rundzie walki system sam podświetla tę pozycję (gdy byłeś zaskoczony w Turze Zaskoczenia, w drugiej rundzie, w której masz pierwszą turę). Przy akcji Zaskoczenia w późniejszej rundzie kliknij ją mimo braku podświetlenia.*

## Poziom 2 – Wojskowe Przygotowanie

Jeśli użyłeś akcji Przygotowanie w czasie swojej tury, przeciwnicy poruszający się po polach w zasięgu twojej broni białej lub opuszczający je prowokują Atak Okazyjny. Nie dotyczy to przeciwników, którzy dopiero wchodzą na pola w twoim zasięgu.

*W Foundry: gdy po Przygotowaniu w twojej turze przeciwnik rusza się po polach w zasięgu twojej broni białej albo z niego wychodzi, czat pokazuje kartę z przyciskiem „Atak Okazyjny”. Przycisk wskazuje tego przeciwnika i otwiera okno ataku, które zużywa Reakcję. Okno Ataku Okazyjnego ostrzega, gdy ta broń wykonała już Atak Okazyjny w tej rundzie. System sprawdza drogę żetonu na mapie z kwadratami i bez siatki. Na mapie z heksami i bez żetonów kliknij „Atak Okazyjny” na liście reakcji sam.*

## Poziom 3 – Trening Bojowy

Podnieś jedną umiejętność bojową (Alchemia, Broń Ciężka, Broń Lekka lub Walka Wręcz) o 1 poziom, jeśli poziom twoich atrybutów na to pozwala.

*W Foundry: w zakładce Archetyp kliknij „Podnieś” przy tej zdolności i wybierz umiejętność. Karta podniesie ją o 1 poziom i nie policzy za ten poziom PD. Umiejętność może mieć najwyżej 2 × poziom swojego atrybutu: gdy podniesienie przekroczy ten limit, przycisk ma znak ostrzeżenia, a karta po kliknięciu ostrzeże, ale poziom podniesie.*

## Poziom 4 – Pewne Parowanie

Twoje Parowanie i Zasłona dodają o 1 Obrony więcej.

*W Foundry: premia Parowania i premia Zasłony na karcie są już o 1 większe. Okno obrony liczy je same.*

## Poziom 5 – Ulubiony Oręż

Wybierz jeden rodzaj broni – gdy jej używasz, zadajesz o 1 większe obrażenia.

*W Foundry: okno ataku ma pozycję „Ulubiony Oręż” (+1 obrażeń). Zaznacz ją, gdy atakujesz bronią wybranego rodzaju. Wybrany rodzaj broni zapisz w Notatkach w zakładce Ekwipunek.*

## Poziom 6 – Trening Bojowy

Podnieś jedną umiejętność bojową (Alchemia, Broń Ciężka, Broń Lekka lub Walka Wręcz) o 1 poziom, jeśli poziom twoich atrybutów na to pozwala.

*W Foundry: w zakładce Archetyp kliknij „Podnieś” przy tej zdolności i wybierz umiejętność. Karta podniesie ją o 1 poziom i nie policzy za ten poziom PD. Umiejętność może mieć najwyżej 2 × poziom swojego atrybutu: gdy podniesienie przekroczy ten limit, przycisk ma znak ostrzeżenia, a karta po kliknięciu ostrzeże, ale poziom podniesie.*

## Poziom 7 – Pancerny

Dla ciebie Pancerze mają o jeden mniejszy Ciężar.

*W Foundry: obciążenie na karcie liczy każdy założony pancerz o 1 lżejszy, ale nie lżejszy niż 0. Ciężar w opisie samego pancerza się nie zmienia.*

## Poziom 8 – Pewne Parowanie

Twoje Parowanie i Zasłona dodają o 1 Obrony więcej.

*W Foundry: premia Parowania i premia Zasłony na karcie są już o 2 większe. Okno obrony liczy je same.*

## Poziom 9 – Trening Bojowy

Podnieś jedną umiejętność bojową (Alchemia, Broń Ciężka, Broń Lekka lub Walka Wręcz) o 1 poziom, jeśli poziom twoich atrybutów na to pozwala.

*W Foundry: w zakładce Archetyp kliknij „Podnieś” przy tej zdolności i wybierz umiejętność. Karta podniesie ją o 1 poziom i nie policzy za ten poziom PD. Umiejętność może mieć najwyżej 2 × poziom swojego atrybutu: gdy podniesienie przekroczy ten limit, przycisk ma znak ostrzeżenia, a karta po kliknięciu ostrzeże, ale poziom podniesie.*

## Poziom 10 – Mistrz Wojny

Zawsze gdy twój Atak trafi przeciwnika, możesz wykonać Atak Okazyjny na jednego z przeciwników znajdujących się w twoim zasięgu.

*W Foundry: gdy twój Atak trafi, karta ataku ma przy celu przycisk „Atak Okazyjny” z nazwą tej zdolności. Wskaż przeciwnika (klawisz T nad jego żetonem) i kliknij przycisk. Zużywa to Reakcję. Okno Ataku Okazyjnego ostrzega, gdy wskazany przeciwnik stoi poza zasięgiem twojej broni (żetony na mapie).*
