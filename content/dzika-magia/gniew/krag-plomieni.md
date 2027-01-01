---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Krąg Płomieni
rodzajZaklecia: destrukcji
poziom: 5
# Krąg Płomieni: 5 Obrażeń Fizycznych i Podpalenie poziomu 3; każde Wzmocnienie: 5 obrażeń i 3 poziomy więcej.
czasowy:
  tury: 0
  stany:
    - stan: podpalenie
      poziom: 3
    - stan: podpalenie
      poziom: 3
      rosnie: true
  obrazenia:
    - typ: fizyczne
      wartosc: 5
    - typ: fizyczne
      wartosc: 5
      rosnie: true
obszar: { ksztalt: aura, metry: 1, zaPrzesycenie: 1 }   # sąsiadujące postacie: aura o promieniu 1 m; rośnie o 1 m za Przesycenie
---
Zadajesz 5 punkt Obrażeń Fizycznych i nakładasz 3 Podpalasz wszystkie Sąsiadujące Postacie.

**Wzmocnienie:** Każde wzmocnienie zwiększa zadawane obrażenia zadawane o 5 i nakłada kolejne 3 poziomy Podpalenia.

**Podniesienie:** Podniesienie tego zaklęcia zwiększa obszar zaklęcia o 1.

*W Foundry: kliknij „Połóż obszar” na karcie Wyładowania (aura o promieniu 1 metra wokół ciebie), a sąsiadujące postacie staną się celami. Odznacz siebie i kliknij „Nałóż” na karcie Wyładowania: dostają obrażenia i Podpalenie, a pole „Liczba Wzmocnień” jest już wypełnione. Za każde Przesycenie system powiększa promień aury o 1 metr.*

Źródło: Postać, część „Emanacje”.
