---
typ: typ
nazwa: Prowokator
archetyp: Herold
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 2 – Prowokacja: Okrzyk w ramach reakcji po ruchu obok przeciwnika (przycisk na liście reakcji).
  - darmowe: okrzykReakcja
    opis: Gdy kończysz ruch na polu sąsiadującym z przeciwnikiem; Okrzyk na tego przeciwnika.
    odPoziomu: 2
  # Poziom 5 – Gotowość: darmowa Reakcja Obronna (pozycja kosztu w oknie Uniku i Parowania).
  - ulga: obrona
    koszt: darmowa
    zawsze: false
    opis: Gdy przeciwnik pod wpływem twojego Okrzyku atakuje cię po raz pierwszy w turze.
    odPoziomu: 5
  # Poziom 7 – Przygotowana Prowokacja: po Przygotowaniu w tej turze pierwsza Prowokacja jest darmowa (zaznacza się sama).
  - ulga: zdolnosc
    nazwa: Prowokacja
    koszt: darmowa
    zawsze: false
    gdy: poPrzygotowaniu
    opis: Po użyciu Przygotowania.
    odPoziomu: 7
  # Poziom 10 – Drwina: darmowy Okrzyk na przeciwnika, którego Atak na ciebie się nie powiódł.
  - darmowe: okrzyk
    opis: Gdy Atak przeciwnika na ciebie się nie powiedzie; Okrzyk na tego przeciwnika.
    odPoziomu: 10
---
## Poziom 1 – Trafna Obelga

Trafna Obelga – Wykonaj test sporny Blefu przeciw Hartowi postaci – jeśli się powiedzie, postać wpada w Szał; jeśli jesteś w jej zasięgu, Atak spowodowany Szałem musi być wymierzony w ciebie. Za każde 3 sukcesy zmniejsz Atak postaci o 1.

## Poziom 2 – Prowokacja

Gdy kończysz ruch na polu sąsiadującym z przeciwnikiem, możesz wykonać na niego Okrzyk w ramach reakcji.

*W Foundry: na liście reakcji jest przycisk „Prowokacja”. Wybierasz w nim Okrzyk, a rzut zużywa Reakcję. System nie sprawdza, czy skończyłeś ruch obok przeciwnika.*

## Poziom 3 – Karniak

Nietrafione Ataki przeciwników pod wpływem twoich Okrzyków prowokują twój Atak Okazyjny.

## Poziom 4 – Rozegranie

Otrzymujesz dodatkową kostkę Obrony za każdy twój Okrzyk na przeciwniku.

## Poziom 5 – Gotowość

Możesz wykonać darmową Reakcję Obronną, gdy przeciwnik pod wpływem twojego Okrzyku atakuje cię po raz pierwszy w turze.

*W Foundry: okno Uniku i Parowania ma pozycję „Gotowość: Darmowa”. Zaznacz ją, gdy przeciwnik pod wpływem twojego Okrzyku atakuje cię pierwszy raz w turze; wtedy obrona nie zużywa Reakcji.*

## Poziom 6 – Poskromienie

Otrzymujesz premię 2 kostek do Ataku za każdy twój Okrzyk na atakowanym przeciwniku.

## Poziom 7 – Przygotowana Prowokacja

Po użyciu Przygotowania twoje Prowokacje są darmowe.

*W Foundry: okno Okrzyku z przycisku „Prowokacja” ma pozycję „Przygotowana Prowokacja: Darmowa”. Po Przygotowaniu w tej turze jest już zaznaczona przy pierwszej Prowokacji i wtedy Okrzyk nie zużywa Reakcji. Przy kolejnych zaznacz ją sam.*

## Poziom 8 – Tu jestem

Zawsze gdy użyjesz dwóch Okrzyków, możesz wykonać darmowy Ruch.

## Poziom 9 – Tu cię mam

Jeśli przeciwnik jest pod wpływem co najmniej 3 różnych Okrzyków, pierwszy Atak Okazyjny na niego w turze jest darmowy.

## Poziom 10 – Drwina

Zawsze gdy Atak przeciwnika na ciebie się nie powiedzie, możesz wykonać na niego darmowy Okrzyk.

*W Foundry: wśród darmowych działań jest przycisk „Drwina”. Wybierasz w nim Okrzyk, a rzut nie zużywa Akcji. Użyj go, gdy atak na ciebie chybi; system tego nie sprawdza.*
