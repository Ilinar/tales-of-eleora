---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Ukrycie
rodzajZaklecia: iluzji
poziom: 2
# Ukrycie: +2 kości do Ukrywania i Obrony do początku następnej tury rzucającego i 2 więcej za każde Wzmocnienie. Nakłada się na siebie.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - pula: ukrywanie
      wartosc: 2
    - pula: ukrywanie
      wartosc: 2
      rosnie: true
    - pula: obrona
      wartosc: 2
    - pula: obrona
      wartosc: 2
      rosnie: true
---
Otrzymujesz 2 kostkę premii do testów Ukrywania i Obrony. Za to do końca trwania zaklęcia nie możesz się poruszyć, ani wykonać akcji Ataku bądź Wyzwolenia.

**Wzmocnienie:** Każde wzmocnienie premię o 2.

**Przesycenie:** Każde Przesycenie zaklęcia zwiększa czas trwania zaklęcia o 1 turę.

*W Foundry: kliknij „Nałóż na siebie” na karcie Wyładowania: masz premię do Ukrywania i Obrony, a pole „Liczba Wzmocnień” jest już wypełnione. Strona nie podaje czasu działania, więc efekt trwa do początku twojej następnej tury. Zakaz ruchu, Ataku i Wyzwolenia pilnuje gracz, a turę więcej za każde Przesycenie dolicza MG.*

Źródło: Postać, część „Emanacje”.
