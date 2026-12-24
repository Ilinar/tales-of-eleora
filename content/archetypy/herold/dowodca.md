---
typ: typ
nazwa: Dowódca
archetyp: Herold
# Przedmioty z poziomu: Okrzyki z kompendium Okrzyki trafiają na kartę po osiągnięciu poziomu i znikają przy jego cofnięciu.
przedmioty:
  # Poziom 4 – Do Obrony!: typ daje ten Okrzyk.
  - przedmioty: [Do Obrony]
    odPoziomu: 4
  # Poziom 5 – Do Ataku!: typ daje ten Okrzyk.
  - przedmioty: [Do Ataku]
    odPoziomu: 5
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 10 – Trzecia Komenda: Okrzyk może mieć 3 cele (najwyższy limit, nie suma z Dwoma Słowami).
  - limit: celeOkrzyku
    wartosc: 2
    odPoziomu: 10
  # Poziom 3 – Dowodzenie Polowe: Okrzyki oparte na Perswazji w ramach reakcji (przycisk na liście reakcji).
  - darmowe: okrzykReakcja
    umiejetnosc: perswazja
    opis: W dowolnym momencie tur swoich sojuszników.
    gdy: turaSojusznika
    odPoziomu: 3
  # Poziom 7 – Przegrupowanie: darmowy Okrzyk, gdy sąsiadujący przeciwnik straci przytomność.
  - darmowe: okrzyk
    opis: Gdy sąsiadujący z tobą przeciwnik straci przytomność. Okrzyk dotyczy wszystkich sojuszników sąsiadujących z tym przeciwnikiem.
    odPoziomu: 7
  # Poziom 1 – Świeć Przykładem: 3 kości do pierwszego Okrzyku po Ataku.
  - pula: okrzyk
    wartosc: 3
    zawsze: false
    gdy: pierwszyOkrzykPoAtaku
    odPoziomu: 1
  # Poziom 9 – Siła grupy: 2 kości do Okrzyku za każdego sojusznika dotkniętego twoim Okrzykiem w tej turze.
  - pula: okrzyk
    wartosc: 2
    zaKazde: sojusznicyOkrzykuTura
    odPoziomu: 9
  # Poziom 8 – Blask Odbity: 1 kość do Ataku za każdego sojusznika pod twoim Okrzykiem Do Ataku (liczbę wpisuje okno).
  - pula: atak
    wartosc: 1
    zaKazde: sojusznicyZOkrzykiemDoAtaku
    odPoziomu: 8
  # Poziom 8 – Blask Odbity: 1 kość do Obrony za każdego sojusznika pod twoim Okrzykiem Do Obrony (liczbę wpisuje okno).
  - pula: obrona
    wartosc: 1
    zaKazde: sojusznicyZOkrzykiemDoObrony
    odPoziomu: 8
---
## Poziom 1 – Świeć Przykładem

Po wykonaniu Ataku otrzymujesz premię 3 kostek do następnego Okrzyku.

*W Foundry: pierwszy Okrzyk po Ataku w tej turze ma w oknie Okrzyku zaznaczoną pozycję „Świeć Przykładem” (3 kości).*

## Poziom 2 – Natarcie

Jeśli nie wybierzesz konkretnej postaci, twoje Ponaglenie działa na wszystkich Sojuszników, którzy nie sąsiadują z Przeciwnikiem.

*W Foundry: przed rzutem Ponaglenia zaznacz klawiszem T wszystkich sojuszników, którzy nie sąsiadują z przeciwnikiem. Ruch każdego z nich wykonaj ręcznie na mapie.*

## Poziom 3 – Dowodzenie Polowe

Możesz wykonywać Okrzyki oparte na Perswazji jako reakcje w dowolnym momencie tur swoich sojuszników.

*W Foundry: na liście reakcji jest przycisk „Dowodzenie Polowe”. Wybierasz w nim Okrzyk oparty na Perswazji, a rzut zużywa Reakcję. W walce system sam podświetla tę pozycję w turze sojusznika (postaci, której żeton ma to samo nastawienie co twój).*

