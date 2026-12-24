---
typ: typ
nazwa: Prowokator
archetyp: Herold
# Przedmioty z poziomu: Okrzyk z kompendium Okrzyki trafia na kartę po osiągnięciu poziomu i znika przy jego cofnięciu.
przedmioty:
  # Poziom 1 – Trafna Obelga: typ daje ten Okrzyk.
  - przedmioty: [Trafna Obelga]
    odPoziomu: 1
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 2 – Prowokacja: Okrzyk w ramach reakcji po ruchu obok przeciwnika (przycisk na liście reakcji).
  - darmowe: okrzykReakcja
    opis: Gdy kończysz ruch na polu sąsiadującym z przeciwnikiem; Okrzyk na tego przeciwnika.
    gdy: przeciwnikObok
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
  # Poziom 4 – Rozegranie: 1 kość Obrony za każdy twój Okrzyk na atakującym przeciwniku (liczbę wpisuje okno obrony z karty ataku).
  - pula: obrona
    wartosc: 1
    zaKazde: twojeOkrzykiNaCelu
    odPoziomu: 4
  # Poziom 6 – Poskromienie: 2 kości do Ataku za każdy twój Okrzyk na atakowanym przeciwniku (liczbę wpisuje okno ataku).
  - pula: atak
    wartosc: 2
    zaKazde: twojeOkrzykiNaCelu
    odPoziomu: 6
  # Poziom 8 – Tu jestem: darmowy Ruch po każdych dwóch Okrzykach.
  - darmowe: inne
    opis: Ruch po każdych dwóch użytych Okrzykach. Przesuń żeton sam.
    gdy: dwaOkrzykiWTurze
    odPoziomu: 8
  # Poziom 9 – Tu cię mam: pierwszy w turze Atak Okazyjny na przeciwnika pod co najmniej 3 różnymi Okrzykami jest darmowy.
  - darmowe: atakOkazyjny
    opis: Pierwszy w turze Atak Okazyjny na przeciwnika, który jest pod wpływem co najmniej 3 różnych Okrzyków.
    odPoziomu: 9
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 3 – Karniak: chybiony atak przeciwnika z efektem twojego Okrzyku daje na karcie przycisk twojego Ataku Okazyjnego.
  - skrypt: karniak
    odPoziomu: 3
  # Poziom 10 – Drwina: chybiony atak na ciebie daje na karcie ataku przycisk „Drwina” na atakującego.
  - skrypt: drwina
    odPoziomu: 10
  # Poziom 9 – Tu cię mam: okno Ataku Okazyjnego pisze, ile różnych Okrzyków działa na cel.
  - skrypt: tuCieMam
    odPoziomu: 9
---
## Poziom 1 – Trafna Obelga

Trafna Obelga – Wykonaj test sporny Blefu przeciw Hartowi postaci – jeśli się powiedzie, postać wpada w Szał; jeśli jesteś w jej zasięgu, Atak spowodowany Szałem musi być wymierzony w ciebie. Za każde 3 sukcesy zmniejsz Atak postaci o 1.

*W Foundry: Okrzyk „Trafna Obelga” sam trafia na kartę postaci razem z typem i znika, gdy postać straci typ. Postać, która miała ten typ przed tą zmianą, dostanie Okrzyk po ponownym przeciągnięciu typu na kartę. Możesz też przeciągnąć go sam z kompendium Okrzyki.*

## Poziom 2 – Prowokacja

Gdy kończysz ruch na polu sąsiadującym z przeciwnikiem, możesz wykonać na niego Okrzyk w ramach reakcji.

*W Foundry: na liście reakcji jest przycisk „Prowokacja”. Wybierasz w nim Okrzyk, a rzut zużywa Reakcję. Przycisk jest podświetlony, gdy twój żeton stoi obok przeciwnika; bez mapy wygląda jak zwykle.*

## Poziom 3 – Karniak

Nietrafione Ataki przeciwników pod wpływem twoich Okrzyków prowokują twój Atak Okazyjny.

