---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Stój!
rodzajZaklecia: wplywu
poziom: 1
pozaFormula: true
# Stój!: stan Unieruchomienia do Wyzwolenia (bez limitu tur, do usunięcia ręcznie).
# Siła (1 i 1 więcej za każde Wzmocnienie) to Trudność Wyzwolenia, zapisana w stanie; nie poziom stanu.
czasowy:
  tury: 0
  stany:
    - stan: unieruchomienie
      sila: 1
      silaRosnie: 1
---
Unieruchamiasz jedną postać będącą pod wpływem twojego Zaklęcia Umysłu z Siłą 1.

**Wzmocnienie:** Każe Wzmocnienie zwiększa Siłę Unieruchomienia o 1.

*W Foundry: Słowa Rozkazu nie są częścią formuły: rzuć je z sekcji Arkana na karcie, gdy choć jedna postać jest pod wpływem twojego Zaklęcia Umysłu. Zaznacz postać i kliknij „Nałóż” na karcie słowa w czacie: dostaje stan Unieruchomienia z Siłą 1 i 1 więcej za każde Wzmocnienie. Siła zapisuje się w stanie i widać ją w opisie efektu na karcie postaci. Test Zwinności Unieruchomionej postaci (Wyzwolenie) bierze ją jako Trudność, a pod wynikiem jest przycisk: po udanym teście „Zdejmij” usuwa Unieruchomienie, a po nieudanym „Zapisz niższą Trudność” obniża Siłę o liczbę sukcesów. Po każdym słowie Rozkazu Trudność Wyzwolenia tej postaci spod twojego Zaklęcia Umysłu spada o 1, a gdy dojdzie do 0, postać od razu się wyzwala; pilnuje tego MG.*

Źródło: Postać, część „Magia Arkanów”.
