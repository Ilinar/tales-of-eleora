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
obszar: { ksztalt: kolo, metry: 1, zaPrzesycenie: 2 }   # strona nie podaje rozmiaru: koło o promieniu 1 m (przyjęte); rośnie o 2 m za Przesycenie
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

*W Foundry: karta Wyładowania ma przycisk „Połóż obszar” (koło o promieniu 1 m, bo strona nie podaje rozmiaru). Zaznacz postacie w obszarze i kliknij „Nałóż”: są Oślepione do końca swojej tury. Gdy żeton wejdzie w kurz albo zacznie w nim turę w walce, czat pokazuje kartę z przyciskiem „Nałóż” dla tej postaci. Każde Wzmocnienie wydłuża Oślepienie o turę: przy Wzmocnieniach zmień czas efektu na karcie celu. Za każde Przesycenie system powiększa promień koła o 2 metry. Zaklęcie trwa, dopóki cel się nie wyzwoli (Trudność Wyzwolenia 5 i 1 więcej za każde Wzmocnienie).*

Źródło: Postać, część „Emanacje”.
