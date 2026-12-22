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
---
## Poziom 1 – Zawsze przygotowany

> W pierwszej turze walki, bądź w akcji Zaskoczenia, możesz wykonać darmową reakcję Dobycia.

## Poziom 2 – Wojskowe Przygotowanie

Jeśli użyłeś akcji Przygotowanie w czasie swojej tury, przeciwnicy poruszający się po polach w zasięgu twojej broni białej lub opuszczający je prowokują Atak Okazyjny. Nie dotyczy to przeciwników, którzy dopiero wchodzą na pola w twoim zasięgu.

## Poziom 3 – Trening Bojowy

Podnieś jedną umiejętność bojową (Alchemia, Broń Ciężka, Broń Lekka lub Walka Wręcz) o 1 poziom, jeśli poziom twoich atrybutów na to pozwala.

## Poziom 4 – Pewne Parowanie

Twoje Parowanie i Zasłona dodają o 1 Obrony więcej.

## Poziom 5 – Ulubiony Oręż

Wybierz jeden rodzaj broni – gdy jej używasz, zadajesz o 1 większe obrażenia.

## Poziom 6 – Trening Bojowy

Podnieś jedną umiejętność bojową (Alchemia, Broń Ciężka, Broń Lekka lub Walka Wręcz) o 1 poziom, jeśli poziom twoich atrybutów na to pozwala.

## Poziom 7 – Pancerny

Dla ciebie Pancerze mają o jeden mniejszy Ciężar.

*W Foundry: obciążenie na karcie liczy każdy założony pancerz o 1 lżejszy, ale nie lżejszy niż 0. Ciężar w opisie samego pancerza się nie zmienia.*

## Poziom 8 – Pewne Parowanie

Twoje Parowanie i Zasłona dodają o 1 Obrony więcej.

## Poziom 9 – Trening Bojowy

Podnieś jedną umiejętność bojową (Alchemia, Broń Ciężka, Broń Lekka lub Walka Wręcz) o 1 poziom, jeśli poziom twoich atrybutów na to pozwala.

## Poziom 10 – Mistrz Wojny

Zawsze gdy twój Atak trafi przeciwnika, możesz wykonać Atak Okazyjny na jednego z przeciwników znajdujących się w twoim zasięgu.