*W Foundry: gdy przeciwnik z efektem twojego Okrzyku (nałożonym przyciskiem „Nałóż”) chybi atakiem z karty, karta ataku ma po obronie przycisk „Atak Okazyjny” z nazwą tej zdolności. Zużywa to twoją Reakcję. Twój żeton musi być na mapie tej sceny. Okrzyk bez efektu na postaci się nie liczy: wtedy kliknij „Atak Okazyjny” na liście reakcji.*

## Poziom 4 – Rozegranie

Otrzymujesz dodatkową kostkę Obrony za każdy twój Okrzyk na przeciwniku.

*W Foundry: okno Uniku i Parowania ma pozycję „Rozegranie”, a każdy twój Okrzyk na atakującym daje w niej 1 kość. Gdy bronisz się z karty jego ataku, okno samo wpisuje, ile twoich Okrzyków na nim działa. W oknie obrony otwartym z karty postaci w walce liczy Okrzyki na postaci, której tura właśnie trwa; poza walką wpisz tę liczbę sam.*

## Poziom 5 – Gotowość

Możesz wykonać darmową Reakcję Obronną, gdy przeciwnik pod wpływem twojego Okrzyku atakuje cię po raz pierwszy w turze.

*W Foundry: okno Uniku i Parowania ma pozycję „Gotowość: Darmowa”. Zaznacz ją, gdy przeciwnik pod wpływem twojego Okrzyku atakuje cię pierwszy raz w turze; wtedy obrona nie zużywa Reakcji.*

## Poziom 6 – Poskromienie

Otrzymujesz premię 2 kostek do Ataku za każdy twój Okrzyk na atakowanym przeciwniku.

*W Foundry: okno ataku ma pozycję „Poskromienie”, a każdy twój Okrzyk na atakowanym przeciwniku daje w niej 2 kości. Okno samo wpisuje, ile twoich Okrzyków na nim działa. Liczą się Okrzyki nałożone przyciskiem „Nałóż”.*

## Poziom 7 – Przygotowana Prowokacja

Po użyciu Przygotowania twoje Prowokacje są darmowe.

*W Foundry: okno Okrzyku z przycisku „Prowokacja” ma pozycję „Przygotowana Prowokacja: Darmowa”. Po Przygotowaniu w tej turze jest już zaznaczona przy pierwszej Prowokacji i wtedy Okrzyk nie zużywa Reakcji. Przy kolejnych zaznacz ją sam.*

## Poziom 8 – Tu jestem

Zawsze gdy użyjesz dwóch Okrzyków, możesz wykonać darmowy Ruch.

*W Foundry: wśród darmowych działań jest przycisk „Tu jestem”, który pokazuje w czacie kartę zdolności i nie zużywa Akcji. Żeton przesuń sam. W walce przycisk jest podświetlony po drugim Okrzyku w tej turze, aż go użyjesz, a potem znowu po następnym Okrzyku; bez tego użycie tylko ostrzega.*

## Poziom 9 – Tu cię mam

Jeśli przeciwnik jest pod wpływem co najmniej 3 różnych Okrzyków, pierwszy Atak Okazyjny na niego w turze jest darmowy.

*W Foundry: zamiast Ataku Okazyjnego z listy reakcji kliknij przycisk „Tu cię mam” wśród darmowych działań. Otwiera okno ataku i nie zużywa Reakcji. Okno ataku pisze, ile Okrzyków o różnych nazwach działa na przeciwnika. Liczą się Okrzyki nałożone przyciskiem „Nałóż”, także od innych Heroldów.*

## Poziom 10 – Drwina

Zawsze gdy Atak przeciwnika na ciebie się nie powiedzie, możesz wykonać na niego darmowy Okrzyk.

*W Foundry: gdy atak na ciebie chybi, karta ataku ma przycisk „Drwina”: wskazuje atakującego jako cel i otwiera wybór Okrzyku, a rzut nie zużywa Akcji. Ten sam przycisk jest wśród darmowych działań.*
