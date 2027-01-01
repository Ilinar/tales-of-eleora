---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Ogień
poziom: 1
# Ogień: Podpalenie 1 postaci w obszarze Projekcji i 1 poziom więcej za każde Wzmocnienie.
# Podpalenie kończy się samo według zasad stanu, więc bez limitu tur.
czasowy:
  tury: 0
  stany:
    - stan: podpalenie
    - stan: podpalenie
      rosnie: true
---
Wszystkie pola oraz znajdujące się na nich przedmioty i postacie na obszarze Projekcji zostają Podpaleni.

**Wzmocnienie:** Każde wzmocnienie zwiększa poziom podpalenia o 1.

*W Foundry: to Wolne Słowo nie zajmuje miejsca w formule; wypowiedz je przed Projekcją. Na karcie efektów formuły zaznacz postacie w obszarze Projekcji i kliknij „Nałóż” przy Ogniu: dostają Podpalenie 1 i o 1 poziom więcej za każde Wzmocnienie (pole „Liczba Wzmocnień”). Podpalone pola i przedmioty pilnuje MG.*

Źródło: Postać, część „Magia Arkanów”.
