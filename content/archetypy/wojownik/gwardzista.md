---
typ: typ
nazwa: Gwardzista
archetyp: Wojownik
# Efekty zdolności (odPoziomu: poziom zdolności).
efekty:
  # Poziom 1 – Druga linia: +1 kość do Ataku bronią białą za każdy metr między tobą a celem (z mapy albo wpisany).
  - pula: atak
    wartosc: 1
    atak: wrecz
    zaKazde: metryDoCelu
    odPoziomu: 1
  # Poziom 10 – Daleki Zasięg: zasięg broni białej +1 m.
  - statystyka: zasiegWrecz
    wartosc: 1
    odPoziomu: 10
  # Poziom 4 – Przyjęcie: darmowa Zasłona przeciw wskazanej postaci po trafieniu jej Atakiem Okazyjnym (okno obrony
  # liczy ją tylko przy atakach tej postaci).
  - darmowe: zaslonaPrzeciw
    opis: Po trafieniu przeciwnika Atakiem Okazyjnym. Wskaż go klawiszem T; premia liczy się tylko przeciw jego atakom.
    odPoziomu: 4
  # Poziom 9 – Przebijanie: przy Przyjęciu Atak Okazyjny przebija tyle Pancerza, ile metrów przeciwnik przebył w tym Ruchu
  # (liczbę wpisuje gracz).
  - bron: penetracja
    wartosc: 1
    atak: okazyjny
    zaKazde: metr przebyty przez przeciwnika w tym Ruchu
    zawsze: false
    odPoziomu: 9
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 2 – Mam cię!: przy Wojskowym Przygotowaniu także wejście w zasięg daje Atak Okazyjny; bez limitu na broń.
  - skrypt: mamCie
    odPoziomu: 2
  # Poziom 5 – Szpica: atak na wszystkich na linii od ciebie w zasięgu broni (podpowiedź z mapy).
  - skrypt: szpica
    odPoziomu: 5
---
## Poziom 1 – Druga linia

Za każdy metr między tobą a twoim przeciwnikiem dodaj 1 do swojej puli Ataku. Ten bonus dotyczy tylko broni białej.

*W Foundry: okno ataku bronią białą ma pozycję „Druga linia” z liczbą metrów między tobą a celem i dodaje tyle kości. Gdy żetony stoją na mapie, system liczy puste pola między wami (cel na sąsiednim polu to 0 m). Bez żetonów na mapie wpisz liczbę sam. Liczbę możesz poprawić w oknie.*

## Poziom 2 – Mam cię!

Podczas Wojskowego Przygotowania również przeciwnicy wchodzący w zasięg twojej broni prowokują Atak Okazyjny. Nie masz limitów Ataków Okazyjnych wykonanych jedną bronią.

*W Foundry: gdy w czasie Wojskowego Przygotowania przeciwnik wejdzie w zasięg twojej broni białej, czat pokazuje kartę z przyciskiem „Atak Okazyjny”. Przycisk wskazuje tego przeciwnika i otwiera okno ataku, które zużywa Reakcję. Okno Ataku Okazyjnego nie ostrzega przed drugim Atakiem Okazyjnym tą samą bronią w rundzie. Bez żetonów na mapie i na mapie z heksami kliknij „Atak Okazyjny” na liście reakcji sam.*

## Poziom 3 – Krok w tył

Kiedy opuszczasz pole sąsiadujące z przeciwnikiem, możesz wykonać przeciw niemu Atak Okazyjny.

*W Foundry: gdy schodzisz z pola obok przeciwnika, zaznacz go i kliknij „Atak Okazyjny” na liście reakcji. Zużywa to Reakcję. Swój ruch wykonaj na mapie jak zwykle.*

## Poziom 4 – Przyjęcie

Gdy trafiasz przeciwnika Atakiem Okazyjnym, jesteś traktowany tak, jakbyś wykonał przeciw niemu Zasłonę – bonus z niej wlicza się tylko do ataków tej postaci.

*W Foundry: wśród darmowych działań jest przycisk „Przyjęcie”. Po trafieniu Atakiem Okazyjnym wskaż tego przeciwnika klawiszem T i kliknij przycisk: działa jak Zasłona tylko przeciw niemu i nie zużywa Akcji. Gdy bronisz się przyciskiem z karty jego ataku, okno obrony samo doda pozycję „Zasłona przeciw jednej postaci”. Przy ataku innej postaci tej pozycji nie ma. Gdy okno nie wie, kto atakuje, pozycja czeka na zaznaczenie.*

## Poziom 5 – Szpica

> **Szpica** (akcja Ataku)
> Ta akcja pozwala ci zaatakować wszystkie pola w linii prostej od ciebie w zasięgu twojej broni. Wykonaj test Ataku, a następnie porównaj wynik z wynikami testów Obrony wszystkich postaci znajdujących się na atakowanych polach – jeśli twój wynik jest większy bądź równy, zadajesz pełne obrażenia trafionym przeciwnikom. Przebicia w tym teście są traktowane jako obrażenia.

*W Foundry: najpierw wskaż najbliższą postać w kierunku ataku, potem pozostałe na tej linii, i kliknij „Szpica” na liście akcji. Karta ataku porównuje twój wynik z Obroną każdego celu, a Przebicia zwiększają obrażenia jak przy zwykłym ataku. Gdy żetony stoją na mapie, okno ataku ostrzega o celu poza linią od ciebie przez pierwszy cel albo poza zasięgiem broni i wymienia postacie na tej linii, których nie wskazałeś; ataku nie blokuje.*

## Poziom 6 – Odepchnięcie

Gdy Atakujesz sąsiadującego z tobą przeciwnika, możesz go Odrzucić poza zasięg twojej broni.

*W Foundry: po ataku na sąsiadującego przeciwnika przesuń jego żeton sam poza zasięg twojej broni. System tego nie robi.*

## Poziom 7 – Bezpieczny Dystans

Jeśli twoje parowanie się powiedzie, możesz natychmiast wykonać Podstawowy Ruch.

*W Foundry: po udanym Parowaniu przesuń żeton sam o swój Podstawowy Ruch. Ten ruch nie zużywa Akcji.*

## Poziom 8 – Długie Pchnięcia

Pierwsze użycie Przygotowania w każdej turze pozwala też użyć darmowego Pchnięcia.

*W Foundry: Pchnięcie to reakcja broni, na przykład glewii albo kopii. Po pierwszym Przygotowaniu w turze kliknij „Pchnięcie” na liście reakcji, a potem oddaj Reakcję na karcie (pole Reakcje).*

## Poziom 9 – Przebijanie

Gdy używasz Przyjęcia, twoje Ataki Okazyjne otrzymują Redukcję Pancerza równą liczbie metrów przebytych w danym Ruchu przez przeciwnika.

*W Foundry: okno Ataku Okazyjnego ma pozycję „Przebijanie”. Gdy korzystasz z Przyjęcia, zaznacz ją i wpisz, ile metrów przeciwnik przebył w tym Ruchu: tyle punktów Pancerza przebija atak.*

## Poziom 10 – Daleki Zasięg

W twoich rękach broń biała ma o jeden metr zasięgu więcej.

*W Foundry: gdy żetony stoją na mapie, okno ataku bronią białą ostrzega, jeśli cel stoi dalej niż zasięg broni; ten zasięg jest o 1 m większy. Zasięg zapisany przy broni się nie zmienia.*
