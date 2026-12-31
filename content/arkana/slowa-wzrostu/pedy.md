---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Pędy
rodzajZaklecia: wzrostu
poziom: 2
# Pędy: Unieruchomienie postaci na polach obok Konarów, do udanego Wyzwolenia (bez limitu tur).
# Siła Unieruchomienia: 2 i 2 więcej za każde Wzmocnienie, zapisana w stanie.
czasowy:
  tury: 0
  stany:
    - stan: unieruchomienie
      sila: 2
      silaRosnie: 2
---
Na wszystkich polach sąsiadujących z utworzonymi przez ciebie Konarami wyrastają młode Pędy owijając się wokół nóg ofiary zostaje ona Unieruchomiona z Siłą 2.

**Wzmocnienie:** Każde wzmocnienie zwiększa siłę Unieruchomienia o 2.

*W Foundry: zaznacz postacie na polach obok Konarów i kliknij „Nałóż” na karcie efektów formuły: dostają stan Unieruchomienia z Siłą 2 i 2 więcej za każde Wzmocnienie. Siła zapisuje się w stanie i widać ją w opisie efektu na karcie postaci. Test Zwinności Unieruchomionej postaci (Wyzwolenie) bierze ją jako Trudność, a pod wynikiem jest przycisk: po udanym teście „Zdejmij” usuwa Unieruchomienie, a po nieudanym „Zapisz niższą Trudność” obniża Siłę o liczbę sukcesów.*

Źródło: Postać, część „Magia Arkanów”.