## Poziom 4 – Do Obrony!

Poznajesz Okrzyk Do Obrony:

Do Obrony – Wykonaj test Perswazji o trudności 3 – jeśli się powiedzie, twój sojusznik może wykonać darmową Zasłonę. Za każde 3 sukcesy dodaj 1 punkt Obrony temu sojusznikowi.

*W Foundry: Okrzyk „Do Obrony” sam trafia na kartę postaci, gdy osiągnie ona ten poziom, i znika, gdy go straci. Postać, która miała ten poziom przed tą zmianą, dostanie Okrzyk po ponownym przeciągnięciu typu na kartę. Możesz też przeciągnąć go sam z kompendium Okrzyki.*

## Poziom 5 – Do Ataku!

Poznajesz Okrzyk Do Ataku:

Do Ataku – Wykonaj test Perswazji o trudności 3 – jeśli się powiedzie, twój sojusznik może wykonać darmowy Atak. Za każde 2 sukcesy dodaj 1 punkt premii do tego Ataku.

*W Foundry: Okrzyk „Do Ataku” sam trafia na kartę postaci, gdy osiągnie ona ten poziom, i znika, gdy go straci. Postać, która miała ten poziom przed tą zmianą, dostanie Okrzyk po ponownym przeciągnięciu typu na kartę. Możesz też przeciągnąć go sam z kompendium Okrzyki.*

## Poziom 6 – Odwrót

Gdy używasz Ponaglenia na sojuszniku sąsiadującym z przeciwnikiem, może on wykonać Podstawowy Ruch.

*W Foundry: sojusznik wykonuje Podstawowy Ruch ręcznie na mapie. Akcji za ten ruch nie oddaje.*

## Poziom 7 – Przegrupowanie

Jeśli sąsiadujący z tobą przeciwnik straci przytomność, możesz wykonać darmowy Okrzyk – ten okrzyk będzie dotyczył wszystkich sąsiadujących z przeciwnikiem sojuszników.

*W Foundry: wśród darmowych działań jest przycisk „Przegrupowanie”. Wybierasz w nim Okrzyk, a rzut nie zużywa Akcji. Kiedy wolno go użyć i których sojuszników dotyczy, decydujesz sam, bo system nie zna położenia żetonów.*

## Poziom 8 – Blask Odbity

Otrzymujesz premię 1 kostki do Ataku za każdego sojusznika dotkniętego Okrzykiem Do Ataku i 1 kostki do Obrony za każdego sojusznika dotkniętego Okrzykiem Do Obrony.

*W Foundry: okno ataku ma pozycję „Blask Odbity”, a okno Uniku i Parowania drugą taką pozycję. Każdy sojusznik, który ma na sobie twój Okrzyk Do Ataku albo Do Obrony, daje w nich 1 kość. Okna same liczą postacie z żetonami na bieżącej scenie, na których działa taki Okrzyk nałożony przyciskiem „Nałóż”. Liczbę możesz poprawić.*

## Poziom 9 – Siła grupy

Otrzymujesz premię 2 kostek do Okrzyku za każdego sojusznika dotkniętego w tej turze twoim Okrzykiem.

*W Foundry: okno Okrzyku ma pozycję „Siła grupy” z liczbą sojuszników, na których w tej turze nałożyłeś swój Okrzyk przyciskiem „Nałóż”, i dodaje 2 kości za każdego. Liczbę możesz poprawić w oknie.*

## Poziom 10 – Trzecia Komenda

Twoje Okrzyki mogą mieć 3 cele.

*W Foundry: przed rzutem Okrzyku zaznacz klawiszem T trzy cele. Karta w czacie ma przycisk „Nałóż” przy każdym z nich. Gdy zaznaczysz więcej celów, okno Okrzyku ostrzeże o tym pod listą pozycji, ale rzutu nie zablokuje.*
