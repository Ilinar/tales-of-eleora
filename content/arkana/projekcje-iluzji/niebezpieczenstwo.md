---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Niebezpieczeństwo
rodzajZaklecia: iluzji
poziom: 3
# Niebezpieczeństwo: stan Przerażenia u postaci w obszarze, do Wyzwolenia z iluzji (bez limitu tur, do usunięcia ręcznie).
czasowy:
  tury: 0
  stany:
    - stan: przerazenie
obszar: { ksztalt: kolo, metry: 1 }   # strona nie podaje rozmiaru: koło o promieniu 1 m (przyjęte), bez wzrostu
---
Ta Projekcja pozwala na wykreowanie iluzorycznego niebezpieczeństwa – może to być wizja petardy, dowolnego zaklęcia, a być może niebezpieczeństwa naturalnego – postacie w obszarze zaklęcia zostają Przerażone.

**Wzmocnienie:** Każde wzmocnienie zwiększa Trudność Zaklęcia o 1.

*W Foundry: kliknij „Połóż obszar” na karcie efektów formuły i połóż na mapie koło o promieniu 1 metra. Potem kliknij „Nałóż” przy postaciach w obszarze: dostają stan Przerażenia. Przy ustawieniu świata „System nakłada sam” dostają go zaraz po położeniu. Strona nie podaje wielkości obszaru; promień możesz zmienić w okienku przed położeniem. Trudność iluzji to 3 i o 1 więcej za każde Wzmocnienie. Kto chce się wyzwolić, najpierw zdaje test Percepcji o tej Trudności albo wchodzi w obszar iluzji, a potem rzuca Wyzwolenie z karty (Hart) przeciw tej samej Trudności; każdy sukces w tym teście obniża ją o 1. Trudności pilnuje MG. Po udanym Wyzwoleniu usuń efekt z karty celu.*

Źródło: Postać, część „Magia Arkanów”.
