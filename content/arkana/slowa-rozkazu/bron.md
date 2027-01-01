---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Broń!
rodzajZaklecia: wplywu
poziom: 4
pozaFormula: true
# Wzmocnienie: +1 Obrony postaci za każde Wzmocnienie, do przyjętego Ataku (bez limitu tur, do usunięcia ręcznie).
czasowy:
  tury: 0
  efekty:
    - statystyka: obrona
      wartosc: 1
      rosnie: true
---
Wymuszasz na wybranej postaci będącej pod wpływem twojego Zaklęcia Umysłu przyjęcia na siebie następnego Ataku na wybraną siadującą z nią postać.

**Wzmocnienie:** Każe Wzmocnienie zwiększa Obronę postaci o 1.

*W Foundry: Słowa Rozkazu nie są częścią formuły: rzuć je z sekcji Arkana na karcie, gdy choć jedna postać jest pod wpływem twojego Zaklęcia Umysłu. Przy Wzmocnieniach zaznacz postać i kliknij „Nałóż” na karcie słowa w czacie: ma Obronę wyższą o 1 za każde Wzmocnienie (pole „Liczba Wzmocnień”). Następny Atak na wybraną sąsiednią postać trafia w nią; pilnuje tego MG. Po tym Ataku usuń efekt z karty postaci. Po każdym słowie Rozkazu Trudność Wyzwolenia tej postaci spod twojego Zaklęcia Umysłu spada o 1, a gdy dojdzie do 0, postać od razu się wyzwala; pilnuje tego MG.*

Źródło: Postać, część „Magia Arkanów”.
