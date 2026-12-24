---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Gwałtowny Wzrost
poziom: 5
# Gwałtowny Wzrost: Siła o 1 poziom wyższa, +1 metr Zasięgu broni białej i +1 metr Ruchu, każde o 1 więcej
# za każde Wzmocnienie; do końca zaklęcia.
czasowy:
  tury: 0
  trwaDo: zaklecie
  efekty:
    - poziomAtrybutu: sila
      wartosc: 1
    - poziomAtrybutu: sila
      wartosc: 1
      rosnie: true
    - statystyka: zasiegWrecz
      wartosc: 1
    - statystyka: zasiegWrecz
      wartosc: 1
      rosnie: true
    - statystyka: ruch
      wartosc: 1
    - statystyka: ruch
      wartosc: 1
      rosnie: true
---
To słowo powoduje, że cele nim dotknięte gwałtownie rosną – ich Siła rośnie o jeden poziom, a Zasięg Ataków Wręcz i długość Podstawowego Ruchu o 1 metr.

**Wzmocnienie:** Każde wzmocnienie zwiększa bonus do Siły, Zasięgu i Podstawowego Ruchu o 1.

*W Foundry: zaznacz cele i kliknij „Nałóż” na karcie efektów formuły: każdy cel ma Siłę wyższą o 1 poziom, Zasięg broni białej i Ruch o 1 metr większe, a za każde Wzmocnienie jeszcze po 1 (pole „Ile razy” ma liczbę Wzmocnień tego słowa). Karta sama przelicza to, co wynika z Siły. Efekt znika, gdy zaklęcie się skończy (słowo Zamknięcia albo zerwanie). Gdy w chwili kliknięcia zaklęcie już się skończyło, efekt nie ma limitu tur: usuń go z karty celu sam.*

Źródło: Postać, część „Magia Arkanów”.
