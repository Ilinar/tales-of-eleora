---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Gwałtowny Wzrost
poziom: 5
# Gwałtowny Wzrost: +1 kość do rzutów z Siłą (zamiast poziomu Siły, którego efekt nakładany nie podnosi),
# +1 metr Zasięgu broni białej i +1 metr Ruchu, każde o 1 więcej za każde Wzmocnienie; do końca zaklęcia (bez limitu tur).
czasowy:
  tury: 0
  efekty:
    - pula: sila
      wartosc: 1
    - pula: sila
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

*W Foundry: zaznacz cele i kliknij „Nałóż” na karcie efektów formuły: każdy cel ma kość więcej do rzutów z Siłą, Zasięg broni białej i Ruch o 1 metr większe, a za każde Wzmocnienie jeszcze po 1 (pole „Ile razy” ma liczbę Wzmocnień tego słowa). Efekt nie podnosi samego poziomu Siły, więc to, co karta liczy z Siły (np. obrażenia broni), popraw ręcznie. Efekt nie ma limitu tur: usuń go z karty celu, gdy zaklęcie się skończy.*

Źródło: Postać, część „Magia Arkanów”.
