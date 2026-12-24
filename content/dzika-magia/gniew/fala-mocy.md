---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Fala Mocy
rodzajZaklecia: destrukcji
poziom: 3
# Fala Mocy: 4 obrażenia Ogłuszające (na karcie Obuchowe) i 4 więcej za każde Wzmocnienie.
czasowy:
  obrazenia:
    - typ: obuchowe
      wartosc: 4
    - typ: obuchowe
      wartosc: 4
      rosnie: true
obszar: { ksztalt: linia, metry: 4, szerokosc: 3 }   # od 3 sąsiadujących pól na 4 m: pas 3 m szeroki i 4 m długi; rośnie o 2 m za Przesycenie, a tego pole nie liczy (liczy tylko Wzmocnienia)
---
Fala Mocy, zadaje 4 Obrażenia Ogłuszające wszystkim w zasięgu. Emanacja Fala Mocy rozpoczyna się na 3 sąsiadujących z postacią polach i ma zasięg 4 metrów.

**Wzmocnienie:** Wzmocnienie zwiększa zadawane obrażenia 4.

**Przesycenie:** Każde przesycenie zwiększa zasięg Fali Mocy o 2 metry.

*W Foundry: kliknij „Połóż obszar” na karcie Wyładowania i połóż pas szeroki na 3 pola i długi na 4 metry przed sobą, a postacie w nim staną się celami. Potem kliknij „Nałóż” na karcie Wyładowania: dostają obrażenia Ogłuszające (na karcie: Obuchowe), a pole „Ile razy” ma liczbę Wzmocnień. Zasięg z Przesyceń zaznacza gracz.*

Źródło: Postać, część „Emanacje”.
