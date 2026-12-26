---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Kurz / Piach w Oczy
rodzajZaklecia: umyslu
poziom: 5
# Kurz / Piach w Oczy: Oślepienie na jedną turę celu.
czasowy:
  tury: 1
  koniec: turaCelu
  stany:
    - stan: oslepienie
obszar: { ksztalt: stozek, metry: 3, zaPrzesycenie: 2 }   # stożek 3 m z obrazka na stronie; rośnie o 2 m za Przesycenie
# Karta w czacie, gdy żeton wejdzie w kurz albo zacznie w nim turę.
skutkiObszaru:
  wejscie:
    - efekt: true
  poczatekTury:
    - efekt: true
---
Wzbijasz Kurz w obszarze zaklęcia – który utrzymuje się w tym obszarze do końca trwania zaklęcia. Każdy kto znajduje się w jego obszarze lub do niego wejdzie zostaje Oślepiony na jedną turę.

**Wzmocnienie:** Każde wzmocnienie zwiększa długość Oślepienia o jedną turę.

**Przesycenie:** Każde Przesycenie zaklęcia zwiększa obszar jego działania o dwa metry.

*W Foundry: kliknij „Połóż obszar” na karcie Wyładowania i połóż stożek długi na 3 metry. Ustaw kursor na swoim polu, bo stożek zaczyna się na polu obok. Kółko myszy z wciśniętym Ctrl go obraca. Postacie w obszarze staną się celami. Kliknij przy nich „Nałóż” na tej samej karcie: są Oślepione do końca swojej tury. Gdy żeton wejdzie w kurz albo zacznie w nim turę w walce, czat pokazuje kartę z przyciskiem „Nałóż” dla tej postaci. Każde Wzmocnienie wydłuża Oślepienie o turę: przy Wzmocnieniach zmień czas efektu na karcie celu. Za każde Przesycenie system wydłuża stożek o 2 metry. Zaklęcie trwa, dopóki cel się nie wyzwoli (Trudność Wyzwolenia 5 i 1 więcej za każde Wzmocnienie).*

Źródło: Postać, część „Emanacje”.
