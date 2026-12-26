---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Uderzenie Fali
rodzajZaklecia: umyslu
poziom: 6
razyZ: przesycenia
# Uderzenie Fali: ataki rzucającego w stożku 2 m (obrazek na stronie) i 1 m więcej za każde Przesycenie, do końca zaklęcia.
czasowy:
  tury: 0
  trwaDo: zaklecie
  efekty:
    - atakWKsztalcie: stozek
      wartosc: 2
    - atakWKsztalcie: stozek
      wartosc: 1
      rosnie: true
---
Podczas trwania zaklęcia twoje Ataki uderzają w stożku.

**Przesycenie:** Każde przesycenie zaklęcia zwiększa długość stożka o 1 metr.

*W Foundry: kliknij „Nałóż na siebie” na karcie Emanacji w czacie. Do końca twojego zaklęcia okno ataku wypisuje postacie w stożku od ciebie w stronę pierwszego celu (stożek ma 2 metry i 1 metr więcej za każde Przesycenie z rzutu Wyładowania, system liczy je sam) i nie ogranicza liczby celów: wskaż je klawiszem T. Długość stożka pochodzi z obrazka na stronie. Gdy w chwili kliknięcia twoje zaklęcie już nie trwa, efekt nie ma limitu tur: usuń go z karty sam. Zaklęcie umysłu trwa, dopóki cel się nie wyzwoli (Trudność Wyzwolenia 6 i 1 więcej za każde Wzmocnienie).*

Źródło: Postać, część „Emanacje”.
