---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Tuba
rodzajZaklecia: wplywu
poziom: 1
# Tuba: +1 kość do następnego testu Perswazji i 1 więcej za każde Wzmocnienie (bez limitu tur, do usunięcia po teście).
czasowy:
  tury: 0
  efekty:
    - pula: perswazja
      wartosc: 1
    - pula: perswazja
      wartosc: 1
      rosnie: true
---
Otrzymujesz jedną kostkę do następnego testu Perswazji.

**Wzmocnienie:** Każde wzmocnienie zwiększa premię o 1 kostkę.

**Przesycenie:** Każde przesycenie zwiększa obszar, dotykając również postaci w obszarze.

*W Foundry: kliknij „Nałóż na siebie” na karcie Wyładowania: masz premię do testów Perswazji, a pole „Liczba Wzmocnień” jest już wypełnione. Premia działa tylko w następnym teście: po nim usuń efekt z karty. Postacie z Przesyceń rozstrzyga MG.*

Źródło: Postać, część „Emanacje”.
