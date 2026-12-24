---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Stój!
rodzajZaklecia: wplywu
poziom: 1
pozaFormula: true
# Stój!: stan Unieruchomienia do Wyzwolenia (bez limitu tur, do usunięcia ręcznie).
# Siła (1 i 1 więcej za każde Wzmocnienie) to Trudność Wyzwolenia, nie poziom stanu.
czasowy:
  tury: 0
  stany:
    - stan: unieruchomienie
      silaUnieruchomienia: opis
---
Unieruchamiasz jedną postać będącą pod wpływem twojego Zaklęcia Umysłu z Siłą 1.

**Wzmocnienie:** Każe Wzmocnienie zwiększa Siłę Unieruchomienia o 1.

*W Foundry: Słowa Rozkazu nie są częścią formuły: rzuć je z sekcji Arkana na karcie, gdy choć jedna postać jest pod wpływem twojego Zaklęcia Umysłu. Zaznacz postać i kliknij „Nałóż” na karcie słowa w czacie: dostaje stan Unieruchomienia. Siła to 1 i 1 więcej za każde Wzmocnienie: tyle wynosi Trudność Wyzwolenia z Unieruchomienia; pilnuje jej MG. Po każdym słowie Rozkazu Trudność Wyzwolenia tej postaci spod twojego Zaklęcia Umysłu spada o 1, a gdy dojdzie do 0, postać od razu się wyzwala; pilnuje tego MG. Po udanym Wyzwoleniu z Unieruchomienia usuń efekt z karty celu.*

Źródło: Postać, część „Magia Arkanów”.
