---
typ: typ
nazwa: Piroman
archetyp: Alchemik
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 3 – Rozlanie: obszar Oliwy kładziony na mapie +1 m.
  - statystyka: obszarOliwy
    wartosc: 1
    odPoziomu: 3
  # Poziom 8 – Niegasnące Płomienie: obszar Oliwy trwa o 1 turę dłużej.
  - statystyka: czasOliwy
    wartosc: 1
    odPoziomu: 8
  # Poziom 9 – Pożar: obszar Oliwy kładziony na mapie o kolejny 1 m większy.
  - statystyka: obszarOliwy
    wartosc: 1
    odPoziomu: 9
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 2 – Podpalenie: pozycja listy akcji to atak Oliwą z ręki; Przebicia zadają Obrażenia Fizyczne.
  - skrypt: podpalenie
    odPoziomu: 2
  # Poziom 4 – Chlust: Podpalenie obejmuje do 3 celów obok ciebie i obok siebie.
  - skrypt: chlust
    odPoziomu: 4
  # Poziom 5 – Połykacz Ognia: Zionięcie to test Alchemii z Oliwą, po nim stożek 1 m za każdy sukces.
  - skrypt: zioniecie
    odPoziomu: 5
  # Poziom 6 – Fala Gorąca: 1 poziom Podpalenia za każde 2 Przebicia przy trafieniu Oliwą.
  - skrypt: falaGoraca
    odPoziomu: 6
  # Poziom 10 – Wybuch Ognia: efekt rzuconej Oliwy dwukrotnie (drugi przycisk „Nałóż”).
  - skrypt: wybuchOgnia
    odPoziomu: 10
---
## Poziom 1 – Oleum

Nie musisz poświęcać akcji Pracy, aby wykonać Oleum – nie potrzebujesz odpowiednich reagentów, za to musisz zapłacić połowę jej wartości.

*W Foundry: okien czasu wolnego system jeszcze nie prowadzi. Gdy przygotowujesz Oleum, odejmij połowę jego ceny z sakiewki i zwiększ jego Ilość w panelu Alchemii (zakładka Bitwa). Akcji Pracy ani reagentów nie potrzebujesz.*

## Poziom 2 – Podpalenie

> **Podpalenie** (akcja Ataku)
> Tej akcji Ataku możesz użyć tylko wtedy, gdy masz w dłoni dobytą Oliwę. Wykonaj test Alchemii przeciw Obronie przeciwnika – jeśli trafisz, wywołujesz na nim efekt Oliwy. Za każde przebicie zadajesz jeden punkt Obrażeń Fizycznych.

*W Foundry: wskaż przeciwnika (klawisz T) i kliknij „Podpalenie” na liście akcji. Gdy masz kilka Oliw, okno pyta, której użyć. Okno ataku liczy test Alchemii, a karta ataku ma przyciski obrony. Po trafieniu karta liczy obrażenia z Przebić i ma przycisk „Nałóż” z efektem Oliwy. Akcja i jedna sztuka Oliwy ubywają same. Tego, czy masz Oliwę w dłoni, system nie sprawdza.*

## Poziom 3 – Rozlanie

Obszar twoich Oliw zwiększa się.

*W Foundry: obszar Oliwy, który kładziesz na mapie z karty rzutu, ma promień większy o 1 m (domyślnie 2 m zamiast 1 m). Strona nie podaje, o ile rośnie obszar, więc to założenie; w okienku przed położeniem możesz zmienić promień.*

## Poziom 4 – Chlust

Gdy używasz akcji Podpalenie, możesz zaatakować trzy pola sąsiadujące z tobą i ze sobą nawzajem – wykonaj test Alchemii, a następnie porównaj wynik z wynikami testów Obrony przeciwników – jeśli twój wynik jest większy bądź równy, wywołujesz na nich efekt oliwy. Za każde przebicie zadajesz jeden punkt Obrażeń Fizycznych.

*W Foundry: wskaż do 3 przeciwników i kliknij „Podpalenie”. Karta ataku pokazuje wynik dla każdego z nich osobno, z przyciskiem obrony. Gdy żetony stoją na mapie, okno ostrzega, jeśli któryś cel nie stoi obok ciebie albo obok innego celu; ataku nie blokuje.*

## Poziom 5 – Połykacz Ognia

> **Zionięcie** (akcja Ataku)
> Zamiast rzucać oliwą, możesz wziąć ją do ust, a następnie wypluć, podpalając ją. Ten atak ma kształt stożka – wykonaj test Alchemii; za każdy sukces w tym teście zasięg stożka zwiększa się o jeden metr.

*W Foundry: kliknij „Zionięcie” na liście akcji i wybierz Oliwę, gdy masz kilka. Okno liczy test Alchemii, a postać zużywa Akcję i jedną sztukę Oliwy. Czat podaje długość stożka (1 m za każdy sukces) i ma przyciski „Połóż obszar” i „Nałóż”. Połóż stożek od swojego żetonu: żetony w środku zostaną zaznaczone, a „Nałóż na zaznaczone” wywoła na nich efekt Oliwy. Przeciwnicy nie bronią się przed Zionięciem testem Obrony.*

## Poziom 6 – Fala Gorąca

Za każde dwa przebicia w testach trafienia Oliwą dodaj jeden poziom Podpalenia.

*W Foundry: po trafieniu Oliwą (Podpalenie albo „Rzuć” we wskazanego przeciwnika) karta ataku ma przycisk „Nałóż: Fala Gorąca” z 1 poziomem Podpalenia za każde 2 Przebicia u tego celu.*

## Poziom 7 – Niebezpieczna Mieszanka

Gdy tworzysz recepturę testową, możesz stworzyć Niebezpieczną Mieszankę. Wybierz i zmieszaj dwie znane ci receptury Oliw, powstała w ten sposób mieszanka będzie wyzwalać efekty obu tych oliw w obszarze działania.

*W Foundry: dodaj na kartę nową recepturę Oliwy z nazwą mieszanki i w jej oknie wpisz opisy obu oliw oraz efekt nakładany, który łączy ich stany i premie. Rzucasz ją jak każdą Oliwę, a jej obszar na mapie i karta rzutu mają przycisk „Nałóż” z efektami obu oliw.*

## Poziom 8 – Niegasnące Płomienie

Twoje Oliwy palą się o jedną rundę dłużej.

*W Foundry: obszar Oliwy, który kładziesz na mapie, trwa o jedną turę dłużej (4 tury zamiast 3) i sam znika z mapy z wpisem w czacie.*

## Poziom 9 – Pożar

Obszar twoich Oliw zwiększa się.

*W Foundry: razem z Rozlaniem obszar Oliwy na mapie ma promień o 2 m większy (domyślnie 3 m). Strona nie podaje, o ile rośnie obszar, więc to założenie; w okienku przed położeniem możesz zmienić promień.*

## Poziom 10 – Wybuch Ognia

W momencie rozbryzgu rzuconej Oliwy występuje Wybuch – trafione postacie natychmiast są dotknięte efektem oliwy dwukrotnie.

*W Foundry: karta rzutu Oliwą ma drugi przycisk „Nałóż” z efektem tej Oliwy. Kliknij oba, żeby nałożyć efekt dwa razy.*
