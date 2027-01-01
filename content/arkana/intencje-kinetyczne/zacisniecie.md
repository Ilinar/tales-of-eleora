---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Zaciśnięcie
rodzajZaklecia: kinetyczne
poziom: 6
# Zaciśnięcie: Paraliż do udanego Wyzwolenia (bez limitu tur) i 5 obrażeń Ogłuszających (typ obuchowe)
# za każde Wzmocnienie.
czasowy:
  tury: 0
  stany:
    - stan: paraliz
  obrazenia:
    - typ: obuchowe
      wartosc: 5
      rosnie: true
---
To potężne Słowo Mocy powoduje, że cele bądź cel są naciskane ze wszystkich stron dosłownie uniemożliwiając im jakikolwiek ruch – postacie w obszarze zaklęcia zostają Sparaliżowane. Aby się wyzwolić z zaklęcia musisz zdać test Wyzwalania o trudności 5.

**Wzmocnienie:** Każde wzmocnienie zwiększa moc zaklęcia a zatem nacisk na każdą z postaci – ten uścisk zwiększa trudność wyzwolenia o 5 i zadaje 5 obrażeń Ogłuszających.

*W Foundry: „Nałóż” na karcie efektów formuły paraliżuje zaznaczone cele i zadaje im obrażenia za Wzmocnienia; pole „Liczba Wzmocnień” jest już wypełnione. Trudność Wyzwolenia to 5 i o 5 więcej za każde Wzmocnienie; pilnuje jej MG. Wyzwolenie przy Paraliżu nie zużywa Reakcji z licznika. Po udanym Wyzwoleniu usuń efekt z karty celu.*

Źródło: Postać, część „Magia Arkanów”.
